"""Bounded, local comparisons. No dispersion or incident model."""

from datetime import datetime
from secrets import token_hex

from .analytics import room_values
from .const import DAY
from .insights import angle
from .model import SAST

HOUR = 3600


def mixing(hour, prior):
    """Ventilation proxy, in m²/s. Require both inputs, including true zeroes."""
    height, wind = hour.get("pbl"), hour.get("wind")
    today, before = hour.get("direction"), prior.get("direction")
    change = None
    if today is not None and before is not None and min(wind or 0, prior.get("wind") or 0) >= 5:
        change = round(angle(today, before), 1)
    return dict(
        height=height,
        turn=change,
        ventilation=round(height * wind / 3.6) if height is not None and wind is not None else None,
    )


def verify(state, s, t, days):
    """Freeze forecasts before the target hour. One subsequent reading per hour and metric."""
    hour = t - t % HOUR
    station = s.get("station", {})
    readings = {
        "pm": [s["local_time"], s["local"]] if s.get("local") is not None else None,
        "wind": station.get("wind"),
        "direction": station.get("direction"),
        "temperature": station.get("temperature"),
    }
    forecasts = state.setdefault("issued", {})
    for row in s["hours"]:
        if row["time"] != hour + 6 * HOUR:
            continue
        target = forecasts.setdefault(str(row["time"]), {})
        for key in readings:
            if row.get(key) is not None:
                target.setdefault(key, [t, row[key]])
    state["issued"] = {k: v for k, v in forecasts.items() if hour - HOUR <= int(k) <= hour + 6 * HOUR}
    result = {}
    history = state.setdefault("scores", {})
    for key, reading in readings.items():
        values = [v for v in history.get(key, []) if t - min(days, 7) * DAY <= v[0] <= t]
        if reading and reading[1] is not None and 0 <= t - reading[0] <= HOUR:
            valid = reading[0] - reading[0] % HOUR
            pair = forecasts.get(str(valid), {}).get(key)
            if pair and valid - pair[0] >= 5 * HOUR and (not values or values[-1][0] < valid):
                diff = angle(reading[1], pair[1]) if key == "direction" else reading[1] - pair[1]
                values.append([valid, round(diff, 2), pair[1], reading[1], pair[0]])
        history[key] = values[-168:]
        if values:
            result[key] = dict(
                count=len(values),
                mae=round(sum(abs(v[1]) for v in values) / len(values), 1),
                latest=values[-1],
            )
    return result


def room(samples, reading, threshold):
    """A run needs independent samples spanning an hour. Break on >30 min gaps."""
    if not samples or reading.get("value") is None or samples[-1][0] != reading.get("time"):
        return None
    high = samples[-1][1] >= threshold
    start = samples[-1][0]
    for ts, value in reversed(samples[:-1]):
        if start - ts > 1800 or (value >= threshold) != high:
            break
        start = ts
    return dict(high=high, minutes=int((samples[-1][0] - start) // 60))


def unusual(h, r):
    """Compare an incoming pass against prior local hours, allowing midnight rollover."""
    hour = datetime.fromtimestamp(r[0], SAST).hour
    return sum(h["hours"]) >= 5 and not any(h["hours"][(hour + d) % 24] for d in [-1, 0, 1])


def assess(p, s, state, t, days, edge, emit):
    now = s["outlook"][0]
    vent = now["ventilation"]
    edge("shallow", None if vent is None else now["height"] < 300 and now["levels"][0][0] < 5)
    edge("ventilation", None if vent is None else vent >= 6000)
    turns = [v["turn"] for v in s["outlook"][1:4] if v["turn"] is not None]
    edge("veer", any(a >= 60 for a in turns) if turns else None)
    later = s["outlook"][24:]
    aligned = any(v["level"] in ("possible", "supported") for v in later)
    edge(
        "later_alignment",
        None
        if s["failed"] or (not aligned and any(v["level"] == "unknown" for v in later))
        else aligned,
    )
    s["verification"] = verify(state, s, t, days)
    for field, event, limit in (("pm", "pm_error", 15), ("direction", "wind_error", 60)):
        score = s["verification"].get(field)
        if score and 0 <= t - score["latest"][0] < HOUR:
            edge(event, abs(score["latest"][1]) >= limit)
    s["rooms"] = {}
    for k in ("indoor", "room2", "room3", "room4", "room5", "room6"):
        reading = s["particles"].get(k, {})
        streak = room(state.get("air_history", {}).get(k, []), reading, p.get("indoor_limit", 35))
        if streak:
            s["rooms"][k] = streak
            if k == "indoor" and streak["minutes"] >= 60:
                last = state.get("indoor_run")
                if last and (t - last[1] > 7200 or t - last[1] > streak["minutes"] * 60 + 1800):
                    last = None
                if last and last[0] != streak["high"]:
                    emit("sustained" if streak["high"] else "clearing")
                elif streak["high"] and not last:
                    emit("sustained")
                state["indoor_run"] = [streak["high"], t]
    vals = room_values(s, s["rooms"])
    edge("room_gap", max(vals) - min(vals) >= 15 if len(vals) >= 2 else None)
    if any(h.get("unusual") for h in s["hotspots"]):
        emit("unusual_time")


def case_change(desk, item):
    """Admin-only evidence collections. Never change automated groups or their identities."""
    cases = desk.get("cases", {})
    local = desk.setdefault("collections", {})
    entries = cases | local
    key = item["id"]
    original = entries[key]
    op = item["op"]
    if op == "classify":
        if item["value"] not in ("unknown", "industrial", "agriculture", "vegetation", "other"):
            raise ValueError
        original["category"] = item["value"]
    elif op == "archive":
        original["archived"] = not original.get("archived")
    elif op == "discard" and key in local:
        del local[key]
    elif op in ("split", "merge"):
        rows = original.get("passes", [])
        if op == "merge":
            other = item["other"]
            more = entries[other].get("passes", [])
            if key == other or not rows or not more:
                raise ValueError
            batches = [sorted([list(r) for r in {tuple(r) for r in rows + more}])]
        else:
            cut = item["cut"]
            if type(cut) is not int or not 0 < cut < len(rows):
                raise ValueError
            batches = [rows[:cut], rows[cut:]]
        if len(local) + len(batches) > 20 or any(len(batch) > 192 for batch in batches):
            raise ValueError
        for batch in batches:
            ident = token_hex(8)
            local[ident] = dict(
                id=ident,
                name=op.title() + " " + ident[:5],
                passes=batch,
                first=batch[0][0],
                last=batch[-1][0],
            )
    else:
        raise ValueError
