"""Local-only station readings, decision evidence and named watch areas."""

from collections import defaultdict
from math import isfinite

from .analytics import trend
from .const import DAY
from .intelligence import boundary_distance, validate_boundary

LIMITS = {
    "wind": (0, 450),
    "gust": (0, 450),
    "direction": (0, 360),
    "temperature": (-80, 65),
    "humidity": (0, 100),
    "rain": (0, 2000),
}
STATION = tuple("station_" + k for k in LIMITS)


def reading(entity, key, t):
    if entity is None:
        return None
    unit = entity.attributes.get("unit_of_measurement")
    try:
        stamp = int(entity.last_reported.timestamp())
        value = float(entity.state)
    except AttributeError, TypeError, ValueError, OverflowError:
        return None
    if not isfinite(value) or not 0 <= t - stamp <= 1800:
        return None
    if key in ("wind", "gust"):
        value *= {"m/s": 3.6, "km/h": 1, "mph": 1.609344, "kn": 1.852, "knots": 1.852}.get(
            unit, float("nan")
        )
    elif key == "temperature" and unit == "°F":
        value = (value - 32) / 1.8
    elif (
        unit
        not in {"temperature": ["°C"], "direction": ["°", "deg"], "rain": ["mm/h"], "humidity": ["%"]}[
            key
        ]
    ):
        return None
    lo, hi = LIMITS[key]
    return [stamp, round(value, 2)] if lo <= value <= hi else None


def capture(hass, p, t):
    return {
        field[8:]: reading(hass.states.get(p[field]), field[8:], t) for field in STATION if p.get(field)
    }


def assess(s, station, state, t, live_points):
    """Compare independent measurements with the current model hour only."""
    s["station"] = station
    missing = [k for k, v in station.items() if not v]
    s["station_missing"] = missing
    s["disagreement"] = None
    s["observed_alignment"] = None
    if station.get("wind") and station.get("direction") and station["wind"][1] >= 5:
        angle = station["direction"][1]
        if s.get("direction") is not None and (s.get("wind") or 0) >= 5:
            s["disagreement"] = abs((angle - s["direction"] + 180) % 360 - 180) > 45
        matches = [
            b
            for row, km, b in live_points
            if 0.5 <= km <= 25 and 0 <= t - row[0] <= 21600 and abs((angle - b + 180) % 360 - 180) <= 30
        ]
        s["observed_alignment"] = bool(matches) if matches or not s["failed"] else None
    s["support"] = (
        "conflict"
        if s["disagreement"]
        else "incomplete"
        if s["failed"] or not s["wind_complete"]
        else "corroborated"
        if s["smoke"]
        and s["smoke"]["start"] <= t
        and s["observed_alignment"]
        and s["disagreement"] is False
        else "forecast"
    )
    indoor = state.setdefault("indoor_samples", {})
    s["indoor_trend"] = trend(
        indoor, [s["indoor_time"], s["indoor"]] if s["indoor"] is not None else None, t
    )


def extra_edges(s, state):
    result = {}
    flags = {
        "station_lost": (bool(s.get("station_missing")), "Weather station reading unavailable."),
        "divergence": (
            s.get("disagreement"),
            "Local and forecast wind directions differ by more than 45°.",
        ),
        "alignment": (
            s.get("observed_alignment"),
            "Local wind aligns with recent heat. Exposure unverified.",
        ),
    }
    samples = state.get("samples", [])
    rising = None
    if s.get("trend") and len(samples) > 1:
        rising = samples[-1][1] - samples[0][1] >= 10
    flags["rising"] = (
        rising,
        "Outdoor PM2.5 rose by at least 10 µg/m³ within an hour. Source unknown.",
    )
    for key, (value, message) in flags.items():
        if value is None:
            continue
        if value and state.get(key, key != "rising") is False:
            result[key] = message
        state[key] = value
    return result


def zone_input(item, p, distance):
    name = item.get("name")
    margin = item.get("margin", 0)
    color = item.get("color")
    if (
        not isinstance(name, str)
        or not 1 <= len(name.strip()) <= 32
        or not name.isprintable()
        or type(margin) not in (int, float)
        or not 0 <= margin <= 10
        or color not in ("blue", "purple", "amber", "green")
        or type(item.get("alert")) is not bool
    ):
        raise ValueError
    ring = validate_boundary(item["ring"], p, distance)
    if not ring:
        raise ValueError
    return dict(name=name.strip(), margin=margin, color=color, alert=item["alert"], ring=ring)


def zone_results(areas, valid, fresh, t):
    result = []
    for area in areas:
        nearest = None
        hit = False
        count = 0
        for row, _, _ in valid:
            km = boundary_distance((row[2], row[1]), area["ring"])
            nearest = km if nearest is None else min(nearest, km)
            if km <= area["margin"]:
                count += 1
                hit |= area["alert"] and tuple(row[:4]) in fresh and 0 <= t - row[0] <= 21600
        result.append(
            dict(area, km=None if nearest is None else round(nearest, 2), hit=hit, count=count)
        )
    return result


def repeated_cells(items):
    """Screen for recurring cells on separate SAST dates, never silence them."""
    cells = defaultdict(set)
    points = {}
    for r, _, _ in items:
        key = round(r[1], 2), round(r[2], 2)
        cells[key].add((r[0] + 7200) // DAY)
        points.setdefault(key, r[:4])
    return sorted(
        [dict(point=points[k], days=len(v)) for k, v in cells.items() if len(v) >= 3],
        key=lambda x: -x["days"],
    )[:20]


def aggregate(items, old, t, limit=90):
    latest = (t + 7200) // DAY
    values = defaultdict(int)
    for row, _, _ in items:
        values[str((row[0] + 7200) // DAY)] += 1
    return {
        k: max(old.get(k, 0), values.get(k, 0))
        for k in old.keys() | values.keys()
        if latest - limit < int(k) <= latest
    }


def evidence(p, s):
    keys = (
        "threshold",
        "local_threshold",
        "indoor_limit",
        "require_local",
        "require_pm",
        "hot",
        "dry",
        "gust_limit",
        "inner",
        "outer",
        "cooldown",
        "radius",
        "low",
        "start",
        "end",
    )
    return dict(
        smoke=s.get("decision_smoke", s.get("smoke")),
        support_grade=s.get("support_grade"),
        aligned_sources=s.get("aligned_sources", [])[:4],
        rules={k: p[k] for k in keys if k in p},
        **{
            k: s.get(k)
            for k in (
                "failed",
                "station",
                "profile",
                "particles",
                "assessment",
                "local",
                "indoor",
                "wind",
                "direction",
                "peak",
                "support",
                "point",
                "zone_hits",
                "trigger_points",
                "missing_fields",
                "suppressed",
                "count",
            )
        },
        areas=[a["name"] for a in s.get("areas", []) if a["hit"]],
        forecast=s.get("hours", [])[:6],
    )
