"""Per-observation evidence, time-aligned revisions and quiet rule decisions."""

from .analytics import paired
from .const import SENSORS
from .insights import angle, profile

HOUR = 3600


def level(hours, bearing, disagreement):
    pairs = [profile(h, bearing) for h in hours]
    if len(pairs) != 2 or any(not a[0][2] for a in pairs):
        return "unknown"
    if disagreement or any(v and v >= 5 and match is False for row in pairs for v, _, match in row[1:]):
        return "conflict"
    if any(all(row[i][2] for row in pairs) for i in (1, 2)):
        return "supported"
    return "possible"


def aligned_sources(s, windows, t):
    """One record per live pixel, even when it aligns several times."""
    first = t - t % HOUR
    found = {}
    hours = {h["time"]: h for h in s["hours"][:6]}
    rank = {"supported": 0, "possible": 1, "conflict": 2, "unknown": 3}
    for w in windows:
        for a in range(w["start"], min(first + 5 * HOUR, w["end"] - HOUR), HOUR):
            if a not in hours or a + HOUR not in hours:
                continue
            quality = level(
                [hours[a], hours[a + HOUR]],
                w.get("exact", w["bearing"]),
                a == first and s.get("disagreement"),
            )
            key = tuple(w["point"])
            entry = found.setdefault(
                key,
                dict(
                    point=w["point"], km=w["km"], bearing=w["bearing"], level=quality, start=a, slots=[]
                ),
            )
            entry.setdefault("profile", []).append([a, quality])
            if a == first and quality == "conflict":
                entry["current_conflict"] = True
            if rank[quality] < rank[entry["level"]]:
                entry.update(level=quality, start=a)
            if a not in entry["slots"]:
                entry["slots"].append(a)
    return sorted(found.values(), key=lambda x: (rank[x["level"]], x["start"], x["km"], -x["point"][0]))


def grade(p, s, rows):
    if (
        set(SENSORS).intersection(s["failed"])
        or not s["wind_complete"]
        or (p.get("require_pm") and any(h.get("pm") is None for h in s["hours"][:6]))
    ):
        return "insufficient"
    if p.get("require_local") and s.get("local") is None:
        return "insufficient"
    if not rows:
        return "none"
    if any(x.get("current_conflict") for x in rows) or rows[0]["level"] == "conflict":
        return "conflicting"
    if rows[0]["level"] != "supported":
        return "limited"
    if (
        (s.get("local") or 0) >= p.get("local_threshold", 35)
        and rows[0]["start"] == s["outlook"][0]["time"]
        and all(
            any(
                h["time"] == rows[0]["start"] + offset
                and h.get("pm") is not None
                and h["pm"] >= p.get("threshold", 35)
                for h in s["hours"][:6]
            )
            for offset in (0, HOUR)
        )
    ):
        return "strong"
    return "moderate"


def revisions(state, s, live, windows, t, emit):
    """Only compare identical sources over overlapping, covered future hours."""
    first = t - t % HOUR
    end = first + 24 * HOUR
    stamps = [r[:4] for r, km, _ in live if 0 <= t - r[0] <= 21600 and 0.5 <= km <= 25][:64]
    if (
        s["failed"]
        or len(s["hours"]) != 24
        or any(h.get("wind") is None or h.get("direction") is None for h in s["hours"])
    ):
        return
    frame = {str(r): [] for r in stamps}
    for w in windows:
        key = str(w["point"])
        if key in frame and w["start"] + 7200 <= end:
            frame[key].append([w["start"], min(w["end"], end)])
    old = state.get("comparison", {})
    changes = state.setdefault("changes", [])
    stop = min(end, old.get("end", 0))

    def clip(rows):
        return sorted(
            [[max(first, a), min(b, stop)] for a, b in rows if min(b, stop) - max(first, a) >= 7200]
        )

    for point in stamps:
        key = str(point)
        if key not in old.get("frame", {}):
            continue
        before, after = clip(old["frame"][key]), clip(frame[key])
        if before == after:
            continue
        kind = "revised"
        if len(before) < len(after):
            kind = "added_window"
        elif len(before) > len(after):
            kind = "withdrawn_window"
        elif before[0][0] < after[0][0]:
            kind = "later_window"
        elif before[0][0] > after[0][0]:
            kind = "earlier"
        if kind in ("added_window", "withdrawn_window", "later_window"):
            emit(kind)
        changes.append(dict(time=t, point=point, kind=kind, before=before, after=after))
    state["changes"] = changes[-32:]
    state["comparison"] = dict(end=end, frame=frame)


def assess(p, s, state, live, windows, t, edge, emit):
    rows = aligned_sources(s, windows, t)
    s["aligned_sources"] = rows[:32]
    s["wind_now_conflict"] = any(x.get("current_conflict") for x in rows)
    s["_ranks9"] = rows
    quality = state.setdefault("quality", {})
    if not s["failed"] and s["wind_complete"]:
        current = {str(x["point"]): [x["level"], x["start"]] for x in rows[:32]}
        for row in rows[:32]:
            previous = quality.get(str(row["point"]))
            if previous and previous[0] != row["level"] and previous[1] == row["start"]:
                state.setdefault("changes", []).append(
                    dict(
                        time=t,
                        point=row["point"],
                        kind="support",
                        before=[],
                        after=[],
                        levels=[previous[0], row["level"]],
                    )
                )
        state["quality"] = current
    s["source_count"] = (
        len(rows) if s["wind_complete"] and not set(SENSORS).issubset(s["failed"]) else None
    )
    s["support_grade"] = grade(p, s, rows)
    supported = [x for x in rows if x["level"] == "supported"]
    distances = {tuple(r[:4]): km for r, km, _ in live}
    s["same_km"] = min(
        (distances[tuple(x["point"])] for x in supported if tuple(x["point"]) in distances),
        default=None,
    )
    s["same_unknown"] = bool(
        (p.get("require_local") and s.get("local") is None)
        or not s["wind_complete"]
        or (p.get("require_pm") and any(h.get("pm") is None for h in s["hours"][:6]))
    )
    if p.get("require_local") and (s.get("local") or 0) < p.get("local_threshold", 35):
        s["same_km"] = None
    s["next_match"] = min((x["start"] for x in supported), default=None)
    s["match_minutes"] = (
        60 * len({a + i for row in rows for a in row["slots"] for i in (0, HOUR)})
        if s["wind_complete"]
        else None
    )
    run = s.get("rooms", {}).get("indoor")
    s["indoor_minutes"] = (run["minutes"] if run["high"] else 0) if run else None
    scores = state.get("scores", {}).get("pm", [])
    s["pm_error_trend"] = None
    if len(scores) >= 6:
        diff = sum(abs(a[1]) for a in scores[-3:]) - sum(abs(a[1]) for a in scores[-6:-3])
        s["pm_error_trend"] = "increasing" if diff > 3 else "decreasing" if diff < -3 else "steady"
    if s["support_grade"] != "insufficient":
        if s.get("local") is not None and s.get("peak") is not None:
            edge("strong_support", s["support_grade"] == "strong")
        edge(
            "conflicting_levels",
            any(x["level"] == "conflict" or x.get("current_conflict", False) for x in rows),
        )
        edge("several_sources", len(rows) >= 2)
        lead = rows[0]["point"] if rows else None
        if lead and state.get("lead") and lead != state["lead"]:
            emit("lead_change")
        state["lead"] = lead
    if not p.get("require_pm") or all(h.get("pm") is not None for h in s["hours"]):
        revisions(state, s, live, windows, t, emit)
    s["changes"] = state["changes"] = [
        x for x in state.get("changes", []) if 0 <= t - x["time"] < 86400
    ][-32:]
    s["wind_coverage"] = round(
        sum(h["levels"][0][0] is not None and h["levels"][0][1] is not None for h in s["outlook"])
        * 100
        / 48
    )
    edge("coverage_drop", s["wind_coverage"] < 50)
    if paired(s) and s.get("indoor") is not None and s.get("local") is not None:
        edge(
            "indoor_outdoor",
            s["indoor"] >= p.get("indoor_limit", 35) and s["local"] >= p.get("local_threshold", 35),
        )
    for h in s["outlook"]:
        (v, a, _), *upper = h["levels"]
        h["shear"] = max(
            (
                round(angle(a, b))
                for u, b, _ in upper
                if a is not None and b is not None and min(u or 0, v or 0) >= 5
            ),
            default=None,
        )
        h["night"] = (h["time"] // HOUR + 2) % 24 not in range(6, 18)
    s["ventilation"] = s["outlook"][0]["ventilation"]
    shear = s["outlook"][0]["shear"]
    edge("wind_shear", None if shear is None else shear >= 60)
    vent = [h["ventilation"] for h in s["outlook"][:3]]
    edge("low_mixing", None if None in vent else max(vent) < 1000)
    night = [h["levels"][0][0] for h in s["outlook"][:12] if h["night"]]
    edge("night_still", any(v < 5 for v in night) if night and None not in night else None)
    if any(h.get("fresh_night") for h in s.get("hotspots", [])):
        emit("return_night")


def scheduled(rule, t):
    """An overnight shift belongs to the SAST day on which it began."""
    day, hour = divmod(t // HOUR + 2, 24)
    a, b = rule.get("from_hour", 0), rule.get("to_hour", 0)
    if a != b and (hour - a) % 24 >= (b - a) % 24:
        return False
    if a > b and hour < b:
        day -= 1
    return not rule.get("weekdays") or (day + 3) % 7 in rule["weekdays"]


def rule_distance(rule, s):
    if rule.get("watch_only"):
        return s.get("watch_supported_km" if rule.get("same") else "watch_distance")
    return s.get("same_km" if rule.get("same") else "rule_distance")


def condition(rule, s):
    """Missing evidence cannot be used as a negative baseline."""
    if rule.get("weekdays") or rule.get("from_hour", 0) != rule.get("to_hour", 0):
        if s.get("evaluated") is None:
            return None
        if not scheduled(rule, s["evaluated"]):
            return False
    if rule.get("sector"):
        heading = s.get("direction")
        if heading is None or s.get("wind") is None:
            return None
        if s["wind"] < 5 or abs((heading - rule.get("bearing", 0) + 180) % 360 - 180) > rule.get(
            "arc", 30
        ):
            return False
    if rule.get("watch_only"):
        if "watch_distance" not in s:
            return None
        if s.get("watch_distance") is None:
            return None if set(SENSORS).intersection(s["failed"]) else False
        if s["watch_distance"] > rule["km"]:
            return False
    same = rule.get("same", False)
    if same and s.get("same_unknown"):
        return None
    if same and rule.get("watch_only") and "watch_supported_km" not in s:
        return None
    distance = rule_distance(rule, s)
    if distance is None and (
        set(SENSORS).intersection(s["failed"]) or (same and not s.get("wind_complete"))
    ):
        return None
    if distance is None or distance > rule["km"]:
        return False
    checks = []
    if rule["support"] and not same:
        checks.append(None if s["assessment"] == "incomplete" else s["assessment"] == "supported")
    if rule["pm"] and rule.get("indoor") and rule.get("join") != "any" and not paired(s):
        checks.append(None)
    for field, limit in (("local", rule["pm"]), ("indoor", rule.get("indoor", 0))):
        if limit:
            checks.append(None if s.get(field) is None else s[field] >= limit)
    weather = []
    for k, limit in (("pm", rule.get("regional", 0)), ("wind", rule.get("speed", 0))):
        if limit:
            weather.append(None if s.get(k) is None else s[k] >= limit)
    if weather:
        secondary = combine(weather, rule.get("weather_join"))
        if rule.get("negate") and secondary is not None:
            secondary = not secondary
        if rule.get("complete") and (None in weather or None in checks):
            return None
        return (
            secondary
            if not checks
            else combine([combine(checks, rule.get("join")), secondary], rule.get("outer_join"))
        )
    if rule.get("complete") and None in checks:
        return None
    return combine(checks, rule.get("join")) if checks else True


def combine(checks, join):
    if join == "any":
        return True if True in checks else None if None in checks else False
    return False if False in checks else None if None in checks else True


def duration(rule, value, prev, t):
    timer = "timer_" + rule["id"]
    if value is not True:
        prev.pop(timer, None)
        return value
    if not rule.get("hold"):
        return True
    start, seen = prev.get(timer, [t, t])
    if not 0 <= t - seen <= 600:
        start = t
    prev[timer] = [start, t]
    return t - start >= rule["hold"] * 60


def baselines(state, summary, t, complete, limit, gaps=()):
    """Gate daily and seasonal changes on 24 successful hourly snapshots per SAST day."""
    day, slot = divmod((t + 7200) // 3600, 24)
    covered = {k: v for k, v in state.get("observed_hours", {}).items() if day - limit < int(k) <= day}
    if complete:
        covered[str(day)] = covered.get(str(day), 0) | (1 << slot)
    # UTC partitions straddle two SAST calendar days.
    for utc in gaps:
        for affected in (int(utc), int(utc) + 1):
            covered.pop(str(affected), None)
    state["observed_hours"] = covered

    def total(last, n):
        keys = [str(last - i) for i in range(1, n + 1)]
        if any(covered.get(k) != 2**24 - 1 for k in keys):
            return None
        return sum(summary.get(k, 0) for k in keys)

    result = []
    for size, back in ((1, 7), (7, 7), (30, 30), (90, 90), (7, 357)):
        current, prior = total(day, size), total(day - back, size)
        if current is not None and prior is not None:
            result.append(
                dict(
                    days=size,
                    back=back,
                    current=current,
                    previous=prior,
                    unusual=prior >= 5 and current >= 2 * prior,
                )
            )
    return result


def transition(rule, s, prev, t, initial=False):
    """One state machine for replay and live evaluations."""
    key = rule["id"]
    on = duration(rule, condition(rule, s), prev, t)
    if on is None:
        return "unknown"
    before = prev.get(key)
    prev[key] = on
    if not on or before is not False or initial:
        return None
    if t - prev.get("sent_" + key, -86400) < rule["cooldown"] * 60:
        return "cooldown"
    prev["sent_" + key] = t
    return "matched"


FIELDS = (
    "rule_distance",
    "same_km",
    "same_unknown",
    "failed",
    "wind_complete",
    "assessment",
    "local",
    "indoor",
    "pm",
    "wind",
    "direction",
    "watch_distance",
    "watch_supported_km",
)


def sample(state, s, t, history, days):
    if not history:
        state.pop("samples9", None)
        return
    samples = state.setdefault("samples9", [])
    row = [t, *(s.get(k) for k in FIELDS)]
    if samples and samples[-1][0] == t:
        samples.pop()
    samples.append(row)
    state["samples9"] = [x for x in samples[-900:] if 0 <= t - x[0] <= min(2, days) * 86400]
