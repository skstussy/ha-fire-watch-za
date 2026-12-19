"""Offline regression cases from the v1.7.1 audit."""

import asyncio
from time import time
from types import SimpleNamespace as NS
from unittest.mock import AsyncMock

import pytest

from custom_components.ha_fire_watch_za import household as hh
from custom_components.ha_fire_watch_za import review17 as r
from custom_components.ha_fire_watch_za import watchdesk as wd


def fixture(directions, upper=None):
    hours = [
        dict(
            time=3600 * (i + 1),
            wind=10,
            direction=d,
            wind80=10 if upper is not None else None,
            dir80=upper,
        )
        for i, d in enumerate(directions)
    ]
    live = [([3400, -32, 20, "N20"], 2, 0), ([3400, -32, 21, "N21"], 4, 30)]
    snap = dict(hours=hours, failed=[], _cache14={})
    for _ in range(2):
        snap["outlook"], _ = wd.outlook({}, snap, live, 3600)
    return snap


def test_source_run():
    s = fixture([10, 10, 45])
    assert r.sustained({}, {"persist17": 3}, s, 3600)
    assert not r.sustained({}, {"persist17": 3}, fixture([330, 10, 45]), 3600)
    assert not r.sustained({}, {"persist17": 1}, fixture([10, 80, 80]), 3600)


def test_conflict():
    s = fixture([10, 10], 350)
    assert s["run17"] == 2
    assert [v[:2] for v in s["_by17"].values()] == [["supported"] * 2, ["conflict"] * 2]


def test_health():
    health = {"x": {"due": int(time()) + 3600, "errors": 0}}
    rt = NS(health=health, days=7, rows=[], gaps=[], store=NS(), truncated=False)
    assert not r.support(rt)["providers"][0]["backoff"]
    health["x"]["errors"] = 1
    assert r.support(rt)["providers"][0]["backoff"]


def test_transition_ids():
    row = {}
    for s in ["on", "off", "on"]:
        hh.observe(row, s, 100)
    assert len(set(row["edges17"])) == 3
    hh.observe(row, "on", 101, initial=True)
    assert len(row["edges17"]) == 3


@pytest.mark.parametrize("kind", ["battery", "publication", "review"])
async def test_retry(kind):
    rt = NS(
        closed=False,
        lock=asyncio.Lock(),
        household={"p": {"e": {}}},
        review17={"p": []},
        notices17={"p": []},
        save=AsyncMock(side_effect=OSError()),
    )
    item = dict(
        kind=kind,
        date="2025-01-01",
        entity="e",
        request="test",
        title="Example",
        publisher="Fixture",
        url="https://example.org",
        status="reported",
        stamp=4,
        category="heat",
    )
    with pytest.raises(OSError):
        await r.mark(rt, "p", item)

    def records():
        return rt.household["p"]["e"].get("maintenance", []) + rt.notices17["p"] + rt.review17["p"]

    assert not records()
    rt.save.side_effect = None
    for _ in range(2):
        await r.mark(rt, "p", item)
    assert len(records()) == 1
    if kind == "publication":
        for i in range(63):
            await r.mark(rt, "p", dict(item, request=str(i)))
        identity = rt.notices17["p"][-1]["id"]
        await r.mark(rt, "p", dict(item, request="next"))
        assert rt.notices17["p"][-2]["id"] == identity


def test_mock_completion(monkeypatch):
    calls = []
    complete = hh.complete

    def spy(row, episode, results):
        calls.append(results)
        return complete(row, episode, results)

    monkeypatch.setattr(hh, "complete", spy)
    assert r.rehearsal()[6]["ignored"]
    assert len(calls) == 2


def test_legacy_review_migration():
    row = dict(history=[[2, "on"], [3, "off"], [3, "on"]])
    marks = [["alarm", 2, "e", 9], ["alarm", 3, "e", 9], ["official", 5, "0", 10]]
    rt = NS(household={"p": {"e": row}}, notices17={"p": [dict(time=5)]}, review17={"p": marks})
    r.migrate(rt)
    ids = row["edges17"][:]
    r.migrate(rt)
    assert row["edges17"] == ids
    assert marks[0][2] == ids[0] and marks[1][2] == "e"
    assert marks[2][2] == rt.notices17["p"][0]["id"]


async def test_failed_eviction():
    rows = [dict(time=i) for i in range(64)]
    rt = NS(
        closed=False,
        lock=asyncio.Lock(),
        household={},
        review17={},
        notices17={"k": rows},
        save=AsyncMock(side_effect=OSError()),
    )
    with pytest.raises(OSError):
        await r.mark(
            rt,
            "k",
            dict(
                kind="publication",
                publisher="Fixture",
                title="Sample",
                status="reported",
                url="https://example.org",
            ),
        )
    assert [x["time"] for x in rows] == list(range(64))
