"""Check discontinuities and boundaries in real evaluation snapshots."""

import pytest
from test_assessment import hour
from test_reliability import watch
from test_watch import NOW, ROW, P

from custom_components.ha_fire_watch_za import assessment, watchdesk


def evaluate(w, hours, reading=None, offset=0):
    w.rows = [ROW]
    w.forecasts = {"weather": {"home": hours}}
    return w.evaluate(NOW + offset, set(), set(), {"home": [NOW + offset, reading]} if reading else {})[
        0
    ]["home"]


@pytest.mark.parametrize("missing", range(6))
def test_hour_not_replaced(missing):
    s = evaluate(watch(), [hour(i) for i in range(48) if i != missing])
    assert not s["wind_complete"] and s["support_grade"] == "insufficient"


def test_later_support_cannot_hide_present_conflict():
    s = evaluate(watch(), [hour(i, upper=90 if not i else 270) for i in range(48)])
    assert s["support_grade"] == "conflicting"
    assert s["next_match"] == NOW + 3600


def test_required_measurement_recovery():
    w = watch(dict(P, require_local=True, local_pm="sensor.test"))
    r = watchdesk.save_rule(
        dict(device=0, km=10, pm=0, support=True, same=True, repeat=0), P, w.desks["home"]
    )
    series = [hour(i) for i in range(48)]
    assert assessment.condition(r, evaluate(w, series)) is None
    assert not evaluate(w, series, 55, 300)["rule_hits"]
    assert assessment.condition(r, evaluate(w, series, 10, 600)) is False
    assert evaluate(w, series, 55, 900)["rule_hits"] == [r["id"]]


def test_corrupt_utc_partition_only_blocks_intersecting_sast_days():
    w = watch()
    w.options["statistics"] = True
    day = NOW // 86400
    w.gaps = [str(day - 3)]
    state = w.states["home"]
    state["observed_hours"] = {str(day - i): 2**24 - 1 for i in range(1, 5)}
    evaluate(w, [])
    result = state["observed_hours"]
    assert result[str(day)] and str(day - 3) not in result and str(day - 2) not in result
    assert result[str(day - 1)] == 2**24 - 1
