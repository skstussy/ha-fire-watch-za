"""Boundary tests for the planning horizon, evidence and private alert policies."""

import asyncio
from unittest.mock import patch

import pytest
from test_reliability import CLOCK, watch
from test_watch import NOW, ROW, P

from custom_components.ha_fire_watch_za import horizon as hz
from custom_components.ha_fire_watch_za import watchdesk as desk
from custom_components.ha_fire_watch_za.insights import validate_rule
from custom_components.ha_fire_watch_za.model import merge


@pytest.mark.parametrize("speed", [None, 0, 4.99, 5, 20, 90])
@pytest.mark.parametrize("height", [None, 0, 100, 300, 1200])
@pytest.mark.parametrize(
    "before,after,expected", [(0, 359, 1), (None, 90, None), (270, 90, 180), (80, 80, 0)]
)
def test_ventilation_and_circular_turn(speed, height, before, after, expected):
    result = hz.mixing(dict(pbl=height, wind=speed, direction=after), dict(direction=before, wind=10))
    assert result["turn"] == (expected if (speed or 0) >= 5 else None)
    assert result["ventilation"] == (
        None if height is None or speed is None else round(height * speed / 3.6)
    )


@pytest.mark.parametrize("begin", [0, 1, 5, 22, 23, 24, 25, 36, 46, 47])
@pytest.mark.parametrize("offset", [1, 2])
@pytest.mark.parametrize("require", [False, True])
def test_alignment_never_bridges_gaps(begin, offset, require):
    hours = [
        dict(time=NOW + 3600 * n, direction=270, wind=10, pm=None)
        for n in (begin, begin + offset)
        if n < 48
    ]
    result, _ = desk.outlook(
        dict(P, require_pm=require), dict(hours=hours, failed=[]), [(ROW, 10, 270)], NOW
    )
    assert len(result) == 48
    assert [h["lead"] for h in result if h["level"] == "possible"] == (
        [begin, begin + 1] if begin < 47 and offset == 1 and not require else []
    )
    assert sum(h["level"] == "unknown" for h in result) == 48 - (0 if require else len(hours))


@pytest.mark.parametrize("lead", [0, 1, 3599])
@pytest.mark.parametrize("reading", [None, 0, 359, 180, 25])
@pytest.mark.parametrize("field", ["pm", "temperature", "wind", "direction"])
def test_frozen_forecasts_and_deduplication(lead, reading, field):
    state = {}
    hour = NOW + 21600
    forecast = dict(time=hour)
    forecast[field] = 1
    assert not hz.verify(state, dict(hours=[forecast]), NOW + lead, 7)
    forecast[field] = 55
    hz.verify(state, dict(hours=[forecast]), NOW + lead, 7)
    actual = dict(hours=[], station={field: [hour, reading]})
    if field == "pm":
        actual.update(local_time=hour, local=reading)
    for seconds in (2, 55, 900):
        score = hz.verify(state, actual, hour + seconds, 7)
        if reading is None:
            assert not score
        else:
            assert score[field]["count"] == 1
            assert score[field]["mae"] == (
                2 if reading == 359 and field == "direction" else abs(reading - 1)
            )
            assert score[field]["latest"][4] == NOW + lead
    assert not hz.verify(state, dict(hours=[]), hour + 8 * 86400, 7)


@pytest.mark.parametrize("interval", [60, 900, 1800, 1801, 2700])
@pytest.mark.parametrize("values", [(5, 5, 10), (35, 35, 35), (30, 40, 41), (40, 30, 29)])
def test_contiguous_room_run(interval, values):
    raw = [[NOW + i * interval, v] for i, v in enumerate(values)]
    r = hz.room(raw, dict(value=values[-1], time=raw[-1][0]), 35)
    assert r["high"] == (values[-1] >= 35)
    assert r["minutes"] == (
        0 if interval > 1800 else interval * (2 if (values[0] >= 35) == (values[1] >= 35) else 1) // 60
    )
    assert hz.room(raw, {}, 35) is None


def test_private_evidence_collections_preserve_automated_cases():
    rows = [ROW[:6], [NOW, *ROW[1:6]]]
    d = dict(cases=dict(a=dict(passes=rows)))

    def action(op, key, **options):
        desk.configure(dict(op=op, id=key, **options), P, d, {}, NOW)

    action("split", "a", cut=1)
    a, b = list(d["collections"])
    action("merge", a, other=b)
    c = list(d["collections"])[-1]
    assert d["collections"][c]["passes"] == rows
    action("archive", "a")
    action("classify", "a", value="industrial")
    assert desk.public_desk(d, P, False)["cases"] == {"a": {"passes": rows}}
    assert "collections" not in desk.public_desk(d, P, False)
    action("discard", a)
    assert a not in d["collections"] and d["cases"]["a"]["passes"] == rows


@pytest.mark.parametrize("cut", [-1, 0, True, None, "1", 2, 1.2])
def test_invalid_cut(cut):
    with pytest.raises(ValueError):
        hz.case_change(dict(cases=dict(a=dict(passes=[ROW, ROW]))), dict(op="split", id="a", cut=cut))


@pytest.mark.parametrize("round_no", [0, 1, 2, 3])
@pytest.mark.parametrize("mode", ["off", "all", "urgent"])
def test_backup_round_and_recipient_scope(round_no, mode):
    phones = [*P["phones"], "mobile_app_second"]
    p = dict(P, phones=phones, remind=5, repeat_limit=3, alerts=[])
    w = watch(p)
    w.rules["home"] = {phones[0]: validate_rule(dict(backup=1, escalate=round_no), p)}
    w.preferences["home"] = {phones[1]: mode}
    w.actions["request"] = ["home", NOW + 3600, phones[0], NOW, None, 0]
    with patch(CLOCK, side_effect=lambda: stamp):
        for i in range(1, 4):
            stamp = NOW + (i - 1) * 300
            asyncio.run(w.tick())
            assert w.notify.await_count == i
            assert w.notify.call_args.args[0]["phones"] == (
                phones if i == round_no and mode == "all" else phones[:1]
            )


def test_optional_quarter_million_cap():
    rows = [[NOW - i, *ROW[1:]] for i in range(250001)]
    result, _, limited = merge(rows, [], NOW, 90, 250001)
    assert limited and len(result) == 250000 and result[-1][0] == NOW - 249999
