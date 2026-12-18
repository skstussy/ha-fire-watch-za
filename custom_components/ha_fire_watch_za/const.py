"""Fire Watch ZA shared settings."""

DOMAIN = "ha_fire_watch_za"
VERSION = "0.7.1"
NAME = "Fire Watch ZA"
DAY = 86400
SENSORS = {
    "N20": "noaa-20-viirs-c2/csv/J1_VIIRS_C2",
    "N21": "noaa-21-viirs-c2/csv/J2_VIIRS_C2",
    "MODIS": "modis-c6.1/csv/MODIS_C6_1",
}
INTERVALS = {"firms": 60, "weather": 180, "air": 720}
ADVANCED = [
    "shallow",
    "veer",
    "ventilation",
    "later_alignment",
    "pm_error",
    "wind_error",
    "sustained",
    "clearing",
    "room_gap",
    "unusual_time",
    "earlier",
    "extended",
    "corroborated",
    "case_created",
    "case_updated",
    "pm_split",
    "purifier_drop",
    "source_change",
    "test_due",
    "aligned_rise",
    "multilevel",
    "aloft",
    "stronger",
    "ended",
    "pass_seen",
    "returned",
    "power_jump",
    "buffer",
    "multiple",
    "indoor_rise",
    "coarse",
    "dry_period",
    "degraded",
    "integrity",
    "recovered",
]
EVENTS = (
    *ADVANCED,
    "delivery_failed",
    "rule_match",
    "station_lost",
    "divergence",
    "alignment",
    "rising",
    "area",
    "approaching",
    "detection",
    "smoke",
    "particles",
    "stale",
    "restored",
    "local",
    "closer",
    "repeat",
    "shift",
    "window",
    "zone",
    "property",
    "weather_watch",
    "indoor",
    "ack",
    "overdue",
    "briefing",
)
FIELDS = {
    "temperature": "temperature_2m",
    "humidity": "relative_humidity_2m",
    "wind": "wind_speed_10m",
    "direction": "wind_direction_10m",
    "gust": "wind_gusts_10m",
    "rain": "rain",
    "pm": "pm2_5",
}

EXTRA = {
    "wind80": "wind_speed_80m",
    "dir80": "wind_direction_80m",
    "wind180": "wind_speed_180m",
    "dir180": "wind_direction_180m",
    "pbl": "boundary_layer_height",
    "soil": "soil_moisture_0_to_1cm",
    "et": "et0_fao_evapotranspiration",
    "pm10": "pm10",
    "dust": "dust",
    "aod": "aerosol_optical_depth",
}
AIR = {"pm", "pm10", "dust", "aod"}
PARTICLES = ("pm10_out", "pm10_in", "room2", "room3")
