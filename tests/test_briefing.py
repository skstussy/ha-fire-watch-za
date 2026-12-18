"""Case continuity, smoke evidence and isolated decision exercises."""

from copy import deepcopy

import pytest
from test_watch import NOW, ROW, P

from custom_components.ha_fire_watch_za import briefing as b
from custom_components.ha_fire_watch_za import watchdesk as d


def evidence():
    point = ROW[:4]
    return dict(
        support_grade="moderate",
        wind_complete=True,
        failed=[],
        review_limit=35,
        outlook=[dict(time=NOW + i * 3600, pm=45) for i in range(6)],
        corridors=[dict(point=point, path=[[NOW, "supported", 37, 3]])],
        aligned_sources=[
            dict(
                point=point,
                km=2,
                bearing=270,
                profile=[[NOW + i * 3600, "supported"] for i in range(5)],
            )
        ],
        local=10,
        room_max=45,
        hotspots=[dict(weekday=[1, 1, 1, 0, 0, 0, 0])],
        ranked=[dict(id="x", score=8, supported_km=3, last_received=NOW)],
    )


def test_contiguous_same_pixel_and_real_hours():
    s = evidence()
    assert b.windows(s)[0]["end"] == NOW + 6 * 3600
    assert b.windows(s)[0]["width"] == 37
    s["outlook"][2]["pm"] = 10
    assert [(r["start"], r["end"]) for r in b.windows(s)] == [
        (NOW, NOW + 7200),
        (NOW + 10800, NOW + 21600),
    ]
    s["aligned_sources"][0]["profile"][0][1] = "conflict"
    assert b.windows(s)[0]["start"] == NOW + 10800
    s["outlook"][3]["pm"] = None
    assert b.windows(s)[0]["start"] == NOW + 14400
    s["outlook"][5]["pm"] = None
    assert b.windows(s) is None


@pytest.mark.parametrize(
    "bad", [dict(failed=["N20"]), dict(wind_complete=False), dict(support_grade="conflicting")]
)
def test_gaps_are_unknown(bad):
    assert b.windows(evidence() | bad) is None


def test_chronicle_platform_and_restart():
    c = {}

    def batch(platform, offset, peak):
        r = [*ROW, peak]
        r[0] += offset
        r[5] = platform
        return (r, 2, 270)

    items = [batch("A", 0, 4), batch("B", 900, 45)]
    b.chronicle(c, items, 0)
    assert c["comparison"] is None
    items.append(batch("A", 1800, 12))
    b.chronicle(c, items, 0)
    assert c["comparison"]["mw"] == 8
    assert len(c["sequence"]) == 3
    b.chronicle(c, [], ROW[0] + 1)
    assert len(c["sequence"]) == 2 and c["comparison"] is None


def test_hold_interruption_acknowledgement_and_real_gap():
    s = evidence()
    case = dict(star=True, last=NOW)
    desk = dict(cases={"x": case})
    state = {}
    events = []

    def tick(dt):
        b.evaluate(P, desk, s, state, NOW + dt, lambda *_: None, events.append, False)

    tick(0)
    tick(900)
    assert not events
    tick(1200)
    tick(1500)
    tick(1800)
    tick(2100)
    assert events == ["review_held"]
    assert s["room_difference"] == 35 and s["hotspots"][0]["suggestion"] == "recurring"
    case["ack_until"] = NOW
    tick(2400)
    assert not state["sustained12"] and s["held_reviews"] == 0
    case.pop("ack_until")
    tick(2700)
    s["failed"] = ["N21"]
    tick(3000)
    assert s["held_reviews"] is None and not state["sustained12"]


@pytest.mark.parametrize("exercise", ["rising", "interrupted", "missing"])
def test_exercise_does_not_mutate_or_send(exercise):
    state = {"samples9": [[NOW]], "signal": {"old": 1}}
    old = deepcopy(state)
    result = d.simulate(
        P | {"phones": []},
        dict(exercise=exercise, km=10, pm=0, support=False, repeat=0, hold=15),
        state,
    )
    assert state == old and result["samples"] == 56 and result["timeline"]
    if exercise == "missing":
        assert result["unknown"] and not result["hits"]
    else:
        assert len(result["hits"]) == 1
        assert (
            result["hits"][0][0] - result["timeline"][0][0]
            == (8 if exercise == "interrupted" else 5) * 300
        )


def test_relative_module_urls_change_on_upgrade():
    import re
    from pathlib import Path
    from urllib.parse import urljoin

    from custom_components.ha_fire_watch_za import module_root
    from custom_components.ha_fire_watch_za.const import VERSION

    base = module_root(VERSION)
    old = module_root("1.1.1")
    www = Path(b.__file__).parent / "www"
    found = set()
    for js in www.glob("*.js"):
        for path in re.findall(r'^import .*?from "([^"]+)"', js.read_text("utf8"), re.M):
            new_url = urljoin(base + "/" + js.name, path)
            assert new_url.startswith(base + "/")
            assert new_url != urljoin(old + "/" + js.name, path)
            assert (www / path).exists()
            found.add(path)
    assert {"./observatory.js", "./views.js", "./style.js", "./municipal.js"} <= found


def test_full_sources_and_cases_despite_ui_limits():
    s = evidence()
    src = s["aligned_sources"][0]
    sources = [
        dict(
            src,
            point=[NOW, -30, 25 + i / 1000, "N20"],
            profile=[[NOW if i < 32 else NOW + 7200, "supported"]],
        )
        for i in range(33)
    ]
    s["aligned_sources"] = sources[:32]
    for h in s["outlook"][:2]:
        h["pm"] = 10
    records = [dict(id=str(i), supported_km=1, score=8, last_received=NOW) for i in range(21)]
    s["ranked"] = records[:20]
    desk = dict(cases={"20": dict(star=True, last=NOW)})
    state = {}
    events = []
    for dt in [0, 300, 600, 900, 1200]:
        b.evaluate(
            P,
            desk,
            s,
            state,
            NOW + dt,
            lambda *_: None,
            events.append,
            False,
            sources=sources,
            records=records,
        )
    assert events == ["review_held"]
    assert s["joint_pixels"] == 1
    assert s["joint_windows"][0]["point"] == sources[-1]["point"]


@pytest.mark.parametrize("require_pm", [True, False])
def test_later_missing_forecast_does_not_erase_qualified_pair(require_pm):
    s = evidence()
    s["outlook"][-1]["pm"] = None
    s["hours"] = s["outlook"]
    s["support_grade"] = "insufficient" if require_pm else "moderate"
    s["aligned_sources"][0].update(start=NOW, level="supported")
    b.evaluate(P | {"require_pm": require_pm}, {}, s, {}, NOW, lambda *_: None, lambda *_: None, False)
    assert s["joint_windows"][0]["end"] == NOW + 5 * 3600 and s["joint_partial"]


def test_silent_timeline_explains_quiet_hours():
    res = d.simulate(
        P | dict(start="06:00", end="08:00"),
        dict(km=10, pm=0, support=False, repeat=0, exercise="rising"),
        {},
    )
    assert res["hits"][0] in res["timeline"]
    assert res["hits"][0][1] == "quiet"
