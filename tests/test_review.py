"""Tests for review scoring, evidence overlaps, private simulations and instrument coverage."""

from itertools import product

import pytest
from test_assessment import hour
from test_reliability import watch
from test_watch import NOW, ROW, P

from custom_components.ha_fire_watch_za import assessment as a
from custom_components.ha_fire_watch_za import review as r
from custom_components.ha_fire_watch_za import watchdesk as d


@pytest.mark.parametrize("outside,inside,speed,regional", list(product([None, 12, 45], repeat=4)))
@pytest.mark.parametrize("outer,inner", list(product(["all", "any"], repeat=2)))
def test_two_group_truth_table_including_unavailable(outside, inside, speed, regional, outer, inner):
    rule = dict(
        km=12,
        pm=30,
        indoor=30,
        regional=30,
        speed=30,
        support=False,
        join="all",
        outer_join=outer,
        weather_join=inner,
    )
    data = dict(
        rule_distance=10,
        local=outside,
        indoor=inside,
        local_time=NOW,
        indoor_time=NOW,
        wind=speed,
        pm=regional,
    )

    def rank(x):
        return 1 if x is None else 2 if x >= 30 else 0

    primary = min(rank(outside), rank(inside))
    secondary = (max if inner == "any" else min)(rank(speed), rank(regional))
    assert (
        a.condition(rule, data)
        is [False, None, True][(max if outer == "any" else min)(primary, secondary)]
    )
    assert a.condition(rule, dict(data, rule_distance=12.1)) is False


@pytest.mark.parametrize("h", range(24))
def test_overnight_sast_schedule(h):
    rule = dict(km=10, from_hour=22, to_hour=5, support=False, pm=0)
    data = dict(rule_distance=1, evaluated=(h - 2) * 3600)
    assert a.condition(rule, data) == (h >= 22 or h < 5)


@pytest.mark.parametrize(
    "bad",
    [
        dict(regional=-1),
        dict(speed=251),
        dict(from_hour=24),
        dict(weather_join="AND"),
        dict(outer_join=42),
        dict(to_hour=True),
    ],
)
def test_invalid_custom_group(bad):
    with pytest.raises(ValueError):
        d.save_rule(dict(km=8, support=False, pm=0, device=0, repeat=0) | bad, P, {})


def test_live_and_simulated_transitions():
    w = watch()
    item = dict(
        device=0,
        km=15,
        repeat=0,
        pm=25,
        support=False,
        hold=5,
        cooldown=15,
        speed=5,
        weather_join="any",
        outer_join="all",
    )
    d.save_rule(item, P, w.desks["home"])
    w.forecasts = {"weather": {"home": [hour(i) for i in range(24)]}}
    w.rows = [ROW]
    sent = []
    for i, value in enumerate([10, 45, None, 50, 50, 10, 55, 55]):
        ts = NOW + 300 * i
        snap = w.evaluate(ts, set(), set(), {"home": [ts, value]} if value is not None else {})[0][
            "home"
        ]
        if snap["rule_hits"]:
            sent.append(ts)
    original = str(w.states)
    result = d.simulate(P, item, w.states["home"])
    assert sent == [NOW + 1200, NOW + 2100]
    assert [x[0] for x in result["hits"]] == sent and result["unknown"] == 1
    assert str(w.states) == original
    w.history = False
    w.evaluate(NOW + 2400, set(), set(), {})
    assert not d.simulate(P, item, w.states["home"])["samples"]


@pytest.mark.parametrize(
    "level,particle,same",
    list(product(["supported", "possible", "unknown", "conflict"], [None, 0, 35, 60], [True, False])),
)
def test_two_real_hours_one_pixel(level, particle, same):
    h = dict(level="supported", pm=40, time=NOW, point=ROW[:4])
    h2 = dict(
        h, time=NOW + 3600, level=level, pm=particle, point=h["point"] if same else [*ROW[:3], "N21"]
    )
    snap = dict(review_limit=35, outlook=[h, h2])
    assert bool(r.windows(snap, NOW)) == (level == "supported" and (particle or 0) >= 35 and same)
    h2["time"] += 3600
    assert not r.windows(snap, NOW)


def test_pass_comparison_and_new_evidence():
    w = watch()
    w.rows = [[*ROW, 11]]
    s = w.evaluate(NOW, set(), set(), {})[0]["home"]
    first = s["ranked"][0]
    assert first["id"] in w.desks["home"]["cases"]
    recent = [
        [NOW, -30, 24.915, "N20", "high", "N20", "NRT", NOW + 300, 13],
        [NOW, -30, 24.914, "N20", "high", "N20", "NRT", NOW + 300, 0],
    ]
    w.rows = recent + w.rows
    snaps, events = w.evaluate(NOW + 300, {tuple(x[:4]) for x in recent}, set(), {})
    top = snaps["home"]["ranked"][0]
    assert top["id"] == first["id"]
    assert top["count"] == 2 and top["trend"] == "more" and top["passes"][-1]["peak"] == 13
    assert {"pixel_rise", "case_escalation", "new_pass"} <= events["home"].keys()
    assert "case_escalation" not in w.evaluate(NOW + 600, set(), set(), {})[1]["home"]
    second = [NOW + 610, -30, 24.914, "N21", "high", "N21", "NRT", NOW + 700, 17]
    w.rows.insert(0, second)
    s = w.evaluate(NOW + 700, {tuple(second[:4])}, set(), {})[0]["home"]
    assert s["ranked"][0]["agreement"] == 2
    assert s["ranked"][0]["trend"] is None
    assert s["ranked"][0]["score"] == sum(s["ranked"][0]["reasons"].values()) <= 9


def test_lag_and_gap():
    s = dict(local=50, indoor=10, local_time=NOW + 300, indoor_time=NOW + 900)
    state = {
        "air_history": {
            "local": [[NOW, 10], [NOW + 300, 50]],
            "indoor": [[NOW, 10], [NOW + 600, 52], [NOW + 900, 10]],
        }
    }
    r.household(s, state, P, NOW + 900)
    assert (s["air_lag"], s["air_recovery"], s["air_ratio"]) == (5, 5, None)
    s["local_time"] = NOW + 600
    r.household(s, state, P, NOW + 900)
    assert s["air_ratio"] == 0.2
    state["air_history"]["indoor"][0][0] -= 1800
    r.household(s, state, P, NOW + 900)
    assert s["air_lag"] is None and s["air_recovery"] is None


@pytest.mark.parametrize("lead", [1, 6, 12])
def test_frozen_verification(lead):
    state = {}
    s = dict(local=None, hours=[hour(lead)])
    r.calibration(s, state, NOW, 30)
    s["hours"][0]["pm"] = 60
    r.calibration(s, state, NOW + 300, 30)
    t = NOW + lead * 3600
    s.update(local_time=t, local=46)
    for stamp in [t, t + 300]:
        r.calibration(s, state, stamp, 30)
        assert s["verification_count"] == 1
        assert {k["key"] for k in s["calibration"]} == {f"+{lead} h", "W", "Summer"}
        assert all(x["mae"] == 6 and x["bias"] == 6 for x in s["calibration"])
    r.calibration(dict(s, local=None), state, t + 86401, 1)
    assert not state["verification"]


def test_missing_telemetry_and_real_zeroes():
    assert r.latency([], NOW)[0]["delay"] is None
    result = r.latency([([NOW, *ROW[1:]], 1, 270), (ROW, 1, 270)], NOW)
    assert (result[0]["delay"], result[0]["interval"]) == (0, 60)
    s = dict(local=0, indoor=20)
    r.household(s, {}, P, NOW)
    assert s["air_ratio"] is None


def test_widening_window_sends_only_missing_tail(monkeypatch):
    monkeypatch.setattr("custom_components.ha_fire_watch_za.runtime.time", lambda: NOW)
    w = watch()
    w.rows = [ROW, [NOW - 90000, *ROW[1:]]]
    from types import SimpleNamespace

    w.hass.config = SimpleNamespace(**P["location"])
    small = w.payload(window=24)
    large = w.payload(revision=small["revision"], prefix=small["size"], window=72)
    assert large["rows"] is None and small["rows"] + large["tail"] == w.rows
    assert w.payload(revision=small["revision"] - 1, prefix=1, window=72)["rows"] == w.rows


async def test_independent_investigation_tags(monkeypatch):
    from test_patch71 import scheduler, tick

    w = scheduler(monkeypatch, group_push=True)
    w.desks["home"]["rules"] = []
    w.places["home"]["alerts"] = ["case_escalation"]
    w.rows = [ROW, [ROW[0], -30, 25.1, *ROW[3:]]]
    baseline = w.evaluate(NOW, set(), set(), {})[0]["home"]["ranked"]
    assert len(baseline) == 2

    async def fetch(*args):
        w.health["N20"].update(ok=NOW + 300, due=NOW + 20000)
        return [[NOW + 60, -30, x, *ROW[3:7], NOW + 300] for x in [24.915, 25.085]]

    w.client.fetch = fetch
    w.health["N20"].update(due=NOW, history=True)
    await tick(w, 300)
    await tick(w, 600)
    calls = w.hass.services.async_call.await_args_list
    assert len(calls) == 2
    assert {x.args[2]["data"]["tag"].split("-")[-1] for x in calls} == {v["id"] for v in baseline}
    assert all("closer" in x.args[2]["message"] for x in calls)


def test_simulation_retention_and_age():
    state = {}
    for i in range(1000):
        a.sample(state, {}, NOW + 60 * i, True, 30)
    assert len(state["samples9"]) == 900
    a.sample(state, {}, NOW + 4 * 86400, True, 30)
    assert len(state["samples9"]) == 1


def test_missing_measurements_do_not_create_air_recovery():
    s = dict(local=None, indoor=None)
    r.household(s, {"air_history": {"indoor": [[NOW, 50], [NOW + 300, 12]]}}, P, NOW + 300)
    assert s["air_recovery"] is None and s["air_ratio"] is None
