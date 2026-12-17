"""Small state values only. Observations stay outside Recorder."""

from homeassistant.components.sensor import SensorEntity
from homeassistant.core import callback
from homeassistant.helpers.dispatcher import async_dispatcher_connect

from .const import DOMAIN, NAME, VERSION

METRICS = {
    "count": ("Heat observations 24 h", None, "radar"),
    "distance": ("Nearest heat detection", "km", "map-marker-distance"),
    "bearing": ("Heat direction", None, "compass"),
    "temperature": ("Forecast temperature", "°C", "thermometer"),
    "humidity": ("Forecast humidity", "%", "water-percent"),
    "rain": ("Forecast hourly rain", "mm", "weather-pouring"),
    "wind": ("Wind speed", "km/h", "weather-windy"),
    "direction": ("Wind from", "°", "compass-outline"),
    "gust": ("Wind gusts", "km/h", "windsock"),
    "pm": ("Regional PM2.5", "µg/m³", "blur"),
    "peak": ("Peak PM2.5 next six hours", "µg/m³", "chart-line"),
    "possible": ("Possible smoke", None, "weather-hazy"),
    "status": ("Source health", None, "cloud-check"),
}


async def async_setup_entry(hass, entry, async_add_entities):
    rt = entry.runtime_data
    rt.entities = [
        Metric(rt, p, key)
        for p in rt.places.values()
        for key in METRICS
        if rt.options["forecast"] or key in ("count", "distance", "bearing", "status")
    ]
    async_add_entities(rt.entities)


class Metric(SensorEntity):
    _attr_has_entity_name = True
    _attr_should_poll = False

    def __init__(self, rt, p, key):
        self.rt, self.key, self.place = rt, key, p["id"]
        title, unit, icon = METRICS[key]
        self._attr_unique_id = f"{self.place}_{key}"
        self._attr_device_info = {
            "identifiers": {(DOMAIN, self.place)},
            "name": NAME + " " + p["name"],
            "manufacturer": "skstussy",
            "model": NAME,
            "sw_version": VERSION,
        }
        self._attr_name = title
        self._attr_icon = "mdi:" + icon
        self._attr_native_unit_of_measurement = unit

    async def async_added_to_hass(self):
        self.async_on_remove(async_dispatcher_connect(self.hass, DOMAIN + "_update", self.update_watch))

    @callback
    def update_watch(self):
        self.async_write_ha_state()

    @property
    def native_value(self):
        if self.key == "status":
            if self.place not in self.rt.snap:
                return "starting"
            return "degraded" if self.rt.states[self.place].get("failed") else "current"
        value = self.rt.snap.get(self.place, {}).get(self.key)
        if self.key == "possible" and value is not None:
            return "possible" if value else "no alignment"
        return value
