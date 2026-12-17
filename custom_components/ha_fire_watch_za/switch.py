"""Fire Watch ZA switch platform."""

from homeassistant.components.switch import SwitchEntity

from .controls import Control


async def async_setup_entry(hass, entry, async_add_entities):
    rt = entry.runtime_data
    async_add_entities(
        [
            WatchControl(rt, key, field)
            for key in rt.places
            for field in ["push_enabled", "smoke_enabled", "brief", "evening", "shared_ack"]
        ]
    )


class WatchControl(Control, SwitchEntity):
    @property
    def is_on(self):
        return self.place_data.get(self.field, self.field in ("push_enabled", "smoke_enabled"))

    async def async_turn_on(self, **kwargs):
        await self.change(True)

    async def async_turn_off(self, **kwargs):
        await self.change(False)
