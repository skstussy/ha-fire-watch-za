"""Offline review exercises with no notification transports."""

import asyncio
from datetime import datetime
from types import SimpleNamespace as NS
from unittest.mock import AsyncMock

import pytest

from custom_components.ha_fire_watch_za import centre18 as c
from custom_components.ha_fire_watch_za import household as hh
from custom_components.ha_fire_watch_za import review17 as r


def test_two_trackers_and_gaps():
    log = []
    for t, run in [(3600, 2), (3900, 2), (4200, 0), (5100, 3)]:
        c.capture(
            log,
            dict(
                outlook=[
                    dict(time=3600 + i * 3600, level="possible" if i < run else "none", point=[1])
                    for i in range(3)
                ],
                run17=run,
            ),
            t,
        )
    before = repr(log)
    a, b = c.compare(log, {2: (0, 5), 3: (0, 5)})["results"]
    assert a["events"] == [3600] and a["held"] == 2
    assert b["events"] == [5100] and b["unknown"] == 1
    assert repr(log) == before
    assert all(ok for _, ok in c.exercise())
    assert all(ok for _, ok in c.exercise())


def test_disabled_and_sparse_comparison():
    result = c.compare([], {2: (0, 5), 4: (0, 5)})
    assert not result["count"] and not result["start"]
    log = []
    for i in range(800):
        c.capture(log, dict(outlook=[], failed=["weather"]), i * 300)
    assert len(log) == 577
    assert c.compare(log, {2: (0, 5)})["results"][0]["unknown"] == 577
    with pytest.raises(ValueError):
        c.compare(log, {1: (0, 5)})


def test_scan_respects_measurement_rules():
    def state(kind, unit, t=10000):
        return NS(
            attributes=dict(device_class=kind, unit_of_measurement=unit),
            state="3",
            last_reported=datetime.fromtimestamp(t, c.SAST),
            entity_id="sensor.fixture",
        )

    rows = c.candidates(
        [
            state("gas", "ppm"),
            state("pm25", "mg/m3"),
            state("wind_direction", ""),
            state("wind_speed", "m/s"),
            state("pm25", "ug/m3", 5000),
            state("pm25", "ppm"),
        ],
        10000,
    )
    assert [x["reason"] for x in rows] == [
        "Compatible",
        "Missing unit",
        "Compatible",
        "Stale report",
        "Check units or range",
    ]


def runtime():
    return NS(
        closed=False,
        hass=NS(),
        places={"k": {"name": "A", "detectors": [{"entity": "e"}]}},
        lock=asyncio.Lock(),
        household={"k": {"e": dict(kind="gas", room="B")}},
        notices17={"k": []},
        review17={"k": []},
        save=AsyncMock(),
    )


async def test_citations_link_only_to_same_thread():
    rt = runtime()
    a = dict(
        kind="publication",
        publisher="Source",
        published=1,
        url="https://example.org/report",
        title="Incident",
        status="reported",
    )
    for _ in range(2):
        await r.mark(rt, "k", a)
    first, second = rt.notices17["k"]
    await r.mark(rt, "k", dict(a, status="resolved", incident=first["id"]))
    assert rt.notices17["k"][-1]["incident"] == first["id"] != second["incident"]
    assert second["status"] == "reported"
    for bad in [
        dict(status="resolved"),
        dict(incident="missing", status="update"),
        dict(published=10**12),
    ]:
        with pytest.raises(ValueError):
            await r.mark(rt, "k", dict(a, **bad))


async def test_reminder_and_correction():
    rt = runtime()
    row = rt.household["k"]["e"]
    assert not list(c.due(rt, 10000))
    await r.mark(rt, "k", dict(kind="test", date="2025-01-01", entity="e"))
    before = row["maintenance"][0][:]
    await r.mark(
        rt, "k", dict(kind="correction", original=before, index=0, entity="e", date="2025-01-02")
    )
    assert row["maintenance"][0] == row["maintenance"][1][3] == before
    await r.mark(rt, "k", dict(kind="remind", date="2099-06-01", entity="e"))
    t = int(datetime(2099, 6, 1, tzinfo=c.SAST).timestamp())
    assert not list(c.due(rt, t - 1))
    assert next(c.due(rt, t))[2] == "detector_maintenance"
    assert not list(c.due(rt, t + 86400))
    await r.mark(rt, "k", dict(kind="remind", date="2099-08-01", entity="e"))
    await r.mark(rt, "k", dict(kind="cancel", entity="e"))
    assert not list(c.due(rt, t + 86400 * 100))


def test_detector_episode_separation():
    rt = runtime()
    row = rt.household["k"]["e"]
    rt.hass.states = {}
    for t, state in enumerate(["off", "on", "unavailable", "on", "off", "on"], 1):
        hh.observe(row, state, t, initial=t in (1, 4))
        c.record_health(rt, t)
    assert len(row["boots18"]) == 2 and len(row["reports18"]) == 1
    ids = [row["links18"][x] for x in row["edges17"][1:]]
    assert len(set(ids[:-1])) == 1 and ids[0] != ids[-1]
