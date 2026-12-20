"""Bounded measurement, compatibility and uncertainty regressions."""

from datetime import UTC, datetime
from types import SimpleNamespace as NS

import pytest

from custom_components.ha_fire_watch_za import air20, air21

T = 1800000000
P = dict(indoor_pm="sensor.pm", settle20=0, location="A")


def test_rolling_reference_and_private_boundary():
    d = {}
    for i in range(195):
        t = T + i * 3600
        air20.evaluate(d, P, dict(indoor=i, indoor_time=t), t, True, 7)
        air20.evaluate(d, P, dict(indoor=i, indoor_time=t), t, True, 7)
    assert len(d["hours21"]) == 169
    assert all(r[2] == 1 for r in d["hours21"])
    public = air21.payload(d, P, t)
    assert "hours21" not in public and "since21" not in public
    assert public["review21"]["baseline"]["typical"] == 109.5
    for new in (dict(P, room20="moved"), dict(P, indoor_pm="new")):
        assert "hours21" not in air20.restore(d, new, P, True)
    assert "hours21" not in air20.restore(d, P, P, False)
    air21.trim(d, t, 1)
    assert len(d["hours21"]) == 25 and air21.baseline(d, t)["typical"] is None


def test_no_history_and_no_unsettled_reference():
    d = {}
    air20.evaluate(d, dict(P, settle20=10), dict(indoor=8, indoor_time=T), T, True, 7)
    assert not d.get("hours21")
    air20.evaluate(d, P, dict(indoor=8, indoor_time=T + 900), T + 900, False, 7)
    assert not d.get("hours21")


def test_binned_consistency_and_missing_intervals():
    d = dict(since21=T, trace=[[T + i * 300, 4, T + i * 300] for i in range(1, 13)])
    assert air21.consistency(d, T + 1200, 5) is None
    assert air21.consistency(d, T + 3600, 5) == dict(percent=100, count=12, expected=12)
    d["trace"] = d["trace"][::2] * 2
    assert air21.consistency(d, T + 3600, 5)["percent"] == 50
    assert air21.consistency(d, T + 7 * 3600, 5) is None


@pytest.mark.parametrize(
    ("key", "value", "expected"),
    [
        ("verified", None, "none"),
        ("fresh", False, "gap"),
        ("interrupted", True, "gap"),
        ("return", T, "easing"),
        ("last", T, "unknown"),
        ("last", T + 300, "overlap"),
    ],
)
def test_paired_evidence_never_confirms_source(key, value, expected):
    rows = [[t, 50, t, True, None, None, 45, [T - 10], t] for t in (T, T + 300)]
    d = dict(active=T, verified=True, gap=600, fresh=True, last=T + 300, trace=rows)
    d[key] = value
    assert air21.evidence(d, T + 300, 35) == expected
    rows[1][8] = T
    assert air21.evidence(d, T + 300, 35) != "overlap"
    rows[1][8] = T + 300
    rows[0][3] = None
    assert air21.evidence(d, T + 300, 35) != "overlap"


def test_discovery_fresh_compatible_and_same_device_only():
    def sensor(name, kind, unit, age=0):
        return NS(
            entity_id="sensor." + name,
            state="7",
            attributes={"device_class": kind, "unit_of_measurement": unit},
            last_reported=datetime.fromtimestamp(T - age, UTC),
        )

    sensors = [
        sensor("pm", "pm25", "µg/m³"),
        sensor("bad", "pm25", "ppm"),
        sensor("old", "pm25", "mg/m3", 2000),
        sensor("co2", "carbon_dioxide", "ppm"),
        sensor("dust", "pm10", "µg/m³"),
        sensor("temp", "temperature", "°C"),
        sensor("other", "temperature", "°C"),
        sensor("gas", "gas", "ppm"),
    ]
    states = {s.entity_id: s for s in sensors}
    channels = air21.monitor_channels(NS(states=states), sensors, T)
    assert set(channels) == {"sensor.pm", "sensor.co2", "sensor.dust", "sensor.temp", "sensor.other"}
    devices = dict.fromkeys(channels, "unit")
    devices["sensor.dust"] = "outside"
    choose = air21.suggestions
    assert choose("sensor.pm", channels, devices, {}) == {
        "indoor_pm": "sensor.pm",
        "co2_20": "sensor.co2",
    }
    assert choose("sensor.pm", channels, {}, {}) == {"indoor_pm": "sensor.pm"}
    assert choose("sensor.pm", channels, devices, {"co2_20": "keep"}) == {"indoor_pm": "sensor.pm"}
    assert not choose("sensor.gas", channels, devices, {})


def test_continuous_month_with_default_settling_and_daily_reloads():
    """Use standard five-minute cadence including a daily 20-minute gap."""
    p = dict(indoor_pm="sensor.indoor", location="A")
    d = {}
    for day in range(30):
        d = air20.restore(d, p, p, True)
        for step in range(288):
            t = T + day * 86400 + step * 300
            reading = {} if 150 <= step < 154 else dict(indoor=11, indoor_time=t)
            assert air20.evaluate(d, p, reading, t, True, 7) == {}
            if step == 154:
                assert d["settled"] == t + 1800
        assert len(d["trace"]) <= 288
        assert 0 < len(d["hours21"]) <= 169
    assert air21.baseline(d, t)["typical"] == 11
    assert d["hours21"][0][0] >= t - 7 * 86400
