"""Local measurements and bounded spatial grouping of satellite observations."""

from collections import defaultdict
from hashlib import sha256
from math import floor, isfinite

from .const import PARTICLES

CHANNELS = ("local_pm", "indoor_pm", *PARTICLES)


def conflicts(p):
    seen, invalid = {}, set()
    for key in CHANNELS:
        eid = p.get(key)
        if eid and eid in seen:
            invalid.update((key, seen[eid]))
        elif eid:
            seen[eid] = key
    return invalid


def paired(s):
    a, b = s.get("local_time"), s.get("indoor_time")
    return a is not None and b is not None and abs(a - b) <= 300


def room_values(s, keys, outside=False):
    """Only compare readings co-located in time. Each room keeps its own live tile."""
    rows = [s.get("particles", {}).get(k, {}) for k in keys]
    rows = [r for r in rows if r.get("value") is not None]
    times = [r.get("time") for r in rows]
    if outside:
        times.append(s.get("local_time"))
    if not times or None in times or max(times) - min(times) > 300:
        return []
    return [r["value"] for r in rows]


def mapped(hass, p, key, t):
    if not p.get(key) or key in conflicts(p):
        return None
    return measurement(hass.states.get(p[key]), t, "pm10" if key.startswith("pm10") else "pm25")


def measurement(entity, now, role="pm25"):
    """Validate units and report age before allowing local PM2.5 decisions."""
    if entity is None or entity.attributes.get("device_class") != role:
        return None
    unit = str(entity.attributes.get("unit_of_measurement", "")).replace("μ", "µ").replace("³", "3")
    factor = {"µg/m3": 1, "ug/m3": 1, "mg/m3": 1000}.get(unit)
    try:
        value = float(entity.state)
        stamp = int(entity.last_reported.timestamp())
    except TypeError, ValueError, AttributeError, OverflowError:
        return None
    if factor and 0 <= now - stamp <= 1800 and isfinite(value) and 0 <= value * factor <= 10000:
        return [stamp, round(value * factor, 2)]
    return None


def trend(state, reading, now):
    samples = [s for s in state.get("samples", []) if 0 <= now - s[0] <= 3600]
    if reading and (not samples or samples[-1][0] < reading[0]):
        samples.append(reading)
    # Use only the newest continuous sequence, including after a legacy restore.
    for i in range(len(samples) - 1, 0, -1):
        if not 0 < samples[i][0] - samples[i - 1][0] <= 1800:
            samples = samples[i:]
            break
    samples = samples[-24:]
    state["samples"] = samples
    if not reading or not samples or reading[0] - samples[0][0] < 600:
        return None
    delta = reading[1] - samples[0][1]
    return "rising" if delta >= 3 else "falling" if delta <= -3 else "steady"


def power(row):
    return row[8] if len(row) > 8 else None


def groups(items, position, fresh=()):
    """Group observations around a fixed anchor, avoiding long chains of pixels."""
    cells = defaultdict(list)
    result = []
    for row, distance, bearing in sorted(items, key=lambda i: i[0][:4]):
        t, lat, lon, source = row[:4]
        x, y = floor(lat * 40), floor(lon * 40)
        matches = []
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                for g in cells.get((x + dx, y + dy), ()):
                    if t - g["last"] > 43200:
                        continue
                    separation = position(g["anchor"], row)[0]
                    if separation <= 2:
                        matches.append((separation, g))
        if matches:
            g = min(matches, key=lambda pair: pair[0])[1]
        else:
            g = dict(
                id=sha256(str(row[:4]).encode()).hexdigest()[:10],
                anchor=dict(latitude=lat, longitude=lon),
                first=t,
                count=0,
                sources=[],
                peak=None,
                km=distance,
                bearing=bearing,
                point=row[:4],
                timeline=[],
                _members=[],
            )
            result.append(g)
            cells[x, y].append(g)
        if tuple(row[:4]) in fresh:
            g["fresh"] = True
        g["_members"].append(sha256(str(row[:4]).encode()).hexdigest()[:16])
        g["last"] = t
        g["count"] += 1
        if distance <= g["km"]:
            g.update(km=distance, bearing=bearing, point=row[:4])
        if source not in g["sources"]:
            g["sources"].append(source)
        if power(row) is not None:
            g["peak"] = max(g["peak"] or 0, power(row))
        if not g["timeline"] or t != g["timeline"][-1]:
            g["timeline"] = [*g["timeline"][-11:], t]
        g["repeated"] = t - g["first"] >= 1800
    return sorted(result, key=lambda g: g["km"])
