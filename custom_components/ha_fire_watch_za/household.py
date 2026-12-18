"""Local detector state. Independent of fire scoring and regional notifications."""

from time import time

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
    if initial and previous is not None:
        log.append([t, "restart"])
        if previous == state:
            log.append([t, state])
    row["state"] = state
    row.setdefault("since", t)
    events = []
    if previous != state:
        log.append([t, state])
        row["changed"] = t
        if previous in KNOWN and state not in KNOWN:
            events.append("detector_lost")
        if previous is not None and previous not in KNOWN and state in KNOWN:
            events.append("detector_restored")
        if state == "on" and not row.get("open"):
            row["open"] = t
            row.pop("delivery", None)
            events.append("detector_alarm")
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
        key: {v["entity"]: stored.get(key, {}).get(v["entity"], {}) for v in p.get("detectors", [])}
        for key, p in places.items()
        if p.get("detectors")
    }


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
            attrs["reported"] = int(ent.last_reported.timestamp()) if ent else None
            items.append(attrs)
        result[key] = items
    return result


def attach(hass, entry, rt):
    from homeassistant.core import callback
    from homeassistant.exceptions import HomeAssistantError
    from homeassistant.helpers.event import async_track_state_change_event

    devices = {d["entity"]: (k, d) for k, p in rt.places.items() for d in p.get("detectors", [])}
    if not devices:
        return

    async def handle(key, det, state, at):
        async with rt.lock:
            if rt.closed:
                return
            row = rt.household[key][det["entity"]]
            if row.get("state") == state:
                return
            events = observe(row, state, at)
            await rt.save()
            place = rt.places[key]["name"]
            reason = det["room"] + " · " + det["kind"].replace("_", " ") + " · " + state
            for signal in events:
                rt.dispatch(
                    hass, DOMAIN + "_household", signal, place, reason, det["room"], det["kind"]
                )
        if "detector_alarm" in events and not rt.closed:
            for phone in dict.fromkeys(det.get("targets", [])):
                if not phone.startswith("mobile_app_") or not hass.services.has_service(
                    "notify", phone
                ):
                    row["delivery"] = "Unavailable"
                    continue
                try:
                    await hass.services.async_call(
                        "notify",
                        phone,
                        {"title": "Fire Watch ZA · " + place, "message": reason},
                        blocking=True,
                    )
                    if row.get("delivery") != "Failed":
                        row["delivery"] = "Service accepted"
                except HomeAssistantError:
                    row["delivery"] = "Failed"

    @callback
    def changed(event):
        key, det = devices[event.data["entity_id"]]
        state = state_of(event.data.get("new_state"), det["kind"])
        entry.async_create_background_task(
            hass, handle(key, det, state, int(time())), "Household detector update"
        )

    for eid, (key, det) in devices.items():
        observe(
            rt.household[key][eid],
            state_of(hass.states.get(eid), det["kind"]),
            int(time()),
            initial=True,
        )
    entry.async_on_unload(async_track_state_change_event(hass, list(devices), changed))
