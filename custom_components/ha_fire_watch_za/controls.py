"""Shared identifiers and state refresh for native controls."""

from homeassistant.core import callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.dispatcher import async_dispatcher_connect

from .const import DOMAIN


class Control:
    _attr_has_entity_name = True
    _attr_should_poll = False

    def __init__(self, rt, key, field):
        super().__init__()
        self.rt, self.place, self.field = rt, key, field
        self._attr_unique_id = f"{key}_control_{field}"
        self._attr_translation_key = field
        self._attr_device_info = {"identifiers": {(DOMAIN, key)}}

    @property
    def place_data(self):
        return self.rt.places[self.place]

    async def async_added_to_hass(self):
        await super().async_added_to_hass()
        self.async_on_remove(async_dispatcher_connect(self.hass, DOMAIN + "_update", self.sync_state))

    @callback
    def sync_state(self):
        self.async_write_ha_state()

    async def change(self, value, field=None):
        try:
            await self.rt.control(self.place, field or self.field, value)
        except ValueError as err:
            raise HomeAssistantError("Check radius, saved polygons and distance rings.") from err
