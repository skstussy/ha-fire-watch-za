"""Offline Command Centre 11 checks. No provider, account or mobile service is contacted."""

import asyncio
from types import SimpleNamespace as NS
from unittest.mock import AsyncMock

import pytest

from custom_components.ha_fire_watch_za import review17 as r


def test_sustained():
    state = {}
    cfg = dict(persist17=2.0, cool17=60, reset17=5)

    def check(t, a="supported", b="possible", other=False):
        return r.sustained(
            state,
            cfg,
            dict(
                outlook=[
                    dict(time=t - t % 3600 + i * 3600, point=[i if other else 0], level=v)
                    for i, v in enumerate([a, b])
                ]
            ),
            t,
        )

    assert not check(3600, "unknown") and not check(3600, b="conflict")
    assert not check(3600, other=True)
    assert check(3600) and not check(3700)
    assert not check(3900, "none") and not check(4200, "unknown")
    assert not check(4500, "none") and not check(4800)
    assert not check(7200)
    assert not check(7500, "none") and not check(7800, "none")
    assert check(8100)
    assert not r.sustained(state, {}, {}, 8200) and not state


def test_rehearsal_preview():
    result = r.rehearsal()
    assert result[1]["events"] == [["detector_alarm"], ["detector_alarm"], []]
    assert result[2]["events"][2] == ["detector_lost"]
    assert not any(result[3]["events"]) and result[6]["ignored"]
    hass = NS(services=NS(has_service=lambda *a: False, async_call=AsyncMock()))
    targets = r.route_preview(
        hass, {"detectors": [dict(room="A", kind="gas", targets=["mobile_app_f"])]}
    )
    assert not targets[0]["destinations"][0]["available"]
    hass.services.async_call.assert_not_called()


def test_private_summary():
    rt = NS(
        household={
            "home": {"secret": {"state": "on"}, "missing": {"state": "missing", "open": 2}},
            "other": {"foo": {"state": "on"}},
        },
        days=7,
        health={"secret": {"latency": [[1, 4, True]], "error": "private"}},
        rows=[],
        gaps=[],
        store=NS(),
        truncated=False,
    )
    assert r.public_counts(rt, {"home"}, lambda k: k == "missing") == dict(
        alarms=0, clear=0, unknown=0, unresolved=1
    )
    assert r.public_counts(rt, None, lambda k: True)["alarms"] == 2
    result = r.support(rt)
    assert result["providers"][0]["last_ms"] == 4
    assert all(x not in str(result) for x in ["secret", "private", "home", "missing sensor"])


async def test_records_are_separate():
    row = dict(state="on", open=4)
    rt = NS(
        closed=False,
        household={"k": {"entity": row}},
        lock=asyncio.Lock(),
        notices17={},
        review17={},
        save=AsyncMock(),
    )
    await r.mark(rt, "k", dict(kind="battery", date="2022-01-01", entity="entity"))
    await r.mark(rt, "k", dict(kind="review", stamp=4, index="entity", category="alarm"))
    assert row["open"] == 4 and row["state"] == "on" and len(row["maintenance"]) == 1
    assert rt.review17["k"][0][:3] == ["alarm", 4, "entity"]
    notice = dict(
        kind="publication",
        publisher="Fixture",
        title="Fixture",
        url="https://example.org/notice",
        status="reported",
    )
    for bad in ["javascript:void(0)", "http://example.org", "https://a:b@example.org"]:
        with pytest.raises(ValueError):
            await r.mark(rt, "k", dict(notice, url=bad))
    await r.mark(rt, "k", notice)
    assert len(rt.notices17["k"]) == 1 and rt.save.await_count == 3
