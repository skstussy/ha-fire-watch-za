"""Linux Core smoke test using the released Home Assistant bootstrap and config flows."""

import shutil
from pathlib import Path
from time import time
from unittest.mock import Mock, patch

import pytest

pytest.importorskip("homeassistant")


async def test_install_reload_remove(tmp_path):
    from homeassistant import bootstrap, core, loader
    from homeassistant.config_entries import ConfigEntryState
    from homeassistant.helpers.dispatcher import async_dispatcher_send
    from homeassistant.helpers.trigger import TriggerConfig

    from custom_components.ha_fire_watch_za.const import DOMAIN
    from custom_components.ha_fire_watch_za.providers import Client
    from custom_components.ha_fire_watch_za.trigger import WatchTrigger

    shutil.copytree(Path("custom_components") / DOMAIN, tmp_path / "custom_components" / DOMAIN)
    hass = core.HomeAssistant(str(tmp_path))
    loader.async_setup(hass)

    async def fake(self, source, places, health, now, history):
        health.update(ok=int(time()), due=int(time()) + 3600, history=True)
        return []

    try:
        await bootstrap.async_from_config_dict(
            {
                "homeassistant": {
                    "latitude": -33.9,
                    "longitude": 18.6,
                    "time_zone": "Africa/Johannesburg",
                    "country": "ZA",
                    "unit_system": "metric",
                },
                "http": {"server_host": "127.0.0.1"},
                "frontend": {},
            },
            hass,
        )
        with patch.object(Client, "fetch", fake):
            entries = hass.config_entries
            step = await entries.flow.async_init(DOMAIN, context={"source": "user"})
            first = step["data_schema"]({})
            step = await entries.flow.async_configure(step["flow_id"], first)
            assert step["step_id"] == "providers", step
            result = await entries.flow.async_configure(step["flow_id"], step["data_schema"]({}))
            entry = result["result"]
            await hass.async_block_till_done(wait_background_tasks=True)
            assert entry.state == ConfigEntryState.LOADED
            rt = entry.runtime_data
            assert len(rt.entities) == 4
            assert rt.payload()["snap"][first_id(rt)]["count"] == 0
            listener = WatchTrigger(
                hass, TriggerConfig(key=DOMAIN + ".smoke", target=None, options={"place": "Home"})
            )
            run = Mock()
            remove = await listener.async_attach_runner(run)
            async_dispatcher_send(hass, DOMAIN + "_event", "smoke", "Home", "test")
            await hass.async_block_till_done()
            run.assert_called_once()
            remove()
            assert await entries.async_reload(entry.entry_id)
            await hass.async_block_till_done(wait_background_tasks=True)
            await entries.async_remove(entry.entry_id)
            assert DOMAIN not in hass.data
    finally:
        await hass.async_stop(force=True)


def first_id(rt):
    return next(iter(rt.places))
