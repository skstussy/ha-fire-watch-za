"""Pure spatial, temporal and alert logic. All storage times are UTC seconds."""

import itertools
import math
from datetime import datetime, timedelta, timezone
from functools import lru_cache

from .analytics import groups, power, trend
from .const import DAY, SENSORS
from .intelligence import conditions, continuity, property_summary
from .operations import extra_edges

SAST = timezone(timedelta(hours=2))
COMPASS = [
    "N",
    "NNE",
    "NE",
    "ENE",
    "E",
    "ESE",
    "SE",
    "SSE",
    "S",
    "SSW",
    "SW",
    "WSW",
    "W",
    "WNW",
    "NW",
    "NNW",
]


def compass(degrees):
    return COMPASS[round(degrees / 22.5) % 16]


@lru_cache(maxsize=2048)
def clock(t):
    return datetime.fromtimestamp(t, SAST).strftime("%H:%M")


def quiet(p, t):
    a, b = p["start"][:5], p["end"][:5]
    return a <= clock(t) < b if a <= b else (clock(t) >= a or clock(t) < b)


def position(location, row):
    lat, lon = location["latitude"], location["longitude"]
    a, b, d = map(math.radians, (lat, row[1], row[2] - lon))
    x = math.sin(d) * math.cos(b)
    y = math.cos(a) * math.sin(b) - math.sin(a) * math.cos(b) * math.cos(d)
    h = math.sin((b - a) / 2) ** 2 + math.cos(a) * math.cos(b) * math.sin(d / 2) ** 2
    return 12742 * math.asin(math.sqrt(min(1, h))), math.degrees(math.atan2(x, y)) % 360


def nearby(p, rows):
    origin = p["location"]
    for r in rows:
        if (
            abs(origin["latitude"] - r[1]) * 110 > p["radius"]
            or abs(origin["longitude"] - r[2]) * 88 > p["radius"]
        ):
            continue
        d, b = position(origin, r)
        if d <= p["radius"]:
            yield r, d, b


def eligible(p, item):
    r = item[0]
    return p.get("low", False) or (r[4] >= 30 if r[3] == "MODIS" else r[4] != "low")


def muted(mutes, item, t):
    row = item[0]
    for mute in mutes:
        if mute[2] <= t:
            continue
        if len(mute) > 3:
            # Named review silences ordinary repeats in the chosen grid cell only.
            if row[4] == "high" or (row[3] == "MODIS" and row[4] >= 80):
                continue
            if len(mute) > 4 and power(row) is not None and (mute[4] is None or power(row) > mute[4]):
                continue
            if (round(mute[0], 2), round(mute[1], 2)) == (round(row[1], 2), round(row[2], 2)):
                return True
        elif position({"latitude": mute[0], "longitude": mute[1]}, row)[0] <= 1:
            return True
    return False


def pm_high(hour, p):
    return hour.get("pm") is not None and hour["pm"] >= p["threshold"]


def alignment(p, candidates, hours, t):
    """Find consecutive hours. Bearing and meteorological wind both point upwind."""
    for r, d, b in sorted(candidates, key=lambda item: item[1]):
        if not 0 <= t - r[0] <= 21600 or not 0.5 <= d <= 25:
            continue

        def matches(h, b=b):
            angle = h.get("direction")
            return (
                angle is not None
                and (h.get("wind") or 0) >= 5
                and abs((angle - b + 180) % 360 - 180) <= 30
                and (not p.get("require_pm") or pm_high(h, p))
            )

        for a, c in itertools.pairwise(hours):
            if c["time"] - a["time"] == 3600 and matches(a) and matches(c):
                return dict(
                    row=r,
                    km=round(d, 1),
                    bearing=round(b),
                    start=a["time"],
                    end=c["time"] + 3600,
                    wind=a["wind"],
                    direction=a["direction"],
                    pm=a.get("pm"),
                )
    return None


def preview(p, items, mutes):
    """Counterfactual detection messages only, grouped by pass and cooldown."""
    last = -DAY
    count = 0
    for item in sorted(items, key=lambda v: v[0][0]):
        t = item[0][0]
        if (
            eligible(p, item)
            and not quiet(p, t)
            and not muted(mutes, item, t)
            and t - last >= p["cooldown"] * 60
        ):
            last = t
            count += 1
    return count


def merge(rows, incoming, now, days, cap=150000):
    def key(r):
        return (*tuple(r[:4]), r[5])

    out = {key(r): r for r in rows if r[0] >= now - days * DAY}
    new = []
    for row in incoming:
        if row[0] < now - days * DAY:
            continue
        k = key(row)
        if old := out.get(k):
            row[7] = old[7]
        else:
            new.append(row)
        out[k] = row
    ordered = sorted(out.values(), key=lambda r: r[0], reverse=True)
    limit = min(cap, 250000) if days > 30 else 75000
    return ordered[:limit], new, len(ordered) > limit


def outlook_windows(p, valid, hours, t):
    """Consecutive wind alignment intervals for each eligible recent source."""
    windows = []
    count = 0
    for row, km, bearing in valid:
        if not (0 <= t - row[0] <= 21600 and 0.5 <= km <= 25):
            continue
        runs = []
        for h in hours:
            angle = h.get("direction")
            if (
                angle is None
                or (h.get("wind") or 0) < 5
                or abs((angle - bearing + 180) % 360 - 180) > 30
                or (p.get("require_pm") and not pm_high(h, p))
            ):
                continue
            if runs and runs[-1][1] == h["time"]:
                runs[-1][1] += 3600
            else:
                runs.append([h["time"], h["time"] + 3600])
        matched = False
        for start, end in runs:
            if end - start < 7200:
                continue
            matched = True
            speed = [h["wind"] for h in hours if start <= h["time"] < end]
            offset = max(
                abs((h["direction"] - bearing + 180) % 360 - 180)
                for h in hours
                if start <= h["time"] < end
            )
            windows.append(
                dict(
                    start=start,
                    end=end,
                    km=round(km, 1),
                    exact=bearing,
                    bearing=round(bearing),
                    point=row[:4],
                    low=min(speed),
                    high=max(speed),
                    offset=round(offset),
                )
            )
        count += int(matched)
    matching_hours = sorted({stamp for w in windows for stamp in range(w["start"], w["end"], 3600)})
    return sorted(windows, key=lambda w: (w["start"], w["km"])), count, matching_hours


def snapshot(
    p,
    rows,
    forecasts,
    failed,
    t,
    mutes,
    reading=None,
    fresh=(),
    state=None,
    ring=(),
    indoor=None,
    nearby_items=None,
    ignore=None,
    cache14=None,
):
    items = nearby_items if nearby_items is not None else list(nearby(p, rows))
    recent = [i for i in items if 0 <= t - i[0][0] < DAY and i[0][3] not in failed]
    # The immutable spatial generation owns the preview. Invalidate on every
    # policy change, including individual mute edits.
    cache14 = {} if cache14 is None else cache14
    policy = (p.get("low"), p["start"], p["end"], p["cooldown"], repr(mutes))
    if cache14.get("policy") != policy:
        cache14.update(policy=policy, preview=preview(p, items, mutes))
    preview_count = cache14["preview"]
    closest = min(recent, key=lambda i: i[1], default=None)
    hours = {}
    for source, series in forecasts.items():
        if source in failed:
            continue
        for h in series.get(p["id"], []):
            if t - t % 3600 <= h["time"] < t - t % 3600 + 48 * 3600:
                hours.setdefault(h["time"], {}).update(h)
    extended = [hours[k] for k in sorted(hours)]
    hours = [h for h in extended if h["time"] < t - t % 3600 + DAY]
    outlook = (
        [h for h in hours if h["time"] < t - t % 3600 + 21600]
        if hours and hours[0]["time"] == t - t % 3600
        else []
    )
    particles = [h["pm"] for h in outlook if h.get("pm") is not None]
    valid = [
        i for i in recent if eligible(p, i) and not muted(mutes, i, t) and not (ignore and ignore(i))
    ]
    smoke = alignment(p, valid, outlook, t)
    windows, aligned, matching_hours = outlook_windows(p, valid, hours, t)
    changes = {tuple(i[0][:4]) for i in valid if tuple(i[0][:4]) in fresh and t - i[0][0] <= 21600}
    grouped = groups(recent, position, changes)
    continuity(grouped, state if state is not None else {})
    weather = conditions(
        p, forecasts.get("weather", {}).get(p["id"], []) if "weather" not in failed else [], t
    )
    local = reading[1] if reading else None
    if p.get("require_local") and (local is None or local < p.get("local_threshold", 35)):
        smoke = None
    wind_ok = len(outlook) == 6 and all(
        h.get("wind") is not None and h.get("direction") is not None for h in outlook
    )
    snap = dict(
        **weather,
        week_hours=[
            h
            for h in forecasts.get("weather", {}).get(p["id"], [])
            if "weather" not in failed and t - t % 3600 <= h["time"] < t - t % 3600 + 168 * 3600
        ],
        **property_summary(p, recent, valid, fresh, t, ring),
        boundary=ring,
        indoor=indoor[1] if indoor else None,
        indoor_time=indoor[0] if indoor else None,
        groups=grouped[:100],
        _groups14=grouped[:500],
        _repeats=[(g["id"], g["km"], g.get("fresh", False)) for g in grouped if g["repeated"]],
        group_count=len(grouped) if not set(SENSORS).issubset(failed) else None,
        frp=max((power(i[0]) for i in recent if power(i[0]) is not None), default=None),
        age=(t - closest[0][0]) // 60 if closest else None,
        lag=(closest[0][7] - closest[0][0]) // 60 if closest else None,
        six=sum(t - i[0][0] <= 21600 for i in recent) if not set(SENSORS).issubset(failed) else None,
        windows=windows[:48],
        _schedule=[
            (w["start"], w["end"], w["point"]) for w in windows if w["start"] <= t - t % 3600 + 14400
        ],
        wind_complete=wind_ok,
        aligned=aligned,
        matching_hours=matching_hours,
        local=local,
        local_time=reading[0] if reading else None,
        failed=sorted(failed),
        count=len(recent) if not set(SENSORS).issubset(failed) else None,
        distance=round(closest[1], 2) if closest else None,
        bearing=compass(closest[2]) if closest else None,
        hours=hours,
        _extended=extended,
        smoke=smoke,
        peak=max(particles, default=None),
        possible=True
        if smoke
        else False
        if wind_ok
        and (not p.get("require_local") or reading is not None)
        and not set(SENSORS).intersection(failed)
        and (not p.get("require_pm") or len(particles) == 6)
        else None,
        preview=preview_count,
        mutes=mutes,
        **{k: v for k, v in (outlook[0] if outlook else {}).items() if k != "time"},
    )
    return snap, valid


def decisions(p, snap, valid, fresh, failed, state, t, imported=()):
    """Return one edge per event. Establish baselines without alerting on first sync."""
    events = {}
    previous = state.setdefault("failed", sorted(failed))
    if newly_failed := set(failed) - set(previous):
        events["stale"] = "Data unavailable or delayed · " + ", ".join(sorted(newly_failed))
    if recovered := set(previous) - set(failed):
        events["restored"] = "Data available again · " + ", ".join(sorted(recovered))
    state["failed"] = sorted(failed)
    last = state.setdefault("last", {})

    def ready(event):
        return t - last.get(event, -DAY) >= p["cooldown"] * 60

    changes = [i for i in valid if tuple(i[0][:4]) in fresh and 0 <= t - i[0][0] <= 21600]
    snap["suppressed"] = []
    if changes:
        r, d, b = min(changes, key=lambda i: i[1])
        snap["point"] = r
        events["detection"] = (
            f"{len(changes)} new heat observation(s). Nearest {d:.1f} km {compass(b)} at {clock(r[0])} SAST · {r[3]}. Fire unconfirmed."
        )
        if state.get("nearest") is not None and d + 0.1 < state["nearest"]:
            snap.setdefault("trigger_points", {})["closer"] = [r[:4]]
            events["closer"] = f"New satellite heat at {d:.1f} km {compass(b)}. Fire unconfirmed."
        old_repeats = set(state.get("repeats", []))
        repeat = [km for ident, km, live in snap["_repeats"] if live and ident not in old_repeats]
        if repeat:
            from hashlib import sha256

            repeated = {
                ident for ident, _, live in snap["_repeats"] if live and ident not in old_repeats
            }
            snap.setdefault("trigger_points", {})["repeat"] = [
                row[:4]
                for row, _, _ in changes
                if state.get("members", {}).get(sha256(str(row[:4]).encode()).hexdigest()[:16])
                in repeated
            ]
            events["repeat"] = f"Repeated satellite heat near {repeat[0]:.1f} km. Fire unconfirmed."
    state["repeats"] = [g[0] for g in snap["_repeats"]]
    if snap["property_hit"]:
        events["property"] = "New satellite heat inside the saved property boundary. Fire unconfirmed."
    scoped = {}
    for band in snap["zone_hits"]:
        identity = f"zone:{float(band)}" if p.get("escalate", True) else "zone"
        if ready(identity):
            scoped[identity] = band
            events.setdefault("zone", f"New satellite heat within {band} km. Fire unconfirmed.")
        else:
            snap["suppressed"].append("zone")
    areas = []
    for a in snap.get("areas", []):
        if a["hit"]:
            identity = "area:" + a["name"]
            if ready(identity):
                scoped[identity] = True
                areas.append(a["name"])
            else:
                snap["suppressed"].append("area")
    if areas:
        events["area"] = (
            "Satellite heat in monitored area or buffer · " + ", ".join(areas) + ". Fire unconfirmed."
        )
    if snap["fire_weather"] is not None:
        if snap["fire_weather"] and state.get("weather_watch") is False and ready("weather_watch"):
            events["weather_watch"] = (
                "Heat, low humidity and gusts meet your thresholds today. Personal weather watch only."
            )
        if not snap["fire_weather"] or "weather_watch" not in state or "weather_watch" in events:
            state["weather_watch"] = snap["fire_weather"]
    if snap["indoor"] is not None:
        above = snap["indoor"] >= p.get("indoor_limit", 35)
        if above and state.get("indoor") is False and ready("indoor"):
            events["indoor"] = f"Indoor PM2.5 measured {snap['indoor']:.1f} µg/m³. Source unknown."
        if (
            "indoor" not in state
            or "indoor" in events
            or snap["indoor"] < 0.9 * p.get("indoor_limit", 35)
        ):
            state["indoor"] = above
    state["nearest"] = min((item[1] for item in valid), default=None)
    local = snap.get("local")
    reading = [snap["local_time"], local] if local is not None else None
    snap["trend"] = trend(state, reading, t)
    if local is not None:
        threshold = p.get("local_threshold", 35)
        if local >= threshold and state.get("local_high") is False and ready("local"):
            events["local"] = f"Household PM2.5 measured {local:.1f} µg/m³. Source unknown."
            state["local_high"] = True
        if "local_high" not in state or local < 0.9 * threshold:
            state["local_high"] = local >= threshold
    events.update(extra_edges(snap, state))
    peak = snap["peak"]
    if peak is not None:
        above = peak >= p["threshold"]
        # Keep a suppressed crossing armed. Recheck live evidence after cooldown.
        if above and state.get("high") is False and ready("particles"):
            events["particles"] = (
                f"Regional PM2.5 forecast reaches {peak:.1f} µg/m³ within six hours. Source unknown."
            )
        if "high" not in state or "particles" in events or peak < 0.9 * p["threshold"]:
            state["high"] = above
    excluded = {tuple(row) for row in state.get("archive_points", []) if 0 <= t - row[0] <= 21600}
    imported = set(imported) | excluded
    state["archive_points"] = [r[:4] for r, _, _ in valid if tuple(r[:4]) in imported]
    smoke = snap["smoke"]
    if smoke and tuple(smoke["row"][:4]) in imported:
        # A nearer archive row must not mask a simultaneous live match.
        live = [item for item in valid if tuple(item[0][:4]) not in imported]
        smoke = alignment(p, live, [h for h in snap["hours"] if h["time"] < t - t % 3600 + 21600], t)
    snap["decision_smoke"] = smoke
    if snap["possible"] and not smoke:
        snap["possible"] = None if failed or not snap["wind_complete"] else False
    if smoke and state.get("smoke") is False and ready("smoke"):
        events["smoke"] = (
            f"Possible smoke · heat {smoke['km']} km {compass(smoke['bearing'])} at {clock(smoke['row'][0])} SAST. "
            f"Wind from {compass(smoke['direction'])} at {smoke['wind']} km/h aligns {clock(smoke['start'])}–{clock(smoke['end'])} SAST. "
            + (f"Regional PM2.5 {smoke['pm']} µg/m³. " if smoke["pm"] is not None else "")
            + "Exposure unverified."
        )
    if smoke:
        if (
            "smoke" in events
            and smoke["start"] > t
            and snap.get("direction") is not None
            and abs((snap["direction"] - smoke["bearing"] + 180) % 360 - 180) > 30
        ):
            events["shift"] = (
                f"Forecast wind turns towards this place at {clock(smoke['start'])} SAST. Exposure unverified."
            )
    plans = state.get("planned", {})
    upcoming = {}
    starting = 0
    for start, end, point in snap["_schedule"]:
        if tuple(point) in imported:
            continue
        identity = str(point)
        previous = plans.get(identity, [])
        if start > t:
            if (
                smoke
                and start in previous
                and start - t <= 3600
                and identity not in state.get("approached", {})
            ):
                events["approaching"] = "Possible smoke window within one hour. Exposure unverified."
                state.setdefault("approached", {})[identity] = start
            upcoming.setdefault(identity, []).append(start)
        elif smoke and start in previous and start <= t < end:
            starting += 1
    if starting and ready("window"):
        events["window"] = (
            f"Forecast alignment has begun for {starting} observation(s). Possible smoke only."
        )
    state["approached"] = {
        k: v for k, v in state.get("approached", {}).items() if k in upcoming and v > t
    }
    state["planned"] = upcoming
    state.pop("next_window", None)
    if snap["possible"] is not None and (not smoke or "smoke" not in state or "smoke" in events):
        state["smoke"] = snap["possible"]
    if not state.get("ready"):
        state["ready"] = True
        return {}
    last.update(dict.fromkeys(scoped, t))
    for key in list(events):
        if key in ("area", "zone"):
            continue
        if not ready(key):
            snap["suppressed"].append(key)
            del events[key]
        else:
            last[key] = t
    return events
