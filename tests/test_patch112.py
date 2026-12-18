"""Regression cases for smoke timing, followed rules and simulation."""

import asyncio
from unittest.mock import patch

import pytest
from test_reliability import CLOCK, watch
from test_watch import ITEM, NOW, ROW, P, hours

from custom_components.ha_fire_watch_za import assessment as a
from custom_components.ha_fire_watch_za import observatory as o
from custom_components.ha_fire_watch_za import review
from custom_components.ha_fire_watch_za import watchdesk as d

RULE = dict(km=15, support=True, same=True, pm=0, repeat=0, watch_only=True)


@pytest.mark.parametrize(
    "pair,grade",
    [([45, 45], "strong"), ([45, 9], "moderate"), ([9, 9], "moderate"), ([None, 45], "moderate")],
)
def test_grade_requires_current_particle_pair(pair, grade):
    h = hours(pm=9)
    h[0]["pm"], h[1]["pm"] = pair
    h[-1]["pm"] = 80
    s = dict(hours=h, outlook=h, local=60, peak=80, failed=[], wind_complete=True)
    assert a.grade(P, s, [dict(level="supported", start=NOW)]) == grade


def test_followed_source_is_wind_source():
    s = dict(watch_distance=4, same_km=3, wind_complete=True, failed=[])
    assert a.condition(RULE, s) is None
    for km, expected in [(None, False), (16, False), (9, True)]:
        s["watch_supported_km"] = km
        assert a.condition(RULE, s) is expected
    assert "9.0 km" in d.rule_message(RULE, s)
    state = dict(
        aligned_sources=[dict(point=ROW[:4], level="supported")], local=None, support_grade="moderate"
    )
    assert review.rank(P, state, {}, [ITEM], NOW, set())[0]["supported_km"] == 10


def test_forecast_actual_elapsed_time():
    state = {}
    s = dict(hours=hours(pm=25))
    o.skill(s, state, NOW + 3599)
    assert str(NOW + 3600) not in state["lead11"]
    t = NOW + 7200
    s.update(local_time=t, local=30, hours=[])
    o.skill(s, state, t)
    assert state["skill11"]["pm_1"] == [[t, 5, 3601]]


def test_legacy_forecast_is_not_scored():
    s = dict(hours=[], local_time=NOW, local=30)
    o.skill(s, dict(lead11={str(NOW): {"pm_1": 25}}, skill11={"pm_1": [[NOW - 3600, 1]]}), NOW)
    assert not s["skills"]


def test_no_phone_simulation_never_enables_delivery():
    p = dict(P, phones=[])
    assert d.simulate(p, RULE, {})["samples"] == 0
    with pytest.raises(ValueError):
        d.save_rule(dict(RULE, device=0), p, {})


def test_two_simultaneous_rules_preserve_reasons():
    w = watch(dict(P, alerts=[]))
    for name in ["Nearby heat", "Outside area"]:
        d.save_rule(
            dict(device=0, km=15, support=False, pm=0, repeat=0, label=name), P, w.desks["home"]
        )
    w.evaluate(NOW, set(), set(), {})
    w.rows = [ROW]
    with patch(CLOCK, return_value=NOW + 300):
        asyncio.run(w.tick())
    msg = w.journal[0]["events"]["rule_match"]
    assert "Nearby heat" in msg and "Outside area" in msg and msg.count(" km") == 2
    assert w.notify.await_count == 1
