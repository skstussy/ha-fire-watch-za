"""Bounded local analyses of recorded observations. No remote lookups."""

from itertools import pairwise
from statistics import mean

from .analytics import room_values
from .const import SENSORS
from .studio import episodes

ROOMS = ("indoor", "room2", "room3", "room4", "room5", "room6")


def change(a, b):
    return abs((a - b + 180) % 360 - 180)


def valid(level):
    return level[0] is not None and level[0] >= 5 and level[1] is not None


def forecast(s, t, edge):
    hours = s["outlook"][:6]
    scans = [h["levels"] for h in hours]
    usable = sum(v[0] is not None and v[1] is not None for row in scans for v in row)
    s["level_coverage"] = round(100 * usable / 18)
    turns = []
    for i in range(3):
        changes = []
        for a, b in pairwise(hours):
            u, v = a["levels"][i], b["levels"][i]
            if valid(u) and valid(v) and change(u[1], v[1]) >= 120:
                changes.append(b["time"])
        turns.append(changes)
    s["reversal"] = len(turns[0]) if s["wind_complete"] else None
    s["upper_flip"] = len(set(turns[1] + turns[2])) if usable == 18 else None
    s["next_turn"] = max(0, (turns[0][0] - t + 59) // 60) if turns[0] and s["wind_complete"] else None
    s["turns"] = turns
    pm = [h.get("pm") for h in hours]
    s["pm_delta"] = round(max(pm) - pm[0], 1) if pm and None not in pm else None
    valid_air = s["support_grade"] != "insufficient"
    src = s.get("aligned_sources", [])
    for k, level in (("supported_pixels", "supported"), ("conflicted_pixels", "conflict")):
        s[k] = (
            sum(any(v == level for _, v in item.get("profile", [])) for item in src)
            if valid_air
            else None
        )
    s["support_pairs"] = sum(r["support"] > 0 for r in s["balance"]) if valid_air else None
    if valid_air:
        edge("thin_support", s["support_pairs"] == 1)
        edge("deep_support", s["support_pairs"] >= 4)
        edge("source_mix", s["supported_pixels"] >= 3)
        edge("conflict_many", s["conflicted_pixels"] >= 2)
        if pm[0] is not None and hours[0].get("ventilation") is not None:
            edge("weak_mixing", hours[0]["ventilation"] < 2000 and pm[0] >= s["review_limit"])
    if s["wind_complete"]:
        edge("wind_gap", usable < 18)
    s["corridors"] = []
    for r in src:
        path = []
        for h in hours:
            quality = dict(r.get("profile", [])).get(h["time"])
            if not quality or quality == "unknown":
                continue
            levels = [v for v in h["levels"] if valid(v)]
            spread = max((change(a[1], b[1]) for a in levels for b in levels), default=0)
            path.append([h["time"], quality, min(85, 30 + spread / 2), len(levels)])
        if path:
            s["corridors"].append(dict(point=r["point"], path=path))
    s["changes_due"] = [b["time"] for a, b in pairwise(s["outlook"][:24]) if a["level"] != b["level"]]


def evolution(s, desk, live, t, edge):
    ok = not set(s["failed"]).intersection(SENSORS)
    s["night_count"] = (
        sum(0 <= t - r[0] <= 21600 and (r[0] // 3600 + 2) % 24 not in range(6, 18) for r, _, _ in live)
        if ok
        else None
    )
    s["anomaly_count"] = sum(bool(x.get("unusual")) for x in s["hotspots"]) if ok else None
    s["review_gap"] = len(s["split_candidates"]) if ok else None
    for k in ("heat_delta", "pass_high", "lead_power", "power_ratio"):
        s[k] = None
    for r in s["ranked"]:
        last = r["passes"][-1]
        prior = next((p for p in reversed(r["passes"][:-1]) if p["sensor"] == last["sensor"]), None)
        r["evolution"] = dict(
            pixel_delta=last["pixels"] - prior["pixels"] if prior else None,
            ratio=round(last["peak"] / prior["peak"], 2)
            if prior and prior["peak"] and last["peak"] is not None
            else None,
        )
    if ok and s["ranked"]:
        leader = s["ranked"][0]
        last = leader["passes"][-1]
        s.update(
            heat_delta=leader["evolution"]["pixel_delta"],
            power_ratio=leader["evolution"]["ratio"],
            lead_power=last["peak"],
            pass_high=last["high"],
        )
        edge("wide_pass", last["span"] >= 5)
    if ok:
        edge("case_return", bool(s["split_candidates"]))


def rooms(p, s, state, edge):
    values = []
    room_table = []
    for k in ROOMS:
        reading = s["particles"].get(k, {})
        v = reading.get("value")
        if v is None and not p.get("indoor_pm" if k == "indoor" else k):
            continue
        if v is not None:
            values.append(v)
        seq = state.get("air_history", {}).get(k, [])
        n, avg = episodes(seq, p.get("indoor_limit", 35))
        room_table.append(
            dict(
                key=k,
                value=v,
                episodes=n if len(seq) >= 2 else None,
                recovery=avg,
                ratio=round(v / s["local"], 2)
                if v is not None and s["local"] and s["local"] >= 5
                else None,
            )
        )
    s.update(
        room_table=room_table,
        rooms_live=len(values),
        rooms_missing=len(room_table) - len(values),
        room_max=max(values, default=None),
        room_min=min(values, default=None),
        room_mean=round(mean(values), 1) if values else None,
        rooms_high=sum(v >= p.get("indoor_limit", 35) for v in values) if values else None,
    )
    if s.get("local") is not None and s["rooms_high"] is not None and room_values(s, ROOMS, True):
        edge("inside_only", s["rooms_high"] > 0 and s["local"] < p.get("local_threshold", 35))
    delta = s["particles"].get("indoor", {}).get("delta")
    if delta is not None:
        edge("indoor_jump", delta >= 10)


def skill(s, state, t):
    current = t - t % 3600
    queue = state.setdefault("lead11", {})
    scores = state.setdefault("skill11", {})
    station = s.get("station", {})
    for h in s["hours"]:
        seconds = h["time"] - t
        lead = seconds // 3600
        if lead not in (1, 6, 12):
            continue
        for metric in ("humidity", "temperature", "wind", "direction", "pm"):
            if h.get(metric) is not None:
                queue.setdefault(str(h["time"]), {}).setdefault(
                    f"{metric}_{lead}", [h[metric], seconds]
                )
    for target, row in list(queue.items()):
        at = int(target)
        if at < current - 3600 or at > current + 46800:
            del queue[target]
            continue
        if at > current:
            continue
        for key, pair in list(row.items()):
            if not isinstance(pair, list):  # Nominal lead from older versions.
                del row[key]
                continue
            pred, seconds = pair
            name = key.split("_")[0]
            reading = [s.get("local_time"), s.get("local")] if name == "pm" else station.get(name)
            if (
                not reading
                or None in reading
                or not 0 <= t - reading[0] <= 3600
                or reading[0] // 3600 != at // 3600
            ):
                continue
            error = change(pred, reading[1]) if name == "direction" else reading[1] - pred
            samples = scores.setdefault(key, [])
            if not samples or at > samples[-1][0]:
                samples.append([at, round(error, 2), seconds])
            del row[key]
    s["skills"] = []
    for key, series in scores.items():
        series[:] = [x for x in series if len(x) == 3 and 0 <= t - x[0] <= 7 * 86400][-168:]
        if series:
            s["skills"].append(
                dict(
                    key=key,
                    n=len(series),
                    lead_minutes=round(mean(x[2] for x in series) / 60, 1),
                    mae=round(mean(abs(x[1]) for x in series), 1),
                    bias=None if key.startswith("direction") else round(mean(x[1] for x in series), 1),
                )
            )
    s["humidity_mae"] = next(
        (r["mae"] for r in s["skills"] if r["key"] == "humidity_6" and r["n"] >= 6), None
    )
    s["direction_pairs"] = len(state.get("scores", {}).get("direction", []))
    s["skill_coverage"] = round(s["direction_pairs"] * 100 / 168, 1)


def evaluate(p, desk, s, state, t, live, edge, emit):
    forecast(s, t, edge)
    evolution(s, desk, live, t, edge)
    rooms(p, s, state, edge)
    skill(s, state, t)
    grades = ("none", "limited", "moderate", "strong")
    previous = state.get("grade11")
    grade = s["support_grade"]
    s["shift11"] = None
    if previous in grades and grade in grades and previous != grade:
        s["shift11"] = [previous, grade, t]
        if grades.index(grade) > grades.index(previous):
            emit("grade_lift")
        state["change11"] = s["shift11"]
    state["grade11"] = grade
    s["last_shift"] = state.get("change11")
    for event, field, value in (
        ("wind_flip", "reversal", 1),
        ("aloft_flip", "upper_flip", 1),
        ("pm_shift", "pm_delta", 15),
        ("group_night", "night_count", 1),
        ("frp_surge", "power_ratio", 2),
        ("high_density", "pass_high", 10),
        ("unusual_cells", "anomaly_count", 2),
        ("many_cases", "priority_total", 5),
        ("late_watch", "latest_delay", 180),
        ("indoor_cluster", "rooms_high", 2),
        ("long_cycle", "avg_recovery", 60),
        ("room_loss", "rooms_missing", 1),
        ("humid_error", "humidity_mae", 15),
        ("sample_ready", "direction_pairs", 24),
        ("multi_pending", "pending_reviews", 3),
    ):
        if s.get(field) is not None:
            edge(event, s[field] >= value)
    if s["direction_pairs"] >= 6 and s.get("direction_mae") is not None:
        edge("poor_model", s["direction_mae"] >= 60)
    if len(state.get("scores", {}).get("pm", [])) >= 6 and s.get("pm_bias") is not None:
        edge("bias_watch", s["pm_bias"] >= 10)
    edge("capacity_watch", s["storage_free"] < 10)
    if s.get("provider_percent") is not None:
        edge("service_watch", s["provider_percent"] < 90)

    context = state.setdefault("equipment11", [])
    if (
        s.get("indoor_time")
        and s.get("indoor") is not None
        and (not context or context[-1][0] < s["indoor_time"])
    ):
        context.append(
            [
                s["indoor_time"],
                s["indoor"],
                s.get("equipment", {}).get("opening"),
                s.get("equipment", {}).get("hvac"),
                s.get("purifier"),
            ]
        )
    context[:] = [x for x in context[-288:] if 0 <= t - x[0] <= 86400]
    s["equipment_stats"] = []
    for i, name in enumerate(("opening", "hvac", "purifier"), 2):
        on = [r[1] for r in context if r[i] is True]
        off = [r[1] for r in context if r[i] is False]
        if on or off:
            s["equipment_stats"].append(
                dict(
                    name=name,
                    on=round(mean(on), 1) if on else None,
                    off=round(mean(off), 1) if off else None,
                    n=len(on),
                    m=len(off),
                )
            )
