"""No network, phone, audible playback or real HA events."""

import asyncio
from types import SimpleNamespace as NS
from unittest.mock import AsyncMock

import pytest

from custom_components.ha_fire_watch_za import centre18, household, intelligence14, review17
from custom_components.ha_fire_watch_za import feedback19 as feedback


def fixture():
    service = AsyncMock()
    det = dict(
        kind="smoke",
        entity="binary_sensor.mock",
        targets=["mobile_app_one", "mobile_app_two"],
        sounds18={"mobile_app_one": "ios_fire"},
        feedback19=True,
    )
    row = dict(episode="test-episode", open=88)
    rt = NS(
        hass=NS(services=NS(has_service=lambda *_: True, async_call=service)),
        closed=False,
        household={"p": {det["entity"]: row}},
        places={"p": {"name": "Test", "id": "p", "detectors": [det]}},
        lock=asyncio.Lock(),
        save=AsyncMock(),
        notices17={"p": []},
    )
    return rt, det, row, service


async def test_feedback_is_per_phone_no_tokens_in_history():
    rt, det, row, service = fixture()
    tracking = feedback.begin(rt, row, det, row["episode"], 100)
    service.side_effect = [None, RuntimeError("fixture")]
    assert await household.deliver(rt.hass, det, "Test", "Alarm", tracking=tracking) == [
        "Service accepted",
        "Failed",
    ]
    payload = service.call_args_list[0].args[2]["data"]
    assert payload["push"]["sound"]["critical"] == 1 and payload["confirmation"]
    token = payload["fwza19"]
    assert token not in str(row)
    received = "mobile_app_notification_received"
    seen = "mobile_app_notification_action"
    assert not feedback.accept(rt, seen, dict(action=feedback.ACK + token), 105)
    assert feedback.accept(rt, received, dict(fwza19=token), 105)
    assert not feedback.accept(rt, received, dict(fwza19=token), 106)
    action = payload["actions"][0]
    assert feedback.accept(rt, seen, action, 107)
    assert not feedback.accept(rt, seen, action, 108)
    assert row["calls19"][0]["receipt"] == 105 and row["calls19"][0]["seen"] == 107
    assert "receipt" not in row["calls19"][1] and "seen" not in row["calls19"][1]
    assert row["open"] == 88 and service.await_count == 2
    assert feedback.phones(rt, det, row)[1]["last"]["status"] == "Failed"


@pytest.mark.parametrize("case", ["closed", "expired", "other", "clear"])
def test_late_action(case):
    rt, det, row, _ = fixture()
    meta = feedback.begin(rt, row, det, row["episode"], 100)
    value = meta["mobile_app_one"][1]["actions"][0]
    if case == "closed":
        rt.closed = True
    if case == "clear":
        row.pop("open")
    if case == "other":
        row["episode"] = "new"
    assert not feedback.accept(
        rt, "mobile_app_notification_action", value, 3700 if case == "expired" else 200
    )


async def test_default_feedback_off():
    rt, det, row, service = fixture()
    det.pop("feedback19")
    tracking = feedback.begin(rt, row, det, row["episode"], 100)
    await household.deliver(rt.hass, det, "Test", "Alarm", tracking=tracking)
    assert all("confirmation" not in c.args[2].get("data", {}) for c in service.call_args_list)
    assert not rt.handles19


async def test_manual_challenge_and_cooldown():
    rt, det, row, service = fixture()
    arg = dict(entity=det["entity"], phone="mobile_app_one", profile="ios_fire", stage="prepare")

    async def do(data, now=100, user="u"):
        return await feedback.test_phone(rt, user, "p", data, now)

    with pytest.raises(ValueError):
        await do(arg)
    row.clear()
    for bad in [dict(phone="mobile_app_missing"), dict(profile="standard"), dict(stage="confirm")]:
        with pytest.raises(ValueError):
            await do(arg | bad)
    token = await do(arg)
    request = arg | token | dict(stage="confirm")
    with pytest.raises(ValueError):
        await do(request, user="other")
    with pytest.raises(ValueError):
        await do(request, 145)
    assert not service.called
    request.update(await do(arg, 146))
    assert (await do(request, 147))["status"] == "Service accepted"
    for data in [request, arg]:
        with pytest.raises(ValueError):
            await do(data, 148)
    assert service.await_count == 1 and service.call_args.args[1] == "mobile_app_one"
    message = service.call_args.args[2]
    assert message["title"].startswith("TEST") and "actions" not in message["data"] and not row


async def test_thread_anchor_retained():
    rt, _, _, _ = fixture()
    item = dict(kind="publication", title="Origin", url="https://example.org", status="reported")
    with pytest.raises(ValueError):
        await review17.mark(rt, "p", item)
    item["publisher"] = "Example"
    await review17.mark(rt, "p", item)
    first = rt.notices17["p"][0]["id"]
    for i in range(66):
        await review17.mark(rt, "p", dict(item, incident=first, title=str(i), status="update"))
    assert rt.notices17["p"][0]["origin19"]["title"] == "Origin"
    assert rt.notices17["p"][-1]["incident"] == first


def test_draft_comparison_does_not_change_live_policy():
    rt, _, _, _ = fixture()
    rt.history = True
    rt.samples18 = {"p": [[300, 2, "++?"], [600, 2, "++?"], [900, 0, "---"]]}
    item = dict(a=2, b=3, coola=60, reseta=15, coolb=0, resetb=5)
    data = centre18.request(rt, None, "compare18", dict(place="p", item=item))
    assert data["prior19"] == [300, 600, 900]
    assert [r[1] for r in data["results"][0]["decisions"]] == ["event", "latched", "short"]
    assert data["results"][1]["missing"] == 2 and "cool17" not in rt.places["p"]
    same_hours = centre18.request(rt, None, "compare18", dict(place="p", item=dict(item, b=2)))
    assert [(r["hours"], r["cooldown"], r["reset"]) for r in same_hours["results"]] == [
        (2, 60, 15),
        (2, 0, 5),
    ]
    with pytest.raises(ValueError):
        centre18.request(rt, None, "compare18", dict(place="p", item=dict(item, coola=-1)))


def test_poll_history_accepts_mixed_schedules_after_upgrade():
    stats, availability = intelligence14.coverage(
        [[100, "modis", True], [200, "modis", False, 3600]], 250
    )
    assert stats == {"modis": [2, 1, 2, 1]}
    assert availability == 50


async def test_next_poll_is_never_counted_as_a_success(monkeypatch):
    from test_patch71 import NOW, ROW, scheduler, tick

    watcher = scheduler(monkeypatch)
    source = watcher.health["N20"]
    source.update(due=NOW, history=True)

    async def fetch(*args):
        source.update(ok=NOW + 300, due=NOW + 20000)
        return [ROW]

    watcher.client.fetch = fetch
    await tick(watcher, 300)
    day = str((NOW + 300 + 7200) // 86400)
    assert watcher.calendar15[day]["N20"][:3] == [1, 1, 1]
    assert watcher.coverage[-1][2:] == [True, NOW + 20000]
