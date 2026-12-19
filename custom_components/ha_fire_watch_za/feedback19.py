"""Opt-in Companion feedback and single-recipient manual tests."""

from time import time
from uuid import uuid4

from .household import deliver, persist, routes

ACK = "FWZA_SEEN19_"


def begin(rt, row, det, episode, now):
    """Keep action handles in memory. Never put tokens into dashboard data or storage."""
    tracking = {}
    if not hasattr(rt, "handles19"):
        rt.handles19 = {}
    rt.handles19 = {k: v for k, v in rt.handles19.items() if v[0] > now and v[1].get("episode") == v[2]}
    for phone in dict.fromkeys(det.get("targets", [])):
        record = dict(
            episode=episode,
            at=now,
            phone=phone,
            profile=det.get("sounds18", {}).get(phone, "standard"),
            status="Pending",
            feedback=bool(det.get("feedback19")),
        )
        row["calls19"] = [*row.get("calls19", []), record][-64:]
        data = {}
        if record["feedback"]:
            receipt, button = uuid4().hex, uuid4().hex
            for key, field in ((receipt, "receipt"), (button, "seen")):
                rt.handles19[key] = (now + 3600, row, episode, record, field)
            data = dict(
                confirmation=True,
                fwza19=receipt,
                actions=[
                    dict(action=ACK + button, title="I've seen this"),
                    dict(action="URI", uri="/fire-watch-za/command-centre", title="Open incident"),
                ],
            )
        tracking[phone] = (record, data)
    return tracking


def accept(rt, event_type, data, now):
    """One feedback signal per opaque phone/episode handle. Never reset an alarm."""
    if getattr(rt, "closed", True) or not isinstance(data, dict):
        return False
    if event_type == "mobile_app_notification_received":
        token = data.get("fwza19")
        if token is None and isinstance(data.get("data"), dict):
            token = data["data"].get("fwza19")
        field = "receipt"
    elif (
        event_type == "mobile_app_notification_action"
        and isinstance(data.get("action"), str)
        and data["action"].startswith(ACK)
    ):
        token = data["action"][len(ACK) :]
        field = "seen"
    else:
        return False
    handle = getattr(rt, "handles19", {}).get(token) if isinstance(token, str) else None
    if not handle or handle[4] != field:
        return False
    expires, row, episode, rec, _ = rt.handles19.pop(token)
    if expires <= now or not row.get("open") or row.get("episode") != episode or rec.get(field):
        return False
    rec[field] = now
    return True


def install(hass, entry, rt):
    async def feedback(event):
        if accept(rt, event.event_type, event.data, int(time())):
            await persist(rt)

    for event in ("mobile_app_notification_received", "mobile_app_notification_action"):
        entry.async_on_unload(hass.bus.async_listen(event, feedback))


def phones(rt, det, row):
    result = []
    for phone, online in routes(rt.hass, det).items():
        rec = next(
            (
                r
                for r in reversed(row.get("calls19", []))
                if r["phone"] == phone and r["episode"] == row.get("episode")
            ),
            None,
        )
        result.append(
            dict(
                phone=phone,
                online=online,
                profile=det.get("sounds18", {}).get(phone, "standard"),
                configured=phone in det.get("ready19", []),
                last=rec,
                feedback=bool(det.get("feedback19")),
            )
        )
    return result


async def test_phone(rt, user, key, item, now=None):
    """Interactive confirmation must match the exact current route. Test sends no actions."""
    now = int(time()) if now is None else now
    place = rt.places[key]
    eid = item["entity"]
    det = next((d for d in place.get("detectors", []) if d["entity"] == eid), None)
    phone = item["phone"]
    if (
        rt.closed
        or not det
        or not routes(rt.hass, det).get(phone)
        or rt.household[key][eid].get("open")
    ):
        raise ValueError
    profile = det.get("sounds18", {}).get(phone, "standard")
    if profile != item["profile"]:
        raise ValueError
    if not hasattr(rt, "tests19"):
        rt.tests19 = {}
    slot = rt.tests19.get(phone, {})
    if now < slot.get("until", 0):
        raise ValueError
    target = (user, key, eid, phone, profile)
    if item.get("stage") == "prepare":
        token = uuid4().hex
        rt.tests19[phone] = dict(token=token, target=target, expires=now + 45)
        return dict(token=token)
    if (
        item.get("stage") != "confirm"
        or not slot.get("token")
        or item.get("token") != slot["token"]
        or slot["target"] != target
        or now >= slot["expires"]
    ):
        raise ValueError
    rt.tests19[phone] = dict(until=now + 300)
    result = await deliver(
        rt.hass,
        dict(det, targets=[phone]),
        "TEST",
        "TEST ONLY · Fire Watch ZA sound check · no incident",
        testing=True,
    )
    return dict(status=result[0])
