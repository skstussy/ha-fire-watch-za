"""v1.4.1 end-to-end routing, coverage and archive invariants."""

from itertools import combinations

import pytest
from test_command8 import DAY, NOW, ROW, Archive, P, assessment, intel, leaf, make_watch, plan, snapshot


def enable(w, k, mode="live", targets=(0,)):
    d = w.desks["home"]
    if k == "custom":
        d["tree14"] = leaf()
    plan.configure(
        dict(op="stage14", stage=k, mode=mode, devices=list(targets), cooldown=60),
        w.places["home"],
        d,
        w.places,
    )


def watch():
    w = make_watch(None)
    w.places["home"] = dict(P, phones=["unit1", "unit2"])
    return w


def drive(w, i, high, existing=None, **extra):
    w.snap = {"home": dict(snapshot(high), **extra)}
    out = [] if existing is None else existing
    w.plan14(NOW + i * 300, out)
    w.warm14 = True
    return out


PRIORITY = ["significant", "elevated", "review", "observe", "custom", "follow"]


@pytest.mark.parametrize("stages", [v for n in range(1, 7) for v in combinations(PRIORITY, n)])
@pytest.mark.parametrize("ordinary", [False, True])
def test_reasons_and_precedence(stages, ordinary):
    w = watch()
    for k in stages:
        enable(w, k)
    drive(w, 0, False)
    existing = (
        [(dict(w.places["home"]), "Other reason", False, dict(id="normal", decisions=[]))]
        if ordinary
        else []
    )
    out = drive(w, 1, True, existing)
    texts = [x[1] for x in out if "unit1" in x[0]["phones"]]
    assert len(texts) == 1
    reasons = [plan.LABELS[plan.STAGES.index(k)] for k in stages]
    assert texts[0].startswith(reasons[0])
    assert all(v in texts[0] for v in reasons)
    if ordinary:
        assert "Other reason" in texts[0]
        assert [x[1] for x in out if "unit2" in x[0]["phones"]] == ["Other reason"]


def test_shadow_clock():
    w = watch()
    enable(w, "observe", "shadow")
    assert not drive(w, 0, False) and not drive(w, 1, True)
    enable(w, "observe")
    assert not drive(w, 2, False)
    assert drive(w, 3, True)


def test_filtered_clock_by_target():
    w = watch()
    enable(w, "observe", targets=(0, 1))
    drive(w, 0, False)
    w.preferences["home"] = {"unit1": "off"}
    assert drive(w, 1, True)[0][0]["phones"] == ["unit2"]
    w.preferences["home"] = {}
    drive(w, 2, False)
    assert drive(w, 3, True)[0][0]["phones"] == ["unit1"]


def test_snooze_does_not_consume_clock():
    w = watch()
    enable(w, "observe")
    w.states["home"]["snoozed"] = NOW + 450
    drive(w, 0, False)
    assert not drive(w, 1, True) and not drive(w, 2, True)
    drive(w, 3, False)
    assert drive(w, 4, True)


def test_edit_isolation():
    w = watch()
    enable(w, "observe")
    drive(w, 0, False)
    enable(w, "review", "shadow")
    assert drive(w, 1, True)


@pytest.mark.parametrize("index", [1, 19, 20, 35])
def test_case_identity(index):
    w = watch()
    enable(w, "review")
    drive(w, 0, False)
    ranked = [dict(id=str(i), count=1, agreement=1) for i in range(index)]
    ranked.append(dict(id="match", count=2, agreement=1))
    out = drive(w, 1, True, ranked=ranked[:20], repeat_cases14=["match"])
    assert out[0][0]["_case"] == out[0][3]["case"] == "match"


def test_unrelated_gap():
    w = watch()
    enable(w, "follow")
    drive(w, 0, False, oldest_gap=400, gap_cases14=["a"])
    args = dict(oldest_gap=405, gap_cases14=["a"], escalations=[dict(id="b", why=["rise"])])
    assert drive(w, 1, True, **args)[0][3]["case"] == "b"
    assert not drive(w, 2, True, **args)


def test_sparse_rate():
    def row(t, v):
        return [t, *[v if k == "pm" else None for k in assessment.FIELDS]]

    states = {"home": {"samples9": [row(NOW, 1), row(NOW + 300, 35), row(NOW + DAY, 1)]}}
    r = plan.backtest(leaf(), ["home"], states, P)
    assert r["matches"] == 1 and r["daily"] is None and r["minutes"] == 5 and r["gaps"] == 1


def test_missing_link():
    hist = dict(
        local=[[NOW - 6300, 1], [NOW - 6000, 45]], indoor=[[NOW - 6000, 1], [NOW - 300, 1], [NOW, 48]]
    )
    s = {}
    intel.air(P, s, {"air_history": hist}, NOW)
    assert s["lag14"] is None and s["lag_gaps"] == 1


def test_equipment_range():
    s = {}
    intel.air(P, s, {"equipment11": [[NOW - i, 1] for i in [43200, 21601, 21600, 185, 0, -1]]}, NOW)
    assert [NOW - r[0] for r in s["air14"]["equipment"]] == [21600, 185, 0]


async def test_mirror_interruption():
    files = {}
    db = Archive(files)
    await db.async_save({"rows": [ROW]})
    db.fail = True
    with pytest.raises(OSError):
        await db.async_save({"rows": [[NOW, *ROW[1:]], ROW]})
    files["." + str(ROW[0] // DAY)] = None
    restored = Archive(files)
    assert (await restored.async_load())["rows"] == [ROW]
    await restored.async_remove()
    assert not files


def test_multi_property_independent_targets():
    w = watch()
    enable(w, "review")
    for table in [w.desks, w.states]:
        table["farm"] = {}
    w.places["farm"] = dict(w.places["home"], id="farm")
    plan.configure(
        dict(op="stage14", stage="review", mode="live", devices=[1], cooldown=60),
        w.places["farm"],
        w.desks["farm"],
        w.places,
    )
    for i in (0, 1):
        messages = []
        w.snap = {
            k: dict(snapshot(bool(i)), repeat_cases14=[k + "-case"] if i else []) for k in w.places
        }
        w.plan14(NOW + 300 * i, messages)
        w.warm14 = True
    assert {(m[0]["id"], m[0]["phones"][0], m[3]["case"]) for m in messages} == {
        ("home", "unit1", "home-case"),
        ("farm", "unit2", "farm-case"),
    }


@pytest.mark.parametrize("seconds", [60, 300, 600])
def test_rate_denominator(seconds):
    rows = [
        [NOW + i, *[int(i >= DAY // 2) * 40 if k == "pm" else None for k in assessment.FIELDS]]
        for i in range(0, DAY + 1, seconds)
    ]
    result = plan.backtest(leaf(), ["home"], {"home": dict(samples9=rows)}, P)
    assert result["minutes"] == 1440 and result["daily"] == 1 and result["gaps"] == 0
