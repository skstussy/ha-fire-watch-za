"""Fire Watch ZA select platform."""

from homeassistant.components.select import SelectEntity

from .controls import Control


async def async_setup_entry(hass, entry, async_add_entities):
    rt = entry.runtime_data
    async_add_entities(
        [WatchControl(rt, key, field) for key in rt.places for field in ["sensitivity", "profile"]]
    )


class WatchControl(Control, SelectEntity):
    @property
    def options(self):
        return (
            ["standard", "include_low"]
            if self.field == "sensitivity"
            else ["all", "zones_smoke", "off"]
        )

    @property
    def current_option(self):
        if self.field == "profile":
            return self.place_data.get("profile", "all")
        return "include_low" if self.place_data.get("low") else "standard"

    async def async_select_option(self, option):
        if self.field == "profile":
            await self.change(option)
        else:
            await self.change(option == "include_low", "low")
