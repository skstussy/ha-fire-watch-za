"""Regression probes for particle evidence on upgrade."""

from datetime import UTC, datetime
from types import SimpleNamespace as NS

import pytest

from custom_components.ha_fire_watch_za import analytics as a
from custom_components.ha_fire_watch_za import assessment, centre18, inspector15, watchdesk

T = 2000000000


def sensor(role, age=0):
    return NS(
        entity_id="sensor.air",
        state="0.042",
        attributes={"unit_of_measurement": "mg/m³", "device_class": role},
        last_reported=datetime.fromtimestamp(T - age, UTC),
    )


@pytest.mark.parametrize("offset", [-301, -300, 0, 300, 301, 1740])
def test_alignment(offset):
    s = dict(
        particles={},
        indoor=54,
        local=5,
        indoor_time=T + min(offset, 0),
        local_time=T - max(offset, 0),
        rule_distance=5,
    )
    watchdesk.air_history(s, {}, T, None)
    valid = abs(offset) <= 300
    assert s["pm_gap"] == (49 if valid else None)
    rule = dict(pm=4, indoor=25, km=10, support=False)
    assert assessment.condition(rule, s) is (True if valid else None)
    assert assessment.condition(dict(rule, join="any"), s) is True


def test_gap_resets_trend():
    state = {"samples": [[T - 3000, 4]]}
    assert a.trend(state, [T, 42], T) is None
    assert a.trend(state, [T, 42], T + 600) is None
    assert a.trend(state, [T + 600, 48], T + 600) == "rising"


@pytest.mark.parametrize("kind", ["pm10", "carbon_monoxide", "gas", None, "volatile_organic_compounds"])
def test_wrong_device_class(kind):
    assert a.measurement(sensor(kind), T) is None


def test_discover_and_recheck_pm10():
    h = NS(states={"sensor.air": sensor("pm10")})
    p = {"pm10_in": "sensor.air"}
    assert centre18.candidates(h.states.values(), T)[0]["role"] == "pm10"
    assert inspector15.readiness(h, p, T)["pm10_in"] == ["ready", T, 42]
    h.states["sensor.air"] = sensor("pm25")
    assert a.mapped(h, p, "pm10_in", T) is None
    assert inspector15.readiness(h, p, T)["pm10_in"][0] == "check device class"


@pytest.mark.parametrize("k1,k2", [("local_pm", "room2"), ("room5", "room6"), ("pm10_in", "pm10_out")])
def test_duplicate_on_restore(k1, k2):
    p = {k1: "sensor.air", k2: "sensor.air"}
    assert a.conflicts(p) == {k1, k2}
    h = NS(states={"sensor.air": sensor("pm25")})
    assert a.mapped(h, p, k1, T) is None
    assert inspector15.readiness(h, p, T)[k2][0] == "duplicate assignment"


def test_sparse_windows():
    state = {}
    r = dict(value=15, time=T)
    s = dict(particles={"local": r})
    for dt in (0, 0, 300, 600):
        r.update(time=T + dt)
        watchdesk.air_history(s, state, T + dt, None)
        if not dt:
            assert r["means"][0][1] == 1
            assert all(x[2] for x in r["coverage191"])
    assert r["coverage191"] == [[67, 0, False], [17, 0, True], [3, 0, True]]
