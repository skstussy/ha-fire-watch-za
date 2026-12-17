"""Per-location Home Assistant binary sensors with explicit unknown states."""

from homeassistant.components.binary_sensor import BinarySensorEntity
from homeassistant.core import callback
from homeassistant.helpers.dispatcher import async_dispatcher_connect

from .const import DOMAIN, NAME, SENSORS, VERSION
from .intelligence import heat_state

LABELS = {
    "weather_watch": "Personal fire weather watch",
    "indoor": "Indoor PM2.5 elevated",
    "property": "Heat inside property",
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
            if (rt.options["forecast"] or key not in ("smoke", "wind", "weather_watch"))
            and (key != "indoor" or p.get("indoor_pm"))
            and (key != "local" or p.get("local_pm"))
        ]
    )


class Signal(BinarySensorEntity):
    _attr_has_entity_name = True
    _attr_should_poll = False

    def __init__(self, rt, place, key):
        self.rt, self.place, self.key = rt, place, key
        self._attr_unique_id = f"{place}_{key}"
        self._attr_translation_key = key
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
            return heat_state(s)
        if self.key == "weather_watch":
            return s.get("fire_weather")
        if self.key == "indoor":
            return (
                s["indoor"] >= self.rt.places[self.place].get("indoor_limit", 35)
                if s["indoor"] is not None
                else None
            )
        if self.key == "property":
            if s["property_count"]:
                return True
            return None if not s["boundary"] or set(SENSORS).intersection(s["failed"]) else False
        if self.key == "smoke":
            return s["possible"]
        if self.key == "local":
            return (
                s["local"] >= self.rt.places[self.place].get("local_threshold", 35)
                if s["local"] is not None
                else None
            )
        if self.key == "wind":
            if s["hours"] and s["hours"][0]["time"] in s["matching_hours"]:
                return True
            return (
                False
                if s["wind_complete"]
                and s["possible"] is not None
                and not set(SENSORS).intersection(s["failed"])
                else None
            )
        return bool(s["failed"] or s.get("missing_fields"))
