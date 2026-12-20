"""Private PM2.5 comparisons. Context only, independent of all alarm decisions."""

from statistics import median

from .const import DAY

HOUR = 3600


def accumulate(data, stamp, value):
    """Keep one sum and count per observed hour. Never backfill across gaps."""
    rows = data.setdefault("hours21", [])
    hour = stamp // HOUR * HOUR
    if rows and hour < rows[-1][0]:
        return
    if not rows or hour != rows[-1][0]:
        rows.append([hour, 0.0, 0])
    rows[-1][1] += value
    rows[-1][2] += 1
    del rows[:-169]


def trim(data, now, days):
    if "hours21" in data:
        cutoff = now - min(7, days) * DAY
        data["hours21"] = [r for r in data["hours21"] if cutoff <= r[0] <= now][-169:]


def baseline(data, now):
    """Use completed hours only. Weight observed hours equally."""
    end = now // HOUR * HOUR
    rows = [r for r in data.get("hours21", []) if now - 7 * DAY <= r[0] < end and r[2] > 0]
    days = len({(r[0] + 7200) // DAY for r in rows})
    typical = round(median(r[1] / r[2] for r in rows), 1) if days >= 3 and len(rows) >= 24 else None
    return dict(hours=len(rows), days=days, typical=typical)


def evidence(data, now, limit):
    """Return overlap only when separate outdoor and aligned evidence was retained."""
    if not data.get("verified") or not data.get("active"):
        return "none"
    if (
        data.get("interrupted")
        or not data.get("fresh")
        or not 0 <= now - data.get("last", 0) <= data.get("gap", 0)
    ):
        return "gap"
    if data.get("return"):
        return "easing"
    rows = [
        r
        for r in data.get("trace", [])
        if max(now - HOUR, data["active"]) <= r[0] <= now and r[2] <= now
    ]
    if not rows or rows[-1][0] != data["last"] or rows[-1][1] < limit:
        return "unknown"
    paired = [
        r
        for r in rows
        if r[1] >= limit
        and r[6] is not None
        and r[6] >= limit
        and r[3]
        and r[7]
        and len(r) > 8
        and r[8] is not None
        and abs(r[8] - r[0]) <= 300
    ]
    if (
        len({r[8] for r in paired}) >= 2
        and paired[-1][0] == data["last"]
        and paired[-1][0] - paired[0][0] >= 300
    ):
        return "overlap"
    return "unknown"


def consistency(data, now, minutes):
    """Percentage of expected intervals with reports in the last six hours."""
    width = max(5, min(15, minutes)) * 60
    rows = [r for r in data.get("trace", []) if now - 6 * HOUR < r[0] <= now and r[2] <= now]
    if not rows:
        return None
    first = max(now - 6 * HOUR, data.get("since21", rows[0][0]))
    bins = (now - first) // width
    if bins < 6:
        return None
    seen = {(now - r[0]) // width for r in rows if 0 <= now - r[0] < bins * width}
    return dict(percent=round(100 * len(seen) / bins), count=len(seen), expected=bins)


def summary(data, p, now):
    return dict(
        baseline=baseline(data, now),
        coverage=consistency(data, now, p.get("cadence20", 5)),
        evidence=evidence(data, now, p.get("indoor_limit", 35)),
    )


def payload(data, p, now):
    """Expose summaries only on the existing admin-only air endpoint."""
    return {
        **{k: v for k, v in data.items() if k not in ("hours21", "since21")},
        "review21": summary(data, p, now),
    }


def monitor_channels(hass, states, now):
    """Discover fresh channels only from HA. Never use an entity label to infer particle type."""
    from .air20 import context
    from .analytics import measurement

    channels = {}
    for state in states:
        eid = state.entity_id
        role = state.attributes.get("device_class")
        if role in ("pm25", "pm10"):
            if measurement(state, now, role):
                channels[eid] = "indoor_pm" if role == "pm25" else "pm10_in"
            continue
        if role not in (
            "temperature",
            "humidity",
            "carbon_monoxide",
            "carbon_dioxide",
            "volatile_organic_compounds",
            "volatile_organic_compounds_parts",
            "formaldehyde",
            None,
        ):
            continue
        if role is None and not any(
            token in (eid + " " + str(state.attributes.get("friendly_name", ""))).lower()
            for token in ("hcho", "formaldehyde")
        ):
            continue
        for key in ("hcho20", "temp20", "humidity20", "co20", "co2_20", "tvoc20"):
            if context(hass, {key: eid}, now).get(key):
                channels[eid] = key
                break
    return channels


def suggestions(primary, channels, devices, existing):
    """Keep unambiguous channels on the chosen HA device. No sibling guesses by name."""
    if channels.get(primary) != "indoor_pm":
        return {}
    result = {"indoor_pm": primary}
    device = devices.get(primary)
    if device:
        grouped = {}
        for eid, key in channels.items():
            if devices.get(eid) == device and key != "indoor_pm":
                grouped.setdefault(key, []).append(eid)
        for key, values in grouped.items():
            if len(values) == 1 and not existing.get(key) and values[0] not in existing.values():
                result[key] = values[0]
    return result
