"""Evidence-based wind, particle and activity signals. No fire or plume model."""

from datetime import datetime
from math import isfinite

from .analytics import measurement, power, trend
from .const import DAY, PARTICLES
from .intelligence import boundary_distance, schedule
from .model import SAST, clock, quiet

LEVELS = (("wind", "direction"), ("wind80", "dir80"), ("wind180", "dir180"))
SMOKE = {
    "thin_support",
    "deep_support",
    "grade_lift",
    "conflict_many",
    "source_mix",
    "weak_mixing",
    "mixed_winds",
    "several_supported",
    "overlap_short",
    "conflict_now",
    "coincide_soon",
    "coincide_now",
    "long_window",
    "turn_watch",
    "strong_support",
    "conflicting_levels",
    "several_sources",
    "lead_change",
    "later_window",
    "added_window",
    "withdrawn_window",
    "later_alignment",
    "earlier",
    "extended",
    "aligned_rise",
    "aloft",
    "smoke",
    "shift",
    "window",
    "approaching",
    "alignment",
    "multilevel",
    "stronger",
    "ended",
}


def angle(a, b):
    return abs((a - b + 180) % 360 - 180)


def profile(hour, bearing):
    levels = []
    for speed, direction in LEVELS:
        velocity, heading = hour.get(speed), hour.get(direction)
        match = None
        if bearing is not None and heading is not None and velocity is not None:
            match = velocity >= 5 and angle(heading, bearing) <= 30
        levels.append([velocity, heading, match])
    return levels


def vertical(s):
    q = s.get("decision_smoke", s.get("smoke"))
    s["profile"] = profile(
        s, q.get("bearing") if q and q["start"] <= s.get("hours", [{}])[0].get("time", 0) else None
    )
    s["vertical"] = []
    if q:
        for h in s["hours"]:
            levels = profile(h, q["bearing"])
            s["vertical"].append(dict(time=h["time"], levels=levels, pbl=h.get("pbl")))
    if not q:
        return "incomplete" if s["possible"] is None else "none"
    pair = [h["levels"] for h in s["vertical"] if q["start"] <= h["time"] < q["start"] + 7200]
    if len(pair) < 2 or any(h[0][2] is not True for h in pair):
        return "incomplete"
    if s.get("disagreement") and q["start"] <= s["hours"][0]["time"]:
        return "conflict"
    if any(v and v >= 5 and match is False for h in pair for v, _, match in h[1:]):
        return "conflict"
    return "supported" if any(all(h[i][2] for h in pair) for i in (1, 2)) else "possible"


def particle_readings(hass, p, t):
    readings = {k: measurement(hass.states.get(p[k]), t) for k in PARTICLES if p.get(k)}
    environment = {}
    for k in ("opening", "hvac"):
        if p.get(k):
            obj = hass.states.get(p[k])
            value = obj.state if obj else None
            if obj and k == "hvac" and p[k].startswith("climate."):
                value = obj.attributes.get("hvac_action")
            environment[k] = (
                True
                if value in ("on", "heating", "cooling", "fan", "drying")
                else False
                if value in ("off", "idle")
                else None
            )
    if environment:
        readings["_environment"] = environment
    return readings


def add_particles(s, readings, state, t):
    readings = dict(readings)
    s["equipment"] = readings.pop("_environment", {})
    s["particles"] = {}
    for k, reading in {
        **readings,
        "indoor": [s["indoor_time"], s["indoor"]] if s.get("indoor") is not None else None,
        "local": [s["local_time"], s["local"]] if s.get("local") is not None else None,
    }.items():
        data = state.setdefault("air_samples", {}).setdefault(k, {})
        change = trend(data, reading, t)
        samples = data["samples"]
        s["particles"][k] = dict(
            value=reading[1] if reading else None,
            time=reading[0] if reading else None,
            trend=change,
            mean=round(sum(x[1] for x in samples) / len(samples), 1) if reading and samples else None,
            delta=round(reading[1] - samples[0][1], 2) if change else None,
        )


def insight_events(p, s, state, events, valid, fresh, gaps, t, initial):
    """Only transition on a valid comparison, with separate per-event cooldowns."""
    before = state.setdefault("insight", {})

    def emit(k):
        if not initial and t - state["last"].get(k, -DAY) >= p["cooldown"] * 60:
            events[k] = MESSAGES[k]
            state["last"][k] = t

    def edge(k, value):
        if value is None:
            return
        if value and before.get(k) is False:
            emit(k)
        before[k] = value

    s["assessment"] = vertical(s)
    active = s["assessment"]
    if active != "incomplete":
        old = before.get("assessment")
        if active == "supported" and old and old != "supported":
            emit("multilevel")
            if old in ("conflict", "possible"):
                emit("stronger")
        if (
            active == "none"
            and old in ("supported", "possible", "conflict")
            and s["wind_complete"]
            and not s["failed"]
        ):
            emit("ended")
        before["assessment"] = active
    for key, wind in LEVELS[1:]:
        direction = s.get(wind)
        if direction is not None and (s.get(key) or 0) >= 5:
            if wind in before and angle(direction, before[wind]) >= 45:
                emit("aloft")
            before[wind] = direction
        else:
            before.pop(wind, None)
    indoor = s["particles"]["indoor"].get("delta")
    edge("indoor_rise", False if indoor is None else indoor >= 10)
    coarse = s["particles"].get("pm10_out", {}).get("value")
    edge("coarse", None if coarse is None else coarse >= p.get("pm10_limit", 50))
    edge("dry_period", None if s["dry_span"] is None else s["dry_span"] >= p.get("dry_limit", 7))
    degraded = bool(s["failed"] or s["missing_fields"] or s["station_missing"])
    if before.get("degraded") and not degraded:
        emit("recovered")
    edge("degraded", degraded)
    if set(gaps) - set(before.get("gaps", [])) and state.get("ready"):
        events["integrity"] = MESSAGES["integrity"]
    before["gaps"] = sorted(gaps)
    changes = [r for r, _, _ in valid if tuple(r[:4]) in fresh and 0 <= t - r[0] <= 21600]
    passes = {str((r[5], r[0] // 600)) for r, _, _ in valid}
    if any(str((r[5], r[0] // 600)) not in before.get("passes", []) for r in changes):
        emit("pass_seen")
    if not s["failed"]:
        before["passes"] = sorted(passes)
    prior = before.get("cells", {})
    cells = {k: v for k, v in prior.items() if t - v[0] <= 7 * DAY}
    for row in changes:
        k = f"{row[1]:.2f},{row[2]:.2f}"
        old = prior.get(k)
        if old and row[0] - old[0] >= 43200:
            emit("returned")
        if (
            old
            and old[1] is not None
            and row[0] > old[0]
            and power(row) is not None
            and power(row) >= max(10, 2 * old[1])
        ):
            emit("power_jump")
        if any(
            0 < boundary_distance((row[2], row[1]), a["ring"]) <= a["margin"]
            for a in s["areas"]
            if a["alert"]
        ):
            emit("buffer")
    for row, _, _ in valid:
        k = f"{row[1]:.2f},{row[2]:.2f}"
        if k not in cells or row[0] > cells[k][0]:
            cells[k] = [row[0], power(row)]
    before["cells"] = dict(sorted(cells.items(), key=lambda i: -i[1][0])[:2000])
    return bool(changes)


def briefing(p, s, state, t):
    if p.get("weekdays") and datetime.fromtimestamp(t, SAST).weekday() >= 5:
        return None
    for evening in (False, True):
        slot = state.setdefault("evening_state", {}) if evening else state
        settings = (
            dict(p, brief=p.get("evening"), brief_at=p.get("evening_at", "18:00")) if evening else p
        )
        message = schedule(settings, s, slot, t)
        if not message:
            continue
        signature = [
            s["count"],
            s["fire_weather"],
            s["assessment"],
            s["failed"],
            s["bearing"],
            s["dry_span"],
        ]
        if p.get("changes_only") and slot.get("signature") == signature:
            continue
        slot["signature"] = signature
        if evening:
            message = message.replace("Morning briefing", "Evening briefing")
        if s.get("distance") is not None:
            message += f" · {s['distance']} km {s['bearing']}"
        if s.get("smoke"):
            message += " · " + clock(s["smoke"]["start"]) + "–" + clock(s["smoke"]["end"]) + " SAST"
        return message
    return None


def delivery_allowed(p, rule, event, t):
    if (
        p.get("profile") == "off"
        or not p.get("push_enabled", True)
        or (not p.get("smoke_enabled", True) and event in SMOKE)
    ):
        return False
    return not (rule.get("start") and quiet(rule, t))


def validate_rule(item, p):
    times = [item.get(k, "00:00") for k in ("start", "end")]
    for stamp in times:
        if not isinstance(stamp, str) or len(stamp) != 5:
            raise ValueError
        datetime.strptime(stamp, "%H:%M")
    extra = item.get("backup", -1)
    if type(extra) is not int or not -1 <= extra < len(p.get("phones", [])):
        raise ValueError
    settings = {}
    if "escalate" in item:
        settings["escalate"] = checked_number(item["escalate"], 0, p.get("repeat_limit", 1))
    return {
        **settings,
        "start": times[0],
        "end": times[1],
        "backup": p["phones"][extra] if extra >= 0 else "",
    }


def checked_number(value, low, high):
    if (
        type(value) not in (int, float)
        or not isfinite(value)
        or not low <= value <= high
        or int(value) != value
    ):
        raise ValueError
    return int(value)


MESSAGES = {
    "multilevel": "Multiple wind levels aligned. Exposure unverified.",
    "aloft": "Elevated wind changed. Exposure unverified.",
    "stronger": "Wind alignment strengthened. Exposure unverified.",
    "ended": "Forecast alignment ended. Exposure unverified.",
    "pass_seen": "New satellite pass observed. Fire unconfirmed.",
    "returned": "Nearby heat reappeared. Fire unconfirmed.",
    "power_jump": "Higher pixel FRP. Fire unconfirmed.",
    "buffer": "Heat inside property buffer. Fire unconfirmed.",
    "multiple": "New heat near multiple places. Fire unconfirmed.",
    "indoor_rise": "Indoor PM2.5 rising rapidly.",
    "coarse": "Outdoor PM10 elevated.",
    "dry_period": "Personal dry period reached.",
    "degraded": "Monitoring coverage degraded.",
    "integrity": "History integrity problem.",
    "recovered": "All configured sources recovered.",
}
