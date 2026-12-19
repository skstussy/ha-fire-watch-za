"""Local detector state. Independent of fire scoring and regional notifications."""

import asyncio
import logging
from time import time
from uuid import uuid4

from .const import DOMAIN

TYPES = ("smoke", "gas", "carbon_monoxide")
KNOWN = ("on", "off")


def state_of(entity, kind):
    if entity is None:
        return "missing"
    if entity.state in ("unavailable", "unknown"):
        return entity.state
    if entity.attributes.get("device_class") != kind or entity.state not in KNOWN:
        return "unknown"
    return entity.state


def observe(row, state, t, *, initial=False):
    """Keep episodes open across unavailable and restart."""
    previous = row.get("state")
    if previous == state and not initial:
        return []
    log = row.setdefault("history", [])
    if initial:
        row["boots18"] = [*row.get("boots18", []), [t, state, row.get("open")]][-64:]
    if initial and previous is not None:
        start = row.get("saved", row.get("changed", t))
        row["startup"] = [t, state]
        if start < t:
            row["breaks"] = ([*row.get("breaks", []), [start, t]])[-256:]
    row["state"] = state
    row.setdefault("since", t)
    events = []
    if previous != state:
        if "edges17" not in row:
            row["edges17"] = [uuid4().hex for _ in log]
        row["edges17"] = [*row["edges17"], uuid4().hex][-256:]
        log.append([t, state, row.get("room")])
        row["changed"] = t
        if previous in KNOWN and state not in KNOWN:
            events.append("detector_lost")
        if previous is not None and previous not in KNOWN and state in KNOWN:
            events.append("detector_restored")
        if state == "on" and not row.get("open"):
            row["open"] = t
            row["episode"] = uuid4().hex
            row.pop("results", None)
            row.pop("delivery", None)
            events.append("detector_alarm")
        edge = row["edges17"][-1]
        if row.get("open"):
            row.setdefault("links18", {})[edge] = row.get("episode")
            if len(row["links18"]) > 256:
                keys = set(row["edges17"])
                row["links18"] = {k: v for k, v in row["links18"].items() if k in keys}
        if state == "off" and row.pop("open", None) is not None:
            events.append("detector_clear")
    row["history"] = log[-256:]
    return [] if initial else events


def drill():
    rows = [{}, {}]
    result = []
    for i, (phase, states) in enumerate(
        [
            ("Baseline", ["off", "off"]),
            ("Simultaneous alarms", ["on", "on"]),
            ("Signal lost", ["unavailable", "on"]),
            ("Restart", ["unavailable", "on"]),
            ("Reconnected", ["on", "on"]),
            ("Explicit clear", ["off", "off"]),
        ]
    ):
        events = [observe(r, s, i + 1, initial=i in (0, 3)) for r, s in zip(rows, states, strict=True)]
        result.append(dict(name=phase, states=states, events=events))
    return result


def initialise(places, stored):
    return {
        key: {
            v["entity"]: stored.get(key, {}).get(
                v["entity"],
                next(
                    (x for x in stored.get(key, {}).values() if x.get("configured") == v["entity"]), {}
                ),
            )
            for v in p.get("detectors", [])
        }
        for key, p in places.items()
        if p.get("detectors")
    }


def bind(rt, registry):
    """Recover verified renames and quarantine reused IDs. Legacy data binds on first upgrade."""
    for key, rows in rt.household.items():
        p = rt.places[key]
        updated = []
        resolved = {}
        for original in p["detectors"]:
            det = dict(original)
            eid = det["entity"]
            row = rows[eid]
            # Options from a legacy install can outlive the original registry entry.
            # Keep the replacement isolated until a configuration save binds its identity.
            pending = row.get("replaced") and det.get("identity") != row.get("identity")
            identity = row.get("identity") if pending else det.get("identity") or row.get("identity")
            if identity:
                current = registry.async_get_entity_id(*identity[:3])
                if current:
                    eid = current
            obj = registry.async_get(eid)
            new = [obj.domain, obj.platform, obj.unique_id, obj.id, obj.device_id] if obj else None
            if (new and identity and new != identity) or row.get("kind", det["kind"]) != det["kind"]:
                row = {}
                pending = True
            if pending:
                det.update(targets=[], health={}, room=eid, sounds18={}, ready19=[], feedback19=False)
                row["replaced"] = True
            else:
                row.pop("replaced", None)
            if new:
                det["identity"] = new
            det["entity"] = eid
            row.update(
                configured=original["entity"],
                identity=new or identity,
                kind=det["kind"],
                room=det["room"],
            )
            if obj and obj.device_id and hasattr(registry, "entities"):
                from homeassistant.helpers import entity_registry as er

                peers = er.async_entries_for_device(registry, obj.device_id)
                det["diagnostics"] = [
                    x.entity_id
                    for x in peers
                    if x.domain == "sensor"
                    and not x.disabled
                    and x.entity_id not in det.get("health", {}).values()
                ][:8]
            updated.append(det)
            resolved[eid] = row
        rt.places[key] = dict(p, detectors=updated)
        rt.household[key] = resolved


def destinations(det, phones, selected):
    """Keep saved routes during a service outage, unless explicitly removed."""
    return list(dict.fromkeys([*selected, *(x for x in det["targets"] if x not in phones)]))


def routes(hass, det):
    return {
        p: p.startswith("mobile_app_") and hass.services.has_service("notify", p)
        for p in dict.fromkeys(det.get("targets", []))
    }


SOUNDS = ("ios_fire", "ios_default", "android_fire", "android_alarm")


def sound_routes(det, phones, submitted):
    """A sound selector cannot grant a new route. Preserve offline choices only."""
    selected = set(submitted.get("targets", []))
    result = (
        {}
        if submitted.get("drop_offline")
        else {
            k: v
            for k, v in det.get("sounds18", {}).items()
            if k in det.get("targets", []) and k not in phones and v in SOUNDS
        }
    )
    for mode in SOUNDS:
        for destination in submitted.get(mode, []):
            if destination not in phones or destination not in selected or destination in result:
                raise ValueError
            result[destination] = mode
    return result


def alarm_payload(det, phone, place, reason):
    """Only the household alarm path can request critical delivery."""
    payload = {"title": "Fire Watch ZA · " + place, "message": reason}
    mode = det.get("sounds18", {}).get(phone)
    if phone not in det.get("targets", []) or mode not in SOUNDS:
        return payload
    if mode.startswith("ios_"):
        name = "FireWatchZA.wav" if mode == "ios_fire" else "default"
        payload["data"] = {"push": {"sound": {"name": name, "critical": 1, "volume": 1.0}}}
    else:
        channel = "Fire Watch ZA" if mode == "android_fire" else "alarm_stream"
        payload["data"] = {"channel": channel, "importance": "high", "priority": "high", "ttl": 0}
    return payload


async def deliver(hass, det, place, reason, *, tracking=None, testing=False):
    limit = asyncio.Semaphore(4)

    async def call(phone, ok):
        if not ok:
            return "Unavailable"
        async with limit:
            try:
                async with asyncio.timeout(10):
                    payload = alarm_payload(det, phone, place, reason)
                    if testing:
                        payload["title"] = "TEST ONLY · Fire Watch ZA"
                    if tracking and tracking[phone][1]:
                        payload.setdefault("data", {}).update(tracking[phone][1])
                    await hass.services.async_call(
                        "notify",
                        phone,
                        payload,
                        blocking=True,
                    )
                return "Service accepted"
            except TimeoutError:
                return "Timed out"
            except Exception:
                # A failing service must not discard sibling results. Cancellation propagates.
                logging.getLogger(__name__).warning("Household notification service failed")
                return "Failed"

    async def run(k, v):
        outcome = await call(k, v)
        if tracking:
            tracking[k][0].update(status=outcome, completed=int(time()))
        return outcome

    return await asyncio.gather(*(run(k, v) for k, v in routes(hass, det).items()))


def outcome(results):
    return (
        results[0]
        if len(set(results)) == 1
        else "Mixed · " + ", ".join(f"{x} {results.count(x)}" for x in sorted(set(results)))
    )


async def persist(rt):
    # Storage is serialised with the provider store, never with alarm dispatch.
    async with rt.lock:
        if rt.closed:
            return
        try:
            await rt.save()
            rt.detector_error = False
        except Exception:
            logging.getLogger(__name__).exception("Detector history write failed, retrying")
            rt.detector_error = True
            if not getattr(rt, "detector_retry", None):

                def retry():
                    rt.detector_retry = None
                    if not rt.closed:
                        rt.entry.async_create_background_task(
                            rt.hass, persist(rt), "Detector save retry"
                        )

                rt.detector_retry = asyncio.get_running_loop().call_later(10, retry)


def payload(rt):
    result = {}
    for key, rows in rt.household.items():
        items = []
        for det in rt.places[key]["detectors"]:
            eid = det["entity"]
            ent = rt.hass.states.get(eid)
            attrs = dict(
                rows[eid],
                entity=eid,
                kind=det["kind"],
                room=det["room"],
                health=det.get("health", {}),
                routes=len(det.get("targets", [])),
            )
            from .feedback19 import phones

            attrs["phones19"] = phones(rt, det, rows[eid])
            attrs.pop("identity", None)
            attrs.pop("configured", None)
            attrs["diagnostics"] = det.get("diagnostics", [])
            attrs["storage_error"] = getattr(rt, "detector_error", False)
            attrs["reported"] = int(ent.last_reported.timestamp()) if ent else None
            items.append(attrs)
        result[key] = items
    return result


def complete(row, episode, results):
    """Apply a recipient result only to its original episode."""
    row["attempts"] = ([*row.get("attempts", []), [episode, int(time()), results]])[-32:]
    if row.get("episode") != episode:
        return False
    row.update(results=results, delivery=outcome(results))
    return True


def attach(hass, entry, rt):
    from homeassistant.core import callback
    from homeassistant.helpers import entity_registry as er
    from homeassistant.helpers.event import async_track_state_change_event

    registry = er.async_get(hass)
    bind(rt, registry)
    devices = {d["entity"]: (k, d) for k, p in rt.places.items() for d in p.get("detectors", [])}
    if not devices:
        return

    def read(det, ent):
        obj = registry.async_get(det["entity"])
        if det.get("identity") and (
            not obj or obj.id != det["identity"][3] or obj.device_id != det["identity"][4]
        ):
            return "missing"
        return state_of(ent, det["kind"])

    async def send(row, episode, det, place, reason):
        if rt.closed:
            return
        from .feedback19 import begin

        tracking = begin(rt, row, det, episode, int(time()))
        results = await deliver(hass, det, place, reason, tracking=tracking)
        if rt.closed or not results:
            return
        complete(row, episode, results)
        await persist(rt)

    @callback
    def changed(event):
        if rt.closed:
            return
        key, det = devices[event.data["entity_id"]]
        row = rt.household[key][det["entity"]]
        state = read(det, event.data.get("new_state"))
        if row.get("state") == state:
            return
        events = observe(row, state, int(time()))
        place = rt.places[key]["name"]
        reason = det["room"] + " · " + det["kind"].replace("_", " ") + " · " + state
        for signal in events:
            rt.dispatch(
                hass,
                DOMAIN + "_household",
                signal,
                place,
                reason,
                det["room"],
                det["kind"],
                det["entity"],
            )
        if "detector_alarm" in events and det.get("targets"):
            row["delivery"] = "Pending"
            entry.async_create_background_task(
                hass, send(row, row["episode"], det, place, reason), "Household delivery"
            )
        entry.async_create_background_task(hass, persist(rt), "Household history")

    for eid, (key, det) in devices.items():
        row = rt.household[key][eid]
        for rec in row.get("calls19", []):
            if rec.get("status") == "Pending":
                rec["status"] = "Outcome unknown"
        if row.get("delivery") == "Pending":
            row["delivery"] = "Outcome unknown"
        observe(row, read(det, hass.states.get(eid)), int(time()), initial=True)
    entry.async_on_unload(async_track_state_change_event(hass, list(devices), changed))
