"""Diagnostics exclude coordinates, notification services and observation rows."""


async def async_get_config_entry_diagnostics(hass, entry):
    rt = entry.runtime_data
    return {
        "locations": len(rt.places),
        "records": len(rt.rows),
        "health": rt.health,
        "limited": rt.truncated,
        "notification_error": rt.notification_error,
    }
