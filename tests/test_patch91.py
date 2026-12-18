"""Reproduce interrupted evidence and investigation timing regressions."""

import pytest
from test_assessment import hour
from test_reliability import watch
from test_watch import NOW, ROW, P

from custom_components.ha_fire_watch_za import assessment, review, watchdesk


def test_staggered_cases_have_independent_cooldowns():
    w = watch()
    w.rows = [ROW, [ROW[0], -30, 25.1, *ROW[3:]]]
    w.evaluate(NOW, set(), set(), {})
    for n, x in enumerate([24.915, 25.085], 1):
        row = [NOW + 300 * n, -30, x, *ROW[3:7], NOW + 300 * n]
        w.rows.insert(0, row)
        snap, events = w.evaluate(NOW + 300 * n, {tuple(row[:4])}, set(), {})
        assert len(snap["home"]["escalations"]) == 1
        assert "case_escalation" in events["home"]


@pytest.mark.parametrize("age", [21400, 21500, 21600])
def test_pass_arrives_during_expiry(age):
    w = watch()
    w.rows = [[NOW - age, *ROW[1:]]]
    w.evaluate(NOW, set(), set(), {})
    row = [NOW + 240, *ROW[1:7], NOW + 300]
    w.rows.insert(0, row)
    _, events = w.evaluate(NOW + 300, {tuple(row[:4])}, set(), {})
    assert "new_pass" in events["home"]
    assert "new_pass" not in w.evaluate(NOW + 7200, set(), set(), {})[1]["home"]


def test_gap_keeps_real_cooldown():
    item = dict(device=0, km=12, pm=0, support=False, repeat=0, cooldown=60)
    state = {}
    for t, dist in [(0, 14), (300, 8), (600, 18), (1500, 18), (1800, 7)]:
        assessment.sample(state, dict(rule_distance=dist, failed=[]), NOW + t, True, 7)
    assert [h[1] for h in watchdesk.simulate(P, item, state)["hits"]] == ["matched", "cooldown"]


@pytest.mark.parametrize("gap", ["wind", "local"])
def test_recovery_is_not_new_evidence(gap):
    w = watch()
    w.rows = [ROW]
    for i in range(3):
        t = NOW + i * 300
        w.forecasts = (
            {} if gap == "wind" and i == 1 else {"weather": {"home": [hour(j) for j in range(48)]}}
        )
        snaps, events = w.evaluate(
            t, set(), set(), {} if gap == "local" and i == 1 else {"home": [t, 40]}
        )
    assert snaps["home"]["relevance"] == "priority"
    assert not {"rank_up", "priority_rank", "case_escalation", "strong_support"}.intersection(
        events["home"]
    )


@pytest.mark.parametrize("lag", [0, 1, 60, 900])
def test_crossing_order(lag):
    s = dict(local=42, indoor=50)
    review.household(
        s,
        {
            "air_history": {
                "local": [[NOW, 5], [NOW + 300, 42]],
                "indoor": [[NOW, 8], [NOW + 300 + lag, 50]],
            }
        },
        P,
        NOW + 300 + lag,
    )
    assert s["air_lag"] == (lag // 60 if lag else None)


def test_retain_completed_episode():
    s = dict(local=20, indoor=45)
    review.household(
        s,
        {"air_history": {"indoor": [[NOW + 300 * i, x] for i, x in enumerate([10, 41, 51, 12, 41])]}},
        P,
        NOW + 1200,
    )
    assert s["air_recovery"] == 10
