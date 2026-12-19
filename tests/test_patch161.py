"""Fictional alarms, no live notifications."""

import asyncio
import sys
from types import SimpleNamespace as NS
from unittest.mock import AsyncMock, Mock

import pytest

from custom_components.ha_fire_watch_za import household as h
from custom_components.ha_fire_watch_za import intelligence14, mission


def test_history_edges():
    r = {"room": "A"}
    h.observe(r, "on", 1)
    for i in range(130):
        h.observe(r, "on", 2 + i, initial=True)
    assert r["history"] == [[1, "on", "A"]] and r["breaks"]
    r["room"] = "B"
    h.observe(r, "off", 150)
    assert r["history"][-1][2] == "B"


def test_rename_and_replacement():
    obj = NS(domain="binary_sensor", platform="demo", unique_id="one", id="1", device_id="d")
    registry = NS(async_get=lambda _: obj, async_get_entity_id=lambda *_: "new")
    det = dict(entity="old", room="A", kind="gas", targets=["p"])
    rt = NS(places={"k": {"detectors": [det]}}, household={"k": {"old": {"open": 1}}})
    h.bind(rt, registry)
    h.bind(rt, registry)
    assert rt.household["k"]["new"]["open"] == 1
    obj.id = "2"
    h.bind(rt, registry)
    assert not rt.places["k"]["detectors"][0]["targets"]
    assert "open" not in rt.household["k"]["new"]
    assert h.destinations(det, [], []) == ["p"]
    assert not h.destinations(det, ["p"], [])


def test_invalid_wind_capture():
    s = {
        "hours": [{"time": 1, "wind": 20, "direction": 270}],
        "outlook": [{"time": 1, "level": "conflict"}],
    }
    a = mission.archive({}, s, 1)
    assert a["forecast"][0][4] == "conflict" and a["provenance"]["hours"] == 1


@pytest.mark.parametrize(
    ("inside", "outside", "now"),
    [([900, 1200, 1500], [600, 900, 1200, 3200], 3200), ([300, 2000, 2300], [1, 2030, 2300], 2300)],
)
def test_both_pair_endpoints(inside, outside, now):
    s = {}
    intelligence14.air(
        {},
        s,
        dict(air_history=dict(indoor=[[t, 4] for t in inside], local=[[t, 5] for t in outside])),
        now,
    )
    assert s["rooms14"][0]["trend16"] is None


async def test_delivery_and_storage(monkeypatch):
    eid = "binary_sensor.a"

    def state(value):
        return NS(state=value, attributes=dict(device_class="smoke"))

    callbacks = []
    tasks = []
    registry = NS(async_get=lambda _: None)
    for name, value in {
        "core": NS(callback=lambda f: f),
        "exceptions": NS(HomeAssistantError=ValueError),
        "helpers": NS(entity_registry=NS(async_get=lambda h: registry)),
        "helpers.event": NS(async_track_state_change_event=lambda h, e, f: callbacks.append(f)),
    }.items():
        monkeypatch.setitem(sys.modules, "homeassistant." + name, value)
    monkeypatch.setitem(sys.modules, "homeassistant", NS())
    entry = NS(
        async_on_unload=lambda _: None,
        async_create_background_task=lambda h, c, n: tasks.append(asyncio.create_task(c)),
    )
    det = dict(entity=eid, kind="smoke", room="Test", targets=["mobile_app_a"])
    row = {}
    gate = asyncio.Event()
    calls = []

    async def notify(_, phone, *args, **kwargs):
        calls.append(phone)
        if len(calls) == 1:
            await gate.wait()
            raise ValueError
        if phone.endswith("slow"):
            raise TimeoutError

    hass = NS(
        states={eid: state("off")},
        services=NS(has_service=lambda _, p: p != "mobile_app_missing", async_call=notify),
    )
    rt = NS(
        closed=False,
        hass=hass,
        entry=entry,
        household={"k": {eid: row}},
        places={"k": dict(name="Site", detectors=[det])},
        lock=asyncio.Lock(),
        save=AsyncMock(side_effect=OSError),
        dispatch=Mock(),
    )
    h.attach(hass, entry, rt)

    def change(v):
        callbacks[0](NS(data=dict(entity_id=eid, new_state=state(v))))

    async with rt.lock:
        change("on")
        async with asyncio.timeout(1):
            while not calls:
                await asyncio.sleep(0)
        assert rt.dispatch.call_count == 1
    await tasks[1]
    assert rt.detector_error
    rt.detector_retry.cancel()
    rt.save.side_effect = None
    change("on")
    change("off")
    change("on")
    await asyncio.gather(*tasks[2:])
    gate.set()
    await tasks[0]
    assert not rt.detector_error and row["delivery"] == "Service accepted"
    assert rt.dispatch.call_count == 3 and len(calls) == 2
    assert row["attempts"][-1][-1] == ["Failed"]
    targets = ["mobile_app_slow", "mobile_app_missing", "mobile_app_a"]
    for order in (targets, targets[::-1]):
        result = await h.deliver(hass, dict(targets=order), "", "")
        assert h.outcome(result) == "Mixed · Service accepted 1, Timed out 1, Unavailable 1"


@pytest.mark.parametrize("legacy", [True, False])
def test_replacement_survives_multiple_reloads(legacy):
    obj = NS(domain="binary_sensor", platform="demo", unique_id="one", id="id", device_id="d")
    registry = NS(async_get=lambda _: obj, async_get_entity_id=lambda *_: "same")
    det = dict(entity="same", room="Original", kind="gas", targets=["mobile_app_fixture"])
    store = {}

    def load(detector):
        places = {"k": {"detectors": [detector]}}
        rt = NS(places=places, household=h.initialise(places, store))
        h.bind(rt, registry)
        store.update(rt.household)
        return rt.places["k"]["detectors"][0]

    old = load(det)
    if not legacy:
        det = old
    store["k"]["same"]["open"] = 100
    obj.device_id = "replacement"
    assert not load(det)["targets"]
    assert "open" not in store["k"]["same"]
    store["k"]["same"]["open"] = 300
    for _ in range(3):
        new = load(det)
        assert not new["targets"]
        assert store["k"]["same"]["open"] == 300
    assert load(dict(new, targets=["mobile_app_new"]))["targets"] == ["mobile_app_new"]
