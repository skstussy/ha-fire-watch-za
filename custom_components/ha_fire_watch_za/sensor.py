"""Small state values only. Observations stay outside Recorder."""

from homeassistant.components.sensor import SensorEntity
from homeassistant.core import callback
from homeassistant.helpers.dispatcher import async_dispatcher_connect

from .const import DOMAIN, NAME, VERSION

REVIEW = {
    "start14": ("Supported alignment start", None, "clock-outline"),
    "length14": ("Supported alignment duration", "min", "timer-outline"),
    "stable14": ("Wind forecast stability", "%", "weather-windy"),
    "complete14": ("Smoke evidence completeness", "%", "chart-line"),
    "thermal14": ("Thermal activity change", "MW", "fire"),
    "change14": ("Investigation priority change", None, "radar"),
    "exposed14": ("Indoor elevated minutes in six hours", "min", "home"),
    "lag14": ("Indoor response lag", "min", "clock-outline"),
    "recovery14": ("Current elevated room duration", "min", "air-filter"),
    "samples14": ("Verification samples", None, "chart-line"),
    "provider14": ("Provider check success over seven days", "%", "server"),
    "archive14": ("Historical coverage over 24 hours", "%", "clock-outline"),
    "window_left": ("Supported overlap remaining", "min", "timer-outline"),
    "source_range": ("Nearest wind-supported observation", "km", "radar"),
    "wind_agreement": ("Wind level agreement", "%", "weather-windy"),
    "wind_spread": ("Usable wind direction spread", "°", "compass"),
    "reversal_time": ("Next surface reversal", None, "clock-outline"),
    "paired_ratio": ("Paired indoor to outdoor PM2.5", None, "home"),
    "recovery_minutes": ("Completed room recovery median", "min", "air-filter"),
    "activity_delta": ("Comparable peak thermal power change", "MW", "fire"),
    "evidence_count": ("Leading case instrument agreement", None, "satellite-variant"),
    "oldest_gap": ("Oldest observation gap", "min", "clock-alert"),
    "verification_coverage": ("Particle forecast pairing coverage", "%", "chart-line"),
    "processing_ms": ("Property evaluation time", "ms", "timer-outline"),
    "joint_pixels": ("Pixels with overlapping wind and PM2.5", None, "weather-windy"),
    "joint_minutes": ("Minutes until first overlap", "min", "clock-outline"),
    "room_difference": ("Highest indoor minus outdoor PM2.5", "µg/m³", "home"),
    "observation_gaps": ("Cases without observations for six hours", None, "clock-alert"),
    "delayed_batches": ("Delayed passes in last day", None, "satellite-variant"),
    "held_reviews": ("Sustained priority reviews", None, "timer"),
    "reversal": ("Surface reversals in six hours", None, "weather-windy"),
    "upper_flip": ("Upper wind reversals in six hours", None, "weather-windy"),
    "support_pairs": ("Supported hour pairs", None, "weather-windy"),
    "supported_pixels": ("Supported source pixels", None, "radar"),
    "conflicted_pixels": ("Conflicting source pixels", None, "radar"),
    "level_coverage": ("Six hour wind profile coverage", "%", "chart-line"),
    "pm_delta": ("Forecast particle rise over six hours", "µg/m³", "chart-line"),
    "night_count": ("Nighttime detections in six hours", None, "weather-night"),
    "lead_power": ("Leading pass peak power", "MW", "fire"),
    "power_ratio": ("Comparable peak power ratio", None, "chart-line"),
    "pass_high": ("High confidence pixels in leading pass", None, "radar"),
    "anomaly_count": ("Unusual recurring cells", None, "map-marker"),
    "review_gap": ("Investigations with pass gaps", None, "clock-outline"),
    "rooms_high": ("Rooms above limit", None, "home"),
    "rooms_live": ("Reporting rooms", None, "home"),
    "rooms_missing": ("Unavailable room readings", None, "home"),
    "room_max": ("Highest room particle level", "µg/m³", "home"),
    "room_min": ("Lowest room particle level", "µg/m³", "home"),
    "room_mean": ("Mean room particle level", "µg/m³", "home"),
    "humidity_mae": ("Mean humidity error", "%", "water-percent"),
    "direction_pairs": ("Direction comparison samples", None, "compass"),
    "skill_coverage": ("Direction comparison coverage over one week", "%", "chart-line"),
    "heat_delta": ("Comparable pixel count change", None, "radar"),
    "next_turn": ("Minutes to surface reversal", "min", "clock-outline"),
    "watch_distance": ("Nearest followed investigation", "km", "map-marker"),
    "open_reviews": ("Investigations under review", None, "flag-outline"),
    "pending_reviews": ("Reviews awaiting acknowledgement", None, "bell"),
    "case_age": ("Leading investigation age", "min", "clock-outline"),
    "pass_total": ("Leading investigation passes", None, "satellite"),
    "span_km": ("Latest observed pixel span", "km", "map-marker-distance"),
    "distance_change": ("Nearest observation change", "km", "map-marker-distance"),
    "remaining_overlap": ("Remaining overlap", "min", "timer-outline"),
    "indoor_episodes": ("Indoor rises in six hours", None, "home"),
    "local_episodes": ("Outdoor rises in six hours", None, "weather-hazy"),
    "avg_recovery": ("Mean completed indoor episode", "min", "clock-outline"),
    "cleaner_change": ("Particle change during purifier operation", "µg/m³", "air-purifier"),
    "room_range": ("Room particle range", "µg/m³", "home"),
    "direction_mae": ("Mean absolute wind direction error", "°", "compass"),
    "speed_mae": ("Mean absolute wind speed error", "km/h", "weather-windy"),
    "temp_mae": ("Mean absolute temperature error", "°C", "thermometer"),
    "pm_bias": ("Local particle forecast bias", "µg/m³", "chart-line"),
    "storage_free": ("Observation capacity remaining", "%", "database"),
    "provider_percent": ("Successful checks in 24 hours", "%", "cloud-check"),
    "disagreement_angle": ("Maximum current directional shear", "°", "compass"),
    "priority_total": ("Priority groups", None, "radar"),
    "relevance": ("Property review priority", None, "flag-outline"),
    "relevant_count": ("Relevant investigations", None, "radar"),
    "relevant_km": ("Nearest relevant observation", "km", "map-marker-distance"),
    "pixel_change": ("Comparable pixel trend", None, "chart-line"),
    "instrument_count": ("Instruments on leading investigation", None, "satellite"),
    "latest_delay": ("Latest observation lag", "min", "clock-outline"),
    "wind_now": ("Current wind evidence", None, "weather-windy"),
    "coincidence_at": ("Next wind and particle overlap", None, "clock-outline"),
    "coincidence_length": ("Overlap duration", "min", "timer-outline"),
    "turn_max": ("Maximum hourly wind turn", "°", "compass"),
    "air_ratio": ("Indoor to outdoor particle ratio", None, "home"),
    "air_recovery": ("Last indoor elevation duration", "min", "timer-outline"),
    "verification_count": ("Verified forecast pairs", None, "chart-line"),
    "history_percent": ("Hourly monitoring coverage", "%", "calendar-clock"),
    "growth_rate": ("Observation growth per day", "MB/d", "database"),
}
METRICS = {
    **REVIEW,
    "support_grade": ("Smoke evidence", None, "weather-hazy"),
    "source_count": ("Aligned observations", None, "radar"),
    "next_match": ("Next supported alignment", None, "clock-outline"),
    "match_minutes": ("Aligned minutes in six hours", "min", "timer-outline"),
    "ventilation": ("Ventilation indicator", "m²/s", "weather-windy"),
    "indoor_minutes": ("Indoor elevation duration", "min", "home"),
    "pm_error_trend": ("Outdoor PM2.5 error trend", None, "chart-line"),
    "case_total": ("Investigations", None, "folder"),
    "wind_coverage": ("Wind forecast coverage", "%", "cloud-check"),
    "notify_health": ("Notification health", None, "bell"),
    "monitor_health": ("Monitoring health", None, "heart-pulse"),
    "indoor": ("Indoor PM2.5", "µg/m³", "home"),
    "local": ("Outdoor PM2.5", "µg/m³", "weather-hazy"),
    "max_gust": ("Maximum forecast gust today", "km/h", "weather-windy"),
    "min_humidity": ("Minimum forecast humidity today", "%", "water-percent"),
    "rain24": ("Model rain last day", "mm", "weather-rainy"),
    "rain7": ("Model rain last week", "mm", "weather-rainy"),
    "dry_days": ("Consecutive dry days up to seven", "d", "weather-sunny"),
    "boundary_km": ("Heat distance to property", "km", "map-marker-distance"),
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
                "observation_gaps",
                "delayed_batches",
                "room_difference",
                "relevant_count",
                "latest_delay",
                "instrument_count",
                "history_percent",
                "growth_rate",
                "relevant_km",
                "pixel_change",
                "relevance",
                "case_total",
                "notify_health",
                "monitor_health",
                "indoor_minutes",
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
                "indoor",
                "local",
                "boundary_km",
            )
        )
        and (key not in ("trend", "local") or p.get("local_pm"))
        and (key not in ("indoor", "indoor_minutes") or p.get("indoor_pm"))
    ]
    async_add_entities(rt.entities)


class Metric(SensorEntity):
    _attr_has_entity_name = True
    _attr_should_poll = False

    def __init__(self, rt, p, key):
        self.rt, self.key, self.place = rt, key, p["id"]
        _, unit, icon = METRICS[key]
        self._attr_unique_id = f"{self.place}_{key}"
        self._attr_device_info = {
            "identifiers": {(DOMAIN, self.place)},
            "name": NAME + " " + p["name"],
            "manufacturer": "skstussy",
            "model": NAME,
            "sw_version": VERSION,
        }
        self._attr_translation_key = key
        if key in REVIEW:
            self._attr_entity_registry_enabled_default = False
        if key in (
            "checked",
            "next_window",
            "next_match",
            "coincidence_at",
            "reversal_time",
            "start14",
        ):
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
        if self.key in ("coincidence_at", "reversal_time", "start14"):
            return datetime.fromtimestamp(s[self.key], UTC) if s.get(self.key) else None
        if self.key == "next_match":
            return datetime.fromtimestamp(s["next_match"], UTC) if s.get("next_match") else None
        if self.key in ("next_window", "duration", "checked"):
            w = next(iter(s.get("windows", [])), {})
            if self.key == "duration":
                return (w["end"] - w["start"]) // 60 if w else None
            stamp = s.get("checked") if self.key == "checked" else w.get("start")
            return datetime.fromtimestamp(stamp, UTC) if stamp else None
        if self.key == "status":
            if self.place not in self.rt.snap:
                return "starting"
            return "degraded" if s.get("failed") or s.get("missing_fields") else "current"
        value = self.rt.snap.get(self.place, {}).get(self.key)
        if self.key == "possible" and value is not None:
            return "possible" if value else "no alignment"
        return value
