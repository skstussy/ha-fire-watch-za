"""Recovery, routing and air quality regression cases."""

import asyncio
from unittest.mock import patch

import test_watch as fixture

from custom_components.ha_fire_watch_za import watchdesk
from custom_components.ha_fire_watch_za.operations import evidence

NOW, P, ROW = fixture.NOW, fixture.P, fixture.ROW
CLOCK = "custom_components.ha_fire_watch_za.runtime.time"


def watch(config=P, data=None):
    with patch.object(fixture, "P", config):
        w = fixture.make_watch(None, data)
    for h in w.health.values():
        h.update(ok=NOW, due=NOW + 21000, valid_until=NOW + 21000)
    return w


def test_replacing_sensor_starts_new_baseline():
    old = dict(P, indoor_pm="sensor.former")
    w = watch(old)
    w.evaluate(NOW - 1200, set(), set(), {}, indoor={"home": [NOW - 1200, 8]})
    asyncio.run(w.save())
    saved = w.store.async_save.call_args.args[0]
    w = watch(dict(P, indoor_pm="sensor.new"), saved)
    snap, events = w.evaluate(NOW, set(), set(), {}, indoor={"home": [NOW, 32]})
    pm = snap["home"]["particles"]["indoor"]
    assert (pm["means"][1], "indoor_rise" in events["home"]) == ([32, 1], False)


def test_pair_display_cap_does_not_mask_new_pair():
    # Two nearby passes each contain seven pixels. One additional pixel from
    # the earlier pass arrives with a delay, still within the live window.
    w = watch()
    rows = [
        [NOW - offset, -30, 24.9 + i * 0.001, sat, "high", sat, "2.0NRT", NOW]
        for offset, sat in [(600, "N21"), (1800, "N20")]
        for i in range(7)
    ]
    w.rows = rows
    w.evaluate(NOW, set(), set(), {})
    delayed = [NOW - 1800, -30, 24.907, "N20", "high", "N20", "2.0NRT", NOW + 300]
    w.rows = [*rows, delayed]
    fresh = {tuple(delayed[:4])}
    pair = watchdesk.corroboration([(rows[0], 10, 270), (delayed, 10, 270)], P, fresh)
    assert pair and pair[0]["fresh"]
    snap, events = w.evaluate(NOW + 300, fresh, set(), {})
    assert len(snap["home"]["pairs"]) <= 40
    assert "corroborated" in events["home"]


def test_repeated_and_closer_heat_reminders_retain_their_evidence():
    w = watch(dict(P, alerts=["closer", "repeat"], remind=10))
    w.rows = [ROW]
    w.evaluate(NOW, set(), set(), {})
    new = [NOW, -30, 24.918, *ROW[3:]]
    w.rows = [new, ROW]
    w.snap, events = w.evaluate(NOW + 300, {tuple(new[:4])}, set(), {})
    assert {"repeat", "closer"} <= events["home"].keys()
    record = {"evidence": evidence(P, w.snap["home"])}
    w.snap, _ = w.evaluate(NOW + 900, set(), set(), {})
    assert new[:4] in w.snap["home"]["live_points"]
    assert [w.relevant(k, "home", record) for k in ("repeat", "closer")] == [True, True]


def test_clearing_heat_mutes_preserves_unrelated_pending_alerts():
    w = watch(dict(P, start="13:00", end="15:00", alerts=["indoor"]))
    w.states["home"].update(ready=True, pending=["indoor"])
    w.mutes["home"] = [[-30, 24.9, NOW + 7200]]
    with patch(CLOCK, return_value=NOW):
        asyncio.run(w.command("clear", "home", None))
    assert not w.mutes["home"]
    assert w.states["home"].get("pending") == ["indoor"]


def test_matching_rule_gets_one_rechecked_digest_after_quiet_hours():
    # Proposed parity with normal selected alerts. No calls to real phones.
    p = dict(P, alerts=[], start="13:00", end="15:00")
    w = watch(p)
    watchdesk.save_rule(dict(device=0, km=15, support=False, pm=0, repeat=0), p, w.desks["home"])
    w.evaluate(NOW, set(), set(), {})
    w.rows = [ROW]
    with patch(CLOCK, return_value=NOW + 300):
        asyncio.run(w.tick())
    assert "rule_match" in w.journal[0]["events"]
    assert not w.notify.called
    for t in (NOW + 3601, NOW + 3901):
        with patch(CLOCK, return_value=t):
            asyncio.run(w.tick())
    assert w.snap["home"]["rule_distance"] < 15
    assert w.notify.await_count == 1
