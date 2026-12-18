"""Exercise the real delivery scheduler with an in-memory notify service."""

import sys
from types import SimpleNamespace
from unittest.mock import AsyncMock, patch

import pytest
from test_reliability import CLOCK, NOW, ROW, P, watch, watchdesk

from custom_components.ha_fire_watch_za.runtime import Watch


def scheduler(monkeypatch, **settings):
    monkeypatch.setitem(
        sys.modules, "homeassistant.exceptions", SimpleNamespace(HomeAssistantError=RuntimeError)
    )
    w = watch(dict(P, alerts=[], **settings))
    w.notify = Watch.notify.__get__(w)
    w.hass.services = SimpleNamespace(has_service=lambda *args: True, async_call=AsyncMock())
    watchdesk.save_rule(
        dict(device=0, km=15, support=False, pm=0, repeat=15), w.places["home"], w.desks["home"]
    )
    w.evaluate(NOW, set(), set(), {})
    w.rows = [ROW]
    return w


async def tick(w, offset):
    with patch(CLOCK, return_value=NOW + offset):
        await w.tick()


@pytest.mark.parametrize("delay", [0, 5, 15, 20])
async def test_first_rule_delay(monkeypatch, delay):
    w = scheduler(monkeypatch, remind=delay)
    await tick(w, 300)
    target = 300 + max(15, delay) * 60
    await tick(w, target - 1)
    assert w.hass.services.async_call.await_count == 1
    await tick(w, target)
    assert w.hass.services.async_call.await_count == 2


async def test_snooze_while_rule_queued(monkeypatch):
    w = scheduler(monkeypatch, start="13:00", end="15:00")
    await tick(w, 300)
    w.states["home"]["snoozed"] = NOW + 1600
    await tick(w, 600)
    assert len(w.journal) == 1 and w.states["home"]["pending"]
    await tick(w, 3601)
    assert w.hass.services.async_call.await_count == 1


@pytest.mark.parametrize("retain", [True, False])
async def test_digest_evidence(monkeypatch, retain):
    w = scheduler(monkeypatch, start="13:00", end="15:00", remind=10)
    w.places["home"]["alerts"] = ["detection"]
    w.desks["home"]["rules"] = []
    w.rows = []
    w.health["N20"].update(due=NOW, history=True)

    async def fetch(*args):
        w.health["N20"].update(ok=NOW + 300, due=NOW + 20000)
        return [ROW]

    w.client.fetch = fetch
    await tick(w, 300)
    await tick(w, 3601)
    assert ROW[:4] in w.journal[0]["evidence"]["trigger_points"]["detection"]
    if not retain:
        w.rows = [[NOW, -30, 24.98, *ROW[3:]]]
    await tick(w, 4202)
    assert w.hass.services.async_call.await_count == (2 if retain else 1)


@pytest.mark.parametrize("initial", [5, 60])
def test_sustained_after_gap(initial):
    w = watch()
    for i in [0, 900, 1800, 2700, 3600, 10800, 11700, 12600, 13500, 14400, 14700]:
        t = NOW + i
        _, events = w.evaluate(t, set(), set(), {}, indoor={"home": [t, initial if i <= 3600 else 60]})
        if i >= 10800:
            assert ("sustained" in events["home"]) == (i == 14400)


async def test_truncation_on_duplicate_poll():
    w = watch()
    w.days = 60
    w.max_rows = 1000
    w.rows = [[NOW - i, -28, *ROW[2:]] for i in range(1001)]
    await tick(w, 0)
    assert w.truncated
    w.health["N20"].update(due=NOW, history=True)
    w.client.fetch = AsyncMock(return_value=[w.rows[0]])
    await tick(w, 300)
    assert w.truncated
