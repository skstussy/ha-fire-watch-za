"""Mission review and replay regressions. Synthetic observations only."""

import pytest
from test_briefing import evidence
from test_watch import NOW, ROW, P

from custom_components.ha_fire_watch_za import briefing, mission


@pytest.mark.parametrize("lead", [1, 6, 12])
@pytest.mark.parametrize(
    ("prediction", "measurement", "bucket"),
    [
        (35, 35, "hits"),
        (90, 40, "hits"),
        (34.9, 35, "misses"),
        (12, 99, "misses"),
        (35, 34.9, "false"),
        (95, 0, "false"),
        (0, 0, "below"),
        (34.9, 34.9, "below"),
        (39, None, "missing"),
    ],
)
@pytest.mark.parametrize("offset", [0, 60, 1800, 3599])
def test_freeze_leads_thresholds_and_missing(lead, prediction, measurement, bucket, offset):
    state = {}
    target = NOW + lead * 3600
    s = {"hours": [dict(time=target, pm=prediction)]}
    mission.scorecard(P, s, state, NOW - offset)
    s["hours"][0]["pm"] = 999
    mission.scorecard(P, s, state, NOW)
    s.update(local=measurement, local_time=target)
    mission.scorecard(P, s, state, target)
    mission.scorecard(P, s, state, target + 3600)
    entry = next(r for r in s["forecast_checks"] if r["lead"] == lead)
    assert entry[bucket] == 1 and sum(entry.values()) == lead + 1
    assert s["verification_coverage"] == (0 if measurement is None else 100)
    assert state["scores13"] == [[target, lead, prediction, measurement, lead * 3600 + offset]]


@pytest.mark.parametrize(
    "bearing", [0, 1, 29, 45, 90, 120, 150, 179, 180, 200, 240, 270, 300, 315, 330, 359]
)
@pytest.mark.parametrize("delta", [0, 30, 31, 90, 179, 180])
def test_wind_wraparound_and_calm(bearing, delta):
    s = evidence() | dict(joint_windows=[])
    for h in s["outlook"]:
        h["levels"] = [[5, bearing, True], [22, (bearing + delta) % 360, True], [4, 90, None]]
    mission.exposure(s, [], NOW)
    assert s["wind_agreement"] == (100 if delta <= 30 else 0)
    assert s["wind_spread"] == delta


def test_captured_membership_never_borrows_later_observations():
    desk = {"cases": {"x": {"passes": [ROW[:6]]}}}
    s = evidence() | {"hours": []}
    cap = mission.archive(desk, s, NOW)
    desk["cases"]["x"]["passes"].append([NOW + 5, *ROW[1:6]])
    assert cap["members"] == {"x": [ROW[:4]]}
    assert mission.archive(desk, s, NOW) == cap
    desk["cases"]["x"]["passes"] = [ROW[:6]] * 300
    partial = mission.archive(desk, s, NOW)
    assert partial["partial"] and len(partial["members"]["x"]) == 256


def test_review_log_is_deduplicated_and_bounded():
    desk = {"cases": {"x": dict(last=NOW, status="recent", sources=["N20"])}}
    s = evidence()
    for i in range(56):
        s["ranked"][0]["score"] = i % 2 + 7
        for _ in range(2):
            mission.investigations(desk, s, NOW + i, 1, s["ranked"])
    assert len(desk["cases"]["x"]["milestones"]) == 48
    assert desk["cases"]["x"]["milestones"][-1][0] == NOW + 55


def test_room_comparison_excludes_power_transitions():
    state = {"air_history": {"indoor": [[NOW, 20], [NOW + 300, 24]]}}
    s = dict(local=20, air_ratio=1.2, room_table=[dict(key="indoor", value=24, recovery=12)])
    for i in range(8):
        s.update(indoor_time=NOW + 300 * i, indoor=20 + i if i < 4 else 20 - i, purifier=i >= 4)
        mission.rooms(s, state, NOW + 300 * i)
    assert s["clean_comparison"] == [[3, 1], [3, -1]]
    assert s["recovery_minutes"] == 12
    s.update(local=None)
    mission.rooms(s, state, NOW + 300 * 8)
    assert s["paired_ratio"] is None


def test_sustained_cooldowns_are_independent():
    state = {}
    desk = {"cases": {k: dict(last=NOW, star=True, delay=60) for k in ("x", "y")}}
    s = evidence()
    events = []
    for i in range(9):
        rows = [] if i == 4 else [dict(s["ranked"][0], id=k) for k in (["x"] if i < 4 else ["x", "y"])]
        briefing.evaluate(
            P, desk, s, state, NOW + 300 * i, lambda *_: None, events.append, False, records=rows
        )
    assert events == ["review_held", "review_held"]
    assert state["held_clocks13"] == {"x": NOW + 900, "y": NOW + 2400}


def test_source_ranking_and_explanation():
    s = evidence() | dict(
        joint_windows=[dict(start=NOW, end=NOW + 3600)],
        rule_distance=9,
        assessment="supported",
        evaluated=NOW,
    )
    for h in s["outlook"]:
        h["levels"] = []
    a = dict(point=ROW[:4], level="supported", km=9, start=NOW)
    mission.exposure(s, [dict(a, level="conflict", km=1), a], NOW)
    assert s["contributors"][0]["km"] == 9 and s["window_left"] == 60
    assert s["wind_agreement"] is None
    detail = mission.explain(dict(km=10, pm=0, support=False), s, NOW, P, "matched")
    assert detail["criteria"] and detail["km"] == 9


def test_pattern_cache_classification_freshness_and_week_boundary():
    from custom_components.ha_fire_watch_za import watchdesk

    items = [([NOW - i * 86400, *ROW[1:]], 1, 90) for i in (1, 2, 6)]
    s, cache = {}, {}
    assert not watchdesk.patterns(s, items, {}, set(), NOW, cache)
    first = s["hotspots"][0]
    assert first["recent7"] == 3
    first["unusual"] = True
    labels = {"classes": {watchdesk.cell(first["point"]): "industrial"}}
    watchdesk.patterns(s, items, labels, set(), NOW + 300, cache)
    row = s["hotspots"][0]
    assert row["classification"] == "industrial" and "unusual" not in row
    watchdesk.patterns(s, items, {}, set(), NOW + 86400, cache)
    assert s["hotspots"][0]["prior7"] == 1 and s["hotspots"][0]["recent7"] == 2
    watchdesk.patterns(s, items, {}, set(), NOW, cache)
    assert s["hotspots"][0]["recent7"] == 3
