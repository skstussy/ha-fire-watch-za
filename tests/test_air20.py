"""Private standard-entity and display-only monitor regression tests."""

import asyncio
from datetime import UTC, datetime
from types import SimpleNamespace as NS
from unittest.mock import AsyncMock, Mock

import pytest

from custom_components.ha_fire_watch_za import air20 as a

T = 1800000000
P = {"indoor_pm": "sensor.room", "settle20": 0, "dwell20": 10, "location": [-30, 22]}


def test_silent():
    assert a.drill()["passed"]
    assert set(a.drill()["events"]) == set(a.TOPICS)
    assert asyncio.run(a.change(None, None, dict(op="drill"))) == a.drill()


@pytest.mark.parametrize(
    "key,value",
    [
        ("room", " "),
        ("room", "a" * 33),
        ("kind", "fire"),
        ("pm25", True),
        ("pm25", None),
        ("pm25", -1),
        ("pm10", float("inf")),
        ("at", T + 1),
        ("at", T - 86400),
    ],
)
def test_reject(key, value):
    data = {}
    with pytest.raises(ValueError):
        a.report(data, dict(at=T, pm25=6, kind="reading", room="A") | {key: value}, T, 1)
    assert not data


def test_late_log():
    data = {}
    item = dict(at=T - 300, pm25=8, kind="reading", room="B")
    first = a.report(data, item, T, 1)
    second = a.report(data, dict(item, correct=first["id"], pm25=9), T + 1, 1)
    assert a.preview(data, T - 1) == []
    assert a.preview(data, T) == [first]
    assert a.preview(data, T + 1) == [second]
    with pytest.raises(ValueError):
        a.report(data, dict(item, correct=first["id"]), T + 2, 1)
    for i in range(300):
        a.report(data, dict(item, kind=a.CATEGORIES[i % 6]), T + i, 1)
    assert len(data["journal"]) == 256
    assert a.evaluate(data, {}, {}, T + 86400, True, 1) == {}
    assert not data["journal"]


@pytest.mark.parametrize(
    "key,kind,v,u,ok",
    [
        ("co20", "carbon_monoxide", 4, "ppm", True),
        ("co20", "carbon_dioxide", 400, "ppm", False),
        ("co2_20", "carbon_dioxide", 450, "ppm", True),
        ("temp20", "temperature", -9, "°C", True),
        ("humidity20", "humidity", 101, "%", False),
        ("humidity20", "humidity", 43, "%", True),
        ("tvoc20", "volatile_organic_compounds_parts", 24, "ppb", True),
        ("tvoc20", "volatile_organic_compounds", 1, "ppm", False),
        ("hcho20", None, 0.01, "mg/m³", True),
        ("hcho20", "carbon_monoxide", 10, "µg/m³", False),
    ],
)
def test_context(key, kind, v, u, ok):
    state = NS(
        attributes=dict(device_class=kind, unit_of_measurement=u),
        state=str(v),
        last_reported=datetime.fromtimestamp(T, UTC),
    )
    h = NS(states={"sensor.hcho": state})
    p = {key: "sensor.hcho"}
    assert a.context(h, p, T)[key] == ([T, v, u] if ok else None)
    assert a.context(h, p, T + 1801)[key] is None


def feed(d, vals, offset=0, history=True):
    hits = []
    for i, v in enumerate(vals, offset):
        t = T + i * 300
        s = dict(indoor_time=t, indoor=v, local=30, local_time=t - 301, purifier=False)
        hits.extend(a.evaluate(d, P, s, t, history, 7))
        assert a.evaluate(d, P, s, t, history, 7) == {}
    return hits


def test_gap_recovery():
    d = dict(verified=T)
    assert feed(d, [9, 8, 9, 44, 42, 41]) == ["air_rise20"]
    assert all(x[6] is None for x in d["trace"])
    assert a.current(d, "air_rise20", T + 1500)
    assert feed(d, [None, None], 6) == ["air_lost20"]
    assert not a.current(d, "air_rise20", T + 2100)
    assert d["interrupted"] and d["active"]
    assert feed(d, [9, 10, 9], 8) == ["air_back20", "air_eased20"]
    assert d["ended"] == [T + 900, T + 3000, True]
    assert "base" not in d


def test_unverified():
    d = {}
    assert not feed(d, [8, 9, 8, 51, 53, 54, 55, None, 10, 9, 8])
    assert not a.current(d, "air_lost20", T + 3000)
    assert not feed({}, [8] * 5, history=False)
    assert not a.restore(d, P, dict(P, location=[0, 0]), True)
    d.update(verified=T, journal=[{}])
    assert a.restore(d, dict(P, room20="New"), P, True) == dict(journal=[{}])
    assert a.restore(d, P, P, True)["verified"] == T
    assert "journal" not in a.restore(d, P, P, False) and "trace" not in a.restore(d, P, P, False)


def test_delayed_evidence():
    d = dict(verified=T)
    feed(d, [9, 8, 8, 42, 42])
    stamp = T + 1500
    wind = dict(time=T, level="supported", point=[T, -30, 24, "N20", 1, 2, 0, stamp + 1])
    assert list(a.episode(d, P, dict(indoor=41, indoor_time=stamp, outlook=[wind]), stamp)) == [
        "air_rise20"
    ]
    assert d["match"] is None
    assert list(
        a.episode(d, P, dict(indoor=41, indoor_time=stamp + 300, outlook=[wind]), stamp + 300)
    ) == ["air_wind20"]
    assert not a.episode(d, P, dict(indoor=41, indoor_time=stamp + 600, outlook=[wind]), stamp + 600)


def test_bounds():
    d = {}
    feed(d, [8] * 350)
    assert len(d["trace"]) == 288 and len(d["recent"]) <= 24
    a.evaluate(d, P, {}, T + 400000, True, 7)
    assert not d["trace"] and not d["fresh"]


def test_owner(monkeypatch):
    d = dict(fresh=True, n=2, last=T, gap=600, settled=T)
    rt = NS(
        lock=asyncio.Lock(),
        closed=False,
        places={"a": P},
        hass=Mock(),
        dispatch=Mock(),
        save=AsyncMock(),
        history=True,
        days=1,
        air20={"a": d},
    )
    monkeypatch.setattr(a, "time", lambda: T)
    item = dict(op="verify", at=T, checked=True)
    with pytest.raises(ValueError):
        asyncio.run(a.change(rt, "a", item))
    d["n"] = 3
    for k, v in (("at", T - 1), ("checked", False)):
        with pytest.raises(ValueError):
            asyncio.run(a.change(rt, "a", item | {k: v}))
    assert asyncio.run(a.change(rt, "a", item))["saved"]
    assert d["verified"] == T
    asyncio.run(a.change(rt, "a", dict(op="pause")))
    assert "verified" not in d
    assert rt.save.await_count == 2
    rt.hass.services.async_call.assert_not_called()


def test_receipt_lookup():
    d = dict(verified=T)
    feed(d, [9, 8, 8, 42, 42])
    stamp = T + 1500
    point = [T, -30, 24, "N20"]
    wind = dict(time=T, level="supported", point=point)
    rows = [([*point, "high", "N", "1", stamp + 1], 3, 22)]

    def tick(now):
        return a.episode(d, P, dict(indoor=41, indoor_time=now, outlook=[wind]), now, observations=rows)

    assert list(tick(stamp)) == ["air_rise20"]
    assert d["match"] is None
    assert list(tick(stamp + 300)) == ["air_wind20"]


def test_quiet_recheck():
    from custom_components.ha_fire_watch_za.runtime import summary_lines

    d = dict(verified=T)
    feed(d, [8, 8, 9, 45, 46, 49])
    assert summary_lines(P, {}, {}, ["air_rise20"], d, T + 1500) == [a.TOPICS["air_rise20"]]
    assert not summary_lines(P, {}, {}, ["air_rise20"], d, T + 2200)
    d.pop("verified")
    assert not summary_lines(P, {}, {}, ["air_rise20"], d, T + 1500)


def test_old_sample_cannot_restore():
    d = dict(verified=T)
    feed(d, [9, 8, 9, None])
    assert not a.episode(d, P, dict(indoor=8, indoor_time=T + 300), T + 900)
    assert not d["fresh"]
