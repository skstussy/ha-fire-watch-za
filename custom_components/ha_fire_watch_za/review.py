"""Property-specific observation review. No ignition, plume or spread model."""

import itertools
from collections import defaultdict
from datetime import datetime
from hashlib import sha256
from statistics import median

from . import assessment
from .analytics import paired, power
from .const import DAY, SENSORS
from .model import SAST, position

HOUR = 3600


def confidence(r):
    return r[4] >= 80 if r[3] == "MODIS" else r[4] == "high"


def passes(items):
    """Split by instrument and ten-minute span, retaining observed span rather than area."""
    grouped = defaultdict(list)
    for r, _, _ in sorted(items, key=lambda i: i[0][0]):
        batches = grouped[r[3]]
        if not batches or r[0] - batches[-1][0][0] > 600:
            batches.append([])
        batches[-1].append(r)
    result = []
    for sensor, batches in grouped.items():
        for rows in batches:
            first = rows[0]
            lat = [r[1] for r in rows]
            lon = [r[2] for r in rows]
            span = position(dict(latitude=min(lat), longitude=min(lon)), [0, max(lat), max(lon)])[0]
            result.append(
                dict(
                    at=first[0],
                    received=max(r[7] for r in rows),
                    sensor=sensor,
                    pixels=len(rows),
                    total_mw=round(sum(power(r) for r in rows), 2)
                    if all(power(r) is not None for r in rows)
                    else None,
                    high=sum(map(confidence, rows)),
                    span=round(span, 2),
                    peak=max((power(r) for r in rows if power(r) is not None), default=None),
                )
            )
    return sorted(result, key=lambda p: p["at"])


def rank(p, s, state, live, t, fresh):
    """Use existing stable group identities. Score only observations eligible for this property."""
    associations = state.get("members", {})
    by_case = defaultdict(list)
    aligned = {tuple(r["point"]): r for r in s.pop("_ranks9", s["aligned_sources"])}
    for item in live:
        r = item[0]
        if not 0 <= t - r[0] <= 21600:
            continue
        digest = sha256(str(r[:4]).encode()).hexdigest()
        by_case[associations.get(digest[:16], digest[:10])].append(item)
    result = []
    for key, items in by_case.items():
        memo = s.get("_cache14", {}).setdefault("passes14", {})
        signature = tuple(id(item[0]) for item in items)
        if signature not in memo:
            if len(memo) >= 512:
                memo.clear()
            memo[signature] = passes(items)
        rows = memo[signature]
        latest = rows[-1]
        previous = next((a for a in reversed(rows[:-1]) if a["sensor"] == latest["sensor"]), None)
        trend = None
        if previous:
            trend = (
                "more"
                if latest["pixels"] > previous["pixels"]
                else "fewer"
                if latest["pixels"] < previous["pixels"]
                else "unchanged"
            )
        nearest = min(items, key=lambda v: v[1])
        agreement = len({a["sensor"] for a in rows if latest["at"] - a["at"] <= 7200})
        matches = [aligned[tuple(r[:4])] for r, _, _ in items if tuple(r[:4]) in aligned]
        conflict = any(v.get("current_conflict") for v in matches)
        support = (
            any(v["level"] == "supported" for v in matches)
            and not conflict
            and s["support_grade"] != "insufficient"
            and not (p.get("require_local") and (s["local"] or 0) < p.get("local_threshold", 35))
        )
        reasons = dict(
            proximity=3 if nearest[1] <= 5 else 2 if nearest[1] <= 15 else 1,
            recent=int(t - latest["at"] <= 7200),
            high=int(bool(latest["high"])),
            multiple=int(agreement > 1),
            wind=2 * int(support),
            particles=int(support and (s["local"] or 0) >= p.get("local_threshold", 35)),
        )
        result.append(
            dict(
                id=key,
                point=nearest[0][:4],
                supported_km=min(
                    (
                        km
                        for r, km, _ in items
                        if aligned.get(tuple(r[:4]), {}).get("level") == "supported"
                    ),
                    default=None,
                )
                if support
                else None,
                km=round(nearest[1], 2),
                score=sum(reasons.values()),
                reasons=reasons,
                trend=trend,
                agreement=agreement,
                conflict=conflict,
                passes=rows[-16:],
                count=len(rows),
                last_received=max(v["received"] for v in rows),
                fresh=any(tuple(r[:4]) in fresh for r, _, _ in items),
            )
        )
    return sorted(result, key=lambda a: (-a["score"], a["km"], a["id"]))


def windows(s, t):
    """Two adjacent supported hours, same pixel, elevated regional particles in both hours."""
    result = []
    for h in s["outlook"][:24]:
        if (
            h["level"] != "supported"
            or not h.get("point")
            or h.get("pm") is None
            or h["pm"] < s["review_limit"]
        ):
            continue
        if result and result[-1]["end"] == h["time"] and result[-1]["point"] == h["point"]:
            result[-1]["end"] += HOUR
        else:
            result.append(dict(start=h["time"], end=h["time"] + HOUR, point=h["point"]))
    return [r for r in result if r["end"] - r["start"] >= 7200 and r["end"] > t]


def overlap(p, s, state, live, t):
    """Retain the final hour only with the original source and fresh supporting inputs."""
    last = state.pop("overlap_tail", None)
    if (
        s["support_grade"] == "insufficient"
        or s["same_unknown"]
        or (p.get("require_local") and (s["local"] or 0) < p.get("local_threshold", 35))
    ):
        return []
    result = windows(s, t)
    current = t - t % HOUR
    hour = next((x for x in s["hours"] if x["time"] == current), None)
    if (
        last
        and hour
        and last["end"] == current + HOUR
        and last["hour"]["time"] == current - HOUR
        and not any(x["start"] <= t for x in result)
    ):
        bearing = next(
            (
                angle
                for r, km, angle in live
                if r[:4] == last["point"] and 0 <= t - r[0] <= 21600 and 0.5 <= km <= 25
            ),
            None,
        )
        if (
            bearing is not None
            and min((x.get("pm") or 0) for x in (last["hour"], hour)) >= s["review_limit"]
            and assessment.level([last["hour"], hour], bearing, s.get("disagreement")) == "supported"
        ):
            state["overlap_tail"] = last
            result.insert(0, {k: v for k, v in last.items() if k != "hour"})
            return result
    if hour and result and result[0]["start"] <= t:
        state["overlap_tail"] = dict(result[0], hour=hour)
    return result


def household(s, state, p, t):
    """Find threshold crossings in continuous readings. Never infer origin."""
    crossings = {}
    completed = None
    for field, limit in (("local", "local_threshold"), ("indoor", "indoor_limit")):
        seq = state.get("air_history", {}).get(field, [])
        if s.get(field) is None or not seq:
            continue
        for (a, x), (b, y) in itertools.pairwise(seq):
            if b - a > 1800:
                crossings.pop(field, None)
                continue
            if x < p.get(limit, 35) <= y:
                crossings[field] = [b, None]
            if field in crossings and x >= p.get(limit, 35) > y:
                crossings[field][1] = b
                if field == "indoor":
                    completed = (b - crossings[field][0]) // 60
    a, b = crossings.get("local"), crossings.get("indoor")
    s["air_lag"] = (b[0] - a[0]) // 60 if a and b and 0 < b[0] - a[0] <= 3 * HOUR else None
    s["air_recovery"] = completed
    s["air_ratio"] = (
        round(s["indoor"] / s["local"], 2)
        if paired(s) and s["indoor"] is not None and s["local"]
        else None
    )


def calibration(s, state, t, days):
    """Freeze lead-specific forecasts, retain one verified PM reading per target and lead."""
    hour = t - t % HOUR
    pending = state.setdefault("predictions", {})
    for h in s["hours"]:
        lead = (h["time"] - t) // HOUR
        if lead in (1, 6, 12) and h.get("pm") is not None:
            d = h.get("direction")
            pending.setdefault(
                f"{h['time']}/{lead}", [h["pm"], None if d is None else int((d + 45) % 360 // 90)]
            )
    history = state.setdefault("verification", [])
    old_size = len(history)
    if s["local"] is not None and s.get("local_time") and 0 <= t - s["local_time"] <= 1800:
        target = s["local_time"] // HOUR * HOUR
        for lead in (1, 6, 12):
            pair = pending.pop(f"{target}/{lead}", None)
            if pair:
                season = (datetime.fromtimestamp(target, SAST).month % 12) // 3
                history.append([target, lead, pair[1], season, round(s["local"] - pair[0], 2)])
    state["predictions"] = {
        k: v for k, v in pending.items() if hour - HOUR <= int(k.split("/")[0]) <= hour + 13 * HOUR
    }
    if (
        old_size == len(history)
        and "calibration13" in state
        and (not history or (history[0][0] >= t - min(days, 90) * DAY and history[-1][0] <= t))
    ):
        s.update(verification_count=len(history), calibration=state["calibration13"])
        return
    state["verification"] = history = [x for x in history if 0 <= t - x[0] <= min(days, 90) * DAY][
        -6480:
    ]
    groups = defaultdict(list)
    for _, lead, d, season, e in history:
        for group in (
            f"+{lead} h",
            ("Summer", "Autumn", "Winter", "Spring")[season],
            ("N", "E", "S", "W")[d] if d is not None else "Unknown",
        ):
            groups[group].append(e)
    s["verification_count"] = len(history)
    state["calibration13"] = s["calibration"] = [
        dict(key=k, n=len(v), mae=round(sum(map(abs, v)) / len(v), 2), bias=round(sum(v) / len(v), 2))
        for k, v in sorted(groups.items())
    ]


def latency(items, t):
    result = []
    sources = defaultdict(dict)
    for r, _, _ in items:
        if not 0 <= t - r[0] <= 7 * DAY or len(r) < 8 or r[7] < r[0] or r[7] > t:
            continue
        seen = sources[r[3]]
        seen[r[0]] = min(seen.get(r[0], r[7]), r[7])
    for key in SENSORS:
        rows = sorted(sources[key].items(), reverse=True)
        distinct = []
        for a, b in rows:
            if not distinct or distinct[-1][0] - a > 600:
                distinct.append((a, b))
        intervals = [(a[0] - b[0]) / 60 for a, b in itertools.pairwise(distinct)]
        result.append(
            dict(
                name=key,
                n=len(distinct),
                last=rows[0][0] if rows else None,
                delay=(rows[0][1] - rows[0][0]) // 60 if rows else None,
                interval=round(median(intervals)) if intervals else None,
            )
        )
    return result


def evaluate(p, s, state, items, live, fresh, t, days, edge, emit):
    records = rank(p, s, state, live, t, fresh)
    s["_all_ranked"] = records
    s["ranked"] = records[:20]
    top = records[0] if records else {}
    score = top.get("score", 0)
    available = not set(SENSORS).intersection(s["failed"])
    s["relevance"] = (
        ("priority" if score >= 7 else "elevated" if score >= 5 else "review" if records else "none")
        if available
        else None
    )
    s["relevant_count"] = sum(v["score"] >= 5 for v in records) if available else None
    s["relevant_km"] = (
        min((v["km"] for v in records if v["score"] >= 5), default=None) if available else None
    )
    s["pixel_change"] = top.get("trend")
    s["instrument_count"] = top.get("agreement") if available else None
    cache = s.pop("_cache14", {})
    if not cache.get("checked", t + 1) <= t < cache.get("expiry", 0):
        expiry = min(
            (
                stamp
                for r, _, _ in items
                if len(r) >= 8
                for stamp in (r[7], r[0] + 7 * DAY + 1)
                if stamp > t
            ),
            default=t + DAY,
        )
        cache.update(checked=t, expiry=expiry, stats=latency(items, t))
    s["pass_stats"] = cache["stats"]
    s["latest_delay"] = max(
        (x for x in s["pass_stats"] if x["n"]), key=lambda x: x["last"], default={}
    ).get("delay")
    s["wind_now"] = s["outlook"][0]["level"]
    if s.get("wind_now_conflict"):
        s["wind_now"] = "conflict"
    if not available:
        s["wind_now"] = "unknown"
    s["review_limit"] = p["threshold"]
    s["coincidence"] = overlap(p, s, state, live, t)
    first = next(iter(s["coincidence"]), {})
    start = s["coincidence_at"] = first.get("start")
    s["coincidence_length"] = (first["end"] - start) // 60 if start else None
    turns = [h.get("turn") for h in s["outlook"][1:6]]
    s["turn_max"] = max(turns) if None not in turns else None
    household(s, state, p, t)
    calibration(s, state, t, days)
    for h in s.get("hotspots", []):
        frequent = h.get("recent7", 0) >= 3 and h.get("prior7", 0) >= 3 and h["days"] >= 5
        hours = h.get("hours", [])
        clustered = bool(
            hours
            and sum(hours)
            and max(sum((hours + hours)[i : i + 3]) for i in range(24)) >= 0.75 * sum(hours)
        )
        h["pattern"] = (
            "regular timing" if frequent and clustered else "persistent" if frequent else "recurring"
        )
    previous = state.get("review", {})
    timers = state["case_sent"] = {
        k: v for k, v in state.get("case_sent", {}).items() if 0 <= t - v < 86400
    }
    comparable = s["support_grade"] != "insufficient" and (
        s["local"] is not None or (not p.get("local_pm") and not state.get("local_seen"))
    )
    if s["local"] is not None:
        state["local_seen"] = True
    s["escalations"] = []
    if available:
        for r in records:
            prev = previous.get(r["id"])
            if not prev:
                continue
            why = []
            if r["fresh"] and prev["km"] - r["km"] >= 1:
                why.append("closer")
            if p.get("smoke_enabled", True) and r["reasons"]["wind"] and prev["wind"] == 0:
                why.append("wind")
            if p.get("smoke_enabled", True) and r["reasons"]["particles"] and prev["particles"] == 0:
                why.append("particles")
            if (
                why
                and t - timers.get(r["id"], -86400)
                >= s.get("_case_delay", {}).get(r["id"], p["cooldown"]) * 60
            ):
                timers[r["id"]] = t
                s["escalations"].append(dict(id=r["id"], why=why, km=r["km"]))
                emit("case_escalation")
            if r["fresh"] and any(
                not any(
                    src == part["sensor"] and abs(at - part["at"]) <= 600
                    for src, at in prev.get("pass_keys", [])
                )
                and any(q[3] == part["sensor"] and 0 <= q[0] - part["at"] <= 600 for q in fresh)
                for part in r["passes"]
            ):
                emit("new_pass")
            if comparable and prev.get("score") is not None and r["score"] > prev["score"]:
                emit("rank_up")
            if r["fresh"] and r["trend"] == "more":
                emit("pixel_rise")
            if r["fresh"] and r["passes"][-1]["span"] > prev["span"] + 1:
                emit("span_change")
        state["review"] = {
            r["id"]: dict(
                km=r["km"],
                score=r["score"] if comparable else previous.get(r["id"], {}).get("score"),
                pass_keys=[[v["sensor"], v["at"]] for v in r["passes"]],
                count=r["count"],
                span=r["passes"][-1]["span"],
                wind=r["reasons"]["wind"]
                if s["support_grade"] != "insufficient"
                else previous.get(r["id"], {}).get("wind"),
                particles=r["reasons"]["particles"]
                if s["local"] is not None and s["support_grade"] != "insufficient"
                else previous.get(r["id"], {}).get("particles"),
            )
            for r in records
        }
        if comparable:
            edge("priority_rank", score >= 7)
        edge("cross_pass", any(r["agreement"] > 1 for r in records))
        if comparable:
            edge("near_rank", s["relevant_km"] is not None and s["relevant_km"] <= 5)
        edge(
            "persistent_pattern",
            any(h["pattern"] != "recurring" for h in s.get("hotspots", [])),
        )
    if s["wind_now"] != "unknown":
        edge("conflict_now", s["wind_now"] == "conflict")
    if s["support_grade"] != "insufficient" and all(h["pm"] is not None for h in s["outlook"][:6]):
        edge("coincide_soon", bool(start and t < start <= t + HOUR))
        edge("coincide_now", bool(start and start <= t))
        edge("long_window", bool(start and s["coincidence_length"] >= 180))
    edge("turn_watch", s["turn_max"] >= 60 if s["turn_max"] is not None else None)
    if paired(s) and s["local"] is not None and s["indoor"] is not None:
        edge("paired_rise", s["air_lag"] is not None)
        edge(
            "indoor_still",
            s["local"] < p.get("local_threshold", 35) and (s["indoor_minutes"] or 0) >= 60,
        )
    edge(
        "ratio_watch",
        s["air_ratio"] >= 2 and s["indoor"] >= p.get("indoor_limit", 35)
        if s["air_ratio"] is not None
        else None,
    )
    edge("delay_watch", s["latest_delay"] >= 120 if s["latest_delay"] is not None else None)
    edge("history_watch", s["history_percent"] < 90 if s.get("history_percent") is not None else None)
    edge("limit_watch", s.get("storage_load", 0) >= 0.95)
