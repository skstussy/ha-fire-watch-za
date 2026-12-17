"""Small state values only. Observations stay outside Recorder."""

from homeassistant.components.sensor import SensorEntity
from homeassistant.core import callback
from homeassistant.helpers.dispatcher import async_dispatcher_connect

from .const import DOMAIN, NAME, VERSION

METRICS = {
    "group_count": ("Observation groups 24 h", None, "map-marker-multiple"),
    "age": ("Nearest observation age", "min", "clock-outline"),
    "lag": ("Nearest observation receipt delay", "min", "timer-outline"),
    "frp": ("Peak fire radiative power 24 h", "MW", "fire"),
    "six": ("Heat observations six hours", None, "satellite-variant"),
    "remaining": ("Forecast coverage remaining", "min", "calendar-clock"),
    "trend": ("Household PM2.5 trend", None, "chart-line"),
    "checked": ("Last satellite check", None, "satellite"),
    "next_window": ("Next wind alignment", None, "weather-windy"),
    "duration": ("Wind alignment duration", "min", "timer-outline"),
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
        if (
            rt.options["forecast"]
            or key
            in (
                "group_count",
                "age",
                "lag",
                "frp",
                "six",
                "checked",
                "count",
                "distance",
                "bearing",
                "status",
                "trend",
            )
        )
        and (key != "trend" or rt.places[p].get("local_pm"))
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
        if key in ("checked", "next_window"):
            self._attr_device_class = "timestamp"
        self._attr_icon = "mdi:" + icon
        self._attr_native_unit_of_measurement = unit

    async def async_added_to_hass(self):
        self.async_on_remove(async_dispatcher_connect(self.hass, DOMAIN + "_update", self.update_watch))

    @callback
    def update_watch(self):
        self.async_write_ha_state()

    @property
    def native_value(self):
        from datetime import UTC, datetime

        s = self.rt.snap.get(self.place, {})
        if self.key in ("next_window", "duration", "checked"):
            w = next(iter(s.get("windows", [])), {})
            if self.key == "duration":
                return (w["end"] - w["start"]) // 60 if w else None
            stamp = s.get("checked") if self.key == "checked" else w.get("start")
            return datetime.fromtimestamp(stamp, UTC) if stamp else None
        if self.key == "status":
            if self.place not in self.rt.snap:
                return "starting"
            return "degraded" if self.rt.states[self.place].get("failed") else "current"
        value = self.rt.snap.get(self.place, {}).get(self.key)
        if self.key == "possible" and value is not None:
            return "possible" if value else "no alignment"
        return value
