"""Local evidence summaries. Times are UTC seconds unless grouped into SAST days."""

from collections import defaultdict
from itertools import combinations, pairwise
from statistics import mean

from .const import DAY, SENSORS
from .model import position


def episodes(seq, limit):
    """Count measured rises, excluding high readings with no known earlier baseline."""
    start = None
    count = 0
    lengths = []
    for (a, x), (b, y) in pairwise(seq):
        if not 0 < b - a <= 1800:
            start = None
        elif x < limit <= y:
            count += 1
            start = b
        elif start is not None and y < limit:
            lengths.append((b - start) / 60)
            start = None
    return count, round(mean(lengths), 1) if lengths else None


def rooms(p, s, state, t, edge):
    series = state.get("air_history", {})
    for key, field in (("indoor", "indoor_limit"), ("local", "local_threshold")):
        seq = series.get(key, [])
        n, avg = episodes(seq, p.get(field, 35))
        s[key + "_episodes"] = n if s[key] is not None and len(seq) >= 2 else None
        if key == "indoor":
            s["avg_recovery"] = avg
    base = state.get("purifier_base")
    s["cleaner_change"] = None
    if s.get("purifier") and base and s["indoor"] is not None and 900 <= t - base[0] <= 21600:
        data = [x for x in series.get("indoor", []) if x[0] >= base[0] - 1800]
        if (
            len(data) >= 2
            and data[0][0] <= base[0]
            and all(0 < b[0] - a[0] <= 1800 for a, b in pairwise(data))
        ):
            s["cleaner_change"] = round(s["indoor"] - base[1], 1)
    values = [
        v["value"]
        for k, v in s.get("particles", {}).items()
        if k in ("indoor", "room2", "room3", "room4", "room5", "room6") and v.get("value") is not None
    ]
    s["room_range"] = round(max(values) - min(values), 1) if len(values) >= 2 else None
    edge("room_diverge", s["room_range"] >= 15 if s["room_range"] is not None else None)
    edge("cleaner_review", s["cleaner_change"] >= 5 if s["cleaner_change"] is not None else None)
    edge("indoor_cycle", s["indoor_episodes"] >= 2 if s["indoor_episodes"] is not None else None)
    edge("outdoor_cycle", s["local_episodes"] >= 2 if s["local_episodes"] is not None else None)
    if s["indoor"] is not None and s["local"] is not None:
        edge(
            "air_review",
            s["indoor"] >= p.get("indoor_limit", 35)
            and s["local"] >= p.get("local_threshold", 35)
            and s.get("indoor_trend") == "rising",
        )
        edge(
            "vent_review",
            s["local"] >= p.get("local_threshold", 35) and s["indoor"] < p.get("indoor_limit", 35),
        )


def calendar(frames, p, t):
    days = defaultdict(
        lambda: dict(samples=0, inside=0, outside=0, wind=0, combined=0, paired=0, missing=0)
    )
    for f in frames:
        if len(f) < 17 or f[0] > t:
            continue
        val = days[str((f[0] + 7200) // DAY)]
        val["samples"] += 1
        val["missing"] += int(bool(f[14]) or f[16] == "insufficient")
        val["paired"] += int(f[4] is not None and f[5] is not None)
        val["outside"] += int(f[4] is not None and f[4] >= p.get("local_threshold", 35))
        val["inside"] += int(f[5] is not None and f[5] >= p.get("indoor_limit", 35))
        val["wind"] += int(f[6] is True)
        val["combined"] += int(f[16] == "strong")
    return dict(days)


def compare(s, state, t, edge):
    by_hour = defaultdict(list)
    for row in s["aligned_sources"]:
        for a, quality in row.get("profile", []):
            by_hour[a].append(quality)
    s["balance"] = [
        dict(
            at=a,
            support=k.count("supported"),
            conflict=k.count("conflict"),
            surface=k.count("possible"),
            unknown=k.count("unknown"),
        )
        for a, k in sorted(by_hour.items())
    ]
    valid = s["support_grade"] != "insufficient"
    if valid:
        edge("mixed_winds", any(v["support"] and v["conflict"] for v in s["balance"]))
        edge("several_supported", any(v["support"] >= 2 for v in s["balance"]))
    s["remaining_overlap"] = None
    if s.get("coincidence"):
        first = s["coincidence"][0]
        if first["start"] <= t < first["end"]:
            s["remaining_overlap"] = (first["end"] - t + 59) // 60
    if valid:
        edge("overlap_short", s["remaining_overlap"] is not None and 0 < s["remaining_overlap"] <= 30)
    s["verification_table"] = []
    for name, values in state.get("scores", {}).items():
        if not values:
            continue
        s["verification_table"].append(
            dict(
                metric=name,
                count=len(values),
                mae=round(mean(abs(v[1]) for v in values), 2),
                bias=None if name == "direction" else round(mean(v[1] for v in values), 2),
            )
        )
    metrics = {x["metric"]: x for x in s["verification_table"]}
    for name, key in (
        ("direction", "direction_mae"),
        ("wind", "speed_mae"),
        ("temperature", "temp_mae"),
        ("pm", "pm_bias"),
    ):
        s[key] = metrics.get(name, {}).get("bias" if name == "pm" else "mae")
    for event, name, limit in (
        ("angle_error", "direction", 45),
        ("speed_error", "wind", 10),
        ("temperature_error", "temperature", 4),
        ("particle_error", "pm", 15),
    ):
        row = metrics.get(name)
        if row and row["count"] >= 6:
            edge(event, row["mae"] >= limit)


def lifecycle(desk, s, state, t, edge, emit):
    cases = desk.get("cases", {})
    previous = state.get("active_cases", {})
    current = {}
    for c in cases.values():
        c["phase"] = (
            "archived"
            if c.get("archived")
            else "under review"
            if c.get("star")
            else "observation gap"
            if t - c["last"] > 21600
            else "multiple instruments"
            if len(c["sources"]) > 1
            else "repeated"
            if c["last"] - c["first"] >= 1800
            else "new"
        )
    records = s.pop("_all_ranked", s["ranked"])
    s["priority_total"] = sum(r["score"] >= 7 for r in records) if s["relevance"] is not None else None
    top = s["ranked"][:20]
    s["case_age"] = s["pass_total"] = s["span_km"] = s["distance_change"] = None
    s["open_reviews"] = sum(c.get("phase") == "under review" for c in cases.values())
    s["review_links"] = []
    s["split_candidates"] = []
    s["watch_distance"] = None
    s["watch_supported_km"] = None
    s["pending_reviews"] = 0
    if top:
        leader = top[0]
        s["pass_total"] = leader["count"]
        s["case_age"] = max(0, (t - leader["passes"][-1]["at"]) // 60)
        s["span_km"] = leader["passes"][-1]["span"]
        s["distance_change"] = previous.get(leader["id"], {}).get("delta")
    for x, y in combinations(top, 2):
        a, b = x["point"], y["point"]
        km = position(dict(latitude=a[1], longitude=a[2]), b)[0]
        if km <= 5 and abs(a[0] - b[0]) <= 7200:
            s["review_links"].append([x["id"], y["id"], round(km, 2)])
    s["review_links"] = s["review_links"][:12]
    if set(SENSORS).intersection(s["failed"]):
        s["pending_reviews"] = None
        return
    s["repeat_cases14"] = [x["id"] for x in records if x["count"] > 1 or x["agreement"] > 1]
    s["repeat14"] = bool(s["repeat_cases14"])
    for x in records:
        c = cases.get(x["id"], {})
        if c.get("star") and not c.get("archived"):
            s["watch_distance"] = (
                min(s["watch_distance"], x["km"]) if s["watch_distance"] is not None else x["km"]
            )
            if x.get("supported_km") is not None:
                s["watch_supported_km"] = min(
                    x["supported_km"],
                    s["watch_supported_km"] if s["watch_supported_km"] is not None else float("inf"),
                )
            received = x.get("last_received") or max(v["received"] for v in x["passes"])
            s["pending_reviews"] += int(c.get("ack_until", 0) < received)
    for x in records:
        key = x["id"]
        old = previous.get(key)
        delta = old.get("delta") if old else None
        if old and x["fresh"]:
            delta = round(x["km"] - old["km"], 2)
            if x is top[0]:
                s["distance_change"] = delta
            if delta <= -2:
                emit("shorter_range")
            if x["agreement"] > old["agreement"]:
                emit("extra_instrument")
            if x["score"] >= 7 > old["score"]:
                emit("case_priority")
        if x["fresh"] and not old and any(a["hit"] for a in s["areas"]):
            emit("zone_review")
        if any(b["at"] - a["at"] >= 10800 for a, b in pairwise(x["passes"])):
            s["split_candidates"].append(key)
        current[key] = dict(km=x["km"], score=x["score"], agreement=x["agreement"], delta=delta)
    state["active_cases"] = current
    edge("pending_review", s["pending_reviews"] > 0)
    edge("link_review", bool(s["review_links"]))
    edge("split_review", bool(s["split_candidates"]))
    edge(
        "watched_gap",
        any(c.get("star") and not c.get("archived") and t - c["last"] > 21600 for c in cases.values()),
    )
    edge(
        "pattern_review",
        any(
            h.get("unusual") and h.get("pattern") in ("regular timing", "persistent")
            for h in s["hotspots"]
        ),
    )


def evaluate(p, desk, s, state, t, edge, emit):
    rooms(p, s, state, t, edge)
    compare(s, state, t, edge)
    lifecycle(desk, s, state, t, edge, emit)
    s["disagreement_angle"] = s["outlook"][0].get("shear")
    s["storage_free"] = round(100 * (1 - min(1, s.get("storage_load", 0))), 1)
    edge("budget_low", s["storage_free"] <= 2)
    edge("archive_error", s.get("integrity_gap", False))
    edge("poor_coverage", s["history_percent"] < 75 if s.get("history_percent") is not None else None)
