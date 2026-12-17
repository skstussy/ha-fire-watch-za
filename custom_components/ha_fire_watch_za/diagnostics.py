"""Diagnostics exclude coordinates, notification services and observation rows."""


async def async_get_config_entry_diagnostics(hass, entry):
    rt = entry.runtime_data
    return {
        "locations": len(rt.places),
        "records": len(rt.rows),
        "observation_bytes": sum(v[1] for v in getattr(rt.store, "index", {}).values()),
        "observation_files": len(getattr(rt.store, "index", {})),
        "health": {
            k: {field: value for field, value in h.items() if field not in ("valid_by_place", "etag")}
            for k, h in rt.health.items()
        },
        "checks": {k: sum(r[1] == k for r in rt.coverage) for k in rt.health},
        "failed_checks": {k: sum(r[1] == k and not r[2] for r in rt.coverage) for k in rt.health},
        "retention_days": rt.days,
        "event_count": len(rt.audit),
        "limited": rt.truncated,
        "history_gaps": len(rt.gaps),
        "decision_records": len(rt.journal),
        "hours_archived": sum(map(len, rt.archive.values())),
        "stations_missing": sum(len(s.get("station_missing", [])) for s in rt.snap.values()),
        "notification_error": rt.notification_error,
    }
