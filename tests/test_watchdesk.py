"""Boundaries, freshness, equivalence and migration for the watch desk."""

import json
from types import SimpleNamespace

import pytest
from test_watch import NOW, ROW, P, hours, make_watch

from custom_components.ha_fire_watch_za import watchdesk as desk
from custom_components.ha_fire_watch_za.model import nearby


def result(wind=10, direction=270, aloft=270, other=None, failed=None):
    h = [
        dict(v, dir80=aloft, wind80=7, wind180=10 if other is not None else None, dir180=other)
        for v in hours(direction, wind)
    ]
    return desk.outlook(P, dict(hours=h, failed=failed or []), [(ROW, 10, 270)], NOW)[0]


@pytest.mark.parametrize("speed", [0, 4.99, 5, 5.01, 65])
@pytest.mark.parametrize("direction", [None, 0, 90, 239.99, 240, 270, 300, 300.01, 359])
def test_outlook_thresholds(speed, direction):
    res = result(speed, direction)
    assert len(res) == 48 and res[6]["level"] == "unknown"
    expected = (
        "unknown"
        if direction is None
        else "supported"
        if 240 <= direction <= 300 and speed >= 5
        else "none"
    )
    assert res[0]["level"] == expected and res[5]["level"] == expected


@pytest.mark.parametrize("first", [None, 0, 235, 240, 270, 300, 301])
@pytest.mark.parametrize("second", [None, 230, 270, 290, 310])
def test_vertical_disagreement(first, second):
    expected = (
        "possible"
        if first is second is None
        else "conflict"
        if any(a is not None and abs(a - 270) > 30 for a in (first, second))
        else "supported"
    )
    assert result(aloft=first, other=second)[1]["level"] == expected


@pytest.mark.parametrize("offset", [-7200, -3600, -1, 0, 1, 3600])
@pytest.mark.parametrize("extend", [-3600, 0, 3599, 3600, 7200])
def test_overlapping_revision(offset, extend):
    old = dict(start=NOW + 7200, end=NOW + 21600, point=ROW[:4])
    new = dict(old, start=old["start"] + offset, end=old["end"] + extend)
    changes = desk.revisions([old], [new], NOW)
    assert ("earlier" in changes) == (offset <= -3600)
    assert ("extended" in changes) == (extend >= 3600)
    assert not desk.revisions([old], [dict(new, point=[])], NOW)
    assert not desk.revisions([old], [new], old["end"])


@pytest.mark.parametrize("radius", [1, 2, 10, 25, 40, 100, 150])
@pytest.mark.parametrize("lat", [-34.9, -33.999, -30, -26.1, -22.1])
def test_index_equivalent(radius, lat):
    p = dict(P, radius=radius, location=dict(latitude=lat, longitude=25.1))
    rows = [[NOW, lat + i / 10, 25 + j / 10] for i in range(-18, 19) for j in range(-18, 19)]
    assert list(nearby(p, desk.GeoIndex(rows).candidates(p))) == list(nearby(p, rows))


@pytest.mark.parametrize("lag", [0, 60, 5399, 5400, 5401, 86400])
@pytest.mark.parametrize("sat", ["N20", "N21", "Aqua"])
def test_satellite_pairs(lag, sat):
    other = [*ROW]
    other[5] = sat
    other[0] += lag
    pairs = desk.corroboration([(ROW, 10, 270), (other, 10, 270)], P, {tuple(ROW[:4])})
    assert bool(pairs) == (lag <= 5400 and sat != "N20")
    if pairs:
        assert pairs[0]["fresh"]
    other[1] += 1
    assert not desk.corroboration([(ROW, 10, 270), (other, 10, 270)], P, set())


@pytest.mark.parametrize("distance", [None, 1, 10, 11])
@pytest.mark.parametrize("pm", [None, 0, 19.9, 20, 21])
@pytest.mark.parametrize("supported", [False, True])
def test_matching_conditions(distance, pm, supported):
    rule = desk.save_rule(dict(device=0, km=10, pm=20, support=True, repeat=10), P, {})
    assert desk.match(rule, distance, supported, pm) == bool(
        distance and distance <= 10 and supported and pm and pm >= 20
    )


@pytest.mark.parametrize(
    "field,value",
    [
        ("device", -1),
        ("device", 1),
        ("repeat", 56),
        ("km", 26),
        ("km", 0),
        ("pm", -1),
        ("pm", 501),
        ("support", "yes"),
        ("pm", True),
        ("km", float("nan")),
    ],
)
def test_invalid_rule(field, value):
    with pytest.raises(ValueError):
        desk.save_rule(dict(device=0, km=10, pm=20, support=True, repeat=10) | {field: value}, P, {})


@pytest.mark.parametrize("age", [0, 1, 899, 900, 901, 3599, 3600, 3601, 21599, 21600, 21601])
def test_sample_ages(age):
    s = dict(
        particles={"local": dict(time=NOW, value=40)},
        local=40,
        indoor=16,
        local_time=NOW,
        indoor_time=NOW,
    )
    state = {"air_history": {"local": [[NOW - age, 40]]}, "purifier_base": [NOW - age, 23]}
    assert desk.air_history(s, state, NOW, True) == (900 <= age <= 21600)
    assert [x[1] for x in s["particles"]["local"]["means"]] == [
        1 + int(0 < age <= n) for n in (900, 3600, 21600)
    ]
    assert s["pm_gap"] == -24
    assert desk.air_history(s, state, NOW, False) is None


@pytest.mark.parametrize("mode", desk.MODES)
def test_temporary_mode(mode):
    d = {}
    desk.configure(dict(op="mode", name=mode, hours=2), P, d, {}, NOW)
    assert desk.effective(P, d, NOW + 7200) == P
    if desk.MODES[mode]:
        assert desk.effective(P, d, NOW + 1)["cooldown"] == desk.MODES[mode][0]


def test_permissions_filter_every_place():
    places = {"home": P, "farm": dict(P, id="farm", purifier="switch.private")}
    entities = [SimpleNamespace(place=k, entity_id="sensor." + k) for k in places]
    allowed = desk.allowed_places(places, entities, ["purifier"], lambda e: e != "switch.private")
    assert allowed == {"home"}
    payload = dict(
        places=list(places.values()),
        journal=[{"place": "farm", "events": {}}, {"place": "home", "events": {"briefing": "farm"}}],
        health={"air": {"valid_by_place": {"farm": 0}}},
        snap={"farm": {"secret": 1}},
        audit=["farm"],
        desks={"farm": {}},
    )
    assert "farm" not in json.dumps(desk.restrict(payload, allowed))
    assert not desk.allowed_places(places, [], [], lambda _: True)


def test_test_history_and_privacy():
    d = {}
    phone = P["phones"][0]
    desk.configure(dict(op="test_interval", device=0, days=2), P, d, {}, NOW)
    for i in range(11):
        desk.device_event(d, phone, NOW + i, True, True)
    desk.device_ack(d, phone, NOW + 10, NOW)
    a = desk.public_desk(d, P, True)
    assert a["devices"][0]["elapsed"] == [10] and len(a["devices"][0]["tests"]) == 10
    assert phone not in json.dumps(a)
    assert "devices" not in desk.public_desk(d, P, False)


def test_group_isolation():
    p = dict(P, _case="abcd", group_push=True)
    tag = desk.notify_data("one", p, [])["tag"]
    assert tag != desk.notify_data("two", p, [])["tag"]
    assert tag != desk.notify_data("one", dict(p, id="other"), [])["tag"]
    assert "tag" not in desk.notify_data("one", P, [])


async def test_051_upgrade_keeps_records_and_reloads_cases():
    w = make_watch(
        None,
        dict(
            rows=[ROW],
            points={"home": P["location"]},
            archive={"home": [[NOW - 3600, 1, 270]]},
            notes={"home": {"abc": "legacy"}},
        ),
    )
    for h in w.health.values():
        h.update(ok=NOW, due=NOW + 3600)
    w.snap, e = w.evaluate(NOW, set(), set(), {})
    assert not e["home"]
    case = next(iter(w.desks["home"]["cases"]))
    desk.configure(
        dict(op="case", id=case, star=True, name="My record"), P, w.desks["home"], w.snap["home"], NOW
    )
    await w.save()
    restored = make_watch(None, json.loads(json.dumps(w.store.async_save.call_args.args[0])))
    assert restored.desks["home"]["cases"][case]["name"] == "My record"
    assert restored.notes["home"]["abc"] == "legacy"
    assert restored.archive["home"][0][1] == 1
    assert restored.rows == [ROW]


@pytest.mark.parametrize(
    "age,frp,confidence,lon,block",
    [
        (0, 10, "nominal", 24.9, True),
        (3601, 10, "nominal", 24.9, False),
        (50, 12, "nominal", 24.9, False),
        (100, 10, "high", 24.9, False),
        (23, 5, "nominal", 24.91, False),
    ],
)
def test_exclusions_only_suppress_known_ordinary_pixels(age, frp, confidence, lon, block):
    ring = [[24.8, -30.2], [25, -30.2], [25, -29.9], [24.8, -29.9]]
    a = dict(areas=[dict(name="Field", ring=ring)], hotspots=[dict(point=ROW[:4], baseline=10)])
    d = {}
    desk.configure(dict(op="exclude", name="Field", hours=1), P, d, a, NOW)
    r = [*ROW, frp]
    r[2] = lon
    r[4] = confidence
    assert desk.excluded(d, (r, 1, 0), NOW + age) is block


async def test_visual_rule_routing_no_duplicate_delivery():
    from unittest.mock import patch

    w = make_watch(None)
    p = dict(P, phones=["mobile_app_one", "mobile_app_two"], alerts=["detection"])
    w.places["home"] = p
    for h in w.health.values():
        h.update(ok=NOW, due=NOW + 20000)
    desk.save_rule(dict(device=1, km=15, support=False, pm=0, repeat=15), p, w.desks["home"])
    w.evaluate(NOW, set(), set(), {})
    w.rows = [ROW]
    with patch("custom_components.ha_fire_watch_za.runtime.time", return_value=NOW + 300):
        await w.tick()
        await w.tick()
    w.notify.assert_awaited_once()
    assert w.notify.call_args.args[0]["phones"] == ["mobile_app_two"]
    assert w.notify.call_args.kwargs["remind"]
    assert w.notify.call_args.args[0]["remind"] == 15
