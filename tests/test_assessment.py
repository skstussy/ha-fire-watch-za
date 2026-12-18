"""Evidence boundaries, independent data gaps, forecast revisions and rule policies."""

from itertools import product

import pytest
from test_reliability import watch
from test_watch import NOW, ROW, P

from custom_components.ha_fire_watch_za import assessment as a
from custom_components.ha_fire_watch_za import watchdesk as d
from custom_components.ha_fire_watch_za.model import outlook_windows


def hour(n, wind=270, upper=270):
    return dict(time=NOW + 3600 * n, wind=10, direction=wind, dir80=upper, wind80=15, pbl=700, pm=40)


@pytest.mark.parametrize("surface", [None, 0, 239.9, 240, 270, 300, 300.1])
@pytest.mark.parametrize("aloft", [None, 0, 239, 240, 270, 300, 301])
@pytest.mark.parametrize("disagreement", [True, False])
def test_two_hour_agreement(surface, aloft, disagreement):
    grade = a.level([hour(0), hour(1, surface, aloft)], 270, disagreement)
    if surface is None or abs(surface - 270) > 30:
        assert grade == "unknown"
    elif disagreement or (aloft is not None and abs(aloft - 270) > 30):
        assert grade == "conflict"
    else:
        assert grade == ("possible" if aloft is None else "supported")


@pytest.mark.parametrize("join", ["all", "any"])
@pytest.mark.parametrize(
    "outdoor,inside", list(product([None, 0, 34.99, 35, 36], [None, 0, 19, 20, 21]))
)
@pytest.mark.parametrize("distance", [None, 9.999, 10, 10.001])
def test_rule_distance_and_missing_measurements(join, outdoor, inside, distance):
    rule = dict(same=True, join=join, pm=35, indoor=20, support=True, km=10)
    s = dict(
        failed=[], wind_complete=True, rule_distance=1, same_km=distance, local=outdoor, indoor=inside
    )
    result = a.condition(rule, s)
    checks = [x >= y for x, y in ((outdoor, 35), (inside, 20)) if x is not None]
    if distance is None or distance > 10:
        assert result is False
    elif join == "all" and False in checks:
        assert result is False
    elif join == "any" and True in checks:
        assert result is True
    elif len(checks) < 2:
        assert result is None
    else:
        assert result == (join == "all")


@pytest.mark.parametrize("gap", [1, 59, 60, 300, 600, 601, 3600])
@pytest.mark.parametrize("signal", [False, None, True])
def test_duration_cannot_bridge_outage(gap, signal):
    state = {}
    r = dict(id="rule_a", hold=1)
    assert not a.duration(r, True, state, NOW)
    actual = a.duration(r, signal, state, NOW + gap)
    assert actual == (signal if signal is not True else 60 <= gap <= 600)
    if signal is not True:
        assert not state


@pytest.mark.parametrize("failed", [[], ["N20"], ["weather"]])
@pytest.mark.parametrize("pm", [None, 34, 35, 99])
@pytest.mark.parametrize("elevated", [0, 270, None])
def test_grade_explanation(failed, pm, elevated):
    hours = [hour(i, 270, elevated) for i in range(6)]
    s = dict(
        hours=hours,
        outlook=hours,
        local=pm,
        peak=36,
        wind_complete="weather" not in failed,
        failed=failed,
    )
    windows = outlook_windows(P, [(ROW, 10, 270)], hours, NOW)[0]
    matches = a.aligned_sources(s, windows, NOW)
    assert len(matches) == 1 and len(matches[0]["slots"]) == 5
    assert a.grade(P, s, matches) == (
        "insufficient"
        if failed
        else "conflicting"
        if elevated == 0
        else "limited"
        if elevated is None
        else "strong"
        if (pm or 0) >= 35
        else "moderate"
    )


def test_multiple_sources_and_exact_distance():
    w = watch()
    w.forecasts = {"weather": {"home": [hour(i) for i in range(48)]}}
    w.rows = [[NOW, -30, 25.02, *ROW[3:]], ROW, [NOW - 3900, -30, 24.87, *ROW[3:]]]
    s = w.evaluate(NOW, set(), set(), {})[0]["home"]
    assert s["source_count"] == 2
    assert s["rule_distance"] < 3 < s["same_km"]
    assert s["match_minutes"] == 360
    assert not a.condition(dict(same=True, support=True, km=3, pm=0), s)
    assert a.condition(dict(same=False, support=True, km=3, pm=0), s)
    s = w.evaluate(NOW, set(), {tuple(ROW[:4])}, {})[0]["home"]
    assert s["source_count"] == 1
    assert ROW[:4] not in [x["point"] for x in s["aligned_sources"]]


def test_forecast_revisions_only_comparable_times():
    state = {}
    changes = []
    s = dict(failed=[], hours=[hour(i) for i in range(24)])

    def update(offset, live=True):
        windows = (
            [dict(point=ROW[:4], start=NOW + offset * 3600, end=NOW + 6 * 3600)]
            if offset is not None
            else []
        )
        a.revisions(state, s, [(ROW, 10, 270)] if live else [], windows, NOW, changes.append)

    update(0)
    update(1)
    s["failed"] = ["weather"]
    update(None)
    s["failed"] = []
    update(None)
    update(2)
    update(2)
    update(None, False)
    assert changes == ["later_window", "withdrawn_window", "added_window"]


@pytest.mark.parametrize(
    "key,bad",
    [
        ("same", "yes"),
        ("join", "none"),
        ("hold", -1),
        ("hold", 181),
        ("indoor", True),
        ("indoor", 501),
        ("cooldown", 1441),
        ("cooldown", 0),
    ],
)
def test_reject_unsafe_rule_values(key, bad):
    with pytest.raises(ValueError):
        d.save_rule(dict(device=0, km=10, pm=0, support=True, repeat=0) | {key: bad}, P, {})


def test_pause_and_resume_rule():
    w = watch()
    settings = w.desks["home"]
    r = d.save_rule(dict(device=0, km=10, pm=0, support=False, hold=5, repeat=0), P, settings)
    w.evaluate(NOW, set(), set(), {})
    w.rows = [ROW]
    for offset in (300, 600, 900):
        hits = w.evaluate(NOW + offset, set(), set(), {})[0]["home"]["rule_hits"]
        assert hits == ([r["id"]] if offset == 600 else [])
    for enabled in (False, True):
        d.configure(dict(op="rule_enabled", id=r["id"], enabled=enabled), P, settings, {}, NOW + 1200)
        assert not w.evaluate(NOW + 1200, set(), set(), {})[0]["home"]["rule_hits"]
    assert "phone" not in d.public_desk(settings, P, True)["rules"][0]
    assert "rules" not in d.public_desk(settings, P, False)
