"""Bounded private air journal. Manual observations never enter live decision inputs."""

from math import isfinite
from secrets import token_hex
from statistics import median
from time import time

from . import air21
from .const import DAY, DOMAIN
from .review17 import aligned

# These are supporting readings only. Never infer CO from CO2, or PM from a gas channel.
CONTEXT = {
    "temp20": ("temperature", ("°C", "°F")),
    "humidity20": ("humidity", ("%",)),
    "co20": ("carbon_monoxide", ("ppm", "ppb", "µg/m³", "mg/m³")),
    "co2_20": ("carbon_dioxide", ("ppm",)),
    "tvoc20": ("volatile_organic_compounds", ("µg/m³", "mg/m³")),
    "hcho20": ("formaldehyde", ("µg/m³", "mg/m³")),
}
OPTIONS = (*CONTEXT, "cadence20", "dwell20", "rise20", "settle20", "room20")
CATEGORIES = ("reading", "move", "cooking", "cleaning", "opening", "purifier")
TOPICS = {
    "air_rise20": "Sustained indoor particle rise. Source unknown.",
    "air_wind20": "Indoor rise overlaps forecast winds from a heat observation. Cause unverified.",
    "air_lost20": "Indoor particle readings interrupted.",
    "air_back20": "Fresh indoor particle data resumed.",
    "air_eased20": "Indoor particles returned near the earlier baseline. Air safety unknown.",
}


def signature(p):
    return [
        p.get(k)
        for k in (
            "indoor_pm",
            "local_pm",
            "pm10_in",
            "purifier",
            "opening",
            "indoor_limit",
            "local_threshold",
            *OPTIONS,
        )
    ]


def restore(data, p, old, history):
    if p.get("location") != old.get("location"):
        return {}
    data = dict(data)
    if signature(old) != signature(p):
        data = {"journal": data.get("journal", [])}
    if not history:
        data.pop("journal", None)
        data.pop("trace", None)
        data.pop("periods", None)
        data.pop("hours21", None)
        data.pop("since21", None)
    return data


def context(hass, p, now):
    result = {}
    for key, (kind, units) in CONTEXT.items():
        if not p.get(key):
            continue
        entity = hass.states.get(p[key])
        result[key] = None
        if not entity:
            continue
        unit = (
            str(entity.attributes.get("unit_of_measurement", ""))
            .replace("μ", "µ")
            .replace("ug/m3", "µg/m³")
            .replace("g/m3", "g/m³")
        )
        actual = entity.attributes.get("device_class")
        identified = actual == kind
        if key == "hcho20":
            label = (p[key] + " " + str(entity.attributes.get("friendly_name", ""))).lower()
            identified = identified or (
                actual in (None, "volatile_organic_compounds")
                and ("hcho" in label or "formaldehyde" in label)
            )
        if key == "tvoc20" and actual == "volatile_organic_compounds_parts":
            identified = True
            units = ("ppm", "ppb")
        if not identified or unit not in units:
            continue
        try:
            stamp = int(entity.last_reported.timestamp())
            v = float(entity.state)
        except AttributeError, ValueError, TypeError, OverflowError:
            continue
        if not isfinite(v) or not 0 <= now - stamp <= 1800 or (key != "temp20" and v < 0):
            continue
        if (key == "humidity20" and v > 100) or (
            key == "temp20" and not -80 <= (v if unit == "°C" else (v - 32) / 1.8) <= 100
        ):
            continue
        result[key] = [stamp, round(v, 3), unit]
    return result


def report(data, item, t, retention):
    """Append an immutable spot check or supported activity. Only correct the latest revision."""
    kind = item["kind"]
    at = item["at"]
    room = item["room"]
    if kind not in CATEGORIES or not isinstance(room, str) or not 1 <= len(room.strip()) <= 32:
        raise ValueError
    if type(at) is not int or not 0 <= t - at < retention * DAY or any(ord(c) < 32 for c in room):
        raise ValueError
    row = dict(id=token_hex(8), room=room.strip(), kind=kind, at=at, entered=t)
    if kind == "reading":
        for key in ("pm25", "pm10"):
            n = item.get(key)
            if key == "pm10" and n is None:
                continue
            if type(n) not in (int, float) or not isfinite(n) or not 0 <= n <= 10000:
                raise ValueError
            row[key] = round(n, 2)
    log = [x for x in data.get("journal", []) if t - x["at"] < retention * DAY]
    if prior := item.get("correct"):
        original = next((x for x in log if x["id"] == prior), None)
        if not original or original["kind"] != kind or any(x.get("correct") == prior for x in log):
            raise ValueError
        row["correct"] = prior
    data["journal"] = [*log[-255:], row]
    return row


def preview(data, t):
    """Separate observations known at t from future corrections and later receipts."""
    rows = [r for r in data.get("journal", []) if r["entered"] <= t and r["at"] <= t]
    replaced = {r.get("correct") for r in rows}
    return [r for r in rows if r["id"] not in replaced]


def episode(data, p, s, t, history=True, observations=None):
    """Evaluate a new distinct main indoor report. One transition per episode."""
    if not p.get("indoor_pm"):
        return {}
    events = {}
    stamp = s.get("indoor_time")
    value = s.get("indoor")
    gap = min(1800, max(600, int(p.get("cadence20", 5)) * 120))
    current = value is not None and stamp is not None and 0 <= t - stamp <= gap
    prior = data.get("last")
    previous = data.get("fresh")
    if prior is not None and current and (stamp < prior or (not previous and stamp == prior)):
        current = False
    data["fresh"] = current
    data["gap"] = gap
    if data.get("verified") and previous is not None and previous != current:
        key = "air_back20" if current else "air_lost20"
        events[key] = TOPICS[key]
    if not current or (prior is not None and stamp - prior > gap):
        data["n"] = 0
        for key in ("recent", "start", "return", "base", "match", "candidate", "settled"):
            data.pop(key, None)
        if data.get("active"):
            data["interrupted"] = True
    if not current or (prior is not None and stamp <= prior):
        return events
    data["last"] = stamp
    data.setdefault("settled", stamp + int(p.get("settle20", 30)) * 60)
    data["n"] = data.get("n", 0) + 1
    hour = stamp - stamp % 3600
    wind = next((h for h in s.get("outlook", []) if h["time"] == hour), None)
    match = aligned(wind) if not s.get("failed") and p.get("smoke_enabled", True) else None
    point = wind.get("point") if match else None
    if match and observations is not None:
        # Outlook contains only a four-field source key. Resolve the actual receipt.
        point = next((row for row, _, _ in observations if row[:4] == point[:4]), None)
        if not point or len(point) < 8:
            match = None
    if match and (
        len(point) < 4
        or point[0] > stamp
        or stamp - point[0] > 21600
        or (len(point) > 7 and (not point[7] or point[7] > stamp))
    ):
        match = None
    data["match"] = match
    if history:
        data.setdefault("since21", stamp)
        if stamp >= data["settled"]:
            air21.accumulate(data, stamp, value)
        row = [
            stamp,
            value,
            t,
            match,
            s.get("purifier"),
            s.get("equipment", {}).get("opening"),
            s.get("local") if s.get("local_time") and abs(stamp - s["local_time"]) <= 300 else None,
            point[:6] if match else None,
            s.get("local_time")
            if s.get("local_time") and abs(stamp - s["local_time"]) <= 300
            else None,
        ]
        data["trace"] = [*[r for r in data.get("trace", []) if 0 <= t - r[0] < DAY][-287:], row]
    if stamp < data["settled"]:
        return events
    recent = [r for r in data.get("recent", []) if 0 < stamp - r[0] <= 3600]
    data["recent"] = [*recent[-23:], [stamp, value]]
    if data.get("active"):
        threshold = data["locked"] + p.get("rise20", 10) / 2
        if value <= threshold and value < p.get("indoor_limit", 35):
            start = data.setdefault("return", stamp)
            if stamp - start >= p.get("dwell20", 15) * 60:
                data["ended"] = [data.pop("active"), stamp, data.pop("interrupted", False)]
                for field in ("return", "match_at", "locked", "base"):
                    data.pop(field, None)
                data["recent"] = [[stamp, value]]
                events["air_eased20"] = TOPICS["air_eased20"]
        else:
            data.pop("return", None)
    elif len(recent) >= 3 and stamp - recent[0][0] >= 900:
        base = data.get("candidate", median(r[1] for r in recent))
        data["base"] = base
        if value >= max(p.get("indoor_limit", 35), base + p.get("rise20", 10)):
            data["candidate"] = base
            if stamp - data.setdefault("start", stamp) >= p.get("dwell20", 15) * 60:
                data["active"] = data.pop("start")
                data["locked"] = data.pop("candidate")
                events["air_rise20"] = TOPICS["air_rise20"]
        else:
            data.pop("candidate", None)
            data.pop("start", None)
    if (
        data.get("active")
        and match
        and not data.get("match_at")
        and not data.get("return")
        and value >= max(p.get("indoor_limit", 35), data["locked"] + p.get("rise20", 10))
    ):
        data["match_at"] = stamp
        events["air_wind20"] = TOPICS["air_wind20"]
    return events if data.get("verified") else {}


def evaluate(data, p, s, t, history, days, observations=None):
    if data.get("journal"):
        data["journal"] = [x for x in data["journal"] if t - x["at"] < days * DAY]
    if data.get("trace"):
        data["trace"] = [x for x in data["trace"] if 0 <= t - x[0] < DAY]
    if not p.get("indoor_pm"):
        return {}
    old = data.get("evaluated")
    results = episode(data, p, s, t, history, observations)
    air21.trim(data, t, days)
    data["evaluated"] = t
    if not old or not data.get("verified"):
        return {}
    last = data.setdefault("sent", {})
    allowed = {}
    for k, v in results.items():
        if t - last.get(k, -DAY) >= p.get("cooldown", 60) * 60:
            last[k] = t
            allowed[k] = v
    return allowed


def current(data, key, t):
    if not data.get("verified"):
        return False
    if key == "air_lost20":
        return data.get("fresh") is False
    if not data.get("fresh") or not 0 <= t - data.get("last", 0) <= data.get("gap", 0):
        return False
    if key == "air_rise20":
        return bool(data.get("active")) and not data.get("return")
    if key == "air_wind20":
        return bool(
            data.get("active") and data.get("match") and data.get("match_at") and not data.get("return")
        )
    return False


def drill():
    """Pure synthetic checks. Neither a dispatch object nor a real place is available."""
    t = 1800000000
    d = {"verified": 1}
    p = dict(indoor_pm="synthetic", dwell20=10, settle20=0)
    hits = []
    for i, value in enumerate([8, 9, 8, 42, 45, 42, 41, 10, 9, 8]):
        now = t + i * 300
        wind = dict(time=now - now % 3600, level="supported", point=[t, -30, 24, "N20"])
        hits.extend(episode(d, p, dict(indoor=value, indoor_time=now, outlook=[wind]), now))
    hits.extend(episode(d, p, {}, now + 1200))
    hits.extend(episode(d, p, dict(indoor=12, indoor_time=now + 1500), now + 1500))
    expected = list(TOPICS)
    return {"events": hits, "passed": sorted(hits) == sorted(expected)}


async def change(rt, place, item):
    """Called only from the administrator websocket endpoint."""
    if item.get("op") == "drill":
        return drill()
    async with rt.lock:
        now = int(time())
        if rt.closed or place not in rt.places:
            raise ValueError
        data = rt.air20[place]
        place_config = rt.places[place]
        op = item.get("op")
        if op == "entry" and rt.history:
            report(data, item, now, rt.days)
        elif op == "verify":
            if (
                not place_config.get("indoor_pm")
                or not data.get("fresh")
                or data.get("n", 0) < 3
                or now - data["last"] > data["gap"]
                or now < data["settled"]
                or item.get("at") != data["last"]
                or item.get("checked") is not True
            ):
                raise ValueError
            data["verified"] = now
        elif op == "pause":
            data.pop("verified", None)
        else:
            raise ValueError
        await rt.save()
    rt.dispatch(rt.hass, DOMAIN + "_update")
    return dict(
        saved=True,
        now=now,
        data={**air21.payload(data, place_config, now), "context": context(rt.hass, place_config, now)},
    )
