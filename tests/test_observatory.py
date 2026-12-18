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
    s = dict(particles={k: dict(value=42) for k in o.ROOMS}, local=20)
    s["particles"]["room6"]["value"] = None
    flags = {}
    o.rooms(dict(P, room6="sensor.six"), s, {}, flags.__setitem__)
    assert s["rooms_high"] == 5 and s["rooms_missing"] == 1 and flags["inside_only"]
