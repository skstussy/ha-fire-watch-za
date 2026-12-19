"""Synthetic cases, no public services or household data."""

import json
from datetime import UTC, datetime
from types import SimpleNamespace
from unittest.mock import AsyncMock, Mock, patch

import pytest
import yaml

from custom_components.ha_fire_watch_za import model as m
from custom_components.ha_fire_watch_za.const import DOMAIN, EVENTS, VERSION
from custom_components.ha_fire_watch_za.providers import (
    Client,
    failure,
    parse_csv,
    parse_forecast,
    query,
    unavailable,
)
from custom_components.ha_fire_watch_za.runtime import Watch
from tools.demo import ROOT, WWW, sample

NOW = int(datetime(2026, 12, 17, 12, tzinfo=UTC).timestamp())
P = dict(
    id="home",
    location={"latitude": -30, "longitude": 25},
    radius=25,
    name="Home",
    threshold=35,
    require_pm=False,
    start="22:00",
    end="06:00",
    cooldown=60,
    alerts=["detection"],
    phones=["mobile_app_test"],
)
ROW = [NOW - 3600, -30, 24.9, "N20", "high", "N20", "2.0NRT", NOW]
ITEM = (ROW, 10, 270)


def hours(direction=270, wind=9, pm=None):
    return [{"direction": direction, "wind": wind, "pm": pm, "time": NOW + i * 3600} for i in range(6)]


@pytest.mark.parametrize(
    "bearing,wind_from,wind,match",
    [
        (270, 270, 6, True),
        (90, 270, 10, False),
        (359, 1, 12, True),
        (1, 359, 5, True),
        (0, 50, 12, False),
        (0, 12, 4, False),
        (0, None, 12, False),
        (10, 10, None, False),
    ],
)
def test_wind(bearing, wind_from, wind, match):
    assert bool(m.alignment(P, [(ROW, 10, bearing)], hours(wind_from, wind), NOW)) is match


def test_evidence():
    h = hours()
    assert m.alignment(P, [ITEM], h, NOW)["end"] == NOW + 7200
    assert not m.alignment(P, [ITEM], h[::2], NOW)
    assert not m.alignment(P, [ITEM], h, NOW + 21600)
    assert not m.alignment(P, [(ROW, 25.1, 270)], h, NOW)
    assert not m.alignment(P | {"require_pm": True}, [ITEM], h, NOW)
    assert m.alignment(P | {"require_pm": True}, [ITEM], hours(pm=36), NOW)
    assert m.compass(m.position(P["location"], ROW)[1]) == "W"
    assert 9 < m.position(P["location"], ROW)[0] < 10


@pytest.mark.parametrize(
    "utc_hour,blocked", [(19, False), (20, True), (22, True), (3, True), (4, False)]
)
def test_quiet(utc_hour, blocked):
    assert m.quiet(P, NOW + (utc_hour - 12) * 3600) is blocked
    assert not m.quiet(P | {"end": "22:00"}, NOW)


def test_missing_and_muted():
    forecast = {"weather": {"home": hours()}}
    snap, _ = m.snapshot(P, [ROW], forecast, {"weather"}, NOW, [])
    assert snap["possible"] is None and snap["peak"] is None
    snap, items = m.snapshot(P, [ROW], forecast, {"N20", "MODIS", "N21"}, NOW, [])
    assert not items and snap["count"] is None and snap["smoke"] is None
    snap, items = m.snapshot(P, [ROW], forecast, set(), NOW, [[-30, 24.9, NOW + 600]])
    assert not items and snap["count"] == 1 and snap["preview"] == 0
    snap, items = m.snapshot(P, [ROW], forecast, set(), NOW, [])
    assert snap["possible"] and snap["preview"] == 1
    assert m.preview(P, items * 100, []) == 1
    low = ROW.copy()
    low[4] = "low"
    assert not m.eligible(P, (low, 10, 270))
    assert m.eligible(P | {"low": True}, (low, 10, 270))


def test_history_merge():
    dup = ROW.copy()
    dup[7] = NOW + 300
    old = [NOW - 8 * 86400, *ROW[1:]]
    rows, new, limit = m.merge([ROW, old], [dup], NOW, 7)
    assert rows == [ROW] and not new and not limit
    large = [[NOW - i, *ROW[1:]] for i in range(76000)]
    rows, _, limit = m.merge([], large, NOW, 7)
    assert limit and len(rows) == 75000 and rows[0][0] == NOW


def test_edges_and_restart():
    state = {}

    def run(value, t, failed=None):
        snap, valid = m.snapshot(P, [ROW], {"weather": {"home": hours(pm=value)}}, set(), NOW, [])
        return m.decisions(P, snap, valid, {tuple(ROW[:4])}, failed or set(), state, t)

    assert not run(12, NOW)
    assert set(run(40, NOW + 20)) == {"particles", "detection"}
    state = json.loads(json.dumps(state))
    assert not run(36, NOW + 40)
    assert set(run(33, NOW + 50, {"N21"})) == {"stale"}
    assert not run(40, NOW + 60, {"N21"})


def test_parser():
    head = b"latitude,longitude,acq_date,acq_time,satellite,confidence,version\n"
    line = b"-30,25,2026-12-17,5,N20,nominal,2.0NRT\n"
    assert parse_csv(head + line, "N20", NOW)[0][0] == NOW - 12 * 3600 + 300
    assert parse_csv(head + line.replace(b"nominal", b"65"), "MODIS", NOW)[0][4] == 65
    assert not parse_csv(head, "N20", NOW)
    for bad in [
        b"<html>Error",
        head + line.replace(b"nominal", b"unknown"),
        head + line.replace(b"-30", b"nan"),
    ]:
        with pytest.raises(ValueError):
            parse_csv(bad, "N20", NOW)


def test_forecast():
    data = [{"hourly": {"time": [h["time"] for h in hours()], "pm2_5": [11] * 6}}]
    assert parse_forecast(json.dumps(data), [P], "air", NOW)["home"][0]["pm"] == 11
    with pytest.raises(ValueError):
        parse_forecast(json.dumps(data), [P, P], "air", NOW)
    with pytest.raises(ValueError):
        parse_forecast(json.dumps(data), [P], "air", NOW + 36000)
    assert query("N20", [P]) == query("N20", [P, P])
    assert query("weather", [P, P])[1]["latitude"] == "-30.00,-30.00"


async def test_backoff():
    h = {"minutes": 60, "ok": NOW, "published": NOW - 5 * 3600}
    assert unavailable(h, NOW)
    failure(h, 429, NOW, "7200")
    assert h["due"] >= NOW + 7200
    session = Mock()
    res = SimpleNamespace(headers={"Retry-After": "12000"}, status=429)
    session.get.return_value = AsyncMock()
    session.get.return_value.__aenter__.return_value = res
    client = Client(session, None)
    for k in ("N20", "N21", "MODIS"):
        assert await client.fetch(k, [P], {"minutes": 60}, NOW, False) is None
    assert client.blocked["firms"] >= NOW + 12000
    assert session.get.call_count == 1


async def test_schedule_and_delivery(monkeypatch):
    store = SimpleNamespace(async_save=AsyncMock())

    async def executor(fn, *args):
        return fn(*args)

    hass = SimpleNamespace(
        async_add_executor_job=executor, config=SimpleNamespace(latitude=-30, longitude=25)
    )
    opts = dict(places=[P], history=True, forecast=False, firms=60)
    data = {}

    async def fetch(k, places, health, t, history):
        health.update(ok=t, due=t + 3600, history=True)
        return [[t - 60, *ROW[1:]]] if k == "N20" else []

    client = SimpleNamespace(blocked={}, fetch=AsyncMock(side_effect=fetch))
    rt = Watch(hass, SimpleNamespace(options=opts), client, store, data, NOW, Mock())
    rt.notify = AsyncMock()
    with patch(
        "custom_components.ha_fire_watch_za.runtime.time",
        side_effect=[NOW, NOW + 60, NOW + 3900, NOW + 3950],
    ):
        await rt.tick()
        await rt.tick()
        assert client.fetch.await_count == 3 and not rt.notify.called
        await rt.tick()
        await rt.tick()
    assert rt.notify.await_count == 1
    assert rt.payload(rt.revision)["rows"] is None
    assert "phones" not in rt.payload()["places"][0]
    saved = store.async_save.call_args.args[0]
    restarted = Watch(hass, SimpleNamespace(options=opts), client, store, saved, NOW + 4000, Mock())
    assert restarted.states == rt.states and len(restarted.rows) == 2
    with pytest.raises(ValueError):
        await restarted.command("mute", "home", 0, -1)


def test_release_files():
    path = WWW.parent
    manifest = json.loads((path / "manifest.json").read_text())
    assert manifest["domain"] == DOMAIN
    assert manifest["version"] == VERSION
    assert set(yaml.safe_load((path / "triggers.yaml").read_text())) == set(EVENTS)
    assert (path / "translations/en.json").read_bytes() == (path / "strings.json").read_bytes()
    assert (ROOT / "hacs.json").is_file()
    assert sample()["snap"]["home"]["possible"]


def test_smoke_edges_and_hysteresis():
    state = {}

    def update(wind_from, pm, t):
        snap, valid = m.snapshot(
            P, [ROW], {"weather": {"home": hours(direction=wind_from, pm=pm)}}, set(), NOW, []
        )
        return m.decisions(P, snap, valid, set(), set(), state, t)

    assert not update(90, 34, NOW)
    assert set(update(270, 36, NOW + 1)) == {"smoke", "particles"}
    assert not update(270, 34, NOW + 3601)
    assert not update(270, 36, NOW + 3602)
    assert not update(90, 30, NOW + 3603)
    assert set(update(270, 35, NOW + 3604)) == {"smoke", "particles"}


async def test_quiet_digest_and_no_history_alert():
    async def executor(fn, *args):
        return fn(*args)

    async def fetch(k, places, h, t, history):
        h.update(ok=t, due=t + 3600, history=True)
        return [[t - 600, *ROW[1:]]] if k == "N20" else []

    options = {"places": [P], "history": True, "forecast": False, "firms": 60}
    watch = Watch(
        SimpleNamespace(async_add_executor_job=executor),
        SimpleNamespace(options=options),
        SimpleNamespace(blocked={}, fetch=fetch),
        SimpleNamespace(async_save=AsyncMock()),
        {},
        NOW,
        Mock(),
    )
    watch.notify = AsyncMock()
    with patch(
        "custom_components.ha_fire_watch_za.runtime.time",
        side_effect=[NOW + 7 * 3600, NOW + 8 * 3600, NOW + 16 * 3600],
    ):
        await watch.tick()
        assert not watch.audit
        await watch.tick()
        assert watch.audit and not watch.notify.called
        await watch.tick()
    assert watch.notify.await_count == 1
    assert "24 h" in watch.notify.call_args.args[1]


def make_watch(fetch, data=None):
    async def executor(fn, *args):
        return fn(*args)

    opts = dict(places=[P], history=True, forecast=True, firms=60, air=2880, weather=180)
    watch = Watch(
        SimpleNamespace(async_add_executor_job=executor),
        SimpleNamespace(options=opts),
        SimpleNamespace(blocked={}, fetch=fetch),
        SimpleNamespace(async_save=AsyncMock()),
        data or {},
        NOW,
        Mock(),
    )
    watch.notify = AsyncMock()
    return watch


@pytest.mark.parametrize("gap", [4500, 26 * 3600])
async def test_recovery_separates_recent_heat_from_history(gap):
    recovered = NOW + gap

    async def fetch(k, places, h, t, history):
        if k == "N20" and t == NOW + 3600:
            h.update(error="HTTP 503", due=recovered)
            return None
        h.update(ok=t, due=t + 3600, history=True, error=None)
        if k == "weather":
            return {"home": [hour | {"time": hour["time"] + t - t % 3600 - NOW} for hour in hours()]}
        if k == "air":
            return {}
        if k != "N20" or t < recovered:
            return []
        if t == recovered:
            assert history == (gap > 86400)
        return [
            [recovered - 600, *ROW[1:]],
            [NOW - 60, -30, 24.95, *ROW[3:]],
            [recovered - 24000, *ROW[1:]],
        ]

    watch = make_watch(fetch)
    with patch(
        "custom_components.ha_fire_watch_za.runtime.time",
        side_effect=[NOW, NOW + 3600, recovered, recovered + 3600],
    ):
        await watch.tick()
        await watch.tick()
        assert not watch.notify.called
        await watch.tick()
        assert len(watch.rows) == 3
        watch.notify.assert_awaited_once()
        assert "1 new heat" in watch.notify.call_args.args[1]
        expected = {"detection", "smoke", "delivery", "restored"}
        expected.update({"repeat", "pass_seen", "case_created"})
        assert sorted(a["event"] for a in watch.audit if a["time"] == recovered) == sorted(expected)
        assert "9.6 km" in next(a["reason"] for a in watch.audit if a["event"] == "smoke")
        await watch.tick()
        watch.notify.assert_awaited_once()


def test_import_alone_cannot_start_smoke_alert():
    state = {"ready": True, "smoke": False}
    snap, valid = m.snapshot(P, [ROW], {"weather": {"home": hours()}}, set(), NOW, [])
    assert snap["possible"]
    assert not m.decisions(P, snap, valid, set(), set(), state, NOW, {tuple(ROW[:4])})
    assert not m.decisions(P, snap, valid, set(), set(), state, NOW + 300)


@pytest.mark.parametrize("still_active", [True, False])
def test_cooldown_rechecks_current_smoke_and_particles(still_active):
    state = {}

    def check(minutes, active):
        forecast = hours(270 if active else 90, pm=42 if active else 12)
        snap, valid = m.snapshot(P, [ROW], {"weather": {"home": forecast}}, set(), NOW, [])
        return set(m.decisions(P, snap, valid, set(), set(), state, NOW + minutes * 60))

    assert not check(0, False)
    assert check(5, True) == {"smoke", "particles"}
    assert not check(10, False)
    assert not check(20, True)
    state = json.loads(json.dumps(state))
    assert not check(64, still_active)
    assert check(65, still_active) == ({"smoke", "particles"} if still_active else set())
    assert not check(130, still_active)


async def test_air_forecast_horizon_and_expiration():
    places = [P, P | {"id": "farm"}]
    times = [NOW + i * 3600 for i in range(36)]

    async def chunks(size):
        yield json.dumps(
            [{"hourly": {"time": times, "pm2_5": pm}} for pm in [[12] * 36, [25] * 35 + [None]]]
        ).encode()

    session = Mock()
    session.get.return_value = AsyncMock()
    session.get.return_value.__aenter__.return_value = SimpleNamespace(
        headers={}, status=200, content=SimpleNamespace(iter_chunked=chunks)
    )
    h = {"minutes": 2880}
    result = await Client(session, None).fetch("air", places, h, NOW, False)
    assert result
    assert session.get.call_args.kwargs["params"]["forecast_hours"] >= 73
    assert not unavailable(h, NOW + 35 * 3600 - 1)
    assert unavailable(h, NOW + 35 * 3600)
    assert unavailable(h, NOW + 37 * 3600)


def test_legacy_forecast_expires_before_next_poll():
    data = dict(
        points={"home": P["location"]},
        forecasts={"air": {"home": hours(pm=40)}},
        health={"air": dict(minutes=2880, ok=NOW, due=NOW + 48 * 3600)},
    )
    watch = make_watch(None, data)
    assert not unavailable(watch.health["air"], NOW)
    assert unavailable(watch.health["air"], NOW + 6 * 3600)


@pytest.mark.parametrize(
    "value,expected", [("0", 0), ("1.25", 1.25), ("-4", None), ("NaN", None), ("", None), ("bad", None)]
)
def test_optional_power(value, expected):
    raw = f"latitude,longitude,acq_date,acq_time,satellite,confidence,version,frp\n-30,25,2026-12-17,1115,N20,high,2.0NRT,{value}\n"
    assert parse_csv(raw.encode(), "N20", NOW)[0][8] == expected


def test_groups_and_legacy_rows():
    rows = [
        ROW,
        [NOW - 60, -30, 24.901, "N21", "high", "N21", "2.0", NOW, 55],
        [NOW - 48000, *ROW[1:], 5],
        [NOW - 100, -30, 25.1, *ROW[3:], 12],
    ]
    snap, _ = m.snapshot(P, rows, {}, set(), NOW, [])
    assert snap["frp"] == 55 and snap["group_count"] == 3 and snap["six"] == 3
    (repeated,) = [g for g in snap["groups"] if g["repeated"]]
    assert repeated["count"] == 2 and repeated["sources"] == ["N20", "N21"]
    reverse, _ = m.snapshot(P, rows[::-1], {}, set(), NOW, [])
    assert snap["groups"] == reverse["groups"]


def test_measurements_and_alert_rules():
    from custom_components.ha_fire_watch_za.analytics import measurement

    entity = SimpleNamespace(
        state="0.042",
        attributes={"unit_of_measurement": "mg/m³", "device_class": "pm25"},
        last_reported=datetime.fromtimestamp(NOW, UTC),
    )
    reading = measurement(entity, NOW)
    assert reading == [NOW, 42] and measurement(entity, NOW + 1801) is None
    entity.attributes["unit_of_measurement"] = "ppm"
    assert measurement(entity, NOW) is None
    p = P | {"require_local": True, "local_threshold": 35}
    state = {}

    def check(measure):
        snap, items = m.snapshot(p, [ROW], {"weather": {"home": hours()}}, set(), NOW, [], measure)
        return snap, m.decisions(p, snap, items, set(), set(), state, NOW)

    assert check(None)[0]["possible"] is None
    assert check([NOW - 600, 20])[0]["possible"] is False
    snap, events = check(reading)
    assert snap["trend"] == "rising" and set(events) == {"smoke", "local", "rising"}
    assert not check(reading)[1]


def test_outlook_and_wind_shift():
    h = hours()
    h[0]["direction"] = 90
    h += [slot | {"time": slot["time"] + 12 * 3600} for slot in hours()]
    forecast = {"weather": {"home": h}}
    state = {"ready": True, "smoke": False}

    def check(t):
        snap, valid = m.snapshot(P, [ROW], forecast, set(), t, [])
        return snap, m.decisions(P, snap, valid, set(), set(), state, t)

    snap, events = check(NOW)
    assert snap["aligned"] == 1 and len(snap["windows"]) == 2
    assert set(events) == {"smoke", "shift"}
    assert set(check(NOW + 3600)[1]) == {"window"}
    assert not check(NOW + 3900)[1]
    assert not check(NOW + 21600)[0]["windows"]


def test_place_scoped_forecasts():
    from custom_components.ha_fire_watch_za.providers import set_expiry

    farm = P | {"id": "farm"}
    payload = [{"hourly": {"time": [h["time"] for h in hours()], "pm2_5": [7] * 6}}, {"hourly": {}}]
    parsed = parse_forecast(json.dumps(payload), [P, farm], "air", NOW)
    watch = make_watch(None)
    watch.places["farm"] = farm
    watch.mutes["farm"] = []
    watch.states["farm"] = {}
    watch.archive["farm"] = []
    watch.forecasts = {"air": parsed}
    h = watch.health["air"]
    h.update(ok=NOW)
    set_expiry(h, parsed, [P, farm])
    snaps, _ = watch.evaluate(NOW, set(), set(), {})
    assert snaps["home"]["pm"] == 7 and "air" not in snaps["home"]["failed"]
    assert snaps["farm"]["peak"] is None and "air" in snaps["farm"]["failed"]
    assert watch.archive["home"][-1][3] == 7


async def test_actions_and_durable_audit():
    watch = make_watch(None)
    buttons = watch.buttons("home", NOW)
    assert buttons[0]["uri"] == "/lovelace"
    with patch("custom_components.ha_fire_watch_za.runtime.time", return_value=NOW):
        await watch.phone_action(SimpleNamespace(data={"action": "FWZA_WAIT_invalid"}))
        assert not watch.audit
        await watch.phone_action(SimpleNamespace(data=buttons[2]))
        assert watch.states["home"]["snoozed"] == NOW + 1800
        await watch.phone_action(SimpleNamespace(data=buttons[1]))
        assert len(watch.audit) == 1
        saved = watch.store.async_save.call_args.args[0]
        restored = make_watch(None, saved)
        assert restored.audit == watch.audit and restored.states == watch.states
        later = watch.buttons("home", NOW - 4000)
        await watch.phone_action(SimpleNamespace(data=later[2]))
        assert len(watch.audit) == 1
        await watch.phone_action(SimpleNamespace(data=watch.buttons("home", NOW)[1]))
        assert watch.audit[0]["reason"] == "Alert acknowledged"


def test_retention_and_upgrade():
    legacy = {
        "rows": [ROW],
        "points": {"home": P["location"]},
        "config": {"home": P},
        "states": {"home": {"ready": True, "high": True}},
    }
    watch = make_watch(None, legacy)
    assert watch.days == 7 and watch.states["home"]["high"] and watch.rows == [ROW]
    rows = [[NOW - age * 86400, *ROW[1:]] for age in (1, 7, 14, 29, 31)]
    for days, expected in [(1, 1), (7, 2), (14, 3), (30, 4)]:
        assert len(m.merge([], rows, NOW, days)[0]) == expected


@pytest.mark.parametrize("gap,n", [(43200, 1), (43201, 2)])
def test_group_gap_boundary(gap, n):
    older = [ROW[0] - gap, *ROW[1:]]
    assert m.snapshot(P, [ROW, older], {}, set(), NOW, [])[0]["group_count"] == n


def test_same_pass_unrelated_group_is_not_a_repeat():
    east = [ROW[0], -30, 25.1, *ROW[3:]]
    rows = [ROW, east, [ROW[0] - 1800, *ROW[1:]]]
    state = {"ready": True}
    fresh = {tuple(east[:4])}
    snap, valid = m.snapshot(P, rows, {}, set(), NOW, [], fresh=fresh)
    assert set(m.decisions(P, snap, valid, fresh, set(), state, NOW)) == {"detection"}


def test_repeat_alert_beyond_display_limit():
    rows = [
        [NOW - 900, -30 + i * 0.027, 25 + j * 0.027, *ROW[3:]]
        for i in range(-5, 6)
        for j in range(-5, 6)
    ]
    far = [NOW - 30, -30.205, 25, *ROW[3:]]
    fresh = {tuple(far[:4])}
    snap, valid = m.snapshot(P, [*rows, far, [NOW - 3200, *far[1:]]], {}, set(), NOW, [], fresh=fresh)
    assert len(snap["groups"]) == 100 and snap["group_count"] > 100
    assert not any(g["repeated"] for g in snap["groups"])
    assert "repeat" in m.decisions(P, snap, valid, fresh, set(), {"ready": True}, NOW)


def test_tracks_survive_anchor_expiry():
    state = {}
    older = [NOW - 86200, *ROW[1:]]
    newer = [NOW - 60000, -30, 24.902, *ROW[3:]]
    before = m.snapshot(P, [older, newer], {}, set(), NOW, [], state=state)[0]["groups"][0]
    after = m.snapshot(
        P, [older, newer], {}, set(), NOW + 300, [], state=json.loads(json.dumps(state))
    )[0]["groups"][0]
    assert before["id"] == after["id"] and after["first"] == older[0] and after["repeated"]


@pytest.mark.parametrize(
    "failed,rows,expected", [({"MODIS"}, [], None), ({"MODIS"}, [ROW], True), (set(), [], False)]
)
def test_unknown_heat_on_partial_coverage(failed, rows, expected):
    from custom_components.ha_fire_watch_za.intelligence import heat_state

    assert heat_state(m.snapshot(P, rows, {}, failed, NOW, [])[0]) is expected


def test_independent_windows():
    east = [NOW - 1800, -30, 25.14, *ROW[3:]]
    data = hours()
    for h, angle in zip(data, [0, 270, 270, 90, 90, 90], strict=True):
        h["direction"] = angle
    state = {}

    def run(t):
        snap, valid = m.snapshot(P, [ROW, east], {"weather": {"home": data}}, set(), t, [])
        return m.decisions(P, snap, valid, set(), set(), state, t)

    assert not run(NOW)
    assert len(state["planned"]) == 2
    assert "window" in run(NOW + 3600)
    assert "window" in run(NOW + 10800)
    assert "window" not in run(NOW + 11100)


def test_forecast_thresholds_fields_and_rain():
    from custom_components.ha_fire_watch_za.intelligence import conditions

    hours = [
        dict(time=NOW + i * 3600, temperature=33, humidity=20, gust=52, rain=1 if i == -40 else 0)
        for i in range(-168, 97)
    ]
    s = conditions(P, hours, NOW)
    assert all(d["watch"] for d in s["days"])
    assert (s["dry_days"], s["rain24"], s["rain7"]) == (1, 0, 1)
    hours[169]["humidity"] = None
    assert conditions(P, hours, NOW)["fire_weather"] is None
    assert not conditions(P | {"hot": 38}, hours, NOW)["days"][1]["watch"]
    assert conditions(P, [], NOW)["rain7"] is None
    assert query("weather", [P])[1]["past_hours"] >= 168


def test_property_and_zones():
    from custom_components.ha_fire_watch_za.intelligence import boundary_distance, validate_boundary

    ring = [[24.89, -30.01], [24.91, -30.01], [24.91, -29.99], [24.89, -29.99]]
    assert validate_boundary([*ring, ring[0]], P, m.position) == ring
    assert boundary_distance([24.89, -30], ring) == 0
    assert 8 < boundary_distance([25, -30], ring) < 10
    for bad in [
        ring[:2],
        [ring[0], ring[2], ring[1], ring[3]],
        [[0, 0], *ring],
        [[float("nan"), -30], *ring],
    ]:
        with pytest.raises(ValueError):
            validate_boundary(bad, P, m.position)
    p = P | {"inner": 5, "outer": 15}
    fresh = {tuple(ROW[:4])}
    snap, valid = m.snapshot(p, [ROW], {}, set(), NOW, [], ring=ring, fresh=fresh)
    assert snap["property_count"] == 1 and snap["zone_hits"] == [15]
    assert set(m.decisions(p, snap, valid, fresh, set(), {"ready": True}, NOW)) == {
        "zone",
        "property",
        "detection",
    }


def test_morning_once_and_indoor_independence():
    from custom_components.ha_fire_watch_za.intelligence import schedule
    from custom_components.ha_fire_watch_za.language import translate

    p = P | {"brief": True, "brief_at": "14:00"}
    state = {}
    snap, valid = m.snapshot(p, [], {}, set(), NOW, [], indoor=[NOW, 16])
    assert "Oggendverslag" in translate(schedule(p, snap, state, NOW))
    assert not schedule(p, snap, state, NOW + 300)
    assert not schedule(p, snap, {}, NOW + 1800)
    m.decisions(p, snap, valid, set(), set(), state, NOW)
    snap, valid = m.snapshot(p, [], {}, set(), NOW, [], indoor=[NOW, 42])
    assert set(m.decisions(p, snap, valid, set(), set(), state, NOW)) == {"indoor"}
    assert snap["possible"] is None


async def test_reminders_per_device_and_expiry():
    watch = make_watch(None)
    for h in watch.health.values():
        h.update(ok=NOW, due=NOW + 20000)
    watch.places["home"] = P | {"remind": 10, "phones": ["mobile_app_a", "mobile_app_b"]}
    buttons = watch.buttons("home", NOW, "mobile_app_a", True)
    watch.buttons("home", NOW, "mobile_app_b", True)
    with patch(
        "custom_components.ha_fire_watch_za.runtime.time",
        side_effect=[NOW + 100, NOW + 601, NOW + 1201],
    ):
        await watch.phone_action(SimpleNamespace(data=buttons[1]))
        await watch.tick()
        await watch.tick()
    watch.notify.assert_awaited_once()
    assert watch.notify.call_args.args[0]["phones"] == ["mobile_app_b"]


async def test_incremental_history_roundtrip_and_cleanup():
    from custom_components.ha_fire_watch_za.storage import HistoryStore

    files = {}
    written = []

    class Memory(HistoryStore):
        def store(self, suffix=""):
            async def save(data):
                files[suffix] = data
                written.append(suffix)

            async def remove():
                files.pop(suffix, None)

            return SimpleNamespace(
                async_save=save,
                async_load=AsyncMock(return_value=files.get(suffix)),
                async_remove=remove,
            )

    watch = make_watch(None)
    archive = Memory(watch.hass, "test")
    rows = [ROW, [NOW - 86400, *ROW[1:]]]
    files[""] = {"rows": rows}
    await archive.async_save(await archive.async_load())
    assert len(files) == 5
    assert sum(k.endswith(".mirror") for k in files) == 2
    written.clear()
    await archive.async_save({"rows": [[NOW, *ROW[1:]], *rows]})
    assert len(written) == 3
    assert len((await archive.async_load())["rows"]) == 3
    await archive.async_remove()
    assert not files


def test_csv_headers_renormalized_and_duplicate_rejected():
    head = " LATITUDE ,LONGITUDE,acq_date,acq_time,satellite,confidence,version"
    data = "\n-30,25,2026-12-17,1100,N20,high,2.0NRT\n"
    assert len(parse_csv((head + data).encode(), "N20", NOW)) == 1
    with pytest.raises(ValueError):
        parse_csv((head + ",latitude" + data).encode(), "N20", NOW)


def test_blueprints_and_translation_contract():
    class Loader(yaml.SafeLoader):
        pass

    Loader.add_constructor("!input", lambda loader, node: loader.construct_scalar(node))
    paths = list((ROOT / "blueprints" / "automation" / "skstussy").glob("*.yaml"))
    assert len(paths) == 20
    for path in paths:
        bp = yaml.load(path.read_text("utf8"), Loader=Loader)
        assert bp["blueprint"]["domain"] == "automation"
        assert (
            bp["triggers"][0]["at" if path.stem == "fire_watch_morning" else "entity_id"]
            in bp["blueprint"]["input"]
        )
        if path.stem == "fire_watch_purifier":
            assert bp["actions"][0]["action"] == "fan.turn_on"
            assert bp["actions"][0]["target"]["entity_id"] in bp["blueprint"]["input"]
        elif path.stem == "fire_watch_ventilation":
            assert [step["action"] for step in bp["actions"]] == ["persistent_notification.create"]
        else:
            assert bp["actions"] in bp["blueprint"]["input"]
    for lang in ["en", "af"]:
        trans = json.loads((WWW.parent / "translations" / (lang + ".json")).read_text("utf8"))
        assert set(trans["triggers"]) == set(EVENTS)
        assert set(trans["config"]["step"]["user"]["data"]) == set(
            trans["options"]["step"]["place"]["data"]
        )
        assert "weather_watch" in trans["entity"]["binary_sensor"]


async def test_extended_offline_recovery():
    async def fetch(k, places, health, t, history):
        if t < NOW + 5 * 86400:
            failure(health, 503, t)
            return None
        health.update(ok=t, due=t + 3600, error=None, history=True)
        if k in ("weather", "air"):
            return {}
        return [[t - 600, *ROW[1:]], [t - 2 * 86400, *ROW[1:]]] if k == "N20" else []

    watch = make_watch(fetch)
    for h in watch.health.values():
        h.update(ok=NOW - 60, due=NOW)
    with patch(
        "custom_components.ha_fire_watch_za.runtime.time",
        side_effect=[NOW, NOW + 86400, NOW + 5 * 86400],
    ):
        await watch.tick()
        assert watch.snap["home"]["count"] is None
        await watch.tick()
        assert not watch.notify.called
        await watch.tick()
    assert len(watch.rows) == 2
    watch.notify.assert_awaited_once()
    assert "1 new heat" in watch.notify.call_args.args[1]


async def test_saws_index_metadata_only_and_quota():
    from custom_components.ha_fire_watch_za.providers import inspect_index

    body = b"<rss><channel><title>Index</title><item><pubDate>Wed, 16 Dec 2026 12:00:00 GMT</pubDate><link>https://invalid.example</link></item></channel></rss>"
    assert inspect_index(body) == NOW - 86400
    with pytest.raises(ValueError):
        inspect_index(b"<!DOCTYPE rss>" + body)
    session = Mock()
    session.get.return_value = AsyncMock()
    session.get.return_value.__aenter__.return_value = SimpleNamespace(
        status=429, headers={"Retry-After": "7200"}
    )
    health = {}
    client = Client(session, None)
    await client.check_saws(health, NOW)
    await client.check_saws(health, NOW + 3600)
    assert session.get.call_count == 1 and health["due"] >= NOW + 7200
    assert not health.get("ok")
