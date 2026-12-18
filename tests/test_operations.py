"""v0.4 station, playback, alerting, storage and upgrade regressions."""

from datetime import UTC, datetime
from types import SimpleNamespace
from unittest.mock import AsyncMock, patch

import pytest
from test_watch import NOW, ROW, P, hours, make_watch

from custom_components.ha_fire_watch_za import model as m
from custom_components.ha_fire_watch_za import operations as op
from custom_components.ha_fire_watch_za.const import DAY
from custom_components.ha_fire_watch_za.language import translate
from custom_components.ha_fire_watch_za.runtime import make_delta
from custom_components.ha_fire_watch_za.storage import HistoryStore, partition, verified


def entity(value, unit, age):
    return SimpleNamespace(
        state=value,
        attributes={"unit_of_measurement": unit},
        last_reported=datetime.fromtimestamp(NOW - age, UTC),
    )


@pytest.mark.parametrize(
    ("field", "value", "unit", "expected"),
    [
        ("wind", 12, "m/s", 43.2),
        ("wind", 1, "kn", 1.85),
        ("wind", 310, "mph", None),
        ("gust", 22, "km/h", 22),
        ("gust", 10, "mph", 16.09),
        ("wind", -1, "m/s", None),
        ("wind", 10, "mphh", None),
        ("wind", 1, None, None),
        ("humidity", 100, "%", 100),
        ("humidity", 101, "%", None),
        ("temperature", 32, "°F", 0),
        ("temperature", -7, "°C", -7),
        ("direction", 359, "°", 359),
        ("direction", 361, "°", None),
        ("direction", "NW", "°", None),
        ("rain", 4, "mm", None),
        ("rain", 4, "mm/h", 4),
        ("rain", "nan", "mm/h", None),
        ("temperature", "inf", "°C", None),
        ("temperature", "unavailable", "°C", None),
    ],
)
def test_units(field, value, unit, expected):
    assert op.reading(entity(value, unit, 100), field, NOW) == (
        [NOW - 100, expected] if expected is not None else None
    )


@pytest.mark.parametrize("age", [-1, 0, 1800, 1801])
def test_age(age):
    assert bool(op.reading(entity(1, "m/s", age), "wind", NOW)) == (0 <= age <= 1800)


@pytest.mark.parametrize(
    ("angle", "diff"), [(359, False), (47, True), (46, False), (315, True), (0, False)]
)
def test_station_comparison(angle, diff):
    s, valid = m.snapshot(P, [ROW], {"weather": {"home": hours(1)}}, set(), NOW, [])
    op.assess(s, {"direction": [NOW, angle], "wind": [NOW, 12]}, {}, NOW, valid)
    assert s["disagreement"] is diff
    assert s["direction"] == 1


def test_station_alert_edges():
    s, valid = m.snapshot(P, [ROW], {"weather": {"home": hours(90)}}, set(), NOW, [])
    state = {"alignment": False, "divergence": False, "station_lost": False}
    op.assess(s, {"direction": [NOW, 270], "wind": [NOW, 12], "rain": None}, state, NOW, valid)
    assert set(op.extra_edges(s, state)) == {"alignment", "divergence", "station_lost"}
    assert not op.extra_edges(s, state)
    assert s["support"] == "conflict"


def test_fast_pm_edge_and_indoor_trend():
    state = {
        "ready": True,
        "rising": False,
        "samples": [[NOW - 700, 10]],
        "indoor_samples": {"samples": [[NOW - 700, 30]]},
    }
    s, valid = m.snapshot(P, [], {}, set(), NOW, [], [NOW, 20], indoor=[NOW, 20])
    op.assess(s, {}, state, NOW, valid)
    assert s["indoor_trend"] == "falling"
    assert "rising" in m.decisions(P, s, valid, set(), set(), state, NOW)
    assert not op.extra_edges(s, state)


def test_approach_window_not_repeated():
    state = {"ready": True}
    for offset in (0, 3600, 3900):
        h = hours()
        for hour in h[:2]:
            hour["direction"] = 90
        s, valid = m.snapshot(P, [ROW], {"weather": {"home": h}}, set(), NOW + offset, [])
        events = m.decisions(P, s, valid, set(), set(), state, NOW + offset)
        assert ("approaching" in events) == (offset == 3600)


AREA = dict(
    name="Farm",
    color="green",
    alert=True,
    margin=0,
    ring=[[24.85, -30.05], [24.95, -30.05], [24.9, -29.95]],
)


@pytest.mark.parametrize(
    "change",
    [
        {"name": ""},
        {"name": "a" * 33},
        {"name": "a\nb"},
        {"name": 42},
        {"margin": float("nan")},
        {"margin": -1},
        {"margin": 11},
        {"alert": 1},
        {"color": "#fff"},
        {"ring": []},
        {"ring": [[24, 23]]},
    ],
)
def test_invalid_area(change):
    with pytest.raises(ValueError):
        op.zone_input(AREA | change, P, m.position)


def test_multiple_areas_single_alert():
    fresh = {tuple(ROW[:4])}
    s, valid = m.snapshot(P, [ROW], {}, set(), NOW, [])
    areas = [
        op.zone_input(AREA | {"name": name, "alert": name != "Silent"}, P, m.position)
        for name in ("Farm", "Barn", "Silent")
    ]
    s["areas"] = op.zone_results(areas, valid, fresh, NOW)
    events = m.decisions(P, s, valid, fresh, set(), {"ready": True}, NOW)
    assert "Farm, Barn" in events["area"] and "Silent" not in events["area"]
    assert not any(a["hit"] for a in op.zone_results(areas, valid, set(), NOW))


@pytest.mark.parametrize("escalate", [True, False])
def test_independent_ring_cooldown(escalate):
    p = P | dict(inner=2, outer=15, escalate=escalate)
    state = {"ready": True}
    for i, lon in enumerate([24.9, 24.99, 24.998]):
        r = [NOW + i * 300, -30, lon, *ROW[3:]]
        fresh = {tuple(r[:4])}
        s, valid = m.snapshot(p, [r], {}, set(), r[0], [], fresh=fresh)
        events = m.decisions(p, s, valid, fresh, set(), state, r[0])
        assert ("zone" in events) == (i == 0 or (i == 1 and escalate))
        if i == 2:
            assert "zone" in s["suppressed"]


@pytest.mark.parametrize(
    "edit", [{"language": "af"}, {"phones": []}, {"brief_at": "09:00"}, {"cooldown": 30}]
)
def test_settings_preserve_state(edit):
    state = {"ready": True, "last": {"zone:2.0": NOW}, "members": {"x": "y"}}
    watch = make_watch(
        None,
        {"config": {"home": P | edit}, "points": {"home": P["location"]}, "states": {"home": state}},
    )
    assert watch.states["home"] == state


async def test_briefing_does_not_cancel_alert_reminder():
    w = make_watch(None)
    w.places["home"] = P | dict(brief=True, brief_at="14:00", remind=20)
    w.states["home"] = {"ready": True}
    for h in w.health.values():
        h.update(ok=NOW - 60, due=NOW + 10000, history=True)
    w.health["N20"]["due"] = 0
    w.client.fetch = AsyncMock(return_value=[ROW])
    with patch("custom_components.ha_fire_watch_za.runtime.time", return_value=NOW):
        await w.tick()
        assert w.notify.await_args.kwargs["remind"]
        e = w.journal[0]
        assert set(e["events"]) == {"detection", "briefing", "pass_seen", "case_created"}
        assert e["id"] in w.buttons("home", NOW, incident=e["id"])[0]["uri"]
        assert e["evidence"]["point"] == ROW
        await w.manage("home", "ack", {"id": e["id"]})
        assert e["status"] == "ack"


async def test_disabled_device():
    w = make_watch(None)
    await w.manage("home", "device", {"index": 0, "mode": "off"})
    w.places["home"] = P | dict(brief=True, brief_at="14:00")
    for h in w.health.values():
        h.update(ok=NOW, due=NOW + 20000)
    with patch("custom_components.ha_fire_watch_za.runtime.time", return_value=NOW):
        await w.tick()
    assert w.journal[0]["status"] == "filtered" and not w.notify.called


def test_daily_counts_and_repeated_cells():
    items = [([NOW - i * DAY, *ROW[1:]], 10, 270) for i in (0, 1, 1, 2)]
    assert not op.repeated_cells(items[:3])
    assert op.repeated_cells(items)[0]["days"] == 3
    counts = op.aggregate(items, {}, NOW)
    assert sorted(counts.values()) == [1, 1, 2]
    assert not op.aggregate([], counts, NOW + 90 * DAY)


@pytest.mark.parametrize("part", [None, {}, {"rows": []}, {"rows": [[0]]}, {"rows": [[NOW, -30, 25]]}])
def test_verify_damage(part):
    day, meta = next(iter(partition([ROW]).items()))
    assert verified({"rows": [ROW]}, day, list(meta[:2]))
    assert not verified(part, day, list(meta[:2]))


async def test_bad_partition_preserves_other_dates():
    other = [NOW - DAY, *ROW[1:]]
    parts = {k: list(v[:2]) for k, v in partition([ROW, other]).items()}
    day = str(ROW[0] // DAY)

    class Memory(HistoryStore):
        def store(self, suffix=""):
            value = (
                {"parts": parts, "health": {"N20": {"history": True}}}
                if not suffix
                else {"rows": [other]}
            )
            return SimpleNamespace(async_load=AsyncMock(return_value=value))

    store = Memory(make_watch(None).hass, "test")
    data = await store.async_load()
    assert data["rows"] == [other] and data["gaps"] == [day]
    assert not data["health"]["N20"]["history"]


@pytest.mark.parametrize("incoming", [[12, 11, 10, 9], [10, 9, 8, 7], [11, 9, 8], [11, 10, 9, 8, 7]])
def test_delta_reconstruction(incoming):
    old = [[n] for n in [10, 9, 8, 7, 6]]
    new = [[n] for n in incoming]
    patch = make_delta(old, new, 123)
    assert patch and (patch["rows"] + old[patch["keep"] :])[: len(new)] == new


def test_volume_twelve_locations():
    w = make_watch(None)
    w.hass.config = SimpleNamespace(latitude=-30, longitude=25)
    w.places = {str(i): dict(P, id=str(i)) for i in range(12)}
    w.rows = [[NOW - 30 * i, *ROW[1:]] for i in range(75000)]
    w.days = 30
    with patch("custom_components.ha_fire_watch_za.runtime.time", return_value=NOW):
        live = w.payload(window=24)
        assert len(live["places"]) == 12 and len(live["rows"]) == 2881
        assert len(w.payload(window=720)["rows"]) == 75000
        assert w.payload(w.revision, 24)["rows"] is None


def test_af_station_text():
    assert translate("Weather station reading unavailable.") == "Weerstasielesing onbeskikbaar."


@pytest.mark.parametrize(("south", "includes"), [(-26.67, False), (-37, True)])
def test_meteosat_service_is_research_only(south, includes):
    from tools.check_meteosat import inspect

    data = f"""<WMT_MS_Capabilities><Layer><Name>FRP</Name>
      <LatLonBoundingBox minx="10" miny="{south}" maxx="36" maxy="0"/>
      <Extent name="time">2026-01-01T00:00:00Z/2026-12-17T11:00:00Z/PT15M</Extent>
    </Layer></WMT_MS_Capabilities>"""
    report = inspect(data.encode(), datetime.fromtimestamp(NOW, UTC))
    assert report["layers"]["FRP"]["covers_monitoring_box"] is includes
    assert report["layers"]["FRP"]["advertised_age_minutes"] == 60
    assert not report["enabled"]


@pytest.mark.parametrize(
    ("confidence", "frp", "muted"), [("high", 1, False), ("nominal", 4, True), ("nominal", 6, False)]
)
def test_named_hotspot_escalation(confidence, frp, muted):
    row = [*ROW, frp]
    row[4] = confidence
    rule = [row[1], row[2], NOW + 60, "Farm", 5]
    assert m.muted([rule], (row, 1, 90), NOW) is muted
    assert not m.muted([rule], (row, 1, 90), NOW + 60)


def test_recovered_smoke_evidence_uses_live_row():
    old = [NOW - 3600, -30, 24.95, *ROW[3:]]
    live = [NOW - 120, -30, 24.90, *ROW[3:]]
    fresh = {tuple(live[:4])}
    s, valid = m.snapshot(P, [old, live], {"weather": {"home": hours()}}, set(), NOW, [], fresh=fresh)
    events = m.decisions(
        P, s, valid, fresh, set(), {"ready": True, "smoke": False}, NOW, {tuple(old[:4])}
    )
    assert "9.6 km" in events["smoke"]
    assert op.evidence(P, s)["smoke"]["row"] == live


@pytest.mark.parametrize("peak,expected", [(17, False), (18, True), (24, True)])
def test_first_measurable_rise(peak, expected):
    w = make_watch(None)
    for h in w.health.values():
        h.update(ok=NOW, due=NOW + 20000)
    for i, v in enumerate([8, 9, peak, peak + 1 if expected else peak]):
        t = NOW + i * 300
        _, events = w.evaluate(t, set(), set(), {"home": [t, v]})
        assert ("rising" in events["home"]) == (expected and i == 2)


async def test_digest_device_filters():
    w = make_watch(None)
    w.places["home"] = dict(
        P, phones=["mobile_app_all", "mobile_app_zone", "mobile_app_off"], alerts=["detection", "zone"]
    )
    w.preferences = {"home": {"mobile_app_zone": "urgent", "mobile_app_off": "off"}}
    w.states["home"] = {"pending": ["detection", "zone"], "ready": True}
    w.rows = [ROW]
    for h in w.health.values():
        h.update(ok=NOW, due=NOW + 20000)
    with patch("custom_components.ha_fire_watch_za.runtime.time", return_value=NOW):
        await w.tick()
    sent = {
        phone: call.args[1] for call in w.notify.await_args_list for phone in call.args[0]["phones"]
    }
    assert sent["mobile_app_zone"] == "Earlier heat observation in a monitored zone"
    assert "24 h" in sent["mobile_app_all"]
    assert "mobile_app_off" not in sent
