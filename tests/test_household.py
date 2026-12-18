"""Household state and evidence boundaries."""

from types import SimpleNamespace

import pytest

from custom_components.ha_fire_watch_za import household as h
from custom_components.ha_fire_watch_za import intelligence14 as intel


@pytest.mark.parametrize("kind", h.TYPES)
@pytest.mark.parametrize("state", ["on", "off", "6.0", "unknown", "unavailable"])
def test_alarm_only(kind, state):
    ent = SimpleNamespace(state=state, attributes={"device_class": kind})
    assert h.state_of(ent, kind) == ("unknown" if state == "6.0" else state)
    assert h.state_of(ent, "other") not in h.KNOWN
    assert h.state_of(None, kind) == "missing"


@pytest.mark.parametrize("missing", ["unknown", "unavailable", "missing"])
def test_episode(missing):
    r = {}
    assert not h.observe(r, "off", 1, initial=True)
    assert h.observe(r, "on", 2) == ["detector_alarm"]
    assert h.observe(r, missing, 3) == ["detector_lost"]
    assert r["open"] == 2
    assert not h.observe(r, missing, 4, initial=True)
    assert h.observe(r, "on", 5) == ["detector_restored"]
    assert not h.observe(r, "on", 6)
    assert h.observe(r, "off", 7) == ["detector_clear"]
    assert not r.get("open")
    assert h.observe(r, missing, 8) == ["detector_lost"]
    assert h.observe(r, "off", 9) == ["detector_restored"]


def test_simulation_and_restart():
    r = {}
    assert not h.observe(r, "on", 5, initial=True)
    assert r["open"] == 5
    assert h.drill() == h.drill()
    assert h.drill()[1]["events"] == [["detector_alarm"]] * 2
    assert h.drill()[4]["events"] == [["detector_restored"], []]
    for i in range(300):
        h.observe(r, ["on", "off"][i % 2], i + 10)
    assert len(r["history"]) == 256


def test_room_pairing():
    s = {}
    data = dict(
        air_history=dict(
            indoor=[[i * 300, i + 5] for i in range(5)], local=[[i * 300, 20 - i] for i in range(5)]
        )
    )
    intel.air({}, s, data, 1200)
    r = s["rooms14"][0]
    assert r["trend16"] == [4, -4] and r["baseline16"] == 6.5
    intel.air({}, s, data, 4000)
    assert s["rooms14"][0]["trend16"] is None and s["rooms14"][0]["baseline16"] is None
