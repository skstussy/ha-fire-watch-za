"""Local comparisons and evidence summaries. No network or delivery side effects."""

from itertools import pairwise
from statistics import median

from .const import DAY, SENSORS

HOUR = 3600


def coverage(checks, t):
    out = {}
    for at, source, ok, *_schedule in checks:
        if 0 <= t - at < 30 * DAY:
            row = out.setdefault(source, [0, 0, 0, 0])
            row[2] += 1
            row[3] += int(ok)
            if t - at < 7 * DAY:
                row[0] += 1
                row[1] += int(ok)
    attempts = sum(v[0] for v in out.values())
    return out, round(100 * sum(v[1] for v in out.values()) / attempts, 1) if attempts else None


def episodes(series, limit):
    """Count elapsed high minutes between adjacent fresh measurements only."""
    high = []
    runs = []
    previous = None
    minutes = 0
    for at, value in series:
        if previous is not None and not 0 < at - previous <= 1800:
            high = []
        if value >= limit:
            if high:
                minutes += at - high[-1]
            high.append(at)
        elif high:
            runs.append([high[0], at])
            high = []
        previous = at
    return minutes // 60, runs, high[0] if high else None


def air(p, s, state, t):
    hist = state.get("air_history", {})

    def samples(key):
        return [[at, v] for at, v in hist.get(key, []) if 0 <= t - at <= 6 * HOUR and v is not None]

    outside = samples("local")
    indoor = samples("indoor")
    high = p.get("indoor_limit", 35)
    outlimit = p.get("local_threshold", 35)

    def crossings(rows, limit):
        return [b for (a, x), (b, y) in pairwise(rows) if x < limit <= y and 0 < b - a <= 1800]

    starts = crossings(outside, outlimit)
    arrivals = crossings(indoor, high)
    lags = []
    s["lag_gaps"] = 0
    for i, at in enumerate(starts):
        stop = min(at + 2 * HOUR + 1, starts[i + 1] if i + 1 < len(starts) else t + 1)
        after = next((b for b in arrivals if at <= b < stop), None)
        if after is not None and any(0 <= at - a <= 1800 and v < high for a, v in indoor):

            def continuous(series, at=at, after=after):
                times = [a for a, v in series if at - 1800 <= a <= after]
                return bool(
                    times
                    and times[0] <= at
                    and after - times[-1] <= 1800
                    and all(0 < y - x <= 1800 for x, y in pairwise(times))
                )

            if continuous(indoor) and continuous(outside):
                lags.append((after - at) // 60)
            else:
                s["lag_gaps"] += 1
    s["lag14"] = round(median(lags), 1) if lags else None
    s["lag_pairs14"] = len(lags)
    s["rooms14"] = []
    s["exposed14"] = s["recovery14"] = None
    for key in ("indoor", "room2", "room3", "room4", "room5", "room6"):
        series = samples(key)
        if not series:
            continue
        minutes, runs, ongoing = episodes(series, high)
        recent = t - series[-1][0] <= 1800
        row = dict(
            key=key,
            minutes=minutes if any(0 < b[0] - a[0] <= 1800 for a, b in pairwise(series)) else None,
            n=len(series),
            recent=recent,
            last=series[-1][1],
            runs=[(end - start) // 60 for start, end in runs[-6:]],
        )
        row["cover15"] = sum(y[0] - x[0] for x, y in pairwise(series) if 0 < y[0] - x[0] <= 1800) // 60
        baseline = [v for _, v in series[:-1]]
        row["baseline16"] = (
            round(median(baseline), 1)
            if recent and len(baseline) >= 3 and row["cover15"] >= 15
            else None
        )
        # One to one matches, bounded to five minutes on either side.
        pairs = []
        j = 0
        for at, val in series:
            while j < len(outside) and outside[j][0] < at - 300:
                j += 1
            if j < len(outside) and abs(outside[j][0] - at) <= 300:
                pairs.append((at, val, outside[j][1], outside[j][0]))
                j += 1
        row["sample17"] = list(pairs[-1][1:3]) if pairs else []
        row["paired_at"] = [pairs[-1][0], pairs[-1][3]] if pairs else []
        row["pairs16"] = len(pairs)
        row["trend16"] = None
        if (
            len(pairs) >= 3
            and 0 <= t - pairs[-1][0] <= 1800
            and 0 <= t - pairs[-1][3] <= 1800
            and all(0 < b[i] - a[i] <= 1800 for a, b in pairwise(pairs) for i in (0, 3))
        ):
            row["trend16"] = [round(pairs[-1][i] - pairs[0][i], 1) for i in (1, 2)]
        row["return15"] = runs[-1][1] if runs else None
        row["context15"] = next(
            (
                v[2:5]
                for v in reversed(state.get("equipment11", []))
                if runs and 0 <= runs[-1][1] - v[0] <= 1800 and 0 <= t - v[0] <= 6 * HOUR
            ),
            None,
        )
        s["rooms14"].append(row)
        if key == "indoor" and recent:
            s["exposed14"] = row["minutes"]
            s["recovery14"] = (series[-1][0] - ongoing) // 60 if ongoing is not None else None
    s["air14"] = dict(
        outside=outside,
        inside=indoor,
        equipment=[v for v in state.get("equipment11", []) if 0 <= t - v[0] <= 6 * HOUR][-72:],
    )


def update(p, s, state, desk, t, availability):
    s["provider14"] = availability
    s["archive14"] = s.get("history_percent")
    evidence = s.get("outlook", [])[:6]
    s["samples14"] = sum(
        v[k] for v in s.get("forecast_checks", []) for k in ("hits", "misses", "false", "below")
    )
    directions = [
        h["levels"][0][1] if h["levels"][0][0] is not None and h["levels"][0][0] >= 5 else None
        for h in evidence
    ]
    changes = [abs((x - y + 180) % 360 - 180) for x, y in pairwise(directions) if None not in (x, y)]
    s["stable14"] = round(100 * sum(d <= 30 for d in changes) / 5, 1) if len(changes) == 5 else None
    parts = [
        not set(s["failed"]).intersection(SENSORS),
        s.get("wind_complete", False),
        len(evidence) == 6 and all(v.get("pm") is not None for v in evidence),
        len(evidence) == 6 and all(v.get("agreement") is not None for v in evidence),
        s.get("local") is not None,
    ]
    s["inputs14"] = parts
    s["complete14"] = sum(bool(v) for v in parts) * 20
    window = next(iter(s.get("joint_windows") or []), None)
    s["start14"] = window["start"] if window else None
    s["length14"] = (window["end"] - window["start"]) // 60 if window else None
    s["thermal14"] = None if s.get("relevance") is None else s.get("activity_delta")
    grade = s.get("relevance")
    scores = {"none": 0, "review": 1, "elevated": 2, "priority": 3}
    prev = state.get("level14")
    s["change14"] = scores[grade] - scores[prev] if grade in scores and prev in scores else None
    state["level14"] = grade
    air(p, s, state, t)
    values = [
        grade,
        s.get("support_grade"),
        s.get("monitor_health"),
        s.get("wind_now"),
        ((s.get("week") or s.get("days") or [{}])[0].get("watch")),
        s.get("indoor") >= p.get("indoor_limit", 35) if s.get("indoor") is not None else None,
    ]
    log = state.setdefault("changes14", [])
    if not log or log[-1][1:] != values:
        log.append([t, *values])
    s["changes14"] = state["changes14"] = [r for r in log[-48:] if 0 <= t - r[0] < DAY]
    for c in desk.get("cases", {}).values():
        c["status14"] = (
            "Monitoring interrupted"
            if not parts[0]
            else "Observation gap"
            if t - c["last"] > 21600
            else "Followed"
            if c.get("star")
            else "Multiple instruments"
            if len(c.get("sources", [])) > 1
            else "Repeated"
            if len(c.get("sequence", [])) > 1
            else "New observation"
        )
