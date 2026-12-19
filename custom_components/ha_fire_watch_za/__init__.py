"""Fire Watch ZA integration and authenticated dashboard endpoint."""

from datetime import timedelta
from pathlib import Path
from time import time

from .const import DOMAIN, NAME, PARTICLES, VERSION
from .operations import STATION
from .providers import Client
from .runtime import Watch
from .storage import HistoryStore
from .watchdesk import allowed_places, restrict


def module_root(version):
    """Scope all relative module imports to the same installed release."""
    return f"/{DOMAIN}_v{version}"


def _validate_config(config):
    """Only accept UI configuration. Keep the offline preview independent of Core."""
    from homeassistant.helpers import config_validation as cv

    return cv.config_entry_only_config_schema(DOMAIN)(config)


CONFIG_SCHEMA = _validate_config


async def async_setup(hass, config):
    import probatio as vol
    from homeassistant.components import websocket_api
    from homeassistant.components.frontend import add_extra_js_url
    from homeassistant.components.http import StaticPathConfig

    # Query strings on an entry module do not propagate to its relative imports.
    # Keep the original asset path for older open dashboards and map tiles.
    assets = str(Path(__file__).parent / "www")
    await hass.http.async_register_static_paths(
        [StaticPathConfig(root, assets, False) for root in (f"/{DOMAIN}", module_root(VERSION))]
    )
    add_extra_js_url(hass, f"{module_root(VERSION)}/fire-watch.js")

    @websocket_api.websocket_command(
        {
            "type": DOMAIN + "/dashboard",
            vol.Optional("action", default="read"): vol.In(
                [
                    "drill15",
                    "drill16",
                    "archive15",
                    "backtest14",
                    "shared17",
                    "support17",
                    "preview17",
                    "mark17",
                    "exercise17",
                    "test_phone19",
                    "exercise18",
                    "scan18",
                    "air20",
                    "compare18",
                    "compare15",
                    "simulate",
                    "read",
                    "places",
                    "mute",
                    "clear",
                    "test",
                    "refresh",
                    "boundary",
                    "saws",
                    "area",
                    "remove_area",
                    "note",
                    "desk",
                    "device",
                    "bookmark",
                    "ack",
                    "snooze",
                    "hotspot",
                ]
            ),
            vol.Optional("place"): str,
            vol.Optional("item"): dict,
            vol.Optional("prefix"): vol.All(int, vol.Range(min=0, max=250000)),
            vol.Optional("window"): vol.All(int, vol.Range(min=24, max=2160)),
            vol.Optional("boundary"): list,
            vol.Optional("row"): vol.All(vol.Coerce(int), vol.Range(min=0)),
            vol.Optional("revision"): int,
        }
    )
    @websocket_api.async_response
    async def command(hass, connection, msg):
        rt = hass.data.get(DOMAIN)
        if not rt:
            connection.send_error(msg["id"], "not_loaded", "Fire Watch ZA is not loaded")
            return
        action = msg["action"]
        from . import review17

        if action not in ("read", "places", "shared17"):
            if not connection.user.is_admin:
                connection.send_error(msg["id"], "unauthorized", "Administrator access required")
                return
            try:
                if action == "air20":
                    from .air20 import change

                    connection.send_result(msg["id"], await change(rt, msg["place"], msg["item"]))
                    return
                if action == "test_phone19":
                    from .feedback19 import test_phone

                    connection.send_result(
                        msg["id"], await test_phone(rt, connection.user.id, msg["place"], msg["item"])
                    )
                    return
                if action in ("exercise18", "scan18", "compare18"):
                    from .centre18 import request

                    connection.send_result(msg["id"], request(rt, hass, action, msg))
                    return
                if action == "support17":
                    connection.send_result(msg["id"], review17.support(rt))
                    return
                if action == "exercise17":
                    connection.send_result(msg["id"], review17.rehearsal())
                    return
                if action == "preview17":
                    connection.send_result(
                        msg["id"], review17.route_preview(hass, rt.places[msg["place"]])
                    )
                    return
                if action == "drill16":
                    from .household import drill

                    connection.send_result(msg["id"], drill())
                    return
                if action == "drill15":
                    from .inspector15 import drill

                    connection.send_result(msg["id"], drill())
                    return
                if action == "archive15":
                    async with rt.lock:
                        report = await rt.store.preview15()
                    connection.send_result(msg["id"], report)
                    return
                if action in ("backtest14", "compare15"):
                    from .flows14 import backtest, compare15

                    connection.send_result(
                        msg["id"],
                        await hass.async_add_executor_job(
                            compare15 if action == "compare15" else backtest,
                            msg["item"],
                            dict(rt.places),
                            {
                                k: {"samples9": list(v.get("samples9", ()))}
                                for k, v in rt.states.items()
                            },
                            rt.places[msg["place"]],
                            True,
                        ),
                    )
                    return
                if action == "simulate":
                    from .watchdesk import simulate

                    key = msg["place"]
                    connection.send_result(
                        msg["id"], simulate(rt.places[key], msg["item"], rt.states[key])
                    )
                    return
                if action == "mark17":
                    await review17.mark(rt, msg["place"], msg["item"])
                elif action in (
                    "area",
                    "remove_area",
                    "note",
                    "desk",
                    "device",
                    "bookmark",
                    "ack",
                    "snooze",
                    "hotspot",
                ):
                    await rt.manage(msg["place"], action, msg["item"])
                elif action == "boundary":
                    await rt.set_boundary(msg["place"], msg["boundary"])
                else:
                    await rt.command(action, msg.get("place"), msg.get("row"), msg.get("revision"))
            except ValueError, IndexError, KeyError, TypeError, OverflowError:
                connection.send_error(
                    msg["id"],
                    "invalid_request",
                    "Check the selected location, mobile app targets and retry interval.",
                )
                return
        allowed = None
        if not connection.user.is_admin:
            from homeassistant.auth.permissions.const import POLICY_READ

            allowed = allowed_places(
                rt.places,
                rt.entities,
                ("local_pm", "indoor_pm", "purifier", "opening", "hvac", *STATION, *PARTICLES),
                lambda entity: connection.user.permissions.check_entity(entity, POLICY_READ),
            )
            if not allowed or (msg.get("place") and msg["place"] not in allowed):
                connection.send_error(msg["id"], "unauthorized", "Place access required")
                return
        if action == "shared17":

            def permitted(eid):
                return connection.user.is_admin or connection.user.permissions.check_entity(
                    eid, POLICY_READ
                )

            connection.send_result(msg["id"], review17.public_counts(rt, allowed, permitted))
            return
        if action == "places":
            connection.send_result(
                msg["id"],
                {
                    "places": [
                        {"id": k, "name": p["name"]}
                        for k, p in rt.places.items()
                        if allowed is None or k in allowed
                    ]
                },
            )
            return
        connection.send_result(
            msg["id"],
            restrict(
                rt.payload(
                    msg.get("revision") if action == "read" else None,
                    msg.get("window"),
                    connection.user.is_admin,
                    msg.get("place"),
                    msg.get("prefix") if action == "read" else None,
                ),
                allowed,
            ),
        )

    websocket_api.async_register_command(hass, command)
    return True


async def async_setup_entry(hass, entry):
    from homeassistant.helpers import device_registry as dr
    from homeassistant.helpers.aiohttp_client import async_get_clientsession
    from homeassistant.helpers.dispatcher import async_dispatcher_send
    from homeassistant.helpers.event import async_track_time_interval

    store = HistoryStore(hass, DOMAIN + "." + entry.entry_id)
    client = Client(async_get_clientsession(hass), hass.async_add_executor_job)
    rt = Watch(
        hass, entry, client, store, await store.async_load() or {}, int(time()), async_dispatcher_send
    )
    entry.runtime_data = hass.data[DOMAIN] = rt
    registry = dr.async_get(hass)
    for device in dr.async_entries_for_config_entry(registry, entry.entry_id):
        ids = {value for domain, value in device.identifiers if domain == DOMAIN}
        if ids and not ids.intersection(rt.places) and device.config_entries == {entry.entry_id}:
            registry.async_remove_device(device.id)
    await hass.config_entries.async_forward_entry_setups(
        entry, ["sensor", "binary_sensor", "switch", "number", "select", "button", "event"]
    )
    from homeassistant.core import callback
    from homeassistant.helpers import issue_registry as ir
    from homeassistant.helpers.dispatcher import async_dispatcher_connect

    @callback
    def report():
        for kind, issue in (
            ("history_integrity", bool(rt.gaps or rt.truncated)),
            ("source_outage", any(x.get("errors", 0) >= 3 for x in rt.health.values())),
        ):
            identity = f"{entry.entry_id}_{kind}"
            if issue:
                ir.async_create_issue(
                    hass,
                    DOMAIN,
                    identity,
                    is_fixable=False,
                    severity=ir.IssueSeverity.WARNING,
                    translation_key=kind,
                )
            else:
                ir.async_delete_issue(hass, DOMAIN, identity)

    entry.async_on_unload(async_dispatcher_connect(hass, DOMAIN + "_update", report))
    report()
    from .feedback19 import install
    from .household import attach

    install(hass, entry, rt)
    attach(hass, entry, rt)
    entry.async_on_unload(hass.bus.async_listen("mobile_app_notification_action", rt.phone_action))
    entry.async_on_unload(async_track_time_interval(hass, rt.tick, timedelta(minutes=5)))
    entry.async_create_background_task(hass, rt.tick(), NAME + " refresh")
    return True


async def async_unload_entry(hass, entry):
    if not await hass.config_entries.async_unload_platforms(
        entry, ["sensor", "binary_sensor", "switch", "number", "select", "button", "event"]
    ):
        return False
    rt = hass.data.pop(DOMAIN)
    rt.closed = True
    if retry := getattr(rt, "detector_retry", None):
        retry.cancel()
    async with rt.lock:
        await rt.save()
    return True


async def async_remove_entry(hass, entry):
    from homeassistant.helpers import issue_registry as ir

    for kind in ("history_integrity", "source_outage"):
        ir.async_delete_issue(hass, DOMAIN, f"{entry.entry_id}_{kind}")
    await HistoryStore(hass, DOMAIN + "." + entry.entry_id).async_remove()
