"""Evidence, cases and preferences. All times are UTC seconds unless labelled SAST."""

import itertools
from collections import defaultdict
from datetime import datetime
from hashlib import sha256
from math import floor

from . import assessment, briefing, flows14, horizon, mission, observatory, review, studio
from .analytics import paired, power
from .const import DAY, SENSORS
from .insights import checked_number, profile
from .intelligence import boundary_distance
from .model import SAST, clock, outlook_windows, position, quiet
from .operations import repeated_cells

SIGNALS = {
    "joint_start": "Supported wind and elevated forecast PM2.5 coincide, exposure unverified",
    "review_held": "Followed priority case supported for 15 minutes, fire unconfirmed",
    "room_contrast": "Elevated indoor PM2.5 exceeds outdoor reading by at least 10",
    "wind_flip": "Opposing surface winds within six hours",
    "aloft_flip": "Upper wind reversal within six hours",
    "thin_support": "Only one supported alignment pair",
    "deep_support": "Four supported alignment pairs",
    "source_mix": "Three potential smoke sources aligned",
    "conflict_many": "Two conflicting source assessments",
    "weak_mixing": "Low ventilation with elevated particles",
    "wind_gap": "Missing upper wind within six hours",
    "pm_shift": "Regional particles rise by fifteen",
    "grade_lift": "Smoke support strengthened",
    "group_night": "Nighttime heat observation near property",
    "case_return": "Repeated activity after an observation gap",
    "frp_surge": "Comparable peak power doubled",
    "wide_pass": "Observed pixel span exceeds five kilometres",
    "high_density": "Ten high confidence pixels in leading pass",
    "unusual_cells": "Multiple unusual recurring sources",
    "many_cases": "Five priority investigations",
    "late_watch": "Receipt delay exceeds three hours",
    "indoor_cluster": "Two rooms above the particle limit",
    "inside_only": "Indoor elevation while outdoor level lower",
    "indoor_jump": "Indoor particles increase by ten",
    "long_cycle": "Average indoor recovery exceeds one hour",
    "room_loss": "Configured room measurement missing",
    "humid_error": "Mean humidity error reaches fifteen points",
    "bias_watch": "Regional particles underestimated locally",
    "poor_model": "Direction error above sixty degrees",
    "sample_ready": "One day of direction comparisons collected",
    "capacity_watch": "Less than ten percent observation capacity",
    "service_watch": "Provider success below ninety percent",
    "multi_pending": "Three watched cases need review",
    "room_diverge": "Room particle spread reached 15",
    "cleaner_review": "Indoor particles rose during purifier operation",
    "indoor_cycle": "Repeated indoor elevations within six hours",
    "outdoor_cycle": "Repeated outdoor elevations within six hours",
    "air_review": "Indoor particles rising with elevated outdoor readings",
    "vent_review": "Outdoor particles elevated while inside is lower",
    "mixed_winds": "Different pixels have conflicting wind support",
    "several_supported": "Multiple pixels have simultaneous wind support",
    "overlap_short": "Last thirty minutes of forecast overlap",
    "angle_error": "Mean wind direction error reached 45 degrees",
    "speed_error": "Mean wind speed error reached 10 km/h",
    "temperature_error": "Mean temperature error reached four degrees",
    "particle_error": "Mean PM2.5 error reached 15",
    "shorter_range": "Fresh observation at least two kilometres closer",
    "extra_instrument": "Investigation gained another instrument",
    "case_priority": "New evidence raised a case to priority",
    "zone_review": "New investigation during a zone hit",
    "pending_review": "Watched investigation needs acknowledgement",
    "link_review": "Nearby investigations for comparison",
    "split_review": "Three-hour gap within an investigation",
    "watched_gap": "No recent observations for watched case",
    "pattern_review": "Persistent source observed at unusual hour",
    "budget_low": "Two percent observation capacity remaining",
    "archive_error": "History integrity gap detected",
    "poor_coverage": "Fewer than eighteen hours monitored",
    "rank_up": "Property review score increased",
    "priority_rank": "Priority observation for review",
    "cross_pass": "Multiple instruments within two hours",
    "near_rank": "Relevant heat within five kilometres",
    "persistent_pattern": "Recurring activity across two weeks",
    "case_escalation": "New evidence for an investigation",
    "new_pass": "Additional pass on an investigation",
    "pixel_rise": "More pixels on a comparable pass",
    "span_change": "Observed pixel span increased",
    "conflict_now": "Current winds disagree",
    "coincide_soon": "Wind and elevated particles overlap within an hour",
    "coincide_now": "Wind and elevated particles overlap now",
    "long_window": "Wind and particles overlap for three hours",
    "turn_watch": "Wind change of at least sixty degrees",
    "paired_rise": "Indoor rise followed an outdoor rise",
    "indoor_still": "Indoor particles remain elevated while outdoor levels are lower",
    "ratio_watch": "Elevated indoor particles at least twice the outdoor reading",
    "delay_watch": "Latest pixel delay reached two hours",
    "history_watch": "Hourly monitoring coverage below ninety percent",
    "limit_watch": "Observation storage reached ninety-five percent",
    "strong_support": "Wind and local particles support possible exposure",
    "conflicting_levels": "Conflicting wind evidence",
    "several_sources": "Several heat observations align with forecast wind",
    "lead_change": "Leading aligned observation changed",
    "later_window": "Forecast alignment moved later",
    "added_window": "New forecast alignment for tracked heat",
    "withdrawn_window": "Forecast alignment withdrawn for tracked heat",
    "low_mixing": "Three hours of low forecast ventilation",
    "wind_shear": "Surface and elevated wind directions diverge",
    "night_still": "Light winds forecast overnight",
    "indoor_outdoor": "Indoor and outdoor particle limits reached",
    "return_night": "Night observation at a recurring heat source",
    "delayed_pass": "Satellite observation arrived over three hours late",
    "coverage_drop": "Less than half of the wind outlook available",
    "storage_watch": "History reached ninety percent of capacity",
    "shallow": "Shallow mixing layer and light wind",
    "veer": "Forecast wind varies sharply",
    "ventilation": "Ventilation indicator increased",
    "later_alignment": "Day two wind alignment possible",
    "pm_error": "Large outdoor particle forecast difference",
    "wind_error": "Large station direction forecast difference",
    "sustained": "Sustained indoor particle elevation",
    "clearing": "Sustained indoor particle recovery",
    "room_gap": "Room particle levels differ",
    "unusual_time": "Recurring heat at an unusual hour",
    "earlier": "Exposure window moved earlier",
    "extended": "Exposure window extended",
    "corroborated": "Multiple satellites observed nearby heat",
    "case_created": "Investigation created",
    "case_updated": "Investigation updated",
    "pm_split": "Indoor and outdoor PM2.5 diverged",
    "purifier_drop": "Indoor PM2.5 declined while purifier ran",
    "source_change": "Recurring source changed",
    "delivery_failed": "Notification service failed",
    "test_due": "Device test overdue",
    "aligned_rise": "Particles rose during wind alignment",
    "rule_match": "Saved notification rule matched",
}
PROFILES = {
    "smallholding": (35, 30, False),
    "forest": (20, 20, False),
    "industrial": (15, 60, False),
    "school": (25, 30, False),
    "home": (25, 60, False),
    "holiday": (40, 120, False),
    "farm": (50, 30, True),
    "vineyard": (30, 30, True),
    "reserve": (75, 30, True),
    "business": (20, 60, False),
    "remote": (100, 60, True),
}
CLASSIFICATIONS = ("unknown", "industrial", "agriculture", "landfill", "power", "recurring", "other")
MODES = {"normal": None, "away": (60, False), "holiday": (120, False), "high": (10, True)}


class GeoIndex:
    """One-degree bins, preserving acquisition order and exact distance filtering."""

    def __init__(self, rows):
        self.rows = rows
        self.cells = defaultdict(list)
        for i, r in enumerate(rows):
            self.cells[floor(r[1]), floor(r[2])].append(i)

    def candidates(self, p):
        lat = p["location"]["latitude"]
        lon = p["location"]["longitude"]
        a, b = p["radius"] / 110, p["radius"] / 88
        return [
            self.rows[i]
            for i in sorted(
                i
                for x in range(floor(lat - a), floor(lat + a) + 1)
                for y in range(floor(lon - b), floor(lon + b) + 1)
                for i in self.cells.get((x, y), ())
            )
        ]


def outlook(p, s, live, t):
    """Compare actual adjacent hours for one observation at a time."""
    series = s.pop("_extended", s["hours"])
    # Only reuse an unchanged hourly forecast and the exact same set of
    # eligible six-hour pixels. The parent cache is tied to the row generation.
    cache = s.get("_cache14", {})
    key = (
        t // 3600,
        tuple(id(row) for row, _, _ in live if 0 <= t - row[0] <= 21600),
        p.get("require_pm"),
        p.get("threshold"),
        tuple(s["failed"]),
        s.get("disagreement"),
    )
    if cache.get("outkey") == key and cache.get("series") == series:
        s.update(run17=cache["run17"], _by17=cache["by17"])
        return [dict(h) for h in cache["forecast"]], list(cache["windows"])
    hours = {h["time"]: h for h in series}
    windows, _, _ = outlook_windows(p, live, series, t)
    windows.sort(key=lambda w: w["km"])
    first = t - t % 3600
    # Hold each observation fixed. The strongest source in an hour is only
    # a summary and may change while another source remains aligned.
    by = {}
    run = 0
    for w in windows:
        if tuple(w["point"]) not in by:
            by[tuple(w["point"])] = [
                "unknown"
                if not (hour := hours.get(first + i * 3600))
                or hour.get("direction") is None
                or hour.get("wind") is None
                or (p.get("require_pm") and hour.get("pm") is None)
                else "none"
                for i in range(24)
            ]
        flags = by[tuple(w["point"])]
        for stamp in range(max(first, w["start"]), min(first + DAY, w["end"]), 3600):
            other = stamp + 3600 if stamp + 3600 < w["end"] else stamp - 3600
            flags[(stamp - first) // 3600] = assessment.level(
                [hours[stamp], hours[other]], w["exact"], stamp == first and s.get("disagreement")
            )
    for flags in by.values():
        run = max(run, next((i for i, v in enumerate(flags) if v not in ("possible", "supported")), 24))
    s.update(run17=run, _by17=by)
    cache.update(run17=run, by17=by)
    result = []
    for stamp in range(first, first + 2 * DAY, 3600):
        h = hours.get(stamp, {})
        level = (
            "unknown"
            if (
                any(k in s["failed"] for k in SENSORS)
                or h.get("direction") is None
                or h.get("wind") is None
                or (p.get("require_pm") and h.get("pm") is None)
            )
            else "none"
        )
        best = None
        for w in windows:
            if not w["start"] <= stamp < w["end"]:
                continue
            pair = [
                profile(hours[u], w["bearing"])
                for u in (stamp, stamp + 3600 if stamp + 3600 < w["end"] else stamp - 3600)
            ]
            conflict = any(
                speed and speed >= 5 and ok is False for levels in pair for speed, _, ok in levels[1:]
            ) or (stamp == first and s.get("disagreement"))
            support = any(all(row[i][2] for row in pair) for i in (1, 2))
            current = "conflict" if conflict else "supported" if support else "possible"
            if not best or current == "supported" or (current == "possible" and level == "conflict"):
                best = w
                level = current
            if level == "supported":
                break
        result.append(
            dict(
                time=stamp,
                lead=(stamp - first) // 3600,
                **horizon.mixing(h, hours.get(stamp - 3600, {})),
                level=level,
                point=best["point"] if best else None,
                levels=profile(h, best["bearing"] if best else None),
                pm=h.get("pm"),
                pm10=h.get("pm10"),
            )
        )
    cache.update(outkey=key, series=series, forecast=[dict(h) for h in result], windows=list(windows))
    return result, windows


def revisions(previous, windows, t):
    changes = set()
    for old in previous:
        if old["end"] <= t:
            continue
        for new in windows:
            if old["point"] != new["point"] or max(old["start"], new["start"]) >= min(
                old["end"], new["end"]
            ):
                continue
            if new["start"] <= old["start"] - 3600:
                changes.add("earlier")
            if new["end"] >= old["end"] + 3600:
                changes.add("extended")
    return changes


def air_history(s, state, t, purifier):
    history = state.setdefault("air_history", {})
    for k, r in s["particles"].items():
        series = [v for v in history.get(k, []) if 0 <= t - v[0] <= 21600]
        if r["value"] is not None and (not series or r["time"] > series[-1][0]):
            series.append([r["time"], r["value"]])
        history[k] = series[-96:]
        r["means"] = []
        r["coverage191"] = []
        for seconds in (900, 3600, 21600):
            window = [(ts, v) for ts, v in series if ts >= t - seconds]
            values = [v for ts, v in window]
            observed = sum(
                b[0] - a[0] for a, b in itertools.pairwise(window) if 0 < b[0] - a[0] <= 1800
            )
            age = t - window[-1][0] if window else None
            r["coverage191"].append(
                [
                    round(100 * observed / seconds),
                    age,
                    len(window) < 3
                    or observed * 2 < seconds
                    or age is None
                    or age > min(1800, seconds // 2),
                ]
            )
            r["means"].append([round(sum(values) / len(values), 1) if values else None, len(values)])
    a, b = s.get("indoor"), s.get("local")
    s["pm_gap"] = round(a - b, 1) if a is not None and b is not None and paired(s) else None
    s["purifier"] = purifier
    if purifier is not True or a is None:
        state.pop("purifier_base", None)
        return None
    start, value = state.setdefault("purifier_base", [t, a])
    if t - start > 21600:
        state["purifier_base"] = [t, a]
    if "indoor" in s["particles"]:
        samples = [ts for ts, _ in history["indoor"] if ts >= start - 1800]
        if (
            not samples
            or samples[0] > start
            or t - samples[-1] > 1800
            or any(b - a > 1800 for a, b in itertools.pairwise(samples))
        ):
            state["purifier_base"] = [t, a]
            return None
        if len(samples) < 2:
            return None
    return 900 <= t - start <= 21600 and value - a >= 5


def cell(r):
    return f"{r[1]:.2f},{r[2]:.2f}"


def patterns(s, items, desk, fresh, t, cache):
    # This cache belongs to a single location and immutable spatial query.
    # Never reuse a transient anomaly or carry a count across a week boundary.
    if not fresh and cache.get("start", t + 1) <= t < cache.get("until", 0):
        s["hotspots"] = [
            dict(h, classification=desk.get("classes", {}).get(cell(h["point"]), "unknown"))
            for h in cache["values"]
        ]
        return False
    s["hotspots"] = repeated_cells(items)
    changed = recurrence(s, items, desk, fresh, t)
    if not fresh:
        boundary = min(
            (
                r[0] + offset
                for r, _, _ in items
                for offset in (0, 7 * DAY, 14 * DAY)
                if r[0] + offset > t
            ),
            default=t + DAY,
        )
        cache.update(start=t, until=boundary, values=[dict(h) for h in s["hotspots"]])
    return changed


def recurrence(s, items, desk, fresh, now=None):
    changed = False
    by_cell = {cell(h["point"]): h for h in s["hotspots"]}
    for key, h in by_cell.items():
        h.update(
            classification=desk.get("classes", {}).get(key, "unknown"),
            weekday=[0] * 7,
            hours=[0] * 24,
            seasons=[0] * 4,
        )
    for r, _, _ in reversed(items):
        h = by_cell.get(cell(r))
        if h:
            if tuple(r[:4]) in fresh and (r[0] // 3600 + 2) % 24 not in range(6, 18):
                h["fresh_night"] = True
            if power(r) is not None:
                h["minimum"] = min(h.get("minimum", power(r)), power(r))
                h["maximum"] = max(h.get("maximum", power(r)), power(r))
            if tuple(r[:4]) in fresh and horizon.unusual(h, r):
                h["unusual"] = True
            span = (now or items[0][0][0]) - r[0]
            if 0 <= span < 14 * DAY:
                bucket = "recent7" if span < 7 * DAY else "prior7"
                h[bucket] = h.get(bucket, 0) + 1
            if h.get("_last") is not None:
                h["returnDays"] = round((r[0] - h["_last"]) / DAY, 1)
            h["_last"] = r[0]
            when = datetime.fromtimestamp(r[0], SAST)
            h["seasons"][when.month % 12 // 3] += 1
            h["weekday"][when.weekday()] += 1
            h["hours"][when.hour] += 1
            baseline = h.get("baseline")
            if (
                tuple(r[:4]) in fresh
                and baseline is not None
                and (power(r) or 0) >= max(10, 2 * baseline)
            ):
                changed = True
            if power(r) is not None and tuple(r[:4]) not in fresh:
                h["baseline"] = max(baseline or 0, power(r))
    for h in by_cell.values():
        h.pop("_last", None)
    return changed


def corroboration(items, p, fresh):
    """Two distinct spacecraft, close in space and acquisition time."""
    radius = p.get("pair_radius", 2)
    period = p.get("pair_minutes", 90) * 60
    buckets = defaultdict(list)
    result = []
    # Prioritise new evidence, including delayed publications. Once the
    # visible list fills, keep searching until the decision is known.
    for row, _, _ in sorted(items, key=lambda i: tuple(i[0][:4]) not in fresh):
        x, y = floor(row[1] * 88 / radius), floor(row[2] * 88 / radius)
        for a in range(x - 1, x + 2):
            for b in range(y - 1, y + 2):
                for other in buckets.get((a, b), ()):
                    if row[5] == other[5] or abs(row[0] - other[0]) > period:
                        continue
                    d = position({"latitude": row[1], "longitude": row[2]}, other)[0]
                    if d <= radius:
                        if len(result) == 40:
                            if tuple(row[:4]) not in fresh and tuple(other[:4]) not in fresh:
                                continue
                            result.pop()
                        result.append(
                            dict(
                                left=row[:6],
                                right=other[:6],
                                km=round(d, 2),
                                fresh=any(tuple(r[:4]) in fresh for r in (row, other)),
                            )
                        )
                        if len(result) >= 40 and (not fresh or any(pair["fresh"] for pair in result)):
                            return result
        buckets[x, y].append(row)
    return result


def update_cases(desk, state, s, items, t, days, emit):
    cases = desk.setdefault("cases", {})
    groups = {g["id"]: g for g in s.pop("_groups14", s["groups"])}
    for ident in list(cases):
        if cases[ident]["last"] < t - days * DAY:
            del cases[ident]
    for ident, g in groups.items():
        if ident not in cases and len(cases) >= 500:
            removable = [i for i, c in cases.items() if not c.get("star") and i not in groups]
            if not removable:
                continue
            cases.pop(min(removable, key=lambda i: cases[i]["last"]))
        old = cases.get(ident, {})
        if g.get("fresh") and g["last"] > old.get("last", 0):
            emit("case_updated" if old else "case_created")
        cases[ident] = dict(
            old,
            id=ident,
            first=g["first"],
            last=g["last"],
            anchor=g["anchor"],
            km=round(min(g["km"], old.get("km", g["km"])), 2),
            sources=sorted(set(g["sources"] + old.get("sources", []))),
            peak=max((v for v in (old.get("peak"), g["peak"]) if v is not None), default=None),
        )
    batches = defaultdict(list)
    trails = defaultdict(set)
    for r, _, _ in items:
        if t - r[0] > DAY:
            break
        ident = state.get("members", {}).get(sha256(str(r[:4]).encode()).hexdigest()[:16])
        if ident in cases:
            trails[ident].add(tuple(r[:6]))
            if len(r) > 7:
                batches[ident].append((r, None, None))
    for ident, points in trails.items():
        case = cases[ident]
        points.update(map(tuple, case.get("passes", [])))
        if len(points) > 4096:
            case["partial"] = True
        case["passes"] = [list(row) for row in sorted(points)[-4096:]]
    for c in cases.values():
        c["passes"] = [r for r in c.get("passes", []) if r[0] >= t - days * DAY]
        briefing.chronicle(c, batches.get(c.get("id"), []), t - days * DAY)
        c["status"] = (
            "interrupted"
            if set(SENSORS).intersection(s["failed"])
            else "quiet"
            if t - c["last"] > 21600
            else "repeated"
            if c["last"] - c["first"] >= 1800
            else "recent"
        )


def match(rule, distance, supported, pm):
    return (
        distance is not None
        and distance <= rule["km"]
        and (not rule["support"] or supported)
        and (not rule["pm"] or (pm is not None and pm >= rule["pm"]))
    )


def evaluate_desk(p, desk, s, state, items, live, fresh, t, events, initial, days, purifier):
    prev = state.setdefault("signal", {})

    def emit(key):
        if not initial and (
            key in ("case_escalation", "review_held")
            or t - state["last"].get(key, -DAY) >= p["cooldown"] * 60
        ):
            events[key] = (
                SIGNALS[key]
                + ". "
                + (
                    "Exposure unverified."
                    if key in ("earlier", "extended", "aligned_rise", "later_alignment")
                    else "Fire unconfirmed."
                    if key
                    in ("corroborated", "case_created", "case_updated", "source_change", "unusual_time")
                    else "Check the dashboard."
                )
            )
            state["last"][key] = t

    def edge(k, on):
        if on is None:
            return
        if on and prev.get(k) is False:
            emit(k)
        prev[k] = on

    s["outlook"], windows = outlook(p, s, live, t)
    windows = [
        dict(w, end=min(w["end"], t - t % 3600 + DAY))
        for w in windows
        if w["start"] <= t - t % 3600 + DAY - 7200
    ]
    if not s["failed"] and s["wind_complete"]:
        prior = prev.get("windows", [])
        # A window ending at the last available forecast hour was right-censored.
        # Seeing one more forecast hour is not a change to the old forecast.
        complete = [w for w in prior if w["end"] < prev.get("horizon", 0)]
        for k in sorted(revisions(prior, windows[:48], t)):
            if k == "extended" and k not in revisions(complete, windows[:48], t):
                continue
            emit(k)
            if k in events and windows:
                window = next(
                    (w for w in windows[:48] if k in revisions(prev.get("windows", []), [w], t)), None
                )
                if window:
                    events[k] += (
                        f" {window['km']} km · {clock(window['start'])}–{clock(window['end'])} SAST."
                    )
        prev["windows"] = windows[:48]
        prev["horizon"] = s["hours"][-1]["time"] + 3600
    edge("purifier_drop", air_history(s, state, t, purifier))
    edge("pm_split", abs(s["pm_gap"]) >= 15 if s["pm_gap"] is not None else None)
    edge(
        "aligned_rise",
        bool(
            s.get("decision_smoke")
            and s["decision_smoke"]["start"] <= t
            and (s["particles"]["local"]["delta"] or 0) >= 10
        ),
    )
    s["pairs"] = corroboration([a for a in live if t - a[0][0] <= 21600], p, fresh)
    if any(pair["fresh"] for pair in s["pairs"]):
        emit("corroborated")
    change = s.pop("_change13", None)
    if change is None:
        change = recurrence(s, items, desk, fresh, t)
    if change:
        emit("source_change")
    horizon.assess(p, s, state, t, days, edge, emit)
    for ident, case in list(desk.get("collections", {}).items()):
        case["passes"] = [r for r in case["passes"] if r[0] >= t - days * DAY]
        if not case["passes"]:
            del desk["collections"][ident]
        else:
            case["first"] = case["passes"][0][0]
    update_cases(desk, state, s, items, t, days, emit)
    s["case_total"] = len(desk.get("cases", {}))
    assessment.assess(p, s, state, live, windows, t, edge, emit)
    if any(tuple(r[:4]) in fresh and r[7] - r[0] > 10800 for r, _, _ in live if len(r) > 7):
        emit("delayed_pass")
    edge("storage_watch", s.get("storage_load", 0) >= 0.90)
    sources = s["_ranks9"]
    review.evaluate(p, s, state, items, live, fresh, t, days, edge, emit)
    records = s["_all_ranked"]
    studio.evaluate(p, desk, s, state, t, edge, emit)
    display = s["aligned_sources"]
    s["aligned_sources"] = sources
    observatory.evaluate(p, desk, s, state, t, live, edge, emit)
    s["aligned_sources"] = display
    briefing.evaluate(p, desk, s, state, t, edge, emit, initial, sources=sources, records=records)
    # Separate platforms with a shared geometry while retaining the geometric wind calculation.
    if sources:
        members = {}
        for row, _, _ in live:
            if 0 <= t - row[0] <= 21600:
                members.setdefault(tuple(row[:4]), []).append(row)
        sources = [
            dict(x, point=row)
            for x in sources
            for row in members.get(tuple(x["point"][:4]), [x["point"]])
        ]
    mission.evaluate(p, desk, s, state, t, days, sources, records)
    s["evaluated"] = t
    s["rule_hits"] = []
    s["rule_distance"] = min((km for r, km, _ in live if t - r[0] <= 21600), default=None)
    messages = []
    for rule in desk.get("rules", []):
        if rule.get("disabled"):
            prev.pop(rule["id"], None)
            prev.pop("timer_" + rule["id"], None)
            continue
        status = assessment.transition({"cooldown": p["cooldown"], **rule}, s, prev, t, initial)
        if status is not None:
            trace = desk.setdefault("trace13", [])
            detail = mission.explain(rule, s, t, p, status)
            if (
                not trace
                or status != "unknown"
                or trace[-1]["result"] != status
                or trace[-1]["id"] != rule["id"]
            ):
                trace.append(dict(detail, id=rule["id"], label=rule.get("label", "Rule")))
                del trace[:-48]
        if status == "matched":
            s["rule_hits"].append(rule["id"])
            messages.append(rule_message(rule, s))
    if messages:
        events["rule_match"] = "\n".join(messages)
    edge("test_due", any(v.get("due", t + 1) <= t for v in desk.get("devices", {}).values()))


def rule_message(rule, s):
    label = rule.get("label") or "Saved notification rule"
    source = "Followed investigation" if rule.get("watch_only") else "Heat"
    wind = (
        " · same observation wind support"
        if rule.get("same")
        else " · multi-level wind required"
        if rule["support"]
        else ""
    )
    return (
        f"{label} matched. {source} {assessment.rule_distance(rule, s):.1f} km{wind}. Fire unconfirmed."
    )


def effective(p, desk, t):
    mode = desk.get("mode", {})
    values = MODES.get(mode.get("name")) if mode.get("until", 0) > t else None
    return dict(p, cooldown=values[0], low=values[1]) if values else p


def excluded(desk, item, t):
    r = item[0]
    if r[4] == "high" or (r[3] == "MODIS" and r[4] >= 80):
        return False
    return any(
        a["until"] > t
        and cell(r) in a["cells"]
        and (power(r) or 0) <= a["cells"][cell(r)]
        and not boundary_distance((r[2], r[1]), a["ring"])
        for a in desk.get("exclusions", [])
    )


def save_rule(item, p, desk, *, preview=False):
    index = None if preview else checked_number(item["device"], 0, len(p.get("phones", [])) - 1)
    if type(item["support"]) is not bool or len(desk.get("rules", [])) >= 8:
        raise ValueError
    rule = dict(
        km=checked_number(item["km"], 1, p["radius"]),
        support=item["support"],
        pm=checked_number(item["pm"], 0, 500),
        phone=None if preview else p["phones"][index],
        repeat=checked_number(item["repeat"], 0, 55),
    )
    if any(k in item for k in ("join", "hold", "same", "cooldown", "indoor")):
        if item.get("join", "all") not in ("all", "any") or type(item.get("same", False)) is not bool:
            raise ValueError
        rule.update(
            join=item.get("join", "all"),
            hold=checked_number(item.get("hold", 0), 0, 180),
            same=item.get("same", False),
            cooldown=checked_number(item.get("cooldown", p["cooldown"]), 1, 1440),
            indoor=checked_number(item.get("indoor", 0), 0, 500),
        )
        if rule["same"] and not rule["support"]:
            raise ValueError
    if any(
        k in item for k in ("from_hour", "to_hour", "speed", "regional", "outer_join", "weather_join")
    ):
        for k, maximum in {"from_hour": 23, "to_hour": 23, "speed": 250, "regional": 500}.items():
            rule[k] = checked_number(item.get(k, 0), 0, maximum)
        for k in ("outer_join", "weather_join"):
            if item.get(k, "all") not in ("any", "all"):
                raise ValueError
            rule[k] = item.get(k, "all")
        if not (rule["speed"] or rule["regional"] or rule["from_hour"] != rule["to_hour"]):
            for k in ("from_hour", "to_hour", "speed", "regional", "outer_join", "weather_join"):
                rule.pop(k)
    for field in ("sector", "complete", "negate", "watch_only"):
        if type(item.get(field, False)) is not bool:
            raise ValueError
        if item.get(field):
            rule[field] = True
    if rule.get("sector"):
        rule.update(
            bearing=checked_number(item["bearing"], 0, 359), arc=checked_number(item["arc"], 1, 180)
        )
    if rule.get("negate") and not (rule.get("speed") or rule.get("regional")):
        raise ValueError
    recipients = [] if preview else item.get("also", [])
    if type(recipients) is not list or len(recipients) > len(p.get("phones", [])):
        raise ValueError
    extra = sorted(
        {p["phones"][checked_number(n, 0, len(p["phones"]) - 1)] for n in recipients} - {rule["phone"]}
    )
    if extra:
        rule["also"] = extra
    weekdays = item.get("weekdays", [])
    if type(weekdays) is not list or len(weekdays) > 7:
        raise ValueError
    if weekdays:
        rule["weekdays"] = sorted({checked_number(day, 0, 6) for day in weekdays})
    if item.get("label"):
        if type(item["label"]) is not str or len(item["label"]) > 40:
            raise ValueError
        rule["label"] = item["label"].strip()
    rule["id"] = "rule_" + sha256(str(rule).encode()).hexdigest()[:12]
    if any(r["id"] == rule["id"] for r in desk.get("rules", [])):
        raise ValueError
    desk.setdefault("rules", []).append(rule)
    return rule


def configure(item, p, desk, s, t):
    """Apply one checked admin change. No real phone identifiers cross the socket."""
    op = item["op"]
    if op in ("merge", "split", "archive", "classify", "discard"):
        horizon.case_change(desk, item)
    elif op == "verification":
        key = item["id"]
        if key not in desk.get("cases", {}):
            raise ValueError
        if any(
            type(item.get(k)) is not str or not 0 < len(item[k].strip()) <= n
            for k, n in (("source", 120), ("description", 400))
        ):
            raise ValueError
        desk["cases"][key]["personal"] = dict(
            time=t, source=item["source"].strip(), description=item["description"].strip()
        )
    elif op == "room_names":
        names = item["names"]
        if (
            type(names) is not list
            or len(names) != 6
            or any(type(x) is not str or len(x) > 30 for x in names)
        ):
            raise ValueError
        desk["room_names"] = [x.strip() for x in names]
    elif op == "forget_cell":
        del desk["classes"][item["id"]]
    elif op == "watch_case":
        case = desk["cases"][item["id"]]
        action = item["value"]
        if action == "ack":
            case["ack_until"] = t
        elif action in ("watch", "stop"):
            case["star"] = action == "watch"
        elif action == "cooldown":
            case["delay"] = checked_number(item["minutes"], 0, 1440)
        else:
            raise ValueError
    elif op == "case":
        case = (desk.get("cases", {}) | desk.get("collections", {}))[item["id"]]
        name = item["name"]
        if not isinstance(name, str) or len(name) > 64 or type(item["star"]) is not bool:
            raise ValueError
        case.update(name=name.strip(), star=item["star"])
    elif op == "class":
        point = item["point"]
        value = item["value"]
        if value not in CLASSIFICATIONS or not any(h["point"] == point for h in s["hotspots"]):
            raise ValueError
        desk.setdefault("classes", {})[cell(point)] = value
    elif op == "label_area":
        area = next((a for a in s["areas"] if a["name"] == item["name"]), None)
        if not area or item["value"] not in CLASSIFICATIONS:
            raise ValueError
        keys = [
            cell(h["point"])
            for h in s["hotspots"]
            if boundary_distance((h["point"][2], h["point"][1]), area["ring"]) == 0
        ]
        if not keys:
            raise ValueError
        desk.setdefault("classes", {}).update(dict.fromkeys(keys, item["value"]))
    elif op == "exclude":
        area = next((a for a in s["areas"] if a["name"] == item["name"]), None)
        if not area:
            raise ValueError
        cells = {
            cell(h["point"]): h["baseline"] for h in s["hotspots"] if h.get("baseline") is not None
        }
        if not cells:
            raise ValueError
        desk["exclusions"] = [
            a for a in desk.get("exclusions", []) if a["name"] != area["name"] and a["until"] > t
        ]
        desk["exclusions"].append(
            dict(
                name=area["name"],
                ring=area["ring"],
                cells=cells,
                until=t + 3600 * checked_number(item["hours"], 1, 168),
            )
        )
    elif op == "clear_exclusions":
        desk["exclusions"] = []
    elif op == "mode":
        if item["name"] not in MODES:
            raise ValueError
        desk["mode"] = dict(name=item["name"], until=t + 3600 * checked_number(item["hours"], 1, 720))
    elif op == "rule":
        save_rule(item, p, desk)
    elif op == "rule_enabled":
        if type(item["enabled"]) is not bool:
            raise ValueError
        match_rule = next((r for r in desk["rules"] if r["id"] == item["id"]), None)
        if not match_rule:
            raise ValueError
        match_rule["disabled"] = not item["enabled"]
    elif op == "policy":
        for field in ("bundle", "recheck"):
            if type(item[field]) is not bool:
                raise ValueError
        if type(item.get("cross", False)) is not bool:
            raise ValueError
        desk["policy"] = dict(
            bundle=item["bundle"], recheck=item["recheck"], cross=item.get("cross", False)
        )
    elif op == "remove_rule":
        desk["rules"] = [a for a in desk.get("rules", []) if a["id"] != item["id"]]
    elif op == "test_interval":
        phone = p["phones"][checked_number(item["device"], 0, len(p["phones"]) - 1)]
        stats = desk.setdefault("devices", {}).setdefault(phone, {})
        interval = checked_number(item["days"], 0, 365)
        stats["interval"] = interval
        if interval:
            stats["due"] = t + interval * DAY
        else:
            stats.pop("due", None)
    else:
        raise ValueError
    if op in (
        "merge",
        "split",
        "archive",
        "case",
        "verification",
        "watch_case",
        "classify",
        "class",
        "policy",
        "rule",
        "rule_enabled",
        "remove_rule",
    ):
        entry = dict(at=t, op=op, id=str(item.get("id", ""))[:50])
        if op == "rule":
            entry.update({k: v for k, v in desk["rules"][-1].items() if k not in ("phone", "also")})
        if op == "watch_case":
            entry["action"] = item["value"]
        if op == "merge":
            entry["other"] = item["other"]
        if op == "split":
            entry["cut"] = item["cut"]
        desk["log11"] = [entry, *desk.get("log11", [])][:100]


def public_desk(desk, p, admin):
    result = {k: desk[k] for k in ("mode", "cases", "collections") if k in desk}
    if not admin:
        return {
            "mode": desk.get("mode", {}),
            "cases": {
                k: {
                    a: b
                    for a, b in v.items()
                    if a
                    not in (
                        "name",
                        "star",
                        "archived",
                        "category",
                        "ack_until",
                        "delay",
                        "phase",
                        "personal",
                        "pause14",
                        "status14",
                    )
                }
                for k, v in desk.get("cases", {}).items()
            },
        }
    phones = p.get("phones", [])
    return dict(
        result,
        **flows14.view(desk, phones),
        trace13=desk.get("trace13", []),
        log11=desk.get("log11", []),
        room_names=desk.get("room_names", []),
        library=desk.get("classes", {}),
        policy=desk.get("policy", {}),
        devices=[desk.get("devices", {}).get(phone, {}) for phone in phones],
        exclusions=[dict(name=a["name"], until=a["until"]) for a in desk.get("exclusions", [])],
        rules=[
            {k: v for k, v in a.items() if k not in ("phone", "also")}
            | {
                "device": phones.index(a["phone"]),
                "also": [phones.index(x) for x in a.get("also", []) if x in phones],
            }
            for a in desk.get("rules", [])
            if a["phone"] in phones
        ],
    )


def test_state(hass, p):
    if not p.get("purifier"):
        return None
    value = hass.states.get(p["purifier"])
    return value.state == "on" if value and value.state in ("on", "off") else None


def device_event(desk, phone, now, success, testing):
    data = desk.setdefault("devices", {}).setdefault(phone, {})
    data["attempt"] = now
    data["ok"] = success
    if success:
        data["accepted"] = now
    else:
        data["failed"] = now
    if testing:
        data["tests"] = [*data.get("tests", [])[-9:], [now, success]]
        if success and data.get("interval"):
            data["due"] = now + data["interval"] * DAY


def device_ack(desk, phone, t, start):
    data = desk.setdefault("devices", {}).setdefault(phone, {})
    data["ack"] = t
    data["elapsed"] = [*data.get("elapsed", [])[-19:], max(0, t - start)]


def notify_data(namespace, p, buttons):
    result = {"actions": buttons}
    if p.get("group_push") and p.get("_case"):
        tag = f"fwza-{namespace}-{p['id']}-{p['_case']}"
        result.update(group=tag, tag=tag)
    return result


def allowed_places(places, entities, fields, can_read):
    allowed = set()
    for key, p in places.items():
        ids = [
            entity.entity_id
            for entity in entities
            if entity.place == key
            and (entity.entity_id or getattr(entity, "entity_registry_enabled_default", True))
        ]
        if (
            ids
            and all(i and can_read(i) for i in ids)
            and all(not p.get(k) or can_read(p[k]) for k in fields)
        ):
            allowed.add(key)
    return allowed


def restrict(payload, allowed):
    if allowed is None:
        return payload
    for field in (
        "snap",
        "archive",
        "summary",
        "modes",
        "delivery",
        "desks",
        "last_good",
        "notes",
        "rules",
    ):
        payload[field] = {k: v for k, v in payload.get(field, {}).items() if k in allowed}
    payload["places"] = [p for p in payload["places"] if p["id"] in allowed]
    payload["home"] = payload["places"][0]["location"]
    payload["audit"] = []
    payload["journal"] = [
        e for e in payload["journal"] if e["place"] in allowed and "briefing" not in e["events"]
    ]
    payload["notification_error"] = False
    payload["health"] = {
        k: {a: b for a, b in v.items() if a not in ("valid_by_place", "etag")}
        for k, v in payload["health"].items()
    }
    return payload


def simulate(p, item, state):
    """Admin-only dry run using retained evaluation points. Do not touch live cooldowns."""
    r = {"cooldown": p["cooldown"], **save_rule(item, p, {}, preview=True)}
    prev = {}
    hits = []
    unknown = 0
    last = None
    quiet_total = 0
    breakdown = defaultdict(int)
    samples = state.get("samples9", [])
    scenario = item.get("exercise")
    if scenario:
        if scenario not in ("rising", "missing", "interrupted"):
            raise ValueError
        samples = []
        start = 1704081600
        for i in range(56):
            on = i >= 2 and (scenario != "interrupted" or i != 4)
            dist = min(1, r["km"]) if on else r["km"] + 1
            incomplete = on and scenario == "missing"
            readings = dict(
                rule_distance=dist,
                same_km=dist,
                same_unknown=incomplete,
                failed=list(SENSORS) if incomplete else [],
                wind_complete=not incomplete,
                assessment="incomplete" if incomplete else "supported",
                local=None if incomplete else 60,
                indoor=55,
                pm=65,
                wind=30,
                direction=270,
                watch_distance=dist,
                watch_supported_km=dist,
            )
            if incomplete:
                readings.update(
                    rule_distance=None, watch_distance=None, watch_supported_km=None, same_km=None
                )
            samples.append([start + i * 300, *[readings[k] for k in assessment.FIELDS]])
    details = []
    timeline = []
    for t, *values in samples:
        if last is not None and t - last > 600:
            prev = {k: v for k, v in prev.items() if k.startswith("sent_")}
        last = t
        s = dict(zip(assessment.FIELDS, values, strict=False), evaluated=t)
        status = assessment.transition(r, s, prev, t)
        if status is not None:
            breakdown[status] += 1
        elif not assessment.scheduled(r, t):
            breakdown["schedule"] += 1
        elif assessment.condition(r, s) is False:
            breakdown["outside criteria"] += 1
        else:
            breakdown["hold or unchanged"] += 1
        reason = status or (
            "schedule"
            if not assessment.scheduled(r, t)
            else "outside criteria"
            if assessment.condition(r, s) is False
            else "hold or unchanged"
        )
        if status == "matched" and quiet(p, t):
            reason = "quiet"
            quiet_total += 1
        if not timeline or timeline[-1][1] != reason:
            timeline.append([t, reason])
            details.append(mission.explain(r, s, t, p, reason))
        if status == "unknown":
            unknown += 1
        if status in ("matched", "cooldown"):
            hits.append([t, "quiet" if status == "matched" and quiet(p, t) else status])
    return dict(
        breakdown=dict(breakdown),
        quiet_total=quiet_total,
        samples=len(samples),
        timeline=timeline[-32:],
        details=details[-32:],
        unknown=unknown,
        hits=hits[-32:],
        total=len(hits),
    )


def distribute(item, p, places, desks, t):
    """Validate every copy before changing any desk. Preserve phone identity across places."""
    keys = item["places"]
    if (
        not isinstance(keys, list)
        or not 0 < len(keys) <= 20
        or p["id"] not in keys
        or any(type(k) is not str or k not in places for k in keys)
        or len(keys) != len(set(keys))
    ):
        raise ValueError
    source = save_rule(item, p, {})
    staged = {}
    for key in keys:
        target = places[key]
        phones = target.get("phones", [])
        cloned = dict(desks[key], rules=list(desks[key].get("rules", [])))
        data = dict(
            item,
            op="rule",
            device=phones.index(source["phone"]),
            also=[phones.index(x) for x in source.get("also", [])],
        )
        configure(data, target, cloned, {}, t)
        staged[key] = cloned
    desks.update(staged)
