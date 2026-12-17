"""Fire Watch ZA shared settings."""

DOMAIN = "ha_fire_watch_za"
VERSION = "0.4.1"
NAME = "Fire Watch ZA"
DAY = 86400
SENSORS = {
    "N20": "noaa-20-viirs-c2/csv/J1_VIIRS_C2",
    "N21": "noaa-21-viirs-c2/csv/J2_VIIRS_C2",
    "MODIS": "modis-c6.1/csv/MODIS_C6_1",
}
INTERVALS = {"firms": 60, "weather": 180, "air": 720}
EVENTS = (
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
