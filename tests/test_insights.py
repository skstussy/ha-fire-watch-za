"""Boundary, transition, recovery and cost checks for the 0.5 release."""

import json
from types import SimpleNamespace
from unittest.mock import AsyncMock, Mock, patch

import pytest
from test_watch import NOW, ROW, P, hours, make_watch

from custom_components.ha_fire_watch_za.const import AIR, DAY, EVENTS, EXTRA
from custom_components.ha_fire_watch_za.insights import (
    add_particles,
    briefing,
    checked_number,
    delivery_allowed,
    insight_events,
    profile,
    validate_rule,
    vertical,
)
from custom_components.ha_fire_watch_za.intelligence import conditions
from custom_components.ha_fire_watch_za.model import merge, snapshot
from custom_components.ha_fire_watch_za.operations import aggregate
from custom_components.ha_fire_watch_za.providers import dimension, parse_csv, parse_forecast, query
from tools.demo import sample


@pytest.mark.parametrize(
    "direction,expected",
    [
        (None, None),
        (0, True),
        (30, True),
        (330, True),
        (329, False),
        (31, False),
        (359, True),
        (180, False),
    ],
)
@pytest.mark.parametrize("level", range(3))
def test_circular_alignment(direction, expected, level):
    d = {
        "wind": 5,
        "wind80": 5,
        "wind180": 5,
        "direction": direction,
        "dir80": direction,
        "dir180": direction,
    }
    assert profile(d, 0)[level][2] is expected


@pytest.mark.parametrize(
    "wind,expected", [(None, None), (0, False), (4.999, False), (5, True), (75, True)]
)
def test_calm_surface(wind, expected):
    assert profile(dict(wind=wind, direction=0), 0)[0][2] is expected


@pytest.mark.parametrize(
    "first,second,upper,expected",
    [
        (270, 270, 270, "supported"),
        (270, 270, None, "supported"),
        (270, None, None, "possible"),
        (270, 180, 270, "conflict"),
        (90, 270, None, "conflict"),
        (None, None, 270, "supported"),
        (None, None, None, "possible"),
    ],
)
def test_same_height_two_hours(first, second, upper, expected):
    series = hours()
    for h, d in zip(series[:2], [first, second], strict=True):
        h.update(wind80=12, dir80=d, wind180=20, dir180=upper)
    s, _ = snapshot(P, [ROW], {"weather": {"home": series}}, set(), NOW, [])
    assert vertical(s) == expected
    s["disagreement"] = True
    assert vertical(s) == "conflict"


@pytest.mark.parametrize("status,expected", [(None, "incomplete"), (False, "none")])
def test_incomplete_wind(status, expected):
    assert vertical(dict(smoke=None, possible=status)) == expected


@pytest.mark.parametrize("key", list(EXTRA))
@pytest.mark.parametrize("value", [None, "bad", float("inf"), -1, 0])
def test_optional_fields_do_not_break_core(key, value):
    source = "air" if key in AIR else "weather"
    series = {"time": [NOW + i * 3600 for i in range(6)], EXTRA[key]: [value] * 6}
    for f in (
        "pm2_5",
        "wind_speed_10m",
        "wind_direction_10m",
        "rain",
        "temperature_2m",
        "relative_humidity_2m",
        "wind_gusts_10m",
    ):
        series[f] = [10] * 6
    h = parse_forecast(json.dumps({"hourly": series}), [P], source, NOW)["home"][0]
    assert h[key] == (0 if value == 0 else None)
    assert h["pm" if source == "air" else "wind"] == 10
    assert EXTRA[key] in query(source, [P])[1]["hourly"].split(",")


@pytest.mark.parametrize(
    "v,expected",
    [
        ("bad", None),
        ("nan", None),
        ("inf", None),
        (-1, None),
        (0, None),
        (0.45, 0.45),
        (1, 1),
        (32, None),
    ],
)
def test_scan_geometry(v, expected):
    assert dimension(v) == expected


def test_pixel_metadata_retained():
    raw = b"latitude,longitude,satellite,acq_date,acq_time,confidence,version,scan,track\n-30,25,N20,2026-12-17,1100,high,2,0.48,0.52\n"
    assert parse_csv(raw, "N20", NOW)[0][9:] == [0.48, 0.52]


def test_seven_day_horizon_and_long_rain():
    series = [
        dict(time=NOW + 3600 * i, temperature=35, humidity=20, gust=60, rain=2 if i == -500 else 0)
        for i in range(-720, 181)
    ]
    s = conditions(P, series, NOW)
    assert all(a["watch"] for a in s["week"]) and len(s["week"]) == 7
    assert s["dry_span"] == 20 and s["rain14"] == 0 and s["rain30"] == 2
    series[5]["rain"] = None
    assert conditions(P, series, NOW)["rain30"] is None


def test_annual_statistics():
    values = aggregate([], {str((NOW + 7200) // DAY - i): 1 for i in range(500)}, NOW, 365)
    assert len(values) == 365


def test_150000_retention_and_wire_window():
    rows = [[NOW - i * 40, *ROW[1:]] for i in range(150010)]
    w = make_watch(None)
    w.hass.config = SimpleNamespace(latitude=-30, longitude=25)
    w.rows, _, limited = merge([], rows, NOW, 90)
    w.days = 90
    assert limited and len(w.rows) == 150000
    with patch("custom_components.ha_fire_watch_za.runtime.time", return_value=NOW):
        assert len(w.payload(window=24)["rows"]) == 2161
        assert len(w.payload(window=2160)["rows"]) == 150000
        assert w.payload(revision=w.revision)["rows"] is None


@pytest.mark.parametrize("value", [None, True, 3.1, -1, 0, 151, float("inf"), "5"])
def test_control_range(value):
    with pytest.raises(ValueError):
        checked_number(value, 1, 150)


@pytest.mark.parametrize(
    "bad",
    [
        {"start": "25:00"},
        {"end": "00:60"},
        {"backup": True},
        {"backup": -2},
        {"backup": 1},
        {"start": ""},
    ],
)
def test_invalid_device_rule(bad):
    with pytest.raises(ValueError):
        validate_rule(bad, P)


@pytest.mark.parametrize(
    "start,end,send",
    [
        ("14:00", "15:00", False),
        ("15:00", "14:00", True),
        ("21:00", "15:00", False),
        ("12:00", "12:00", True),
    ],
)
def test_delivery_policy(start, end, send):
    rule = validate_rule(dict(start=start, end=end), P)
    assert delivery_allowed(P, rule, "area", NOW) == send
    assert not delivery_allowed(P | {"push_enabled": False}, rule, "area", NOW)
    assert not delivery_allowed(P | {"smoke_enabled": False}, rule, "multilevel", NOW)
    assert not delivery_allowed(P | {"profile": "off"}, rule, "area", NOW)


def test_indoor_trends_independent():
    state = {}
    s = dict(indoor_time=NOW - 600, indoor=3, local_time=NOW - 600, local=10)
    add_particles(s, {"room2": [NOW - 600, 12]}, state, NOW - 600)
    s.update(indoor_time=NOW, indoor=22, local_time=NOW, local=10)
    add_particles(s, {"room2": [NOW, 9]}, state, NOW)
    assert s["particles"]["indoor"]["delta"] == 19
    assert s["particles"]["room2"]["trend"] == "falling"
    assert s["particles"]["local"]["mean"] == 10


def test_briefing_evening_and_change_filter():
    s = sample()["snap"]["home"]
    state = {}
    p = P | dict(evening=True, evening_at="14:00", changes_only=True)
    assert "Evening briefing" in briefing(p, s, state, NOW)
    assert not briefing(p, s, state, NOW + DAY)
    s["count"] += 1
    assert briefing(p, s, state, NOW + 2 * DAY)
    assert not briefing(p | dict(weekdays=True), s, {}, NOW + 2 * DAY)


def test_combined_edges_and_unknown_handling():
    s = sample()["snap"]["home"]
    state = dict(
        last={},
        ready=True,
        insight=dict(
            assessment="possible",
            dir80=60,
            indoor_rise=False,
            coarse=False,
            dry_period=False,
            degraded=True,
        ),
    )
    s.update(failed=[], missing_fields=[], station_missing=[], dry_span=9)
    s["particles"]["indoor"]["delta"] = 12
    s["particles"]["pm10_out"]["value"] = 80
    events = {}
    insight_events(P, s, state, events, [], set(), ["1"], NOW, False)
    assert set(events) == {
        "stronger",
        "multilevel",
        "indoor_rise",
        "coarse",
        "dry_period",
        "aloft",
        "recovered",
        "integrity",
    }
    events = {}
    insight_events(P, s, state, events, [], set(), ["1"], NOW + 300, False)
    assert not events
    s.update(smoke=None, possible=None, failed=["N20"])
    insight_events(P, s, state, events, [], set(), ["1"], NOW + 600, False)
    assert "degraded" in events and "ended" not in events


def test_no_first_sync_incident_or_imported_events():
    s = sample()["snap"]["home"]
    s.update(station_missing=[], missing_fields=[])
    events = {}
    state = {"last": {}}
    insight_events(P, s, state, events, [(ROW, 10, 270)], set(), [], NOW, True)
    assert not events


def test_place_overlap_and_pass_deduplication():
    w = make_watch(None)
    w.rows = [ROW]
    for h in w.health.values():
        h.update(ok=NOW, due=NOW + 20000)
    w.places["farm"] = P | dict(id="farm", name="Farm")
    for k in w.places:
        w.mutes[k] = []
        w.states[k] = {"ready": True}
        w.archive[k] = []
    _, events = w.evaluate(NOW, {tuple(ROW[:4])}, set(), {})
    assert all("multiple" in values and "pass_seen" in values for values in events.values())
    _, events = w.evaluate(NOW + 300, set(), set(), {})
    assert not any(events.values())


async def test_control_updates_options_preserving_entity_key():
    w = make_watch(None)
    w.tick = AsyncMock()
    w.hass.config_entries = Mock()
    await w.control("home", "radius", 40)
    assert w.options["places"][0]["id"] == "home" and w.places["home"]["radius"] == 40
    w.hass.config_entries.async_update_entry.assert_called_once()
    w.places["home"]["inner"] = 5
    with pytest.raises(ValueError):
        await w.control("home", "radius", 5)


async def test_notes_admin_only():
    w = make_watch(None)
    w.hass.config = SimpleNamespace(latitude=-30, longitude=25)
    await w.manage("home", "note", dict(group="a123456789", text="Private address"))
    assert not w.payload()["notes"]
    assert w.payload(admin=True)["notes"]["home"]["a123456789"] == "Private address"
    with pytest.raises(ValueError):
        await w.manage("home", "note", dict(group="<script>", text="Invalid"))


def test_native_trigger_count():
    assert len(set(EVENTS)) == len(EVENTS) == 157


def test_history_geometry_roundtrip_and_partial_window():
    from custom_components.ha_fire_watch_za.runtime import compact_frames, restore_frames

    ring = [[20, -30], [21, -30], [20, -31]]
    frames = [
        [NOW - 4, 1, 2, 3],
        *[[NOW - i, *([0] * 9), ring if i else [], [], {"x": i}] for i in range(3, -1, -1)],
    ]
    packed = list(compact_frames(frames))
    assert packed[2][10:12] == [None, None] and packed[-1][10:12] == [[], []]
    assert list(restore_frames(packed)) == frames
    assert next(compact_frames(frames[-2:]))[10] == ring


async def test_saved_check_is_independent_of_failed_live_data():
    w = make_watch(None)
    w.last_good["home"] = dict(radius=P["radius"], time=NOW - 3600, wind=20)
    w.snap, _ = w.evaluate(NOW, set(), set(), {})
    await w.save()
    restored = make_watch(None, w.store.async_save.call_args.args[0])
    assert restored.last_good["home"]["time"] == NOW - 3600
    assert w.snap["home"].get("wind") is None
    assert w.snap["home"]["failed"]


async def test_unselected_event_cannot_revive_smoke_reminder():
    w = make_watch(None)
    for h in w.health.values():
        h.update(ok=NOW, due=NOW + 20000)
    w.places["home"] = P | dict(remind=10, phones=["mobile_app_a"])
    w.journal = [
        dict(id="abc", place="home", time=NOW, events={"smoke": "prior", "pass_seen": "other"})
    ]
    w.buttons("home", NOW, "mobile_app_a", True, "abc")
    next(iter(w.actions.values())).append(["smoke"])
    with patch("custom_components.ha_fire_watch_za.runtime.time", return_value=NOW + 601):
        await w.tick()
    w.notify.assert_not_awaited()


def test_mtg_directory_excludes_duplicates_and_wrong_dates():
    from datetime import UTC, datetime

    from tools.check_meteosat import listing

    date = datetime(2026, 12, 16, tzinfo=UTC)
    body = b" ".join(
        b"LSA-509_MTG_MTFRPPIXEL-ListProduct_MTG-FD_" + stamp + b".csv.gz"
        for stamp in (
            b"202612160000",
            b"202612160000",
            b"202612161520",
            b"202612151530",
            b"202612162490",
        )
    )
    assert listing(body, date) == dict(day="2026-12-16", advertised=2, expected=144, enabled=False)
    with pytest.raises(ValueError):
        listing(b"Sign in", date)


async def test_recovery_exclusion_survives_ticks_and_restart():
    w = make_watch(None)
    for h in w.health.values():
        h.update(ok=NOW, due=NOW + 20000, valid_until=NOW + 20000)
    w.forecasts = {
        "weather": {
            "home": [
                dict(
                    x,
                    wind80=10,
                    dir80=270,
                    wind180=11,
                    dir180=270,
                    temperature=22,
                    humidity=50,
                    gust=12,
                    rain=0,
                )
                for x in hours()
            ]
        },
        "air": {"home": hours(pm=10)},
    }
    w.evaluate(NOW, set(), set(), {})
    w.rows = [ROW]
    for n in range(1, 5):
        snaps, events = w.evaluate(NOW + n * 300, set(), {tuple(ROW[:4])} if n == 1 else set(), {})
        assert not ({"smoke", "multilevel", "stronger", "alignment", "window"} & events["home"].keys())
        assert not snaps["home"]["decision_smoke"]
        if n == 2:
            await w.save()
            w = make_watch(None, w.store.async_save.call_args.args[0])
    live = [NOW + 600, -30, 24.88, *ROW[3:]]
    w.rows.insert(0, live)
    snaps, events = w.evaluate(NOW + 1500, {tuple(live[:4])}, set(), {})
    assert snaps["home"]["decision_smoke"]["row"] == live
    assert "smoke" in events["home"] and "multilevel" in events["home"]


@pytest.mark.parametrize(
    "kind",
    [
        "coarse",
        "dry_period",
        "degraded",
        "integrity",
        "multilevel",
        "stronger",
        "indoor_rise",
        "divergence",
        "alignment",
        "rising",
        "station_lost",
        "weather_watch",
        "local",
        "indoor",
        "particles",
    ],
)
def test_recheck_digest_and_reminder(kind):
    from custom_components.ha_fire_watch_za.runtime import summary_lines

    w = make_watch(None)
    s = dict(
        particles={"pm10_out": {"value": 99}, "local": {"delta": 25}, "indoor": {"delta": 25}},
        peak=100,
        local=100,
        indoor=100,
        assessment="supported",
        smoke={"row": ROW},
        decision_smoke={"row": ROW},
        dry_span=10,
        integrity_gap=True,
        station_missing=["wind"],
        disagreement=True,
        observed_alignment=True,
        fire_weather=True,
    )
    w.snap = {"home": s}
    assert summary_lines(P, s, {}, [kind])
    assert w.relevant(kind, "home")
    w.snap["home"] = {}
    assert not w.relevant(kind, "home")


@pytest.mark.parametrize("event", ["pass_seen", "returned", "power_jump", "multiple", "aloft"])
def test_one_time_digest_does_not_repeat(event):
    from custom_components.ha_fire_watch_za.runtime import summary_lines

    w = make_watch(None)
    w.snap = {"home": {}}
    assert summary_lines(P, {}, {}, [event])[0].startswith("Earlier")
    assert not w.relevant(event, "home")
