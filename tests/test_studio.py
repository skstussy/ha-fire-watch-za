"""Reliability, migration and workflow contracts for the 1.0 milestone."""

from itertools import product
from types import SimpleNamespace

import pytest
from test_reliability import watch
from test_watch import NOW, ROW, P

from custom_components.ha_fire_watch_za import assessment, providers, studio, watchdesk
from custom_components.ha_fire_watch_za.storage import HistoryStore, migrate


@pytest.mark.parametrize(
    "weekday,hour,shift",
    list(product(range(7), range(24), [(0, 0), (0, 8), (8, 16), (16, 0), (22, 5), (5, 23)])),
)
def test_sast_rule_schedule(weekday, hour, shift):
    start, end = shift
    # 1970-01-05 was Monday. The rule runs on Mon, Wed and Sat.
    t = (4 + weekday) * 86400 + hour * 3600 - 7200
    rule = dict(from_hour=start, to_hour=end, weekdays=[0, 2, 5])
    if start == end:
        expected = weekday in rule["weekdays"]
    elif start < end:
        expected = start <= hour < end and weekday in rule["weekdays"]
    else:
        expected = (hour >= start and weekday in rule["weekdays"]) or (
            hour < end and (weekday - 1) % 7 in rule["weekdays"]
        )
    assert assessment.scheduled(rule, t) == expected


@pytest.mark.parametrize(
    "item",
    [
        {"also": [True]},
        {"also": [42]},
        {"weekdays": [-1]},
        {"weekdays": [7]},
        {"weekdays": "tue"},
        {"label": "x" * 41},
    ],
)
def test_target_validation(item):
    with pytest.raises(ValueError):
        watchdesk.save_rule(dict(device=0, km=10, repeat=0, support=False, pm=0) | item, P, {})


def test_recipient_indices_only():
    p = dict(P, phones=["mobile_app_person_a", "mobile_app_person_b"])
    desk = {}
    rule = watchdesk.save_rule(
        dict(device=0, also=[0, 1], label="Kitchen", km=10, repeat=0, support=False, pm=0), p, desk
    )
    assert rule["also"] == p["phones"][1:]
    data = watchdesk.public_desk(desk, p, True)
    assert data["rules"][0]["also"] == [1] and "mobile_app" not in str(data)
    assert "rules" not in watchdesk.public_desk(desk, p, False)


def test_interrupted_episode_resets_continuity():
    assert studio.episodes([[0, 0], [60, 55], [240, 10], [540, 55], [2400, 10]], 35) == (2, 3)
    assert studio.episodes([[0, 55], [60, 0]], 35) == (0, None)


def test_calendar_not_zero_filled():
    f = [NOW] + [None] * 16
    f[4:7] = [35, 40, True]
    f[14] = False
    f[16] = "strong"
    values = studio.calendar([f, [NOW + 90000, *f[1:]]], P, NOW)
    assert list(values.values()) == [
        dict(samples=1, inside=1, outside=1, wind=1, combined=1, paired=1, missing=0)
    ]


def test_investigation_controls():
    w = watch()
    w.rows = [ROW]
    first = w.evaluate(NOW, set(), set(), {})[0]["home"]
    key = first["ranked"][0]["id"]
    desk = w.desks["home"]

    def action(value, n=15):
        watchdesk.configure(dict(op="watch_case", id=key, value=value, minutes=n), P, desk, first, NOW)

    action("watch")
    action("cooldown")
    assert desk["cases"][key]["delay"] == 15
    with pytest.raises(ValueError):
        action("cooldown", -1)
    assert w.evaluate(NOW + 300, set(), set(), {})[0]["home"]["pending_reviews"] == 1
    action("ack")
    assert w.evaluate(NOW + 600, set(), set(), {})[0]["home"]["pending_reviews"] == 0
    public = watchdesk.public_desk(desk, P, False)["cases"][key]
    assert not set(public) & {"delay", "star", "ack_until", "phase"}
    with pytest.raises(ValueError):
        action("resolved")


class Archive(HistoryStore):
    def __init__(self, files):
        super().__init__(watch().hass, "test")
        self.files = files
        self.fail = False

    def store(self, suffix=""):
        async def save(data):
            if self.fail and not suffix:
                raise OSError("simulated power loss")
            self.files[suffix] = data

        async def load():
            return self.files.get(suffix)

        async def remove():
            self.files.pop(suffix, None)

        return SimpleNamespace(async_load=load, async_save=save, async_remove=remove)


async def test_manifest_failure_preserves_previous_commit():
    files = {}
    a = Archive(files)
    await a.async_save(dict(rows=[ROW]))
    a.fail = True
    updated = dict(rows=[[NOW, *ROW[1:]], ROW])
    with pytest.raises(OSError):
        await a.async_save(updated)
    b = Archive(files)
    assert (await b.async_load())["rows"] == [ROW]
    await b.async_save(updated)
    c = Archive(files)
    assert (await c.async_load())["rows"] == updated["rows"]
    await c.async_remove()
    assert not files


@pytest.mark.parametrize("version", [0, 3, True, "2"])
def test_unsupported_manifest_refuses_overwrite(version):
    with pytest.raises(ValueError):
        migrate(dict(schema=version))


async def test_import_legacy_rows_and_restore():
    files = {"": {"rows": [ROW], "desks": {"home": {"classes": {"1,2": "industrial"}}}}}
    a = Archive(files)
    data = await a.async_load()
    await a.async_save(data)
    assert files[""]["schema"] == 2
    assert (await Archive(files).async_load())["desks"] == data["desks"]


async def test_circuit_disallows_early_requests():
    h = dict(minutes=720)
    for _ in range(3):
        providers.failure(h, 500, NOW)
    client = providers.Client(None, None)
    assert await client.fetch("air", [P], h, NOW + 1200, False) is None
    assert not h.get("calls") and h["circuit_until"] >= NOW + 43200


def test_library_removal_and_privacy():
    desk = {"classes": {"-32.01,19.00": "power"}}
    assert "library" not in watchdesk.public_desk(desk, P, False)
    assert watchdesk.public_desk(desk, P, True)["library"]["-32.01,19.00"] == "power"
    watchdesk.configure({"op": "forget_cell", "id": "-32.01,19.00"}, P, desk, {}, NOW)
    assert not desk["classes"]


def test_trial_air_change_and_interrupted_baseline():
    s = dict(
        indoor=22,
        local=25,
        purifier=True,
        particles=dict(
            indoor=dict(value=22, time=NOW), room2=dict(value=40, time=NOW), room3=dict(value=None)
        ),
    )
    state = dict(purifier_base=[NOW - 900, 35], air_history=dict(indoor=[[NOW - 900, 35], [NOW, 22]]))
    alerts = {}
    studio.rooms(P, s, state, NOW, alerts.__setitem__)
    assert s["room_range"] == 18 and alerts["room_diverge"]
    assert s["cleaner_change"] == -13
    state["air_history"]["indoor"][0][0] = NOW - 1801
    studio.rooms(P, s, state, NOW, alerts.__setitem__)
    assert s["cleaner_change"] is None


def test_conflicting_evidence_and_forecast_performance():
    s = dict(
        aligned_sources=[
            {"profile": [[NOW, level]]} for level in ("possible", "supported", "conflict")
        ],
        support_grade="moderate",
        coincidence=[dict(start=NOW - 60, end=NOW + 360)],
    )
    state = dict(scores=dict(pm=[[NOW - 3600, 3], [NOW, -5]], direction=[[NOW, 5]]))
    edges = {}
    studio.compare(s, state, NOW, edges.__setitem__)
    assert s["balance"] == [dict(at=NOW, support=1, conflict=1, surface=1, unknown=0)]
    assert edges["mixed_winds"] and edges["overlap_short"] and s["remaining_overlap"] == 6
    assert s["pm_bias"] == -1 and s["verification_table"][0]["mae"] == 4
    assert s["verification_table"][1]["bias"] is None
