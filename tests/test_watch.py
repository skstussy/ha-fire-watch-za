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
        expected.add("repeat")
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
        attributes={"unit_of_measurement": "mg/m³"},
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
    assert snap["trend"] == "rising" and set(events) == {"smoke", "local"}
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
