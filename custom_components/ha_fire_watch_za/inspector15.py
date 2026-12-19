"""Read-only routing evidence, sensor readiness and network-free drills."""

from types import SimpleNamespace

from . import flows14
from .analytics import CHANNELS, conflicts, measurement
from .const import DAY, SENSORS
from .model import merge, nearby


def readiness(hass, p, t):
    result = {}
    for k in CHANNELS:
        if not p.get(k):
            result[k] = ["unset", None, None]
            continue
        entity = hass.states.get(p[k])
        role = "pm10" if k.startswith("pm10") else "pm25"
        if k in conflicts(p):
            result[k] = ["duplicate assignment", None, None]
            continue
        reading = measurement(entity, t, role)
        if reading:
            result[k] = ["ready", *reading]
            continue
        try:
            stamp = int(entity.last_reported.timestamp())
        except ValueError, TypeError, AttributeError, OverflowError:
            stamp = None
        reason = (
            "missing"
            if entity is None or entity.state in ("unknown", "unavailable")
            else "check device class"
            if entity.attributes.get("device_class") != role
            else "invalid time"
            if stamp is None or stamp > t
            else "stale"
            if t - stamp > 1800
            else "check unit or value"
        )
        result[k] = [reason, stamp, None]
    return result


def record_poll(log, t, source, content, usable):
    d = (t + 7200) // DAY
    if str(d) not in log:
        for old in list(log):
            if not d - 29 <= int(old) <= d:
                del log[old]
    item = log.setdefault(str(d), {}).setdefault(source, [0, 0, 0, None, None, None])
    if len(item) == 6:
        # Old field 5 recorded successful responses, including stale ones.
        item.extend([None, item[5]])
        if item[1] != item[2]:
            item[5] = None
    item[6] = t
    item[0] += 1
    if content is not None:
        item[1] += 1
        item[2] += int(usable)
        item[7] = t
        if usable:
            item[5] = t
        if source in SENSORS and content:
            row = max(content, key=lambda r: r[0])
            if item[3] is None or row[0] > item[3]:
                item[3:5] = [row[0], row[7] if len(row) > 7 else None]


def inspect(w, p, t, transitions):
    key = p["id"]
    d = w.desks[key]
    s = w.snap[key]
    phones = p.get("phones", [])
    for _, stage, mode, reason, cid in transitions:
        cfg = d.get("stages14", {}).get(stage, {"targets": [], "cooldown": 60})
        routes = []
        for device, ph in enumerate(phones, 1):
            if ph not in cfg["targets"]:
                outcome = "not selected"
            elif reason not in ("matched", "cooldown"):
                outcome = reason
            else:
                outcome = w.stage_block(p, d, ph, stage, cid, t) or "eligible"
                if mode == "live" and reason == "cooldown":
                    outcome = reason
            routes.append([device, outcome])
        row = dict(
            time=t,
            stage=stage,
            mode=mode,
            result=reason,
            case=cid,
            routes=routes,
            cooldown=cfg["cooldown"],
            radius=p["radius"],
            threshold=p["threshold"],
            start=p["start"],
            end=p["end"],
            inputs={
                k: s.get(k)
                for k in (
                    *flows14.FIELDS,
                    "wind_now",
                    "window_left",
                    "failed",
                    "repeat14",
                    "wind_complete",
                )
            },
        )
        row["coverage16"] = {
            source: dict(
                usable=source not in (s.get("failed") or []),
                checked=health.get("ok"),
                due=health.get("due"),
                acquired=health.get("latest"),
                error=bool(health.get("error")),
            )
            for source, health in getattr(w, "health", {}).items()
        }
        if stage == "custom":
            row["tree"] = d.get("tree14")
            row["sites"] = {
                k: {field: v.get(field) for field in flows14.FIELDS}
                for k, v in w.snap.items()
                if k != key
            }
        d["inspect15"] = [*d.get("inspect15", []), row][-36:]


def drill():
    """Use real stage transitions and routing. No HA instance, dispatcher, services or client."""
    from .runtime import Watch

    now = 1797508800
    p = dict(
        id="demo",
        name="Demo",
        location=dict(latitude=-30, longitude=25),
        radius=25,
        threshold=35,
        alerts=["detection"],
        phones=["test_a", "test_b"],
        start="00:00",
        end="00:00",
        cooldown=60,
    )
    opts = dict(places=[p], history=True, forecast=True, firms=60, air=2880, weather=180)

    def create(data):
        return Watch(
            None, SimpleNamespace(options=opts), SimpleNamespace(blocked={}), None, data, now, None
        )

    w = create({})
    d = w.desks["demo"]
    for name in ("observe", "review", "significant", "custom"):
        if name == "custom":
            flows14.configure(
                dict(op="tree14", tree=dict(op="gte", field="local", place="demo", value=25)),
                p,
                d,
                ["demo"],
            )
        flows14.configure(
            dict(
                op="stage14",
                stage=name,
                mode="shadow" if name == "custom" else "live",
                cooldown=60,
                devices=[0, 1],
            ),
            p,
            d,
            ["demo"],
        )
    w.preferences["demo"] = {"test_b": "off"}
    result = []
    for i, title in enumerate(
        ("Baseline", "Overlapping cases", "Sensor outage", "Late pixel", "Restart")
    ):
        t = now + 300 * i
        if i == 4:
            w = create({"points": {"demo": p["location"]}, "desks": {"demo": d}})
        high = i in (1, 3, 4)
        row = [
            now - 3600 if i >= 3 else now,
            -30,
            24.9,
            "N20",
            "high",
            "N20",
            "2.0NRT",
            min(t, now + 900),
        ]
        merged, new, _ = merge([], [row] if high else [], t, 1)
        eligible = list(nearby(p, new))
        high = bool(eligible and t - eligible[0][0][0] <= 21600)
        w.rows = merged
        w.snap = {
            "demo": dict(
                ranked=[dict(id="A"), dict(id="B", count=2)] if high else [],
                relevance="review" if high else "none",
                rule_distance=round(eligible[0][1], 1) if high else None,
                repeat14=high,
                local=None if i == 2 else 45 if high else 5,
                pm=42 if high else 4,
                window_left=5 if high else 0,
                joint_windows=[],
                wind_now="supported" if high else "none",
                wind_complete=True,
                failed=[],
            )
        }
        queue = []
        w.plan14(t, queue)
        w.warm14 = True
        result.append(
            dict(
                name=title,
                queue=len(queue),
                lag=(row[7] - row[0]) // 60 if i == 3 else None,
                rows=[r for r in d["inspect15"] if r["time"] == t],
            )
        )
    return result
