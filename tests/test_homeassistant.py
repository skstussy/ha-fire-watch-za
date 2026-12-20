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
            settings = step["data_schema"]({})
            invalid = await entries.flow.async_configure(
                step["flow_id"], settings | {"dashboard": "//example.org"}
            )
            assert invalid["errors"] == {"dashboard": "dashboard"}
            result = await entries.flow.async_configure(step["flow_id"], settings)
            entry = result["result"]
            await hass.async_block_till_done(wait_background_tasks=True)
            assert entry.state == ConfigEntryState.LOADED
            rt = entry.runtime_data
            from custom_components.ha_fire_watch_za.inspector15 import drill

            assert drill()[1]["queue"] == 1
            assert rt.payload(admin=True)["sensors15"]
            await rt.save()
            assert (await rt.store.preview15())["bytes"] is not None
            optional = {
                entity.key for entity in rt.entities if not entity.entity_registry_enabled_default
            }
            assert optional == {
                "observation_gaps",
                "delayed_batches",
                "room_difference",
                "growth_rate",
                "history_percent",
                "relevant_km",
                "relevant_count",
                "pixel_change",
                "instrument_count",
                "latest_delay",
                "relevance",
            }
            assert {entity.key for entity in rt.entities if entity.entity_registry_enabled_default} == {
                "count",
                "distance",
                "bearing",
                "status",
                "frp",
                "group_count",
                "boundary_km",
                "age",
                "lag",
                "six",
                "checked",
                "case_total",
                "monitor_health",
                "notify_health",
            }
            assert len(hass.states.async_entity_ids("binary_sensor")) >= 2
            assert rt.payload()["snap"][first_id(rt)]["count"] == 0
            for platform, count in [
                ("switch", 5),
                ("number", 3),
                ("button", 4),
                ("select", 2),
                ("event", 1),
            ]:
                assert len(hass.states.async_entity_ids(platform)) >= count
            radius = next(e for e in hass.states.async_entity_ids("number") if "radius" in e)
            await hass.services.async_call(
                "number", "set_value", {"entity_id": radius, "value": 42}, blocking=True
            )
            assert rt.places[first_id(rt)]["radius"] == 42
            assert entry.options["places"][0]["radius"] == 42
            await rt.manage(first_id(rt), "desk", dict(op="mode", name="high", hours=2))
            assert rt.payload()["desks"][first_id(rt)]["mode"]["name"] == "high"
            assert len(rt.snap[first_id(rt)]["outlook"]) == 48
            pushed = []

            async def phone(call):
                pushed.append(call.data)

            hass.services.async_register("notify", "mobile_app_watch", phone)
            key = first_id(rt)
            assert await rt.notify(rt.places[key] | {"phones": ["mobile_app_watch"]}, "Test")
            actions = pushed[0]["data"]["actions"]
            assert len(actions) == 3 and actions[0]["uri"] == "/lovelace"
            hass.bus.async_fire("mobile_app_notification_action", {"action": actions[1]["action"]})
            await hass.async_block_till_done()
            assert rt.audit[0]["reason"] == "Alert acknowledged"
            targets = ["mobile_app_watch", "mobile_app_missing"]
            assert await rt.notify(rt.places[key] | {"phones": targets}, "Mixed")
            assert [rt.delivery[key][p][1] for p in targets] == [True, False]
            await rt.set_boundary(key, [[18.59, -33.89], [18.61, -33.89], [18.6, -33.91]])
            assert rt.snap[key]["boundary"]
            await rt.manage(
                key,
                "area",
                dict(
                    name="Home plot",
                    color="green",
                    margin=0.5,
                    alert=True,
                    ring=rt.snap[key]["boundary"],
                ),
            )
            assert rt.payload(window=24)["snap"][key]["areas"][0]["name"] == "Home plot"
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
            assert entry.runtime_data.audit[0]["event"] == "delivery_failed"
            assert entry.runtime_data.audit[1]["reason"] == "Alert acknowledged"
            assert entry.runtime_data.boundaries[key] == rt.boundaries[key]
            assert entry.runtime_data.areas[key] == rt.areas[key]
            assert entry.runtime_data.places[key]["radius"] == 42
            monitor = await entries.options.async_init(entry.entry_id)
            monitor = await entries.options.async_configure(
                monitor["flow_id"], {"next_step_id": "monitor20"}
            )
            assert monitor["step_id"] == "airmap20"
            assert monitor["data_schema"]({})["cadence20"] == 5
            assert not entry.runtime_data.payload()["air20"]
            assert key in entry.runtime_data.payload(admin=True)["air20"]
            entries.options.async_abort(monitor["flow_id"])
            hass.states.async_set(
                "sensor.monitor_test", "7", {"device_class": "pm25", "unit_of_measurement": "µg/m³"}
            )
            guide = await entries.options.async_init(entry.entry_id)
            guide = await entries.options.async_configure(
                guide["flow_id"], {"next_step_id": "monitor20"}
            )
            assert guide["step_id"] == "discover21"
            mapping = await entries.options.async_configure(
                guide["flow_id"], {"primary": "sensor.monitor_test"}
            )
            assert mapping["step_id"] == "airmap20"
            assert not entry.runtime_data.places[key].get("indoor_pm")
            entries.options.async_abort(mapping["flow_id"])
            hass.states.async_remove("sensor.monitor_test")
            eid = "binary_sensor.fictional_smoke"
            hass.states.async_set(eid, "off", {"device_class": "smoke", "friendly_name": "Test room"})
            flow = await entries.options.async_init(entry.entry_id)
            flow = await entries.options.async_configure(flow["flow_id"], {"next_step_id": "detectors"})
            assert flow["step_id"] == "alarms"
            result = await entries.options.async_configure(flow["flow_id"], {"alarms": [eid]})
            assert result["type"] == "create_entry", result
            await hass.async_block_till_done(wait_background_tasks=True)
            current = entry.runtime_data
            assert not current.payload()["detectors16"]
            assert "detectors" not in current.payload(admin=True)["places"][0]
            assert current.payload(admin=True)["detectors16"][key][0]["routes"] == 0
            count = len(pushed)
            signal = WatchTrigger(
                hass, TriggerConfig(key=DOMAIN + ".detector_alarm", target=None, options={})
            )
            handle = Mock()
            filtered = Mock()
            watcher = WatchTrigger(
                hass,
                TriggerConfig(
                    key=DOMAIN + ".detector_alarm",
                    target=None,
                    options={"room": "Test room", "entity": eid, "detector": "smoke"},
                ),
            )
            stop_filter = await watcher.async_attach_runner(filtered)
            async_dispatcher_send(
                hass,
                DOMAIN + "_household",
                "detector_alarm",
                "Home",
                "Fixture",
                "Test room",
                "gas",
                eid,
            )
            await hass.async_block_till_done(wait_background_tasks=True)
            filtered.assert_not_called()
            remove = await signal.async_attach_runner(handle)
            for state in ("on", "unavailable", "on", "off"):
                hass.states.async_set(eid, state, {"device_class": "smoke"})
                await hass.async_block_till_done(wait_background_tasks=True)
            handle.assert_called_once()
            assert handle.call_args.args[0]["detector"] == "smoke"
            filtered.assert_called_once()
            stop_filter()
            remove()
            assert len(pushed) == count
            assert await entries.async_reload(entry.entry_id)
            await hass.async_block_till_done(wait_background_tasks=True)
            assert any(v[1] == "on" for v in entry.runtime_data.household[key][eid]["history"])
            hass.states.async_remove(eid)
            flow = await entries.options.async_init(entry.entry_id)
            flow = await entries.options.async_configure(flow["flow_id"], {"next_step_id": "detectors"})
            result = await entries.options.async_configure(flow["flow_id"], {"alarms": []})
            assert result["type"] == "create_entry"
            await hass.async_block_till_done(wait_background_tasks=True)
            assert entry.options["places"][0]["detectors"][0]["entity"] == eid
            await entries.async_remove(entry.entry_id)
            assert DOMAIN not in hass.data
    finally:
        await hass.async_stop(force=True)


def first_id(rt):
    return next(iter(rt.places))
