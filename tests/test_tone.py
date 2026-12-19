"""Original tone and opt-in critical payloads, without speaker or network access."""

import sys
from pathlib import Path
from struct import unpack, unpack_from
from types import SimpleNamespace as NS
from unittest.mock import AsyncMock

import pytest

from custom_components.ha_fire_watch_za import household as hh
from tools.tone import FILES, RATE


def test_same_tone_with_platform_encodings():
    values = []
    for index, name in enumerate(FILES):
        blob = (Path(hh.__file__).parent / "www" / name).read_bytes()
        assert blob[:4] == b"RIFF" and blob[8:12] == b"WAVE"
        assert unpack_from("<HHI", blob, 20) == ((3, 1, RATE) if index == 0 else (1, 1, RATE))
        assert unpack_from("<H", blob, 34)[0] == (32 if index == 0 else 16)
        audio = blob[blob.index(b"data") + 8 :]
        assert len(audio) == int(6.75 * RATE) * (4 if index == 0 else 2)
        values.append(unpack("<324000" + ("f" if index == 0 else "h"), audio))
    floats, ints = values
    assert 0.55 < max(map(abs, floats)) < 1
    assert max(abs(x - y / 32767) for x, y in zip(floats, ints, strict=True)) < 0.000017
    assert floats[:108000] == floats[108000:216000] == floats[216000:]


def test_no_implicit_destinations_or_conflicting_profiles():
    d = dict(targets=["old"], sounds18={"old": "ios_fire"})
    with pytest.raises(ValueError):
        hh.sound_routes(d, ["a"], {"ios_fire": ["a"]})
    with pytest.raises(ValueError):
        hh.sound_routes(d, ["a"], {"targets": ["a"], "ios_fire": ["a"], "android_fire": ["a"]})
    assert hh.sound_routes(d, [], {}) == {"old": "ios_fire"}
    assert hh.sound_routes(d, [], {"drop_offline": True}) == {}
    assert hh.sound_routes(d, ["a"], {"targets": ["a"], "android_alarm": ["a"]})["a"] == "android_alarm"


async def test_only_selected_detectors_and_phones(monkeypatch):
    monkeypatch.setitem(sys.modules, "homeassistant.exceptions", NS(HomeAssistantError=ValueError))
    calls = AsyncMock()
    hass = NS(services=NS(has_service=lambda *_: True, async_call=calls))
    d = {"sounds18": {f"mobile_app_{x}": x for x in hh.SOUNDS}}
    assert await hh.deliver(hass, d, "Test", "Alarm") == []
    calls.assert_not_called()
    d["targets"] = [*d["sounds18"], "mobile_app_ordinary"]
    await hh.deliver(hass, d, "Test", "Alarm")
    payloads = {x.args[1]: x.args[2] for x in calls.call_args_list}
    assert len(payloads) == 5 and "data" not in payloads["mobile_app_ordinary"]
    for mode, name in [("ios_fire", "FireWatchZA.wav"), ("ios_default", "default")]:
        assert payloads["mobile_app_" + mode]["data"] == {
            "push": {"sound": {"name": name, "volume": 1.0, "critical": 1}}
        }
    for mode, channel in [("android_fire", "Fire Watch ZA"), ("android_alarm", "alarm_stream")]:
        assert payloads["mobile_app_" + mode]["data"] == dict(
            channel=channel, importance="high", priority="high", ttl=0
        )
