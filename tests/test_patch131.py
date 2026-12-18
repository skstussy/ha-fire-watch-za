"""Regression probes for dense cases, clocks, device replacement and dry runs."""

import pytest
from test_briefing import evidence
from test_watch import NOW, P, make_watch

from custom_components.ha_fire_watch_za import assessment, briefing, mission, review, watchdesk


def test_tracking_beyond_display():
    w = make_watch(None)
    for h in w.health.values():
        h.update(ok=NOW, due=NOW + 3600, error=None)
    w.rows = [
        [NOW - 1800, -30 + i * 0.06, 25 + j * 0.06, "N20", "high", "N20", "test", NOW - 100, 5]
        for i in range(-2, 3)
        for j in range(-2, 3)
    ]
    r, _ = w.evaluate(NOW, set(), set(), {})
    assert r["home"]["case_total"] == 25 and len(r["home"]["ranked"]) == 20
    for key in ["review", "active_cases"]:
        assert len(w.states["home"][key]) == 25


@pytest.mark.parametrize("n", [32, 33, 65, 200])
def test_hour_highlight(n):
    s = evidence()
    sources = [
        dict(
            point=[NOW, -30, 25 + i / 1000, "N20"],
            km=i + 1,
            bearing=90,
            profile=[[NOW + (0 if i < n - 1 else 4) * 3600, "supported"]],
        )
        for i in range(n)
    ]
    briefing.evaluate(P, {}, s, {}, NOW, lambda *_: None, lambda *_: None, False, sources=sources)
    assert len(s["joint_windows"]) == 32
    assert s["joint_hours"] == [NOW + i * 3600 for i in (0, 1, 4, 5)]


@pytest.mark.parametrize("offset", [0, 1, 60, 300, 900, 1800, 3599])
def test_full_forecast(offset):
    h = [dict(time=NOW + i * 3600, pm=12, wind=10, direction=90) for i in range(24)]
    s = dict(hours=h, local=None)
    state = {}
    mission.scorecard(P, s, state, NOW + offset)
    review.calibration(s, state, NOW + offset, 7)
    assert (
        set(state["predictions"])
        == set(state["pending13"])
        == {f"{NOW + (i + bool(offset)) * 3600}/{i}" for i in (1, 6, 12)}
    )


def test_reset_when_sensors_removed():
    state = {key: [1] for key in ["pending13", "scores13", "calibration13", "clean13", "verification"]}
    raw = dict(
        points={"home": P["location"]},
        config={
            "home": {
                **P,
                "indoor_pm": "sensor.retired",
                "purifier": "switch.old",
                "local_pm": "sensor.removed",
            }
        },
        states={"home": state},
    )
    w = make_watch(None, raw)
    assert not any(
        w.states["home"].get(k)
        for k in ["pending13", "scores13", "calibration13", "clean13", "verification"]
    )


def test_sample_not_duplicated():
    s = dict(indoor=20, indoor_time=NOW, purifier=True)
    st = {}
    for i in range(4):
        mission.rooms(s, st, NOW + i * 300)
    assert s["clean_comparison"] == [[0, None], [0, None]]


def test_full_quiet_count():
    state = {}
    for i in range(100):
        assessment.sample(
            state, dict(rule_distance=15 if i % 2 == 0 else 5, failed=[]), NOW + i * 300, True, 7
        )
    res = watchdesk.simulate(
        P | dict(start="00:00", end="23:59", cooldown=5),
        dict(km=10, pm=0, support=False, repeat=0),
        state,
    )
    assert res["quiet_total"] == 50 and len(res["hits"]) == 32
