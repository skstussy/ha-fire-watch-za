"""Decision traces, policy boundaries, archive verification and household coverage."""

from copy import deepcopy
from datetime import UTC, datetime
from types import SimpleNamespace

import pytest
from test_patch141 import DAY, NOW, ROW, Archive, P, assessment, drive, enable, intel, leaf, plan, watch

from custom_components.ha_fire_watch_za import inspector15 as report
from custom_components.ha_fire_watch_za import watchdesk


@pytest.mark.parametrize("name", plan.STAGES)
@pytest.mark.parametrize("mode", ["shadow", "live"])
@pytest.mark.parametrize("policy", ["disabled", "snoozed", "cooldown", "policy", "eligible"])
@pytest.mark.parametrize("target", [0, 1])
def test_recipient_evidence(name, mode, policy, target):
    w = watch()
    enable(w, name, mode, [target])
    d = w.desks["home"]
    drive(w, 0, False)
    p = w.places["home"]
    ph = p["phones"][target]
    if policy == "disabled":
        p["alerts"] = []
    if policy == "snoozed":
        w.states["home"]["snoozed"] = NOW + 301
    if policy == "policy":
        w.preferences["home"] = {ph: "off"}
    if policy == "cooldown":
        d["device_clock14"] = {ph: {name: NOW}}
    out = drive(w, 1, True)
    r = d["inspect15"][-1]
    assert r["stage"] == name and r["inputs"]["pm"] == 20
    assert r["routes"][target][1] == policy
    assert r["routes"][1 - target][1] == "not selected"
    assert bool(out) == (mode == "live" and policy == "eligible")
    assert "inspect15" not in watchdesk.public_desk(d, p, False)
    assert ph not in repr(watchdesk.public_desk(d, p, True))


def test_drill():
    a = report.drill()
    assert a == report.drill()
    assert [r["queue"] for r in a] == [0, 1, 0, 0, 0]
    assert a[3]["lag"] == 75
    assert any(r["case"] == "B" for r in a[1]["rows"])
    assert any(r["result"] == "unknown" for r in a[2]["rows"])
    assert any(r["result"] == "cooldown" or r["routes"][0][1] == "cooldown" for r in a[3]["rows"])
    assert all(r["result"] == "baseline" for r in a[4]["rows"])


@pytest.mark.parametrize("dt", [1, 59, 60, 300, 599, 600, 601, 3600, 86400])
@pytest.mark.parametrize("offset", [1, 60, 599, 1800, 86399])
@pytest.mark.parametrize("low", [None, 1, 20])
@pytest.mark.parametrize("high", [None, 1, 20])
def test_calendar_is_lossless_across_midnight(dt, offset, low, high):
    t = NOW // DAY * DAY - 7200 - offset
    rows = [
        [at, *[v if k == "pm" else None for k in assessment.FIELDS]]
        for at, v in [(t, low), (t + dt, high)]
    ]
    r = plan.backtest(leaf(), ["home"], {"home": {"samples9": rows}}, P, True)
    bins = r["calendar15"]
    assert sum(v[2] for v in bins) == dt
    assert sum(v[1] for v in bins) == (dt if dt <= 600 and None not in (low, high) else 0)
    assert sum(v[3] for v in bins) == r["matches"] == int(dt <= 600 and low == 1 and high == 20)
    assert sum(v[4] for v in bins) == r["quiet"]
    assert r["daily"] is None


def test_rule_versions_are_shadow_only():
    d = {"tree14": leaf()}
    for i in range(17):
        plan.configure(dict(op="tree14", tree=leaf(value=i)), P, d, ["home"])
    assert len(d["versions15"]) == 8
    old = d["versions15"][0][1]
    plan.configure(
        dict(op="stage14", stage="custom", devices=[0], mode="live", cooldown=30), P, d, ["home"]
    )
    plan.configure(dict(op="tree14", tree=old), P, d, ["home"])
    assert d["tree14"] == old and "custom" not in d["stages14"]


@pytest.mark.parametrize("unit", ["µg/m³", "ug/m3", "mg/m³", "ppm"])
@pytest.mark.parametrize("age", [-1, 0, 1800, 1801])
@pytest.mark.parametrize("v", ["0", "1", "unknown", "nan", "-1"])
def test_readiness(unit, age, v):
    item = SimpleNamespace(
        state=v,
        attributes={"unit_of_measurement": unit, "device_class": "pm25"},
        last_reported=datetime.fromtimestamp(NOW - age, UTC),
    )
    h = SimpleNamespace(states={"a": item})
    r = report.readiness(h, dict(indoor_pm="a", room2="b"), NOW)
    assert r["room2"][0] == "missing" and r["local_pm"][0] == "unset"
    good = unit != "ppm" and v in ("0", "1") and 0 <= age <= 1800
    assert (r["indoor_pm"][0] == "ready") == good
    if good:
        assert r["indoor_pm"][2] == float(v) * (1000 if unit == "mg/m³" else 1)
    else:
        assert r["indoor_pm"][2] is None


@pytest.mark.parametrize("age", [60, 1800, 1801, 21601])
def test_room_recovery(age):
    s = {}
    intel.air(
        P,
        s,
        {
            "air_history": {"room3": [[NOW - age, 50], [NOW, 12]]},
            "equipment11": [[NOW - 60, None, True, None, False]],
        },
        NOW,
    )
    row = s["rooms14"][0]
    assert row["cover15"] == (age // 60 if age <= 1800 else 0)
    assert row["return15"] == (NOW if age <= 1800 else None)
    assert row["context15"] == ([True, None, False] if age <= 1800 else None)


def test_calendar_poll():
    log = {}
    for i in range(33):
        report.record_poll(log, NOW + i * DAY, "N20", None, False)
    report.record_poll(log, NOW + 32 * DAY, "N20", [], True)
    report.record_poll(log, NOW + 32 * DAY, "N20", [ROW], False)
    assert len(log) == 30
    assert list(log.values())[-1]["N20"] == [3, 2, 1, ROW[0], ROW[7], *[NOW + 32 * DAY] * 3]


@pytest.mark.parametrize("bad", ["", ".mirror", None])
async def test_preview_verifies_without_repair(bad):
    files = {}
    a = Archive(files)
    await a.async_save({"rows": [ROW]})
    d = str(ROW[0] // DAY)
    if bad is not None:
        files["." + d + bad] = {"rows": []}
    before = deepcopy(files)
    assert (await a.preview15())["parts"] == [[d, bad != "", bad != ".mirror"]]
    assert files == before
    if bad == "":
        await a.async_load()
        assert a.recoveries15[-1][1:] == [d, "restored"]


def test_comparison_same_samples():
    states = {
        "home": {
            "samples9": [
                [t, *[v if k == "pm" else None for k in assessment.FIELDS]]
                for t, v in ((NOW, 5), (NOW + 300, 15))
            ]
        }
    }
    before = deepcopy(states)
    a, b = plan.compare15({"trees": [leaf(), leaf(value=25)]}, states, states, P)
    assert a["matches"] == 1 and b["matches"] == 0
    assert a["minutes"] == b["minutes"] == 5 and before == states
    with pytest.raises(ValueError):
        plan.compare15({"trees": [leaf()] * 3}, states, states, P)


def test_case_evidence_uses_supported_point():
    w = watch()
    enable(w, "elevated", "shadow")
    w.desks["home"]["cases"] = {"A": {"passes": []}, "B": {"passes": [ROW]}}
    drive(w, 0, False)
    assert not drive(w, 1, True, contributors=[{"point": ROW[:4], "level": "supported"}])
    assert w.desks["home"]["inspect15"][-1]["case"] == "B"
