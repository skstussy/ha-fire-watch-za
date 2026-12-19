"""Release 1.1 wind, performance, measurement and alert contracts."""

import pytest
from test_assessment import hour
from test_watch import NOW, P

from custom_components.ha_fire_watch_za import observatory as o


@pytest.mark.parametrize(
    "offset,expected", [(0, 0), (119, 0), (120, 1), (180, 1), (240, 1), (241, 0), (359, 0)]
)
@pytest.mark.parametrize("speed", [0, 4, 5, 30])
def test_turn_boundaries(offset, expected, speed):
    hours = [
        dict(
            time=NOW + 3600 * i,
            pm=40,
            level="none",
            levels=[
                [speed, (355 + (offset if i else 0)) % 360, None],
                [10, 350, False],
                [10, 1, False],
            ],
        )
        for i in range(6)
    ]
    s = dict(outlook=hours, wind_complete=True, support_grade="none", balance=[])
    o.forecast(s, NOW, lambda *_: None)
    assert s["reversal"] == (expected if speed >= 5 else 0)
    assert s["upper_flip"] == 0
    assert s["next_turn"] == (60 if s["reversal"] else None)


def test_missing_coverage():
    hours = [
        dict(time=NOW + 3600 * i, level="unknown", levels=[[None, None, None]] * 3) for i in range(6)
    ]
    s = dict(outlook=hours, wind_complete=False, support_grade="insufficient", balance=[])
    o.forecast(s, NOW, lambda *_: None)
    assert s["reversal"] is s["upper_flip"] is s["support_pairs"] is s["pm_delta"] is None


@pytest.mark.parametrize("lead", [1, 6, 12])
def test_skill_frozen(lead):
    s = dict(hours=[dict(hour(lead, 350), humidity=25)])
    state = {}
    o.skill(s, state, NOW)
    s["hours"][0].update(direction=99, humidity=90)
    o.skill(s, state, NOW + 60)
    t = NOW + lead * 3600
    s["station"] = dict(direction=[t, 10], humidity=[t, 30])
    o.skill(s, state, t)
    o.skill(s, state, t + 30)
    data = {v["key"]: v for v in s["skills"]}
    assert data[f"direction_{lead}"]["mae"] == 20 and data[f"direction_{lead}"]["n"] == 1
    assert data[f"humidity_{lead}"]["bias"] == 5
    o.skill(s, state, t + 8 * 86400)
    assert not s["skills"]


def test_six_rooms_and_missing():
    s = dict(particles={k: dict(value=42, time=100) for k in o.ROOMS}, local=20, local_time=100)
    s["particles"]["room6"]["value"] = None
    flags = {}
    o.rooms(dict(P, room6="sensor.six"), s, {}, flags.__setitem__)
    assert s["rooms_high"] == 5 and s["rooms_missing"] == 1 and flags["inside_only"]


def test_atomic_destinations_and_identity():
    from custom_components.ha_fire_watch_za import watchdesk

    p = dict(P, id="a", phones=["mobile_app_a", "mobile_app_b"])
    places = {"a": p, "b": dict(p, id="b", phones=["mobile_app_b", "mobile_app_a"])}
    desks = {"a": {}, "b": {}}
    item = dict(places=["a", "b"], device=0, km=8, support=False, pm=0, repeat=0, label="West")
    watchdesk.distribute(item, p, places, desks, NOW)
    assert desks["b"]["rules"][0]["phone"] == "mobile_app_a"
    places["b"]["phones"] = ["mobile_app_b"]
    with pytest.raises(ValueError):
        watchdesk.distribute(dict(item, km=9), p, places, desks, NOW)
    assert len(desks["a"]["rules"]) == 1
    assert "mobile_app" not in str(watchdesk.public_desk(desks["a"], p, True))


def test_personal_reference_admin_only():
    from custom_components.ha_fire_watch_za import watchdesk

    desk = {"cases": {"a": {}}}
    watchdesk.configure(
        dict(op="verification", source="field", description="Private", id="a"), P, desk, {}, NOW
    )
    assert "Private" not in str(watchdesk.public_desk(desk, P, False))
    assert "Private" in str(watchdesk.public_desk(desk, P, True))


@pytest.mark.parametrize(
    "direction,expect",
    [(0, True), (350, True), (10, True), (330, True), (329, False), (11, False), (None, None)],
)
def test_sector_and_missing(direction, expect):
    from custom_components.ha_fire_watch_za import assessment

    rule = dict(km=8, pm=0, support=False, sector=True, bearing=350, arc=20, negate=True, regional=40)
    s = dict(failed=[], rule_distance=4, pm=30, wind=10, direction=direction)
    assert assessment.condition(rule, s) is expect
    s["pm"] = None
    assert assessment.condition(rule, s) is not True


def test_upgrade_simulation_shape():
    from custom_components.ha_fire_watch_za import watchdesk

    item = dict(device=0, km=8, support=False, pm=0, repeat=0, sector=True, bearing=0, arc=30)
    old = [NOW, 4, None, False, [], True, "supported", None, None, 42, 10]
    result = watchdesk.simulate(P, item, {"samples9": [old]})
    assert result["unknown"] == 1
    assert (
        watchdesk.simulate(P, dict(item, sector=False, watch_only=True), {"samples9": [old]})["unknown"]
        == 1
    )
