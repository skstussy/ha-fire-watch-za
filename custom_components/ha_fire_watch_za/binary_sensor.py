"""Per-location Home Assistant binary sensors with explicit unknown states."""

from homeassistant.components.binary_sensor import BinarySensorEntity
from homeassistant.core import callback
from homeassistant.helpers.dispatcher import async_dispatcher_connect

from .const import DOMAIN, NAME, VERSION

LABELS = {
    "heat": "Nearby satellite heat",
    "smoke": "Possible smoke alignment",
    "local": "Household PM2.5 elevated",
    "degraded": "Coverage degraded",
    "wind": "Wind aligned now",
}


async def async_setup_entry(hass, entry, async_add_entities):
    rt = entry.runtime_data
    async_add_entities(
        [
            Signal(rt, k, key)
            for k, p in rt.places.items()
            for key in LABELS
            if (rt.options["forecast"] or key not in ("smoke", "wind"))
            and (key != "local" or p.get("local_pm"))
        ]
    )


class Signal(BinarySensorEntity):
    _attr_has_entity_name = True
    _attr_should_poll = False

    def __init__(self, rt, place, key):
        self.rt, self.place, self.key = rt, place, key
        self._attr_unique_id = f"{place}_{key}"
        self._attr_name = LABELS[key]
        self._attr_device_info = {
            "identifiers": {(DOMAIN, place)},
            "name": NAME + " " + rt.places[place]["name"],
            "manufacturer": "skstussy",
            "model": NAME,
            "sw_version": VERSION,
        }

    async def async_added_to_hass(self):
        self.async_on_remove(async_dispatcher_connect(self.hass, DOMAIN + "_update", self.refresh))

    @callback
    def refresh(self):
        self.async_write_ha_state()

    @property
    def is_on(self):
        s = self.rt.snap.get(self.place)
        if not s:
            return None
        if self.key == "heat":
            return bool(s["count"]) if s["count"] is not None else None
        if self.key == "smoke":
            return s["possible"]
        if self.key == "local":
            return (
                s["local"] >= self.rt.places[self.place].get("local_threshold", 35)
                if s["local"] is not None
                else None
            )
        if self.key == "wind":
            if s["possible"] is None or not s["hours"]:
                return None
            return any(w["start"] == s["hours"][0]["time"] for w in s["windows"])
        return bool(s["failed"])
