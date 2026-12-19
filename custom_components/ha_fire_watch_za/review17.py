"""Independent wind persistence, rehearsal and privacy-safe summaries."""

from datetime import date
from math import isfinite
from time import time
from urllib.parse import urlsplit

from .const import VERSION
from .household import observe, routes


def aligned(hour):
    """Use the existing source-specific support classification, never a gas reading."""
    if not hour or hour.get("level") in ("unknown", "conflict", None):
        return None
    return hour["level"] in ("possible", "supported") and bool(hour.get("point"))


def sustained(state, place, snap, t):
    """Require consecutive forecasts for one observation, plus distinct clear evaluations."""
    required = int(place.get("persist17", 0))
    if not required:
        state.pop("wind17", None)
        return False
    tracker = state.setdefault("wind17", {})
    first = t - t % 3600
    slots = {h["time"]: h for h in snap.get("outlook", [])}
    hours = [slots.get(first + i * 3600) for i in range(required)]
    flags = [aligned(h) for h in hours]
    if None in flags or "weather" in snap.get("failed", []):
        tracker.pop("clear", None)
        return False
    if not all(flags) or len({tuple(h["point"][:4]) for h in hours}) != 1:
        if flags[0] is False:
            if t - tracker.get("last", t) > 600:
                tracker.pop("clear", None)
            tracker["last"] = t
            if t - tracker.setdefault("clear", t) >= place.get("reset17", 30) * 60:
                tracker["active"] = False
        else:
            tracker.pop("clear", None)
        return False
    tracker.pop("clear", None)
    if tracker.get("active") or t < tracker.get("until", 0):
        return False
    tracker.update(active=True, until=t + place.get("cool17", 180) * 60)
    return True


def rehearsal():
    """Pure synthetic timeline with no entry, HA services or dispatcher."""
    rows = [{}, {}, {}]
    result = []
    for at, (name, states) in enumerate(
        [
            ("Baseline", ("off", "off", "off")),
            ("Overlapping alarms", ("on", "on", "off")),
            ("Signal lost", ("on", "on", "unavailable")),
            ("Restart", ("on", "on", "unavailable")),
            ("New episode", ("off", "on", "off")),
            ("Re-alarm", ("on", "on", "off")),
            ("Earlier response delayed", ("on", "off", "off")),
            ("Reported clear", ("off", "off", "off")),
        ]
    ):
        events = [
            observe(r, value, at + 1, initial=at in (0, 3))
            for r, value in zip(rows, states, strict=True)
        ]
        if at == 1:
            old = rows[0]["episode"]
        result.append(
            dict(name=name, states=states, events=events, ignored=at == 6 and old != rows[0]["episode"])
        )
    return result


def route_preview(hass, p):
    items = []
    for d in p.get("detectors", []):
        choices = routes(hass, d)
        items.append(
            dict(
                room=d["room"],
                kind=d["kind"],
                destinations=[dict(service=k, available=v) for k, v in choices.items()],
            )
        )
    return items


def public_counts(rt, allowed, permitted):
    """Produce a standalone response with no place names, history or entity identifiers."""
    counts = {"alarms": 0, "unresolved": 0, "unknown": 0, "clear": 0}
    for key, devices in rt.household.items():
        if allowed is not None and key not in allowed:
            continue
        for eid, row in devices.items():
            if not permitted(eid):
                continue
            state = row.get("state")
            counts[
                "alarms"
                if state == "on"
                else "clear"
                if state == "off"
                else "unresolved"
                if row.get("open")
                else "unknown"
            ] += 1
    return counts


def support(rt):
    """Strict numeric and boolean allowlist. All strings except the package version are omitted."""
    now = int(time())
    providers = []
    for key in sorted(rt.health):
        values = rt.health[key]
        latency = [
            x[1] for x in values.get("latency", []) if type(x[1]) in (int, float) and isfinite(x[1])
        ]
        providers.append(
            dict(
                errors=int(values.get("errors", 0)),
                last_ms=latency[-1] if latency else None,
                backoff=values.get("due", 0) > now,
            )
        )
    return dict(
        version=VERSION,
        retention_days=rt.days,
        rows=len(rt.rows),
        missing_days=len(rt.gaps),
        providers=providers,
        storage_bytes=sum(v[1] for v in getattr(rt.store, "index", {}).values()),
        truncated=bool(rt.truncated),
    )


async def mark(rt, key, item):
    """Append only. Never modify observed states, phone acknowledgements or official cases."""
    async with rt.lock:
        if rt.closed or (
            key not in rt.household and key not in rt.review17 and key not in rt.notices17
        ):
            raise ValueError
        kind = item["kind"]
        at = int(time())
        if kind == "publication":
            url = item["url"].strip()
            source = urlsplit(url)
            label = item["title"].strip()
            if not (
                source.scheme == "https"
                and source.hostname
                and not source.username
                and not source.password
                and len(url) <= 500
                and 0 < len(label) <= 90
                and item["status"] in ("reported", "resolved")
            ):
                raise ValueError
            entries = rt.notices17.setdefault(key, [])
            entries.append(dict(time=at, title=label, url=url, status=item["status"]))
            del entries[:-64]
        elif kind == "review":
            category = item["category"]
            stamp = int(item["stamp"])
            if category not in ("alarm", "heat", "official", "forecast") or not 0 < stamp <= at:
                raise ValueError
            index = str(item.get("index", ""))
            if len(index) > 255:
                raise ValueError
            entries = rt.review17.setdefault(key, [])
            entries.append([category, stamp, index, at])
            del entries[:-128]
        else:
            if kind not in ("test", "battery", "manufactured", "replace"):
                raise ValueError
            row = rt.household[key][item["entity"]]
            day = date.fromisoformat(item["date"])
            if kind != "replace" and day > date.today():
                raise ValueError
            records = row.setdefault("maintenance", [])
            records.append([kind, day.isoformat(), at])
            del records[:-64]
        await rt.save()
