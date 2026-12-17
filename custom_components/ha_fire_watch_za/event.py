"""Fire Watch ZA event platform."""

from typing import ClassVar

from homeassistant.components.event import EventEntity
from homeassistant.core import callback
from homeassistant.helpers.dispatcher import async_dispatcher_connect

from .const import DOMAIN, EVENTS
from .controls import Control


async def async_setup_entry(hass, entry, async_add_entities):
    rt = entry.runtime_data
    async_add_entities([WatchControl(rt, key, field) for key in rt.places for field in ["monitoring"]])


class WatchControl(Control, EventEntity):
    _attr_event_types: ClassVar = list(EVENTS)

    async def async_added_to_hass(self):
        await super().async_added_to_hass()

        @callback
        def receive(kind, place, reason):
            if self.place_data["name"] == place and kind in EVENTS:
                self._trigger_event(kind, {"reason": reason})
                self.async_write_ha_state()

        self.async_on_remove(async_dispatcher_connect(self.hass, DOMAIN + "_event", receive))
