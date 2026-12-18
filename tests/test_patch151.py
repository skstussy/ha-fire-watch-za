"""Policy, retention and provider regressions for 1.5.1."""

import pytest
from test_patch141 import NOW, ROW, P, assessment, drive, enable, leaf, plan, watch

from custom_components.ha_fire_watch_za.inspector15 import record_poll


@pytest.mark.parametrize("other", [True, False])
@pytest.mark.parametrize("stages", [("elevated",), ("significant",), ("significant", "elevated")])
@pytest.mark.parametrize("mode", ["live", "shadow"])
def test_case_resolution_before_policy(other, stages, mode):
    w = watch()
    d = w.desks["home"]
    for stage in stages:
        enable(w, stage, mode)
    second = [NOW - 1, *ROW[1:]]
    d["cases"] = {"A": {"passes": [ROW], "pause14": NOW + 900}, "B": {"passes": [second]}}
    drive(w, 0, False)
    sources = [dict(point=r, level="supported") for r in ([ROW, second] if other else [ROW])]
    result = drive(
        w, 1, True, contributors=sources, joint_windows=[dict(point=second, start=NOW + 600), *sources]
    )
    assert bool(result) == (other and mode == "live")
    for r in d["inspect15"][-len(stages) :]:
        assert r["case"] == ("B" if other else "A")
        assert r["routes"][0][1] == ("eligible" if other else "snoozed")
    if result:
        assert result[0][3]["case"] == "B"
    if not other:
        assert not d.get("shadow14") and not d.get("device_clock14")


def test_comparable_intervals():
    def samples(n):
        return {
            "samples9": [
                [NOW + i * 300, *[20 * (i % 2) if k == "pm" else None for k in assessment.FIELDS]]
                for i in range(n)
            ]
        }

    states = {"home": samples(6), "farm": samples(2)}
    a, b = plan.compare15(dict(trees=[leaf(), leaf(place="farm")]), states, states, P)
    assert [a["minutes"], b["minutes"]] == [25, 5]
    assert a["paired15"] == b["paired15"] == dict(minutes=5, matches=1, sufficient=False)


def test_retention_and_restore():
    d = {"versions15": [[NOW, leaf(value=0)]]}
    for i in range(1, 10):
        plan.configure(dict(op="tree14", tree=leaf(value=i)), P, d, ["home"])
    assert d["versions15"][0][2] == 3
    plan.configure(dict(op="tree14", tree=leaf(value=2), parent=3), P, d, ["home"])
    assert d["versions15"][-1][2:] == [11, 3]
    with pytest.raises(ValueError):
        plan.configure(dict(op="tree14", tree=leaf(value=2), parent=1), P, d, ["home"])


def test_poll_times():
    log = {}
    for i, (v, ok) in enumerate([([], True), ([ROW], False), (None, False)]):
        record_poll(log, NOW + i, "N20", v, ok)
    assert list(log.values())[-1]["N20"] == [3, 2, 1, ROW[0], ROW[7], NOW, NOW + 2, NOW + 1]
