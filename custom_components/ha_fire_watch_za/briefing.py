"""Bounded observation histories and advisory evidence. No plume or spread inference."""

from collections import defaultdict

from . import assessment, review
from .const import DAY, SENSORS

HOUR = 3600


def chronicle(case, items, cutoff):
    """Keep platform-specific summaries beyond the six-hour ranking horizon."""
    groups = defaultdict(list)
    for item in items:
        groups[(item[0][3], item[0][5])].append(item)
    saved = [row for row in case.get("sequence", []) if row["at"] >= cutoff]
    if groups:
        # A complete rolling day replaces recent batches. Preserve older passes,
        # including the batch straddling the left edge of the day.
        for (_, platform), batch in groups.items():
            for row in review.passes(batch):
                row["platform"] = platform
                old = next(
                    (
                        r
                        for r in saved
                        if r["platform"] == platform
                        and r["sensor"] == row["sensor"]
                        and abs(r["at"] - row["at"]) <= 600
                    ),
                    None,
                )
                if old:
                    if old["at"] < row["at"] and old["pixels"] >= row["pixels"]:
                        continue
                    saved.remove(old)
                saved.append(row)
    saved.sort(key=lambda r: r["at"])
    case["sequence"] = saved[-64:]
    if len(saved) > 64:
        case["sequence_partial"] = True
    case["comparison"] = None
    if saved:
        last = saved[-1]
        prev = next(
            (
                r
                for r in reversed(saved[:-1])
                if r["sensor"] == last["sensor"] and r["platform"] == last["platform"]
            ),
            None,
        )
        if prev:
            case["comparison"] = dict(
                previous=prev["at"],
                pixels=last["pixels"] - prev["pixels"],
                mw=round(last["peak"] - prev["peak"], 2)
                if None not in (last["peak"], prev["peak"])
                else None,
            )


def windows(s, sources=None, *, grade=None):
    """Every linked hour must be supported by the very same pixel."""
    if (
        (grade or s["support_grade"]) in ("insufficient", "conflicting")
        or not s["wind_complete"]
        or set(SENSORS).intersection(s["failed"])
    ):
        return None
    hours = {h["time"]: h for h in s["outlook"][:6]}
    incomplete = len(hours) < 6 or any(h.get("pm") is None for h in hours.values())
    result = []
    paths = {tuple(c["point"]): dict((p[0], p[2]) for p in c["path"]) for c in s["corridors"]}
    for source in s["aligned_sources"] if sources is None else sources:
        point = source["point"]
        spreads = paths.get(tuple(point), {})
        run = None
        for start, level in sorted(source.get("profile", [])):
            end = start + HOUR
            if level != "supported" or not all(
                a in hours and hours[a].get("pm") is not None and hours[a]["pm"] >= s["review_limit"]
                for a in (start, end)
            ):
                continue
            if not run or run["end"] != end:
                run = dict(
                    point=point,
                    km=source["km"],
                    bearing=source["bearing"],
                    start=start,
                    end=end,
                    peak=0,
                    width=None,
                )
                result.append(run)
            run["end"] = end + HOUR
            run["peak"] = max(run["peak"], hours[start]["pm"], hours[end]["pm"])
            if start in spreads:
                run["width"] = max(run["width"] or 0, spreads[start])
    if not result and incomplete:
        return None
    return sorted(result, key=lambda r: (r["start"], -r["end"], r["km"], -r["point"][0]))


def evaluate(p, desk, s, state, t, edge, emit, initial, *, sources=None, records=None):
    # Evaluate all candidates. Only window details sent to the card are bounded.
    grade = s["support_grade"]
    if (
        p.get("require_pm")
        and grade == "insufficient"
        and any(h.get("pm") is None for h in s["outlook"][:6])
    ):
        # Preserve wind, conflict and local requirements. Each candidate must
        # independently supply both particulate readings in windows().
        grade = assessment.grade(
            {**p, "require_pm": False}, s, sources if sources is not None else s["aligned_sources"]
        )
    intervals = windows(s, sources, grade=grade)
    s["joint_partial"] = any(h.get("pm") is None for h in s["outlook"][:6])
    covered = set()
    for window in intervals or ():
        covered.update(range(window["start"], window["end"], HOUR))
    s["joint_hours"] = sorted(covered) if intervals is not None else None
    s["joint_windows"] = intervals[:32] if intervals is not None else None
    s["joint_pixels"] = len({tuple(i["point"]) for i in intervals}) if intervals is not None else None
    s["joint_minutes"] = max(0, (intervals[0]["start"] - t) // 60) if intervals else None
    edge(
        "joint_start", bool(intervals and intervals[0]["start"] <= t) if intervals is not None else None
    )
    s["room_difference"] = (
        round(s["room_max"] - s["local"], 1) if None not in (s["room_max"], s["local"]) else None
    )
    ready = s["room_difference"] is not None
    edge(
        "room_contrast",
        s["room_difference"] >= 10 and s["room_max"] >= p.get("indoor_limit", 35) if ready else None,
    )
    for h in s["hotspots"]:
        days = sum(1 for n in h.get("weekday", []) if n)
        h["suggestion"] = (
            "recurring" if days >= 3 and h.get("classification", "unknown") == "unknown" else None
        )
    known = not set(SENSORS).intersection(s["failed"])
    cases = desk.get("cases", {})
    s["observation_gaps"] = sum(t - c["last"] > 6 * HOUR for c in cases.values()) if known else None
    s["delayed_batches"] = (
        sum(
            r["received"] - r["at"] > 3 * HOUR
            for c in cases.values()
            for r in c.get("sequence", [])
            if t - DAY <= r["at"] <= t
        )
        if known
        else None
    )
    # One escalation per qualifying episode. Missing evidence, acknowledgement,
    # a gap in sampling or loss of support breaks the continuous hold.
    clocks = state["held_clocks13"] = {
        k: v for k, v in state.get("held_clocks13", {}).items() if k in cases and 0 <= t - v <= DAY
    }
    pending = state.get("sustained12", {})
    active = {}
    due = []
    for item in s["ranked"] if records is None else records:
        cid = item["id"]
        c = cases.get(cid, {})
        if (
            not known
            or not s["wind_complete"]
            or s["support_grade"] in ("insufficient", "conflicting")
            or not c.get("star")
            or c.get("archived")
            or item["score"] < 7
            or item.get("supported_km") is None
            or c.get("ack_until", 0) >= item.get("last_received", 0)
        ):
            continue
        old = pending.get(cid, {})
        since = t if initial or not 0 <= t - old.get("seen", t) <= 600 else old.get("since", t)
        sent = old.get("sent", False)
        if not sent and t - since >= 900 and not initial:
            if t - clocks.get(cid, -DAY) >= (c.get("delay") or p.get("cooldown", 60)) * 60:
                due.append(cid)
                clocks[cid] = t
                sent = True
        active[cid] = dict(since=since, seen=t, sent=sent)
    state["sustained12"] = active
    s["held_reviews"] = (
        sum(r["sent"] for r in active.values())
        if known and s["wind_complete"] and s["support_grade"] not in ("insufficient", "conflicting")
        else None
    )
    if due:
        emit("review_held")
