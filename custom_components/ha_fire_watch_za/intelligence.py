"""Local conditions, boundary geometry and bounded activity continuity."""

from math import cos, hypot, isfinite, radians

from .const import DAY, SENSORS


def validate_boundary(points, place, distance):
    """Accept a single simple GeoJSON ring, wholly inside the monitored radius."""
    if not isinstance(points, list) or len(points) > 65:
        raise ValueError
    if not points:
        return []
    ring = []
    for point in points:
        if (
            not isinstance(point, list)
            or len(point) != 2
            or not all(type(v) in (float, int) and isfinite(v) for v in point)
        ):
            raise ValueError
        x, y = point
        if (
            not (14 <= x <= 35 and -37 <= y <= -20)
            or distance(place["location"], [0, y, x])[0] > place["radius"]
        ):
            raise ValueError
        ring.append([round(x, 6), round(y, 6)])
    if ring[-1] == ring[0]:
        ring.pop()
    n = len(ring)
    if not 3 <= n <= 64 or len(set(map(tuple, ring))) != n:
        raise ValueError

    def cross(a, b, c):
        return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])

    if abs(sum(cross(ring[0], ring[i - 1], ring[i]) for i in range(n))) < 1e-10:
        raise ValueError
    for i, b in enumerate(ring):
        a = ring[i - 1]
        for j in range(i + 2, n):
            if i == 0 and j == n - 1:
                continue
            c, d = ring[j - 1], ring[j]
            if any(
                max(a[k], b[k]) < min(c[k], d[k]) or max(c[k], d[k]) < min(a[k], b[k]) for k in (0, 1)
            ):
                continue
            if cross(a, b, c) * cross(a, b, d) <= 0 and cross(c, d, a) * cross(c, d, b) <= 0:
                raise ValueError
    return ring


def boundary_distance(point, ring):
    """Distance to the monitored area, zero inside or on an edge, kilometres."""
    lon, lat = point
    inside = False
    best = float("inf")
    scale = 111.195 * cos(radians(lat))
    for i, (x, y) in enumerate(ring):
        a, b = ring[i - 1]
        if (y > lat) != (b > lat) and lon < (a - x) * (lat - y) / (b - y) + x:
            inside = not inside
        px, py = (x - lon) * scale, (y - lat) * 111.195
        dx, dy = (a - x) * scale, (b - y) * 111.195
        f = min(1, max(0, -(px * dx + py * dy) / (dx * dx + dy * dy)))
        best = min(best, hypot(px + dx * f, py + dy * f))
    return 0 if inside or best < 1e-7 else best


def zones(p):
    return sorted({r for r in (p.get("inner", 0), p.get("outer", 0)) if 0 < r < p["radius"]})


def property_summary(p, recent, valid, fresh, t, ring):
    bands = zones(p)
    inside = 0
    closest = None
    if ring:
        for row, _, _ in recent:
            km = boundary_distance((row[2], row[1]), ring)
            inside += int(km == 0)
            closest = km if closest is None else min(km, closest)
    matches = set()
    hit = False
    for row, km, _ in valid:
        if t - row[0] > 21600 or tuple(row[:4]) not in fresh:
            continue
        if ring and not boundary_distance((row[2], row[1]), ring):
            hit = True
        if band := next((r for r in bands if km <= r), None):
            matches.add(band)
    return dict(
        zones=bands,
        property_count=inside if ring else None,
        boundary_km=round(closest, 3) if closest is not None else None,
        property_hit=hit,
        zone_hits=sorted(matches),
    )


def conditions(p, series, t):
    """A local threshold watch. No numerical or official fire index is inferred."""
    hour = t - t % 3600
    start = t - (t + 7200) % DAY
    by_time = {s["time"]: s for s in series}
    days = []
    for d in range(7):
        date = start + d * DAY
        stamps = range(max(hour, date), date + DAY, 3600)
        cells = [by_time.get(x, {}) for x in stamps]

        def values(key, cells=cells):
            vals = [cell.get(key) for cell in cells]
            return vals if vals and None not in vals else []

        hot, low, gust, rain = map(values, ("temperature", "humidity", "gust", "rain"))
        ready = bool(hot and low and gust)
        hits = [
            x
            for i, x in enumerate(stamps)
            if ready
            and hot[i] >= p.get("hot", 32)
            and low[i] <= p.get("dry", 25)
            and gust[i] >= p.get("gust_limit", 45)
        ]
        days.append(
            dict(
                date=date,
                high=max(hot, default=None),
                low=min(low, default=None),
                gust=max(gust, default=None),
                rain=round(sum(rain), 1) if rain else None,
                matches=hits,
                watch=bool(hits) if ready else None,
            )
        )

    def rainfall(n):
        slots = []
        for i in range(n):
            value = by_time.get(hour - i * 3600, {}).get("rain")
            if value is None:
                return None
            slots.append(value)
        return round(sum(slots), 1)

    dry = None
    for n in range(1, 31):
        amount = rainfall(24 * n)
        if amount is None:
            break
        if amount > 0:
            dry = n - 1
            break
        dry = n
    return dict(
        days=days[:3],
        week=days,
        rain14=rainfall(336),
        rain30=rainfall(720),
        rain24=rainfall(24),
        rain7=rainfall(168),
        dry_days=min(7, dry) if dry is not None else None,
        dry_span=dry,
        fire_weather=days[0]["watch"],
        max_gust=days[0]["gust"],
        min_humidity=days[0]["low"],
    )


def heat_state(snap):
    if snap["count"]:
        return True
    return None if snap["count"] is None or set(SENSORS).intersection(snap["failed"]) else False


def continuity(groups, state):
    """Reuse a track when at least one actual member of the previous group survives."""
    old = state.get("members", {})
    current = {}
    used = set()
    records = {}
    previous = state.get("tracks", {})
    for g in groups:
        keys = g.pop("_members")
        identity = next((old[k] for k in keys if k in old and old[k] not in used), g["id"])
        used.add(identity)
        current.update(dict.fromkeys(keys, identity))
        past = previous.get(identity, {})
        g["id"] = identity
        g["first"] = min(g["first"], past.get("first", g["first"]))
        g["repeated"] = g["last"] - g["first"] >= 1800
        history = past.get("history", [])
        point = [g["last"], round(g["km"], 2), g["peak"]]
        if not history or history[-1][0] != g["last"]:
            history = [*history[-23:], point]
        g["history"] = history
        records[identity] = dict(first=g["first"], history=history)
    state.update(members=current, tracks=records)


def schedule(p, snap, state, t):
    """Opt-in local daily briefing with a 30-minute catch-up limit."""
    at = p.get("brief_at", "07:00").split(":")
    local = t + 7200
    day = local // DAY
    if (
        not p.get("brief")
        or state.get("brief_day") == day
        or not 0 <= local % DAY - int(at[0]) * 3600 - int(at[1]) * 60 < 1800
    ):
        return None
    state["brief_day"] = day

    def fmt(v):
        return "—" if v is None else str(v)

    day = snap["days"][0]
    return (
        f"Morning briefing · {fmt(snap['count'])} satellite observations in 24 h. "
        f"Forecast high {fmt(day['high'])} °C · humidity low {fmt(day['low'])}% · gusts {fmt(day['gust'])} km/h. "
        f"Possible wind alignment · {snap['aligned']} matches. "
        + (
            "Missing or delayed · " + ", ".join(snap["failed"])
            if snap["failed"]
            else "Heat unconfirmed."
        )
    )
