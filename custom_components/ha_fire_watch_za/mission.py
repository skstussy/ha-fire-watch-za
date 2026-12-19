"""Local evidence for the command centre. All stored timelines are bounded."""

from collections import defaultdict
from itertools import pairwise
from math import ceil
from statistics import median

from . import assessment
from .const import DAY
from .model import quiet

HOUR = 3600


def scorecard(p, s, state, t):
    """Rate first-captured regional forecasts against one fresh outdoor sample per target hour."""
    hour = t - t % HOUR
    pending = state.setdefault("pending13", {})
    history = state.setdefault("scores13", [])
    for h in s["hours"][:14]:
        target = h["time"]
        lead = (target - t) // HOUR
        if lead not in (1, 6, 12) or h.get("pm") is None:
            continue
        pending.setdefault(f"{target}/{lead}", [target, lead, h["pm"], target - t])
    for key, (target, lead, pred, seconds) in list(pending.items()):
        if target > hour + 13 * HOUR or target < hour - 7 * DAY:
            del pending[key]
            continue
        if target > hour:
            continue
        at = s.get("local_time")
        real = s.get("local")
        if target == hour and (
            at is None or real is None or not 0 <= t - at <= 1800 or at // HOUR != target // HOUR
        ):
            continue
        history.append([target, lead, pred, real if target == hour else None, seconds])
        del pending[key]
    state["scores13"] = history = [x for x in history if 0 <= t - x[0] < 7 * DAY][-504:]
    counts = defaultdict(lambda: [0, 0, 0, 0, 0])
    for _, lead, pred, real, _seconds in history:
        alarm = pred >= p.get("threshold", 35)
        high = real is not None and real >= p.get("local_threshold", 35)
        index = 4 if real is None else 0 if high and alarm else 1 if high else 2 if alarm else 3
        counts[lead][index] += 1
    s["forecast_checks"] = [
        dict(lead=i, hits=a, misses=b, false=c, below=d, missing=e)
        for i in (1, 6, 12)
        for a, b, c, d, e in [counts[i]]
    ]
    n = len(history)
    s["verification_coverage"] = (
        round(100 * (n - sum(r[4] for r in counts.values())) / n, 1) if n else None
    )


def exposure(s, sources, t):
    """Rank by support, proximity, recency and lead. Points are for review, never probabilities."""
    rank = []
    intervals = s["joint_windows"]
    current = next((r for r in intervals or [] if r["start"] <= t < r["end"]), None)
    s["window_left"] = ceil((current["end"] - t) / 60) if current else None
    s["source_range"] = (
        min((r["km"] for r in sources if r["level"] == "supported"), default=None)
        if s["support_grade"] not in ("insufficient", "conflicting")
        else None
    )
    for item in sources:
        a = item["start"]
        age = t - item["point"][0]
        level = "conflict" if item.get("current_conflict") else item["level"]
        parts = [
            {"supported": 4, "possible": 2}.get(level, 0),
            2 if item["km"] <= 10 else int(item["km"] <= 25),
            int(age <= 7200),
            int(a <= t + 7200),
        ]
        rank.append(
            dict(point=item["point"], km=item["km"], at=a, level=level, parts=parts, score=sum(parts))
        )
    ranked19 = sorted(
        rank, key=lambda r: (r["level"] != "supported", -r["score"], r["km"], -r["point"][0])
    )
    s["contributors"] = ranked19[:12]
    # Keep a separate index for following a pin outside the ranking.
    s["reserve19"] = ranked19[12:256]
    s["more19"] = len(ranked19) > 256
    by = s.pop("_by17", {})
    for source in ranked19[:256]:
        source["mask17"] = by.get(tuple(source["point"][:4]))
    s["reversal_time"] = next(
        (a for a in (s.get("turns") or [[]])[0] if a >= t and s["wind_complete"]), None
    )
    s["wind_agreement"] = None
    s["wind_spread"] = None
    for hour in s["outlook"][:24]:
        winds = [d for v, d, *_ in hour["levels"] if d is not None and v is not None and v >= 5]
        if len(winds) < 2:
            hour.update(spread=None, agreement=None)
            continue
        errors = [abs((a - b + 180) % 360 - 180) for i, a in enumerate(winds) for b in winds[i + 1 :]]
        hour.update(
            spread=round(max(errors), 1),
            agreement=round(100 * sum(e <= 30 for e in errors) / len(errors)),
        )
    if s["outlook"]:
        s["wind_agreement"] = s["outlook"][0]["agreement"]
        s["wind_spread"] = s["outlook"][0]["spread"]


def investigations(desk, s, t, days, records):
    cases = desk.get("cases", {})
    lookup = {r["id"]: r for r in records}
    s["gap_cases14"] = []
    s["oldest_gap"] = None
    for key, c in cases.items():
        seq = c.get("sequence", [])
        latest = seq[-1] if seq else {}
        row = lookup.get(key, {})
        status = c.get("status", "unknown")
        step = [
            status,
            len(c.get("sources", [])),
            latest.get("at"),
            row.get("supported_km") is not None if row and status != "interrupted" else None,
            row.get("score"),
        ]
        log = c.setdefault("milestones", [])
        if not log or log[-1][1:] != step:
            log.append([t, *step])
        c["milestones"] = [r for r in log[-48:] if t - days * DAY <= r[0] <= t]
        if t - c["last"] > 6 * HOUR and status != "interrupted":
            s["gap_cases14"].append(key)
            s["oldest_gap"] = max(s["oldest_gap"] or 0, (t - c["last"]) // 60)
    leader = s["ranked"][0] if s["ranked"] else {}
    primary = cases.get(leader.get("id"), {})
    s["activity_delta"] = (primary.get("comparison") or {}).get("mw")
    s["evidence_count"] = leader.get("agreement") if s.get("relevance") is not None else None
    suggestions = []
    for a, b, km in s.get("review_links", []):
        x, y = lookup[a], lookup[b]
        minutes = abs(x["point"][0] - y["point"][0]) // 60
        same = x["point"][3] == y["point"][3]
        prior = bool(
            {v["platform"] for v in cases.get(a, {}).get("sequence", [])}
            & {v["platform"] for v in cases.get(b, {}).get("sequence", [])}
        )
        if minutes <= 60 and km <= (2 if same else 3) and (prior or not same):
            suggestions.append(dict(a=a, b=b, km=km, minutes=minutes, same=same, prior=prior))
    s["merge_review"] = suggestions
    s["split_review"] = []
    for r in s["ranked"]:
        for x, y in pairwise(r.get("passes", [])):
            if y["at"] - x["at"] >= 10800:
                s["split_review"].append(
                    dict(
                        id=r["id"],
                        gap=(y["at"] - x["at"]) // 60,
                        at=y["at"],
                        same=x["sensor"] == y["sensor"],
                    )
                )
                break
    for h in s.get("hotspots", []):
        hours = h.get("hours", [])
        seasons = h.get("seasons", [])
        h["fingerprint"] = dict(
            hour=hours.index(max(hours)) if any(hours) else None,
            season=seasons.index(max(seasons)) if any(seasons) else None,
            shift=h.get("recent7", 0) - h.get("prior7", 0),
        )


def rooms(s, state, t):
    history = state.get("air_history", {})
    for row in s.get("room_table", []):
        seq = history.get(row["key"], [])
        recent = [v for at, v in seq if 0 <= t - at <= 1800]
        row["delta30"] = (
            round(recent[-1] - recent[0], 1) if row["value"] is not None and len(recent) > 1 else None
        )
        row["trace"] = recent[-12:]
    s["paired_ratio"] = s.get("air_ratio") if s.get("local") is not None and s["local"] >= 5 else None
    recoveries = [r["recovery"] for r in s.get("room_table", []) if r.get("recovery") is not None]
    s["recovery_minutes"] = round(median(recoveries), 1) if recoveries else None
    observations = state.setdefault("clean13", [])
    reading = s.get("indoor")
    at = s.get("indoor_time")
    if (
        s.get("purifier") is not None
        and reading is not None
        and at is not None
        and 0 <= t - at <= 1800
        and (not observations or at - observations[-1][0] >= 300)
    ):
        observations.append([at, reading, bool(s["purifier"])])
    state["clean13"] = observations = [r for r in observations if 0 <= t - r[0] <= 6 * HOUR][-73:]
    changes = [[], []]
    for left, right in pairwise(observations):
        if left[2] == right[2] and 300 <= right[0] - left[0] <= 420:
            changes[int(left[2])].append(right[1] - left[1])
    s["clean_comparison"] = [
        [len(x), round(sum(x) / len(x), 1) if len(x) >= 3 else None] for x in changes
    ]


def archive(desk, s, t):
    """Freeze membership known at capture. Limit per-frame storage; never infer missing rows."""
    validity = {h["time"]: h.get("level", "unknown") for h in s.get("outlook", [])}
    membership = {}
    truncated = False
    remaining = 256
    for item in s.get("ranked", []):
        c = desk.get("cases", {}).get(item["id"], {})
        points = [r[:4] for r in c.get("passes", []) if 0 <= t - r[0] <= 6 * HOUR]
        truncated |= len(points) > remaining or bool(c.get("partial"))
        membership[item["id"]] = points[-remaining:] if remaining else []
        remaining -= len(membership[item["id"]])
    return dict(
        members=membership,
        partial=truncated or s.get("case_total", 0) > len(membership),
        forecast=[
            [
                h["time"],
                h.get("pm"),
                h.get("wind"),
                h.get("direction"),
                validity.get(h["time"], h.get("level", "unknown")),
            ]
            for h in s["hours"][:24]
        ],
        masks17=[[c["point"][:6], c["mask17"]] for c in s.get("contributors", []) if c.get("mask17")],
        profiles19=[
            [h["time"], [list(pair[:2]) for pair in h.get("levels", [])]]
            for h in s.get("outlook", [])[:24]
        ],
        provenance=dict(
            source="Open-Meteo",
            captured=t,
            issued=s.get("weather_issue"),
            hours=min(len(s["hours"]), 24),
        ),
    )


def explain(rule, s, t, p, status):
    """Summarise the inputs used by the actual transition, without duplicating its logic."""
    km = assessment.rule_distance(rule, s)
    return dict(
        time=t,
        km=km,
        limit=rule["km"],
        schedule=assessment.scheduled(rule, t),
        wind=s.get("assessment"),
        local=s.get("local"),
        regional=s.get("pm"),
        indoor=s.get("indoor"),
        criteria=assessment.condition(rule, s),
        quiet=quiet(p, t),
        result=status or "hold or unchanged",
    )


def evaluate(p, desk, s, state, t, days, sources, records):
    scorecard(p, s, state, t)
    exposure(s, sources, t)
    investigations(desk, s, t, days, records)
    rooms(s, state, t)
