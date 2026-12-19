"""Native visual automation triggers."""

import probatio as vol
from homeassistant.core import callback
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.trigger import Trigger

from .const import DOMAIN, EVENTS


class WatchTrigger(Trigger):
    def __init__(self, hass, config):
        super().__init__(hass, config)
        self._config = config

    @classmethod
    async def async_validate_config(cls, hass, config):
        return vol.Schema(
            {
                vol.Required("options", default=dict): {
                    vol.Optional(k): str for k in ("place", "room", "detector", "entity")
                }
            }
        )(config)

    async def async_attach_runner(self, run_action, did_not_trigger=None):
        @callback
        def fire(event, place, reason, room=None, detector=None, entity=None):
            options = self._config.options or {}
            if any(
                options.get(k) and options[k].casefold() != (v or "").casefold()
                for k, v in (("room", room), ("detector", detector), ("entity", entity))
            ):
                return
            name = (self._config.options or {}).get("place")
            if event == self._config.key.removeprefix(DOMAIN + ".") and (
                not name or name.casefold() == place.casefold()
            ):
                values = {"place": place, "reason": reason, "kind": event}
                if detector:
                    values.update(room=room, detector=detector, entity=entity)
                run_action(values, reason)

        suffix = "_household" if self._config.key.startswith(DOMAIN + ".detector_") else "_event"
        return async_dispatcher_connect(self._hass, DOMAIN + suffix, fire)


async def async_get_triggers(hass):
    return dict.fromkeys(EVENTS, WatchTrigger)
