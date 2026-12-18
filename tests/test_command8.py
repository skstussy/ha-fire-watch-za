"""Intelligence, permissions, evidence changes, routing and verified storage recovery."""

import itertools
from types import SimpleNamespace

import pytest
from test_studio import Archive
from test_watch import NOW, ROW, P, make_watch

from custom_components.ha_fire_watch_za import assessment, providers, watchdesk
from custom_components.ha_fire_watch_za import flows14 as plan
from custom_components.ha_fire_watch_za import intelligence14 as intel
from custom_components.ha_fire_watch_za.const import DAY, VERSION


def leaf(field="pm", op="gte", place="home", value=10):
    return dict(field=field, op=op, place=place, value=value)


@pytest.mark.parametrize(("a", "b", "c"), list(itertools.product([True, False, None], repeat=3)))
@pytest.mark.parametrize(
    ("inner", "outer", "invert"), list(itertools.product(["all", "any"], ["all", "any"], [True, False]))
)
def test_nested_three_state(a, b, c, inner, outer, invert):
    tree = dict(op=outer, kids=[leaf(), dict(op=inner, kids=[leaf("wind"), leaf(place="farm")])])
    if invert:
        tree = dict(op="not", kids=[tree])

    def read(x):
        return None if x is None else 10 * int(x)

    samples = {"home": dict(pm=read(a), wind=read(b)), "farm": dict(pm=read(c))}
    # Enumerate every possible completion of a missing observation.
    values = set()
    for i, j, k in itertools.product(*[[x] if x is not None else [False, True] for x in (a, b, c)]):
        result = (all if outer == "all" else any)([i, (all if inner == "all" else any)([j, k])])
        values.add(result != invert)
    assert plan.check(plan.validate(tree, samples), samples, NOW) is (
        next(iter(values)) if len(values) == 1 else None
    )


@pytest.mark.parametrize("key", plan.FIELDS)
@pytest.mark.parametrize("op", ["lte", "gte"])
@pytest.mark.parametrize("value", [None, 9, 10, 11])
@pytest.mark.parametrize("place", ["home", "farm"])
def test_independent_thresholds(key, op, value, place):
    snaps = {"home": {key: 0}, "farm": {key: 99}}
    snaps[place][key] = value
    tree = plan.validate(leaf(key, op, place), snaps)
    expected = None if value is None else value <= 10 if op == "lte" else value >= 10
    assert plan.check(tree, snaps, NOW) is expected
    del snaps[place]
    assert plan.check(tree, snaps, NOW) is None


@pytest.mark.parametrize("utc", range(24))
@pytest.mark.parametrize("op", ["lte", "gte"])
@pytest.mark.parametrize("second", [0, 3599])
def test_sast_clock(utc, op, second):
    samples = {"home": {"pm": None}}
    now = NOW // DAY * DAY + utc * 3600 + second
    target = 6 if op == "gte" else 21
    expected = (4 <= utc < 22) if op == "gte" else (utc < 20 or utc >= 22)
    assert plan.check(plan.validate(leaf("hour", op, value=target), samples), samples, now) is expected


def snapshot(high):
    return dict(
        ranked=[{"id": "id"}] if high else [],
        relevance="review" if high else "none",
        rule_distance=4 if high else None,
        repeat14=high,
        wind_now="supported" if high else "none",
        wind_complete=True,
        window_left=5 if high else 0,
        joint_windows=[],
        escalations=int(high),
        pm=20 if high else 1,
    )


@pytest.mark.parametrize("stage", plan.STAGES)
@pytest.mark.parametrize("mode", ["live", "shadow"])
@pytest.mark.parametrize("case", ["normal", "restart", "gap", "quiet", "cooldown", "unchanged"])
def test_stages(stage, mode, case):
    desk = {"tree14": leaf()} if stage == "custom" else {}
    plan.configure(
        dict(op="stage14", stage=stage, mode=mode, cooldown=60, devices=[0]), P, desk, ["home"]
    )
    assert P["phones"][0] not in repr(plan.view(desk, P["phones"]))
    at = NOW + 9 * 3600 if case == "quiet" else NOW
    assert not plan.step(desk, P, {"home": snapshot(case == "unchanged")}, at, True)
    if case == "cooldown":
        desk["sent14"][stage] = at
    result = plan.step(
        desk, P, {"home": snapshot(True)}, at + (601 if case == "gap" else 300), case == "restart"
    )
    assert bool(result) == (mode == "live" and case == "normal")
    reason = {
        "normal": "matched",
        "restart": "baseline",
        "gap": "baseline",
        "unchanged": "baseline",
    }.get(case, case)
    assert desk["trace14"][-1][-1] == reason


@pytest.mark.parametrize(
    "bad",
    [
        leaf(place="private"),
        leaf(value=True),
        leaf(value=float("nan")),
        leaf("hour", value=24),
        leaf("sensor"),
        dict(op="not", kids=[leaf(), leaf()]),
        dict(op="all", kids=[]),
        dict(op="any", kids=[leaf()] * 5),
    ],
)
def test_rejected_plan(bad):
    with pytest.raises(ValueError):
        plan.validate(bad, ["home"])


def test_backtest_retention_quiet_unknown():
    def samples(values):
        return {
            "samples9": [
                [NOW + 9 * 3600 + 300 * i, *[value if k == "pm" else None for k in assessment.FIELDS]]
                for i, value in enumerate(values)
            ]
        }

    states = {"home": samples([0, 15, None, 15, 2, 19]), "farm": samples([0, 0, 0, 15, 2, 12])}
    r = plan.backtest(dict(op="any", kids=[leaf(), leaf(place="farm")]), states, states, P)
    assert r == dict(samples=6, matches=2, quiet=2, unknown=1, minutes=15, gaps=0, daily=None)


def test_household_crossing_breaks_and_missing():
    s = {}
    hist = {
        "local": [[NOW - 1500, 10], [NOW - 1200, 50]],
        "indoor": [[NOW - 1200, 10], [NOW - 900, 40], [NOW - 300, 55], [NOW, 12]],
        "room2": [[NOW - 2200, 44], [NOW, 40]],
    }
    intel.air(P, s, {"air_history": hist}, NOW)
    assert s["lag14"] == 5 and s["exposed14"] == 10 and s["rooms14"][0]["runs"] == [15]
    assert s["rooms14"][1]["minutes"] is None and s["recovery14"] is None
    intel.air(P, s, {"air_history": hist}, NOW + 2000)
    assert s["exposed14"] is None


def test_rolling_providers():
    data = [
        [NOW - i, "N20", v]
        for i, v in [(0, True), (DAY, False), (7 * DAY, False), (30 * DAY, False), (-1, True)]
    ]
    assert intel.coverage(data, NOW) == ({"N20": [2, 1, 3, 1]}, 50)
    h = {}
    providers.failure(h, 429, NOW)
    providers.failure(h, 503, NOW + 1)
    assert h["limited14"] == [NOW]


async def test_verified_recovery_and_stale_mirror():
    files = {}
    await Archive(files).async_save({"rows": [ROW]})
    day = str(ROW[0] // DAY)
    files["." + day] = None
    recovered = Archive(files)
    assert (await recovered.async_load())["rows"] == [ROW]
    assert recovered.recovered14 == [day] and files["." + day]["rows"] == [ROW]
    files["." + day] = None
    files["." + day + ".mirror"] = {"rows": [[ROW[0], 0, 0]]}
    data = await Archive(files).async_load()
    assert not data["rows"] and data["gaps"] == [day]
    await recovered.async_save({"rows": []})
    assert list(files) == [""]


def test_five_hundred_cases_and_cold_cache():
    w = make_watch(None)
    w.places["home"] = dict(P, radius=150)
    w.rows = [
        [NOW - 1800, -30 + i * 0.06, 25 + j * 0.06, "N20", "high", "N20", "test", NOW - 100, 5]
        for i in range(-10, 10)
        for j in range(-12, 13)
    ]
    for h in w.health.values():
        h.update(ok=NOW, due=NOW + 3600, error=None)
    for t in [NOW, NOW + 300]:
        out, _ = w.evaluate(t, set(), set(), {})
        assert out["home"]["case_total"] == 500 and len(w.states["home"]["review"]) == 500
        assert "_cache14" not in out["home"] and "_groups14" not in out["home"]
        assert len(out["home"]["groups"]) == 100
    w.hass.config = SimpleNamespace(**P["location"])
    assert w.payload()["version"] == VERSION
    assert all(c["sequence"][0]["total_mw"] == 5 for c in w.desks["home"]["cases"].values())


@pytest.mark.parametrize(("action", "prefix"), [("follow", "FOLLOW"), ("case", "CASE")])
async def test_single_use_case_buttons(action, prefix, monkeypatch):
    w = make_watch(None)
    monkeypatch.setattr("custom_components.ha_fire_watch_za.runtime.time", lambda: NOW)
    w.desks["home"].update(links14=dict(view="replay", second=action), cases={"c": dict(id="c")})
    w.journal = [dict(id="abc", case="c", place="home")]
    assert len(w.buttons("home", NOW, P["phones"][0])) == 2
    buttons = w.buttons("home", NOW, P["phones"][0], incident="abc")
    assert buttons[0]["uri"].endswith("?fwza=abc&fwview=replay")
    token = buttons[-1]["action"]
    assert token.startswith("FWZA_" + prefix + "_")
    event = SimpleNamespace(data={"action": token})
    await w.phone_action(event)
    c = w.desks["home"]["cases"]["c"]
    assert c.pop("star" if action == "follow" else "pause14")
    await w.phone_action(event)
    assert c == dict(id="c")
    assert "links14" not in watchdesk.public_desk(w.desks["home"], P, False)


def test_absent_unknown_and_first_detection():
    t = leaf("rule_distance", "lte")
    assert plan.check(t, {"home": {"rule_distance": None, "failed": []}}, NOW) is False
    assert plan.check(t, {"home": {"rule_distance": None, "failed": ["N20"]}}, NOW) is None
    assert plan.check(t, {"home": {"rule_distance": 5, "failed": []}}, NOW)
    assert plan.check(leaf("same_km"), {"home": {"same_km": 80, "same_unknown": True}}, NOW) is None


@pytest.mark.parametrize("block", ["silent", "shadow", "snooze", "duplicate", "disabled", "active"])
def test_plan_routing(block):
    w = make_watch(None)
    p = w.places["home"] = dict(P)
    desk = w.desks["home"]
    plan.configure(
        dict(
            op="stage14",
            stage="observe",
            mode="shadow" if block == "shadow" else "live",
            cooldown=10,
            devices=[0],
        ),
        p,
        desk,
        w.places,
    )
    w.snap = {"home": snapshot(False)}
    messages = []
    w.plan14(NOW, messages)
    w.warm14 = True
    w.snap = {"home": snapshot(True)}
    if block == "silent":
        p["alerts"] = []
    if block == "snooze":
        w.states["home"]["snoozed"] = NOW + 900
    if block == "disabled":
        w.preferences["home"] = {p["phones"][0]: "off"}
    if block == "duplicate":
        messages.append((p, "Existing", False, {}))
    w.plan14(NOW + 300, messages)
    assert len(messages) == int(block in ("active", "duplicate"))
    assert len(w.journal) == int(block == "active")
