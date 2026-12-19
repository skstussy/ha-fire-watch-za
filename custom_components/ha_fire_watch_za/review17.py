"""Independent wind persistence, rehearsal and privacy-safe summaries."""

from datetime import date, datetime
from math import isfinite
from time import time
from urllib.parse import urlsplit
from uuid import uuid4

from . import household
from .const import VERSION
from .household import observe, routes
from .model import SAST


def aligned(hour):
    """Use the existing source-specific support classification, never a gas reading."""
    if not hour or hour.get("level") in ("unknown", "conflict", None):
        return None
    return hour["level"] in ("possible", "supported") and bool(hour.get("point"))


def sustained(state, place, snap, t):
    """Require consecutive forecasts for one observation, plus distinct clear evaluations."""
    required = int(place.get("persist17", 0))
    if required == 1:
        required = 2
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
    qualifies = (
        snap["run17"] >= required
        if "run17" in snap
        else all(flags) and len({tuple(h["point"][:4]) for h in hours}) == 1
    )
    if not qualifies:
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
        ignored = False
        if at == 5:
            household.complete(rows[0], rows[0]["episode"], ["Service accepted"])
        if at == 6:
            ignored = (
                not household.complete(rows[0], old, ["Failed"])
                and rows[0]["delivery"] == "Service accepted"
            )
        result.append(dict(name=name, states=states, events=events, ignored=ignored))
    return result


def route_preview(hass, p):
    items = []
    for d in p.get("detectors", []):
        choices = routes(hass, d)
        items.append(
            dict(
                room=d["room"],
                kind=d["kind"],
                destinations=[
                    dict(service=k, available=v, sound=d.get("sounds18", {}).get(k, "standard"))
                    for k, v in choices.items()
                ],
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
                backoff=bool(values.get("errors") or values.get("error"))
                and values.get("due", 0) > now,
                paused=values.get("circuit_until", 0) > now,
                limited=values.get("error") in ("Provider rate limit", "HTTP 429")
                and values.get("due", 0) > now,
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


def migrate(rt):
    """Resolve legacy indices only when the original review is unambiguous."""
    for key, notices in rt.notices17.items():
        for item in notices:
            item.setdefault("id", uuid4().hex)
        devices = rt.household.get(key, {})
        for d in devices.values():
            if "schedule18" not in d:
                d["schedule18"] = next(
                    (x for x in reversed(d.get("maintenance", [])) if x[0] in ("remind", "cancel")),
                    None,
                )
            if len(d.get("edges17", [])) != len(d.get("history", [])):
                d["edges17"] = [uuid4().hex for _ in d["history"]]
        for mark in rt.review17[key]:
            category, stamp, ref, _ = mark
            if category == "heat" and str(ref).count(",") == 3:
                # JS formats coordinates as numbers. Only migrate a unique observation.
                try:
                    sec, lat, lon, sensor = ref.split(",")
                    hits = [
                        r
                        for r in getattr(rt, "rows", [])
                        if len(r) > 7
                        and r[7] == stamp
                        and r[0] == int(sec)
                        and r[1] == float(lat)
                        and r[2] == float(lon)
                        and r[3] == sensor
                    ]
                    if len(hits) == 1:
                        mark[2] = ref + "," + str(hits[0][5])
                except ValueError:
                    pass
                continue
            if category == "official":
                ids = [x["id"] for x in notices if x["time"] == stamp]
            elif category == "alarm" and ref in devices:
                d = devices[ref]
                ids = [
                    i
                    for edge, i in zip(d.get("history", []), d.get("edges17", []), strict=True)
                    if edge[0] == stamp
                ]
            else:
                continue
            if len(ids) == 1:
                mark[2] = ids[0]


async def mark(rt, key, item):
    """Append only. Never modify observed states, phone acknowledgements or official cases."""
    async with rt.lock:
        if rt.closed or (
            key not in rt.household and key not in rt.review17 and key not in rt.notices17
        ):
            raise ValueError
        kind = item["kind"]
        request = str(item.get("request", ""))
        if len(request) > 80:
            raise ValueError
        if not hasattr(rt, "writes17"):
            rt.writes17 = {}
        saved = rt.writes17.get(key, [])
        if request and request in saved:
            return
        at = int(time())
        schedule = None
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
                and item["status"] in ("reported", "resolved", "update", "correction")
            ):
                raise ValueError
            entries = rt.notices17.setdefault(key, [])
            previous = entries[:]
            identity = uuid4().hex
            publisher = item.get("publisher", "").strip()
            published = item.get("published")
            if not publisher or len(publisher) > 90 or (published and not 0 < int(published) <= at):
                raise ValueError
            ref = item.get("incident") or identity
            if item["status"] != "reported":
                if not any(x.get("incident", x.get("id")) == ref for x in entries):
                    raise ValueError
            else:
                ref = identity
            root = next((x for x in entries if x.get("incident", x.get("id")) == ref), None)
            summary = (
                (
                    root.get("origin19")
                    or {k: root.get(k) for k in ("title", "time", "publisher", "status")}
                )
                if root
                else None
            )
            entries.append(
                dict(
                    origin19=summary,
                    id=identity,
                    time=at,
                    title=label,
                    url=url,
                    status=item["status"],
                    incident=ref,
                    publisher=publisher,
                    published=int(published) if published else None,
                )
            )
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
            previous = entries[:]
            entries.append([category, stamp, index, at])
            del entries[:-128]
        else:
            if kind not in (
                "test",
                "battery",
                "manufactured",
                "replace",
                "remind",
                "cancel",
                "correction",
            ):
                raise ValueError
            row = rt.household[key][item["entity"]]
            today = datetime.fromtimestamp(at, SAST).date()
            day = today if kind == "cancel" else date.fromisoformat(item["date"])
            if kind == "remind" and day <= today:
                raise ValueError
            if kind not in ("replace", "remind", "correction") and day > today:
                raise ValueError
            records = entries = row.setdefault("maintenance", [])
            previous = entries[:]
            if kind == "correction":
                index = int(item["index"])
                if (
                    not 0 <= index < len(records)
                    or records[index] != item["original"]
                    or (records[index][0] != "replace" and day > today)
                    or records[index][0] in ("remind", "cancel", "correction")
                ):
                    raise ValueError
                records.append([kind, day.isoformat(), at, records[index][:3]])
            else:
                records.append([kind, day.isoformat(), at])
            if kind in ("remind", "cancel"):
                schedule = (row, row.get("schedule18"))
                row["schedule18"] = records[-1]
            del records[:-64]
        if request:
            rt.writes17[key] = [*saved, request][-256:]
        try:
            await rt.save()
        except BaseException:
            if schedule:
                schedule[0]["schedule18"] = schedule[1]
            entries[:] = previous
            rt.writes17[key] = saved
            raise
