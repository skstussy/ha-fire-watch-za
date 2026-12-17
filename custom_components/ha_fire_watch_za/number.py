"""Fire Watch ZA number platform."""

from homeassistant.components.number import NumberEntity

from .controls import Control


async def async_setup_entry(hass, entry, async_add_entities):
    rt = entry.runtime_data
    async_add_entities(
        [
            WatchControl(rt, key, field)
            for key in rt.places
            for field in ["threshold", "radius", "cooldown"]
        ]
    )


class WatchControl(Control, NumberEntity):
    def __init__(self, rt, key, field):
        super().__init__(rt, key, field)
        lo, hi, unit = {
            "threshold": (1, 500, "µg/m³"),
            "radius": (1, 150, "km"),
            "cooldown": (10, 720, "min"),
        }[field]
        self._attr_native_min_value = lo
        self._attr_native_max_value = hi
        self._attr_native_step = 1
        self._attr_native_unit_of_measurement = unit

    @property
    def native_value(self):
        return self.place_data[self.field]

    async def async_set_native_value(self, value):
        await self.change(value)
