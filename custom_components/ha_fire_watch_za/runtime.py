"""Shared schedule, local history, delivery, snapshots and user actions."""

import asyncio
from bisect import bisect_right
from hashlib import sha256
from secrets import token_hex
from time import monotonic, time

from . import air20, air21, assessment, flows14, inspector15, mission, studio
from . import intelligence14 as intel
from . import watchdesk as desk
from .analytics import mapped, power
from .const import DAY, DOMAIN, SENSORS, VERSION
from .insights import (
    MESSAGES,
    SMOKE,
    add_particles,
    briefing,
    checked_number,
    delivery_allowed,
    insight_events,
    particle_readings,
    validate_rule,
)
from .intelligence import boundary_distance, validate_boundary
from .language import translate
from .model import decisions, merge, nearby, position, quiet, snapshot
from .operations import aggregate, assess, capture, evidence, zone_input, zone_results
from .providers import place_health, set_expiry, unavailable

URGENT = {
    "strong_support",
    "buffer",
    "multilevel",
    "zone",
    "area",
    "property",
    "smoke",
    "window",
    "approaching",
}


def make_delta(old, new, revision):
    """Send the changed prefix when the remaining rows share a contiguous suffix."""
    end = len(old)
    if not new or not old:
        return None
    while end and old[end - 1][0] < new[-1][0]:
        end -= 1
    shared = 0
    while shared < min(end, len(new)) and new[-1 - shared] == old[end - 1 - shared]:
        shared += 1
    keep = end - shared
    if not shared or len(new) - shared > 1000:
        return None
    return dict(revision=revision, keep=keep, rows=new[: len(new) - shared])


def summary_lines(p, snap, state, pending, air=None, at=None):
    """Recheck each category after quiet hours, keeping device filters independent."""
    lines = []
    pending = set(pending)
    if not p.get("smoke_enabled", True):
        pending -= SMOKE | {"aloft"}
    if pending & {"smoke", "shift", "window", "approaching"} and snap.get(
        "decision_smoke", snap.get("smoke")
    ):
        lines.append("Possible smoke")
    if "particles" in pending and (snap["peak"] or 0) >= p["threshold"]:
        lines.append("Elevated regional particles")
    if "stale" in pending and state.get("failed"):
        lines.append("Provider delayed")
    if set(pending) & {"detection", "repeat", "closer"} and snap["count"]:
        lines.append("Heat observed in the last 24 h")
    if "local" in pending and (snap["local"] or 0) >= p.get("local_threshold", 35):
        lines.append("Elevated household PM2.5")
    if "restored" in pending and not state["failed"]:
        lines.append("Providers available")
    if "indoor" in pending and (snap["indoor"] or 0) >= p.get("indoor_limit", 35):
        lines.append("Indoor PM2.5 elevated")
    if "weather_watch" in pending and snap["fire_weather"]:
        lines.append("Personal weather thresholds met")
    if set(pending) & {"property", "zone", "area"} and snap["count"]:
        lines.append("Earlier heat observation in a monitored zone")
    if "station_lost" in pending and snap["station_missing"]:
        lines.append("Weather station reading unavailable.")
    for event in sorted(pending):
        if event in air20.TOPICS and air and at and air20.current(air, event, at):
            lines.append(air20.TOPICS[event])
        elif event in TRANSIENT:
            lines.append("Earlier · " + TRANSIENT[event])
        elif event in EXTRA_DIGEST and active(event, p, snap):
            lines.append(EXTRA_DIGEST[event])
    return list(dict.fromkeys(lines))


TRANSIENT = {
    k: MESSAGES[k] for k in ("pass_seen", "power_jump", "returned", "multiple", "aloft", "buffer")
}
TRANSIENT.update(
    {k: v + "." for k, v in desk.SIGNALS.items() if k not in ("delivery_failed", "rule_match")}
)
EXTRA_DIGEST = {
    **MESSAGES,
    "alignment": "Local wind aligns with recent heat. Exposure unverified.",
    "divergence": "Local and forecast winds disagree.",
    "rising": "Outdoor PM2.5 rising rapidly.",
}


def active(event, p, s):
    """A missing or one-time signal must never keep a reminder alive."""
    smoke = s.get("decision_smoke", s.get("smoke"))
    failed = s.get("failed")
    degraded = bool(failed or s.get("missing_fields") or s.get("station_missing"))
    particles = s.get("particles", {})
    if event in SMOKE | {"aloft"} and not p.get("smoke_enabled", True):
        return False
    if event in ("smoke", "window", "shift", "approaching"):
        return bool(smoke)
    if event in ("multilevel", "stronger"):
        return bool(smoke and s.get("assessment") == "supported")
    if event in ("local", "indoor", "particles", "coarse"):
        val, limit, default = {
            "local": (s.get("local"), "local_threshold", 35),
            "indoor": (s.get("indoor"), "indoor_limit", 35),
            "particles": (s.get("peak"), "threshold", 35),
            "coarse": (particles.get("pm10_out", {}).get("value"), "pm10_limit", 50),
        }[event]
        return val is not None and val >= p.get(limit, default)
    if event in ("rising", "indoor_rise"):
        delta = particles.get("indoor" if event == "indoor_rise" else "local", {}).get("delta")
        return delta is not None and delta >= 10
    return bool(
        {
            "ended": s.get("assessment") == "none" and s.get("wind_complete") and not failed,
            "stale": failed,
            "degraded": degraded,
            "restored": not failed,
            "recovered": not degraded,
            "integrity": s.get("integrity_gap"),
            "station_lost": s.get("station_missing"),
            "dry_period": (s.get("dry_span") or 0) >= p.get("dry_limit", 7),
            "alignment": s.get("observed_alignment"),
            "divergence": s.get("disagreement"),
            "weather_watch": s.get("fire_weather"),
        }.get(event)
    )


def compact_frames(frames):
    """Within each slice, encode unchanged map geometry once, including empty geometry."""
    previous = None
    for frame in frames:
        if len(frame) >= 12 and previous is not None and frame[10:12] == previous:
            yield [*frame[:10], None, None, *frame[12:]]
        else:
            previous = frame[10:12] if len(frame) >= 12 else None
            yield frame


def restore_frames(frames):
    previous = [[], []]
    for frame in frames:
        if len(frame) >= 12:
            if frame[10] is None:
                frame = frame[:10] + previous + frame[12:]
            else:
                previous = frame[10:12]
        yield frame


class Watch:
    def __init__(self, hass, entry, client, store, data, now, dispatch):
        self.dispatch = dispatch
        self.hass, self.entry, self.client, self.store = hass, entry, client, store
        self.boot12 = int(time())
        self.first12 = None
        self.options = entry.options
        self.places = {p["id"]: p for p in self.options["places"]}
        self.boundaries = {
            k: data.get("boundaries", {}).get(k, [])
            if data.get("points", {}).get(k) == p["location"]
            else []
            for k, p in self.places.items()
        }
        self.areas = {}
        self.summary = {}
        self.gaps = list(set(data.get("gaps", [])))
        self.journal = [
            a
            for a in data.get("journal", [])
            if a["place"] in self.places
            and data.get("points", {}).get(a["place"]) == self.places[a["place"]]["location"]
        ]
        self.rules = {
            k: {
                phone: rule
                for phone, rule in data.get("rules", {}).get(k, {}).items()
                if phone in p.get("phones", [])
            }
            for k, p in self.places.items()
        }
        self.last_good = {
            k: last
            for k, last in data.get("last_good", {}).items()
            if k in self.places
            and data.get("points", {}).get(k) == self.places[k]["location"]
            and last.get("radius") == self.places[k]["radius"]
        }
        self.notes = {
            k: data.get("notes", {}).get(k, {})
            if data.get("points", {}).get(k) == p["location"]
            else {}
            for k, p in self.places.items()
        }
        self.preferences = data.get("preferences", {})
        self.delta = None
        for key, p in self.places.items():
            self.areas[key] = []
            self.summary[key] = {}
            if data.get("points", {}).get(key) == p["location"]:
                if (
                    self.options.get("statistics")
                    and self.options["history"]
                    and p["radius"] == data.get("config", {}).get(key, {}).get("radius")
                ):
                    self.summary[key] = data.get("summary", {}).get(key, {})
                for a in data.get("areas", {}).get(key, []):
                    try:
                        self.areas[key].append(zone_input(a, p, position))
                    except ValueError:
                        continue
                try:
                    validate_boundary(self.boundaries[key], p, position)
                except ValueError:
                    self.boundaries[key] = []
        self.saws = data.get("saws", {})
        self.delivery = {
            k: {
                phone: value
                for phone, value in data.get("delivery", {}).get(k, {}).items()
                if phone in p.get("phones", [])
            }
            for k, p in self.places.items()
        }
        self.history = self.options["history"]
        self.days = int(self.options.get("days", 7)) if self.history else 1
        self.rows = data.get("rows", [])
        self.imports = data.get("imports", [])
        self.cache13 = {}
        self.index = None
        self.desks = {
            k: data.get("desks", {}).get(k, {})
            if data.get("points", {}).get(k) == p["location"]
            else {}
            for k, p in self.places.items()
        }
        for k, p in self.places.items():
            d = self.desks[k]
            d["device_clock14"] = {
                ph: row for ph, row in d.get("device_clock14", {}).items() if ph in p.get("phones", [])
            }
            for name, stage in d.get("stages14", {}).items():
                if stage["mode"] == "shadow":
                    d.get("sent14", {}).pop(name, None)
                stage["targets"] = [ph for ph in stage["targets"] if ph in p.get("phones", [])]
                if not stage["targets"] or not p.get("alerts"):
                    stage["mode"] = "shadow"
            d["rules"] = [r for r in d.get("rules", []) if r["phone"] in p.get("phones", [])]
            for r in d["rules"]:
                if r.get("also"):
                    r["also"] = [x for x in r["also"] if x in p.get("phones", [])]
            d["devices"] = {a: v for a, v in d.get("devices", {}).items() if a in p.get("phones", [])}
        self.max_rows = min(self.options.get("row_limit", 150000), 250000 if self.days > 30 else 75000)
        self.archive = {
            k: list(restore_frames(data.get("archive", {}).get(k, [])))
            if data.get("points", {}).get(k) == p["location"]
            else []
            for k, p in self.places.items()
        }
        self.actions = {
            k: a for k, a in data.get("actions", {}).items() if a[0] in self.places and a[1] > now
        }
        self.mutes = {
            k: data.get("mutes", {}).get(k, [])
            if data.get("points", {}).get(k) == p["location"]
            else []
            for k, p in self.places.items()
        }
        self.states = {
            k: data.get("states", {}).get(k, {})
            if data.get("points", {}).get(k) == p["location"]
            else {}
            for k, p in self.places.items()
        }
        for k, state in self.states.items():
            old = data.get("config", {}).get(k, {})
            for field, sensor in (
                ("indoor_pm", "indoor"),
                ("local_pm", "local"),
                ("room2", "room2"),
                ("room3", "room3"),
                ("room4", "room4"),
                ("room5", "room5"),
                ("room6", "room6"),
                ("pm10_in", "pm10_in"),
                ("pm10_out", "pm10_out"),
            ):
                if old.get(field) == self.places[k].get(field):
                    continue
                for block in ("air_history", "air_samples"):
                    state.get(block, {}).pop(sensor, None)
                for flag in {"indoor": ["indoor_rise"], "pm10_out": ["coarse"]}.get(sensor, []):
                    state.get("insight", {}).pop(flag, None)
                if sensor in ("indoor", "local"):
                    state.pop("samples9", None)
                    state.get("signal", {}).pop("pm_split", None)
                    state.get("signal", {}).pop("aligned_rise", None)
                if sensor == "indoor":
                    state.pop("indoor_run", None)
                state.get("signal", {}).pop("room_gap", None)
                if sensor in ("local", "indoor"):
                    state.get("signal", {}).pop("indoor_outdoor", None)
                    state.get("signal", {}).pop("strong_support", None)
                    for rule in self.desks[k].get("rules", []):
                        if rule.get("pm" if sensor == "local" else "indoor"):
                            state.get("signal", {}).pop(rule["id"], None)
                            state.get("signal", {}).pop("timer_" + rule["id"], None)
            for field in ("pm", "direction", "temperature", "wind", "humidity"):
                source = "local_pm" if field == "pm" else "station_" + field
                if old.get(source) != self.places[k].get(source):
                    if field == "pm":
                        state.pop("predictions", None)
                        state.pop("verification", None)
                        for group in ("pending13", "scores13", "calibration13", "local_seen"):
                            state.pop(group, None)
                    state.get("scores", {}).pop(field, None)
                    state.pop("skill11", None)
                    state.pop("lead11", None)
                    state.get("signal", {}).pop("pm_error" if field == "pm" else "wind_error", None)
                    for forecasts in state.get("issued", {}).values():
                        forecasts.pop(field, None)
            if any(
                old.get(x) != self.places[k].get(x)
                for x in ("opening", "hvac", "indoor_pm", "purifier")
            ):
                state.pop("equipment11", None)
            if old.get("radius") != self.places[k].get("radius"):
                state.pop("observed_hours", None)
            if old.get("indoor_limit") != self.places[k].get("indoor_limit"):
                state.pop("indoor_run", None)
            if any(old.get(f) != self.places[k].get(f) for f in ("purifier", "indoor_pm")):
                state.pop("clean13", None)
                state.pop("purifier_base", None)
                state.get("signal", {}).pop("purifier_drop", None)
            for field, keys in {
                "local_pm": ["samples", "local_high", "rising"],
                "indoor_pm": ["indoor_samples", "indoor"],
                "threshold": ["high"],
                "radius": ["nearest", "planned", "smoke"],
            }.items():
                if old.get(field) != self.places[k].get(field):
                    for item in keys:
                        state.pop(item, None)
        unchanged = data.get("points") == self.points()
        self.forecasts = data.get("forecasts", {}) if unchanged and self.options["forecast"] else {}
        self.health = {}
        self.audit = [a for a in data.get("audit", []) if a["place"] in self.places][:200]
        self.client.blocked = data.get("blocked", {})
        from .household import initialise

        self.air20 = {
            k: air20.restore(
                data.get("air20", {}).get(k, {}), p, data.get("config", {}).get(k, {}), self.history
            )
            for k, p in self.places.items()
        }
        for feed in self.air20.values():
            air21.trim(feed, now, self.days)
        self.samples18 = {
            k: data.get("samples18", {}).get(k, []) if unchanged and self.history else []
            for k in self.places
        }
        self.writes17 = data.get("writes17", {})
        self.notices17 = {k: data.get("notices17", {}).get(k, []) for k in self.places}
        self.review17 = {k: data.get("review17", {}).get(k, []) for k in self.places}
        self.household = initialise(self.places, data.get("household", {}))
        from .review17 import migrate

        migrate(self)
        self.calendar15 = data.get("calendar15", {})
        self.coverage14 = data.get("coverage14", data.get("coverage", []))[:]
        self.stats14 = {}
        self.coverage = data.get("coverage", [])
        self.truncated = data.get("truncated", False)
        for k in list(SENSORS) + (["weather", "air"] if self.options["forecast"] else []):
            h = data.get("health", {}).get(k, {}) if k in SENSORS or unchanged else {}
            interval = self.options["firms" if k in SENSORS else k]
            if h.get("minutes") != interval and not h.get("error"):
                h["due"] = h.get("ok", 0) + interval * 60
            h["minutes"] = interval
            if k not in SENSORS and h.get("ok"):
                # Also cover stored forecasts from versions without expiry metadata.
                set_expiry(h, self.forecasts.get(k, {}), self.places.values())
            if k in SENSORS and not self.history:
                h["history"] = False
            if k in SENSORS and self.history and not h.get("history") and not h.get("error"):
                h["due"] = 0
            self.health[k] = h
        self.snap = {}
        self.entities = []
        self.revision = now
        self.tested = 0
        self.warm14 = False
        self.closed = False
        self.lock = asyncio.Lock()
        self.notification_error = any(
            not v[1] for values in self.delivery.values() for v in values.values()
        )

    def points(self):
        return {k: p["location"] for k, p in self.places.items()}

    async def save(self):
        await self.store.async_save(
            dict(
                rows=self.rows,
                imports=self.imports,
                desks=self.desks,
                areas=self.areas,
                summary=self.summary,
                journal=self.journal,
                gaps=self.gaps,
                preferences=self.preferences,
                rules=self.rules,
                notes=self.notes,
                boundaries=self.boundaries,
                delivery=self.delivery,
                saws=self.saws,
                audit=self.audit,
                archive={key: list(compact_frames(frames)) for key, frames in self.archive.items()},
                last_good=self.last_good,
                actions=self.actions,
                health=self.health,
                states=self.states,
                points=self.points(),
                config=self.places,
                forecasts=self.forecasts,
                mutes=self.mutes,
                blocked=self.client.blocked,
                coverage=self.coverage,
                air20=self.air20,
                samples18=self.samples18,
                writes17=self.writes17,
                notices17=self.notices17,
                review17=self.review17,
                household={
                    key: {eid: dict(row, saved=int(time())) for eid, row in rows.items()}
                    for key, rows in self.household.items()
                },
                calendar15=self.calendar15,
                coverage14=self.coverage14,
                truncated=self.truncated,
            )
        )

    def record(self, t, key, event, reason):
        self.audit = [dict(time=t, place=key, event=event, reason=reason), *self.audit][:200]

    async def set_boundary(self, key, points):
        p = self.places[key]
        ring = validate_boundary(points, p, position)
        async with self.lock:
            self.boundaries[key] = ring
            await self.save()
        await self.tick()

    async def manage(self, key, op, item):
        p = self.places[key]
        async with self.lock:
            if op == "desk":
                if item["op"] == "test":
                    t = int(time())
                    if t - self.tested < 60:
                        raise ValueError
                    phone = p["phones"][checked_number(item["device"], 0, len(p["phones"]) - 1)]
                    self.tested = t
                    success = await self.notify(
                        dict(p, phones=[phone], _testing=True),
                        "Test notification · no incident reported by this test.",
                    )
                    await self.save()
                    if not success:
                        raise ValueError
                    return
                if item["op"] == "preset":
                    radius, cooldown, low = desk.PROFILES[item["name"]]
                    if radius <= max(p.get("inner", 0), p.get("outer", 0)):
                        raise ValueError
                    updated = dict(
                        p, radius=radius, cooldown=cooldown, low=low, estate_type=item["name"]
                    )
                    for ring in [self.boundaries[key], *(a["ring"] for a in self.areas[key])]:
                        validate_boundary(ring, updated, position)
                    self.places[key] = updated
                    self.summary[key] = {}
                    self.states[key].pop("observed_hours", None)
                    self.options = dict(self.options, places=list(self.places.values()))
                    self.hass.config_entries.async_update_entry(self.entry, options=self.options)
                elif item["op"] == "distribute":
                    desk.distribute(item, p, self.places, self.desks, int(time()))
                elif item["op"] == "reset_scores":
                    self.states[key].pop("lead11", None)
                    self.states[key].pop("skill11", None)
                    self.states[key].pop("predictions", None)
                    self.states[key].pop("verification", None)
                    for name in ("scores13", "pending13", "calibration13"):
                        self.states[key].pop(name, None)
                    self.states[key].pop("scores", None)
                    self.states[key].pop("issued", None)
                    for event in ("pm_error", "wind_error"):
                        self.states[key].get("signal", {}).pop(event, None)
                elif item["op"] == "maintain":
                    self.index = None
                    self.desks[key]["exclusions"] = [
                        a for a in self.desks[key].get("exclusions", []) if a["until"] > int(time())
                    ]
                else:
                    if item["op"] in ("tree14", "stage14", "links14"):
                        flows14.configure(item, p, self.desks[key], self.places)
                    else:
                        desk.configure(item, p, self.desks[key], self.snap[key], int(time()))
            elif op == "note":
                ident = item["group"]
                text = item["text"]
                if (
                    not isinstance(text, str)
                    or len(text) > 1200
                    or not isinstance(ident, str)
                    or len(ident) != 10
                    or not all(c in "0123456789abcdef" for c in ident)
                ):
                    raise ValueError
                if text.strip():
                    if len(self.notes[key]) >= 100 and ident not in self.notes[key]:
                        raise ValueError
                    self.notes[key][ident] = text.strip()
                else:
                    self.notes[key].pop(ident, None)
            elif op == "area":
                area = zone_input(item, p, position)
                values = [a for a in self.areas[key] if a["name"].casefold() != area["name"].casefold()]
                if len(values) >= 8:
                    raise ValueError
                self.areas[key] = [*values, area]
            elif op == "remove_area":
                self.areas[key] = [a for a in self.areas[key] if a["name"] != item.get("name")]
            elif op == "device":
                index = item["index"]
                if type(index) is not int or index < 0 or item["mode"] not in ("all", "urgent", "off"):
                    raise ValueError
                phone = p["phones"][index]
                if "start" in item:
                    self.rules.setdefault(key, {})[phone] = validate_rule(item, p)
                self.preferences.setdefault(key, {})[phone] = item["mode"]
            elif op == "hotspot":
                name = item["name"]
                if (
                    not isinstance(name, str)
                    or not name.strip()
                    or len(name) > 32
                    or item["hours"] not in (1, 6, 24)
                ):
                    raise ValueError
                point = item["point"]
                if not any(h["point"] == point for h in self.snap[key]["hotspots"]):
                    raise ValueError
                self.mutes[key] = [
                    *self.mutes[key][-19:],
                    [
                        point[1],
                        point[2],
                        int(time()) + item["hours"] * 3600,
                        name,
                        max(
                            (
                                power(row)
                                for row in self.rows
                                if round(row[1], 2) == round(point[1], 2)
                                and round(row[2], 2) == round(point[2], 2)
                                and power(row) is not None
                            ),
                            default=None,
                        ),
                    ],
                ]
            else:
                entry = next(
                    (e for e in self.journal if e["place"] == key and e["id"] == item["id"]), None
                )
                if not entry:
                    raise ValueError
                if op == "ack" and entry.get("dashboard_ack"):
                    return
                if op == "ack":
                    entry["dashboard_ack"] = True
                if op == "bookmark":
                    entry["star"] = not entry.get("star")
                elif op in ("ack", "snooze"):
                    t = int(time())
                    entry["status"] = op
                    for value in self.actions.values():
                        if len(value) > 4 and value[4] == entry["id"]:
                            value[3] = 0
                    if op == "snooze":
                        self.states[key]["snoozed"] = t + p.get("snooze", 30) * 60
                    else:
                        self.dispatch(
                            self.hass, DOMAIN + "_event", "ack", p["name"], "Alert acknowledged"
                        )
                    self.record(
                        t,
                        key,
                        "response",
                        "Alert acknowledged" if op == "ack" else "Direct pushes snoozed",
                    )
            await self.save()
        if op not in ("note", "device", "bookmark", "ack"):
            await self.tick()

    def action_case(self, key, incident, phone):
        entry = next((r for r in self.journal if r["id"] == incident and r["place"] == key), {})
        phones = self.places[key].get("phones", [])
        if phone in phones:
            ident = phones.index(phone) + 1
            for device, _, case in entry.get("stages14", []):
                if device == ident and case:
                    return case
        return entry.get("case")

    def buttons(self, key, now, phone=None, remind=False, incident=None, interval=None):
        token = token_hex(16)
        self.actions = {k: a for k, a in self.actions.items() if a[1] > now}
        p = self.places[key]
        delay = (p.get("remind", 0) if interval is None else interval) if remind else 0
        self.actions[token] = [
            key,
            now + p.get("expiry", 60) * 60,
            phone,
            now + delay * 60 if delay else 0,
            incident,
            0,
        ]
        af = p.get("language") == "af"
        cfg = self.desks[key].get("links14", {})
        view = cfg.get("view", "incident")
        link = ("?fwza=" + incident if incident else "") + (
            ("&fwview=" + view) if incident and view != "incident" else ""
        )
        buttons = [
            {
                "action": "URI",
                "title": "Open paneel" if af else "Open dashboard",
                "uri": self.options.get("dashboard", "/lovelace") + link,
            },
            {"action": "FWZA_ACK_" + token, "title": "Erken" if af else "Acknowledge"},
            {
                "action": "FWZA_WAIT_" + token,
                "title": ("Sluimer " if af else "Snooze place ") + str(p.get("snooze", 30)) + " min",
            },
        ]

        if incident and view != "incident":
            buttons[0]["title"] = {
                "map": "Live map",
                "replay": "Replay",
                "contacts": "Emergency contacts",
            }[view]
        case = self.action_case(key, incident, phone)
        if (
            case
            and case in self.desks[key].get("cases", {})
            and cfg.get("second") in ("follow", "case")
        ):
            follow = cfg["second"] == "follow"
            buttons[2] = {
                "action": ("FWZA_FOLLOW_" if follow else "FWZA_CASE_") + token,
                "title": "Follow case" if follow else "Snooze case updates",
            }
        elif cfg.get("second") in ("case", "follow"):
            buttons.pop()
        return buttons

    async def phone_action(self, event):
        action = event.data.get("action")
        if not isinstance(action, str) or not action.startswith(
            ("FWZA_ACK_", "FWZA_WAIT_", "FWZA_FOLLOW_", "FWZA_CASE_")
        ):
            return
        async with self.lock:
            if self.closed:
                return
            t = int(time())
            entry = self.actions.pop(action.split("_", 2)[2], None)
            if not entry or entry[1] <= t:
                return
            key = entry[0]
            if action.startswith(("FWZA_FOLLOW_", "FWZA_CASE_")):
                cfg = self.desks[key].get("links14", {})
                follow = action.startswith("FWZA_FOLLOW_")
                if (
                    len(entry) < 5
                    or cfg.get("second") != ("follow" if follow else "case")
                    or entry[2] not in self.places[key].get("phones", [])
                ):
                    return
                cid = self.action_case(key, entry[4], entry[2])
                case = self.desks[key].get("cases", {}).get(cid)
                if not case:
                    return
                if follow:
                    case["star"] = True
                else:
                    case["pause14"] = t + self.places[key].get("snooze", 30) * 60
                self.record(t, key, "response", "Case followed" if follow else "Case updates snoozed")
                await self.save()
                self.dispatch(self.hass, DOMAIN + "_update")
                return
            waiting = action.startswith("FWZA_WAIT_")
            if waiting and self.desks[key].get("links14", {}).get("second", "snooze") != "snooze":
                return
            if len(entry) > 4 and entry[4]:
                for e in self.journal:
                    if e["id"] == entry[4]:
                        if not waiting:
                            for other in self.actions.values():
                                if (
                                    len(other) > 4
                                    and other[4] == entry[4]
                                    and (other[2] == entry[2] or self.places[key].get("shared_ack"))
                                ):
                                    other[3] = 0
                        if not waiting and entry[2] in self.places[key].get("phones", []):
                            desk.device_ack(self.desks[key], entry[2], t, e["time"])
                        if not waiting and entry[2] in self.places[key].get("phones", []):
                            e.setdefault("ack11", {})[
                                str(self.places[key]["phones"].index(entry[2]) + 1)
                            ] = t
                        e["status"] = "snooze" if waiting else "ack"
            if waiting:
                self.states[key]["snoozed"] = t + self.places[key].get("snooze", 30) * 60
                if key in self.snap:
                    self.snap[key]["snoozed"] = self.states[key]["snoozed"]
            target = entry[2] if len(entry) > 2 else None
            phones = self.places[key].get("phones", [])
            label = f" · Device {phones.index(target) + 1}" if target in phones else ""
            self.record(
                t,
                key,
                "response",
                (
                    f"Direct pushes snoozed for {self.places[key].get('snooze', 30)} minutes"
                    if waiting
                    else "Alert acknowledged"
                )
                + label,
            )
            if not waiting:
                self.dispatch(
                    self.hass,
                    DOMAIN + "_event",
                    "ack",
                    self.places[key]["name"],
                    "Alert acknowledged" + label,
                )
            await self.save()
            self.dispatch(self.hass, DOMAIN + "_update")

    async def notify(self, p, message, *, remind=False):
        from homeassistant.exceptions import HomeAssistantError

        delivered = False
        key = p["id"]
        if p.get("language") == "af":
            message = translate(message)
        now = int(time())
        outcomes = self.delivery.setdefault(key, {})
        for phone in p.get("phones", []):
            buttons = self.buttons(key, now, phone, remind, p.get("_incident"), p.get("remind"))
            token = buttons[1]["action"].split("_", 2)[2]
            if remind and "_topics" in p:
                self.actions[token].append(p["_topics"])
                self.actions[token].append(p.get("remind", 0))
            outcomes[phone] = [now, False]
            if not phone.startswith("mobile_app_") or not self.hass.services.has_service(
                "notify", phone
            ):
                self.notification_error = True
                self.actions.pop(token, None)
                continue
            try:
                await self.hass.services.async_call(
                    "notify",
                    phone,
                    {
                        "title": "Fire Watch ZA · " + p["name"],
                        "message": message,
                        "data": desk.notify_data(getattr(self.entry, "entry_id", "local"), p, buttons),
                    },
                    blocking=True,
                )
                delivered = True
                outcomes[phone] = [now, True]
            except HomeAssistantError:
                self.actions.pop(token, None)
                self.notification_error = True
        for phone in p.get("phones", []):
            success = outcomes[phone][1]
            desk.device_event(self.desks[key], phone, now, success, p.get("_testing"))
            if not success:
                reason = "Notification service failed"
                self.dispatch(self.hass, DOMAIN + "_event", "delivery_failed", p["name"], reason)
                self.record(now, key, "delivery_failed", reason)
        self.notification_error = any(
            not v[1]
            for k, values in self.delivery.items()
            for phone, v in values.items()
            if phone in self.places.get(k, {}).get("phones", [])
        )
        return delivered

    async def command(self, action, place, index, revision=None):
        t = int(time())
        if action == "saws":
            async with self.lock:
                await self.client.check_saws(self.saws, t)
                await self.save()
            return
        if action == "refresh":
            await self.tick()
            return
        p = self.places[place]
        if action == "test":
            if t - self.tested < 60:
                raise ValueError
            self.tested = t
            self.notification_error = False
            async with self.lock:
                success = await self.notify(
                    dict(p, _testing=True), "Test notification · no incident reported by this test."
                )
                await self.save()
            if not success:
                raise ValueError
            return
        async with self.lock:
            if action == "clear":
                self.mutes[place] = []
            else:
                if index is None or index >= len(self.rows) or self.revision != revision:
                    raise ValueError
                r = self.rows[index]
                self.mutes[place] = [*self.mutes[place][-19:], [r[1], r[2], t + DAY]]
            # A map mute only changes spatial evidence. Keep unrelated baselines,
            # rule state, briefing schedules and pending summaries intact.
            self.states[place].pop("planned", None)
            await self.save()
        await self.tick()

    def evaluate(
        self, t, fresh, imported, readings, indoor=None, stations=None, particles=None, purifiers=None
    ):
        """Run spatial work off the event loop using captured sensor readings."""
        # An observation imported during recovery stays historical until it ages
        # out of the six-hour decision window, even across reloads.
        imported = set(imported) | {tuple(r) for r in self.imports if 0 <= t - r[0] <= 21600}
        self.imports = [list(r) for r in sorted(imported)]
        results = {}
        hits = []
        events = {}
        if len(self.rows) >= 1000 and (not self.index or self.index.rows is not self.rows):
            self.index = desk.GeoIndex(self.rows)
        self.stats14, availability14 = intel.coverage(self.coverage14, t)
        for key, configured in self.places.items():
            settings = self.desks.setdefault(key, {})
            p = desk.effective(configured, settings, t)
            self.mutes[key] = [m for m in self.mutes[key] if m[2] > t]
            health = {k: place_health(h, key) for k, h in self.health.items()}
            failed = {k for k, h in health.items() if unavailable(h, t)}
            begin13 = monotonic()
            # Rows are immutable between merge revisions. Reuse exact distances
            # only with identical row generation, coordinates and radius.
            cache_key = (
                id(self.rows),
                len(self.rows),
                p["location"]["latitude"],
                p["location"]["longitude"],
                p["radius"],
            )
            cached = self.cache13.get(key)
            if cached and cached[0] is self.rows and cached[1] == cache_key:
                items = cached[2]
            else:
                items = list(
                    nearby(
                        p,
                        self.index.candidates(p)
                        if self.index and self.index.rows is self.rows
                        else self.rows,
                    )
                )
                if len(items) <= 5000:
                    self.cache13[key] = (self.rows, cache_key, items, {})
                else:
                    self.cache13.pop(key, None)
            generation = self.cache13.get(key)
            patterns = generation[3] if generation else {}
            snap, valid = snapshot(
                p,
                self.rows,
                self.forecasts,
                failed,
                t,
                self.mutes[key],
                readings.get(key),
                fresh,
                self.states[key],
                self.boundaries.get(key, []),
                (indoor or {}).get(key),
                nearby_items=items,
                cache14=patterns,
                ignore=lambda item, d=settings: desk.excluded(d, item, t),
            )
            snap["_cache14"] = patterns
            snap["_change13"] = desk.patterns(snap, items, settings, fresh, t, patterns)
            snap["integrity_gap"] = bool(self.gaps)
            if self.first12 is None:
                self.first12 = t
            snap["storage_load"] = len(self.rows) / self.max_rows
            last = [self.delivery.get(key, {}).get(phone) for phone in p.get("phones", [])]
            snap["notify_health"] = (
                "unconfigured"
                if not last
                else "failed"
                if any(x and not x[1] for x in last)
                else "untested"
                if not all(last)
                else "accepted"
            )
            snap["live_points"] = [
                r[:4] for r, _, _ in valid if t - r[0] <= 21600 and tuple(r[:4]) not in imported
            ]
            if self.options.get("statistics") and self.history:
                self.summary[key] = aggregate(
                    items, self.summary[key], t, 365 if self.options.get("annual") else 90
                )
                snap["baselines"] = assessment.baselines(
                    self.states[key],
                    self.summary[key],
                    t,
                    not self.truncated and not set(SENSORS).intersection(failed),
                    365 if self.options.get("annual") else 90,
                    self.gaps,
                )
            else:
                self.states[key].pop("observed_hours", None)
            snap["areas"] = zone_results(self.areas.get(key, []), valid, fresh, t)
            points = {}
            for r, dist, _ in valid:
                if tuple(r[:4]) not in fresh or t - r[0] > 21600:
                    continue

                def record_hit(event, point=r[:4], hits_by_event=points):
                    hits_by_event.setdefault(event, []).append(point)

                record_hit("detection")
                if any(dist <= band for band in snap["zone_hits"]):
                    record_hit("zone")
                if snap["boundary"] and not boundary_distance((r[2], r[1]), snap["boundary"]):
                    record_hit("property")
                for area in snap["areas"]:
                    if not area["hit"]:
                        continue
                    distance = boundary_distance((r[2], r[1]), area["ring"])
                    if distance <= area["margin"]:
                        record_hit("area")
                        if distance > 0:
                            record_hit("buffer")
            snap["trigger_points"] = points
            assess(
                snap,
                (stations or {}).get(key, {}),
                self.states[key],
                t,
                [i for i in valid if tuple(i[0][:4]) not in imported],
            )
            snap["satellites"] = {
                source: next((r for r, _, _ in items if r[3] == source), None) for source in SENSORS
            }
            snap["missing_fields"] = [
                f
                for kind, fields in (
                    ("weather", ("wind", "direction", "gust", "rain", "humidity", "temperature")),
                    ("air", ("pm",)),
                )
                if kind in health
                for f in fields
                if len(snap["hours"]) < 6 or any(h.get(f) is None for h in snap["hours"][:6])
            ]
            snap["expires"] = {k: h.get("valid_until") for k, h in health.items() if k not in SENSORS}
            snap["checked"] = max(
                (h.get("ok", 0) for k, h in health.items() if k in SENSORS), default=0
            )
            snap["remaining"] = min(
                (
                    max(0, (v - t) // 60) if v and k not in failed else 0
                    for k, v in snap["expires"].items()
                ),
                default=None,
            )
            snap["snoozed"] = self.states[key].get("snoozed", 0)
            add_particles(snap, (particles or {}).get(key, {}), self.states[key], t)
            snap["monitor_health"] = (
                "degraded"
                if failed
                or snap["missing_fields"]
                or snap["station_missing"]
                or any(
                    p.get(k) and snap["particles"].get(k.removesuffix("_pm"), {}).get("value") is None
                    for k in (
                        "local_pm",
                        "indoor_pm",
                        "room2",
                        "room3",
                        "room4",
                        "room5",
                        "room6",
                        "pm10_out",
                        "pm10_in",
                    )
                )
                else "limited"
                if self.gaps or self.truncated
                else "current"
            )
            initial = not self.states[key].get("ready")
            events[key] = decisions(p, snap, valid, fresh, failed, self.states[key], t, imported)
            if (
                insight_events(
                    p, snap, self.states[key], events[key], valid, fresh, self.gaps, t, initial
                )
                and not initial
            ):
                hits.append(key)
            if not failed and not snap["missing_fields"] and snap["checked"]:
                self.last_good[key] = dict(
                    time=t,
                    checked=snap["checked"],
                    radius=p["radius"],
                    six=snap["six"],
                    wind=snap.get("wind"),
                    pm=snap.get("pm"),
                )
            recent_hours = {
                f[0] // 3600
                for f in self.archive[key][-24:]
                if len(f) >= 15
                and not f[14]
                and str(f[0] // DAY) not in self.gaps
                and t // 3600 - 24 < f[0] // 3600 <= t // 3600
            }
            if not set(SENSORS).intersection(failed) and str(t // DAY) not in self.gaps:
                recent_hours.add(t // 3600)
            snap["history_percent"] = (
                round(len(recent_hours) * 100 / 24, 1) if self.history and not self.truncated else None
            )
            sizes = getattr(self.store, "index", {})
            full_days = [v[1] for k, v in sizes.items() if t // DAY - 7 <= int(k) < t // DAY and v[1]]
            snap["growth_rate"] = (
                round(sum(full_days) / len(full_days) / 1e6, 4) if len(full_days) >= 2 else None
            )
            checks = [v for ts, _, v, *_ in self.coverage if 0 <= t - ts < DAY]
            snap["provider_percent"] = round(100 * sum(checks) / len(checks), 1) if checks else None
            snap["_case_delay"] = {
                i: c["delay"] for i, c in settings.get("cases", {}).items() if c.get("delay")
            }
            desk.evaluate_desk(
                p,
                settings,
                snap,
                self.states[key],
                items,
                [i for i in valid if tuple(i[0][:4]) not in imported],
                fresh,
                t,
                events[key],
                initial,
                self.days,
                (purifiers or {}).get(key),
            )
            snap.pop("_case_delay", None)
            # Send the live decision basis consistently across all dashboard views.
            snap["smoke"] = snap.get("decision_smoke")
            assessment.sample(self.states[key], snap, t, self.history, self.days)
            history = self.archive[key]
            if (not history or t // 3600 > history[-1][0] // 3600) and self.history:
                history.append(
                    [
                        t,
                        snap.get("wind"),
                        snap.get("direction"),
                        snap.get("pm"),
                        snap["local"],
                        snap["indoor"],
                        snap["possible"],
                        snap["station"],
                        snap["profile"],
                        snap["assessment"],
                        snap["boundary"],
                        self.areas.get(key, []),
                        snap["particles"],
                        snap["rule_distance"],
                        bool(set(SENSORS).intersection(snap["failed"])),
                        snap["same_km"],
                        snap["support_grade"],
                        snap["ventilation"],
                        snap["source_count"],
                        snap["outlook"][0]["height"],
                        snap.get("pm10"),
                        snap["same_unknown"],
                        dict(
                            capture=mission.archive(settings, snap, t),
                            levels=snap["outlook"][0]["levels"],
                            weather=[snap.get(k) for k in ("temperature", "humidity", "gust", "rain")],
                            groups=[
                                [r["id"], r["score"], r["km"], r["count"]] for r in snap["ranked"][:8]
                            ],
                            equipment=snap.get("equipment", {}),
                            priority=snap["relevance"],
                            current=snap["wind_now"],
                            case=snap["ranked"][0]["id"] if snap["ranked"] else None,
                            overlap=snap["coincidence_at"],
                            hours=[[h["time"], h["level"], h["pm"]] for h in snap["outlook"][:6]],
                        ),
                    ]
                )
            self.archive[key] = [a for a in history if self.history and a[0] >= t - self.days * DAY]
            snap["calendar"] = studio.calendar(self.archive[key], p, t)
            intel.update(p, snap, self.states[key], settings, t, availability14)
            events[key].update(
                air20.evaluate(
                    self.air20.setdefault(key, {}), p, snap, t, self.history, self.days, valid
                )
            )
            snap["processing_ms"] = round(1000 * (monotonic() - begin13), 2)
            results[key] = snap
            snap.pop("_schedule", None)
            snap.pop("_repeats", None)
            if (
                snap["snoozed"] <= t
                and not quiet(p, t)
                and (brief := briefing(p, snap, self.states[key], t))
            ):
                events[key]["briefing"] = brief
        if len(hits) > 1:
            for key in hits:
                if (
                    t - self.states[key]["last"].get("multiple", -DAY)
                    >= self.places[key]["cooldown"] * 60
                ):
                    events[key]["multiple"] = MESSAGES["multiple"]
                    self.states[key]["last"]["multiple"] = t
        for key, items in events.items():
            if "briefing" in items:
                items["briefing"] += "\n" + " · ".join(
                    f"{p['name']} {results[k]['count'] if results[k]['count'] is not None else '—'}"
                    for k, p in self.places.items()
                    if k != key and p.get("include_summary")
                )
        return results, events

    async def tick(self, _now=None):
        if self.closed or self.lock.locked():
            return
        async with self.lock:
            t = int(time())
            incoming = []
            cutoffs = {}
            changed = False
            for source, h in self.health.items():
                if self.closed:
                    return
                if t < h.get("due", 0):
                    continue
                previous = h.get("ok")
                recovering = unavailable(h, t)
                backfill = (
                    source in SENSORS
                    and self.history
                    and (not h.get("history") or t - h.get("ok", 0) > DAY)
                )
                start = monotonic()
                content = await self.client.fetch(source, list(self.places.values()), h, t, backfill)
                h["latency"] = [
                    *h.get("latency", []),
                    [t, round((monotonic() - start) * 1000), content is not None],
                ][-24:]
                changed = True
                usable = content is not None and not unavailable(h, t)
                self.coverage.append([t, source, usable, h.get("due")])
                inspector15.record_poll(self.calendar15, t, source, content, usable)
                self.coverage14.append(self.coverage[-1])
                self.coverage14 = [v for v in self.coverage14 if 0 <= t - v[0] < 30 * DAY][-30000:]
                if content is None:
                    continue
                if source in SENSORS:
                    incoming.extend(content)
                    if previous and not unavailable(h, t):
                        # A recovery file can contain both archive rows and new heat.
                        # Ordinary polls still allow delayed satellite publication.
                        cutoffs[source] = previous if recovering or backfill else 0
                else:
                    self.forecasts[source] = content
            self.coverage = [item for item in self.coverage if item[0] >= t - self.days * DAY]
            days = self.days
            self.gaps = [d for d in self.gaps if (int(d) + 1) * DAY > t - days * DAY]
            for desk_state in self.desks.values():
                if "exclusions" in desk_state:
                    desk_state["exclusions"] = [x for x in desk_state["exclusions"] if x["until"] > t]
            if (
                incoming
                or len(self.rows) > self.max_rows
                or (self.rows and self.rows[-1][0] < t - days * DAY)
            ):
                old_rows = self.rows
                self.rows, new, limited = await self.hass.async_add_executor_job(
                    merge, self.rows, incoming, t, days, self.max_rows
                )
                self.truncated = limited or (self.truncated and len(self.rows) >= self.max_rows)
                if len(self.rows) > self.max_rows:
                    self.rows = self.rows[: self.max_rows]
                    self.truncated = True
                if old_rows != self.rows:
                    self.delta = await self.hass.async_add_executor_job(
                        make_delta, old_rows, self.rows, self.revision
                    )
                    self.revision += 1
                changed = True
            else:
                new = []
            fresh, imported = set(), set()
            for row in new:
                if t - row[0] > 21600:
                    continue
                target = fresh if row[0] > cutoffs.get(row[3], t) else imported
                target.add(tuple(row[:4]))
            prior = str(self.states)
            readings = {
                key: mapped(self.hass, p, "local_pm", t)
                for key, p in self.places.items()
                if p.get("local_pm")
            }
            indoor = {
                key: mapped(self.hass, p, "indoor_pm", t)
                for key, p in self.places.items()
                if p.get("indoor_pm")
            }
            before = {k: len(v) for k, v in self.archive.items()}
            self.snap, events = await self.hass.async_add_executor_job(
                self.evaluate,
                t,
                fresh,
                imported,
                readings,
                indoor,
                {k: capture(self.hass, p, t) for k, p in self.places.items()},
                {k: particle_readings(self.hass, p, t) for k, p in self.places.items()},
                {k: desk.test_state(self.hass, p) for k, p in self.places.items()},
            )
            if self.closed:
                return
            from . import centre18
            from .review17 import sustained

            for key, place in self.places.items():
                if sustained(self.states[key], place, self.snap[key], t):
                    events.setdefault(key, {})["sustained_wind"] = (
                        "Sustained forecast alignment. Smoke exposure remains uncertain."
                    )
                snap = self.snap[key]
                snap["tracker18"] = dict(self.states[key].get("wind17", {}))
                if self.history:
                    centre18.capture(self.samples18[key], snap, t, place)
            centre18.record_health(self, t)
            for args in centre18.due(self, t):
                self.dispatch(*args)
                changed = True
            messages = []
            reminders = []
            for token, action in list(self.actions.items()):
                key, expires = action[:2]
                if expires <= t:
                    self.actions.pop(token)
                    changed = True
                elif len(action) > 3 and action[3] and t >= action[3]:
                    p = self.places[key]
                    phone = action[2]
                    rule = self.rules.get(key, {}).get(phone, {})
                    ref = action[4] if len(action) > 4 else None
                    entry = next((e for e in self.journal if e["id"] == ref), None) if ref else None
                    if len(action) < 6:
                        action.extend([None] * (5 - len(action)))
                        action.append(0)
                    action[3] = 0
                    changed = True
                    if (
                        phone in p.get("phones", [])
                        and (action[7] if len(action) > 7 else p.get("remind"))
                        and self.preferences.get(key, {}).get(phone) != "off"
                        and delivery_allowed(p, rule, "overdue", t)
                        and (
                            not ref
                            or (
                                entry
                                and any(
                                    self.relevant(k, key, entry) and delivery_allowed(p, rule, k, t)
                                    for k in (action[6] if len(action) > 6 else entry["events"])
                                    if k != "briefing"
                                    and (
                                        (
                                            self.preferences.get(key, {}).get(phone) != "urgent"
                                            and p.get("profile") != "zones_smoke"
                                        )
                                        or k in URGENT
                                    )
                                )
                            )
                        )
                        and not quiet(p, t)
                        and self.states[key].get("snoozed", 0) <= t
                    ):
                        reason = (
                            "Earlier alert unacknowledged. Check the dashboard for current conditions."
                        )
                        action[5] += 1
                        targets = [phone]
                        backup = rule.get("backup")
                        if action[5] < p.get("repeat_limit", 1):
                            action[3] = t + (action[7] if len(action) > 7 else p["remind"]) * 60
                        if (
                            action[5]
                            == min(
                                rule.get("escalate", p.get("repeat_limit", 1)), p.get("repeat_limit", 1)
                            )
                            and backup in p["phones"]
                            and backup != phone
                            and (
                                self.preferences.get(key, {}).get(backup) != "urgent"
                                or (
                                    entry
                                    and any(
                                        k in URGENT and self.relevant(k, key, entry)
                                        for k in (action[6] if len(action) > 6 else entry["events"])
                                    )
                                )
                            )
                            and self.preferences.get(key, {}).get(backup, "all") != "off"
                            and delivery_allowed(
                                p, self.rules.get(key, {}).get(backup, {}), "overdue", t
                            )
                        ):
                            targets.append(backup)
                        if entry:
                            entry.setdefault("decisions", []).append(
                                [
                                    t,
                                    p["phones"].index(phone) + 1,
                                    "escalated" if len(targets) > 1 else "reminder",
                                ]
                            )
                        reminders.append((dict(p, phones=targets, _incident=ref), reason))
                        events[key]["overdue"] = reason
                    elif entry:
                        entry.setdefault("decisions", []).append(
                            [
                                t,
                                p["phones"].index(phone) + 1 if phone in p.get("phones", []) else 0,
                                "cancelled",
                            ]
                        )
            for key, items in events.items():
                p = self.places[key]
                state = self.states[key]
                selected = {k: v for k, v in items.items() if k in p["alerts"] or k == "briefing"}
                snap = self.snap[key]
                pending = state.get("pending", [])
                selected_rules = [
                    r
                    for r in self.desks[key].get("rules", [])
                    if r["id"] in snap["rule_hits"]
                    or (not quiet(p, t) and r["id"] in pending and self.relevant(r["id"], key))
                ]
                point = snap.get("point") or (
                    (snap.get("decision_smoke") or {}).get("row") if set(items) & SMOKE else None
                )
                case = next(
                    (
                        g["id"]
                        for g in snap["groups"]
                        if point
                        and point[3] in g["sources"]
                        and g["first"] <= point[0] <= g["last"]
                        and position(g["anchor"], point)[0] <= 2
                    ),
                    None,
                )
                if "case_escalation" in items and snap["escalations"]:
                    update = snap["escalations"][0]
                    case = case or update["id"]
                    updates = [
                        "Investigation "
                        + v["id"][:6]
                        + " · "
                        + str(v["km"])
                        + " km · "
                        + ", ".join(v["why"])
                        + ". Fire unconfirmed."
                        for v in snap["escalations"]
                    ]
                    items["case_escalation"] += " " + " ".join(updates[:3])
                    if len(updates) > 3:
                        items["case_escalation"] += " +" + str(len(updates) - 3)
                    if "case_escalation" in selected:
                        selected["case_escalation"] = items["case_escalation"]
                elif (
                    not case
                    and snap["ranked"]
                    and set(items)
                    & {
                        "rank_up",
                        "new_pass",
                        "priority_rank",
                        "pixel_rise",
                        "cross_pass",
                        "span_change",
                    }
                ):
                    case = snap["ranked"][0]["id"]
                policy = self.desks[key].get("policy", {})
                bundled = False
                if policy.get("bundle") and "detection" in selected and case:
                    passes = {
                        str(
                            (
                                "combined" if policy.get("cross") else r[3],
                                r[0] // 600,
                                state.get("members", {}).get(
                                    sha256(str(r).encode()).hexdigest()[:16], str(r)
                                ),
                            )
                        )
                        for r in snap.get("trigger_points", {}).get("detection", [])
                    }
                    seen = {k: v for k, v in state.get("bundled", {}).items() if 0 <= t - v < 21600}
                    if passes and passes <= seen.keys() and "closer" not in items:
                        selected.pop("detection")
                        bundled = True
                record = None
                if items or snap.get("suppressed") or (pending and not quiet(p, t)):
                    record = dict(
                        id=token_hex(8),
                        place=key,
                        time=t,
                        events=items,
                        case=case,
                        escalation=snap["escalations"] if "case_escalation" in items else [],
                        status="cooldown" if not items and snap.get("suppressed") else "recorded",
                        evidence=evidence(p, snap),
                        attempts=[],
                        decisions=[],
                    )
                    if bundled:
                        record["decisions"].append([t, 0, "same_pass"])
                    self.journal.insert(0, record)
                    if selected or selected_rules:
                        record["status"] = "quiet" if quiet(p, t) else "selected"
                if state.get("snoozed", 0) > t:
                    if selected or selected_rules:
                        record["status"] = "snooze"
                        self.record(t, key, "response", "Direct push skipped during snooze")
                    continue
                if quiet(p, t):
                    if selected or selected_rules:
                        saved_points = state.setdefault("pending_points", {})
                        for event in selected:
                            points = snap.get("trigger_points", {}).get(event, [])
                            if points:
                                saved_points[event] = (saved_points.get(event, []) + points)[-256:]
                        state["pending"] = sorted(set(selected) | set(pending) | set(snap["rule_hits"]))
                else:
                    pending = state.pop("pending", [])
                    points = state.pop("pending_points", {})
                    if record and pending:
                        evidence_points = dict(record["evidence"].get("trigger_points") or {})
                        for event, rows in points.items():
                            if event in pending:
                                evidence_points[event] = rows + evidence_points.get(event, [])
                        record["evidence"]["trigger_points"] = evidence_points
                    snap = self.snap[key]
                    if policy.get("recheck") and record:
                        before = len(pending)
                        pending = [
                            event
                            for event in pending
                            if event
                            not in {
                                "detection",
                                "closer",
                                "repeat",
                                "area",
                                "zone",
                                "property",
                                "buffer",
                            }
                            or self.relevant(event, key, record)
                        ]
                        if len(pending) != before:
                            record["decisions"].append([t, 0, "expired_heat"])
                            record["status"] = "expired"
                    digest = summary_lines(p, snap, state, pending, self.air20.get(key), t)
                    if pending and not (digest or selected or selected_rules) and record:
                        record["status"] = "expired"
                    if digest or selected or selected_rules:
                        record["digest"] = digest
                        grouped = {}
                        for phone in p.get("phones", []):
                            mode = self.preferences.get(key, {}).get(phone, "all")
                            if p.get("profile") == "zones_smoke" and mode != "off":
                                mode = "urgent"
                            rule = self.rules.get(key, {}).get(phone, {})
                            device = p["phones"].index(phone) + 1
                            if not delivery_allowed(p, rule, "any", t):
                                record["decisions"].append([t, device, "device_hours"])
                                continue
                            chosen = {
                                k: v
                                for k, v in selected.items()
                                if (mode == "all" or (mode == "urgent" and k in URGENT))
                                and delivery_allowed(p, rule, k, t)
                            }
                            # Separate tags prevent simultaneous updates overwriting another investigation.
                            separate = p.get("group_push") and "case_escalation" in chosen
                            if separate:
                                chosen.pop("case_escalation")
                                for v, line in zip(snap["escalations"], updates, strict=True):
                                    messages.append(
                                        (
                                            dict(
                                                p, phones=[phone], _incident=record["id"], _case=v["id"]
                                            ),
                                            line,
                                            False,
                                            record,
                                        )
                                    )
                                    record["decisions"].append([t, device, "investigation_update"])
                            filtered = (
                                digest
                                if mode == "all"
                                else summary_lines(p, snap, state, URGENT.intersection(pending))
                                if mode == "urgent"
                                else []
                            )
                            if not p.get("smoke_enabled", True):
                                filtered = [line for line in filtered if line != "Possible smoke"]
                            rule_hits = [
                                r
                                for r in selected_rules
                                if mode == "all"
                                and (r["phone"] == phone or phone in r.get("also", []))
                                and (not r["support"] or p.get("smoke_enabled", True))
                            ]
                            lines = [*chosen.values(), *filtered]
                            record["decisions"].append(
                                [
                                    t,
                                    device,
                                    "matched"
                                    if lines or rule_hits or separate
                                    else "disabled"
                                    if mode == "off"
                                    else "filtered",
                                ]
                            )
                            lines.extend(desk.rule_message(r, snap) for r in rule_hits)
                            if not lines:
                                continue
                            if (
                                chosen.get("grade_lift")
                                or chosen.get("source_mix")
                                or chosen.get("deep_support")
                            ):
                                lines.append(
                                    f"{snap.get('supported_pixels', 0)} supported pixels · {snap.get('support_pairs', 0)} hour pairs. Exposure unverified."
                                )
                            remind = bool(
                                p.get("remind")
                                and (set(chosen) - {"briefing"} or len(lines) > len(chosen))
                            )
                            topics = tuple(
                                sorted(
                                    (set(chosen) - {"briefing"})
                                    | {
                                        k
                                        for k in pending
                                        if filtered
                                        and (mode == "all" or k in URGENT)
                                        and delivery_allowed(p, rule, k, t)
                                        and summary_lines(p, snap, state, [k], self.air20.get(key), t)
                                    }
                                )
                            )
                            delay = max(
                                [p.get("remind", 0) if remind else 0, *(r["repeat"] for r in rule_hits)]
                            )
                            topics = (*topics, *(r["id"] for r in rule_hits if r["repeat"]))
                            grouped.setdefault(("\n".join(lines), delay, topics), []).append(phone)
                        for (text, delay, topics), targets in grouped.items():
                            remind = bool(delay)
                            messages.append(
                                (
                                    dict(
                                        p,
                                        phones=targets,
                                        _incident=record["id"],
                                        _topics=list(topics),
                                        remind=delay,
                                        _case=case
                                        if set(topics)
                                        & {
                                            "detection",
                                            "smoke",
                                            "pass_seen",
                                            "repeat",
                                            "multilevel",
                                            "case_escalation",
                                            "rank_up",
                                            "new_pass",
                                            "priority_rank",
                                            "pixel_rise",
                                            "cross_pass",
                                            "span_change",
                                            "case_created",
                                            "case_updated",
                                            "corroborated",
                                        }
                                        else None,
                                    ),
                                    text,
                                    remind,
                                    record,
                                )
                            )
                        if (
                            grouped
                            and policy.get("bundle")
                            and "detection" in selected
                            and case
                            and any("detection" in topics for _, _, topics in grouped)
                        ):
                            record["_bundle"] = sorted(passes)[:32]
                        record["status"] = (
                            "pending"
                            if grouped
                            or any(x[2] == "investigation_update" for x in record["decisions"])
                            else "filtered"
                        )
            self.plan14(t, messages)
            self.warm14 = True
            changed |= any(d.get("tree14") or d.get("stages14") for d in self.desks.values())
            self.journal = sorted(
                sorted(
                    (a for a in self.journal if a["time"] >= t - self.days * DAY),
                    key=lambda a: not a.get("star"),
                )[:200],
                key=lambda a: -a["time"],
            )
            for key, items in events.items():
                for event, reason in items.items():
                    self.record(t, key, event, reason)
            if (
                changed
                or prior != str(self.states)
                or any(events.values())
                or any(len(self.archive[k]) != n for k, n in before.items())
            ):
                await self.save()
            for key, items in events.items():
                for event, reason in items.items():
                    self.dispatch(
                        self.hass,
                        DOMAIN + "_event",
                        event,
                        self.places[key]["name"],
                        reason,
                    )
            self.dispatch(self.hass, DOMAIN + "_update")
            for p, message, remind, record in messages:
                if (
                    not p.get("_topics")
                    and self.desks[p["id"]].get("cases", {}).get(p.get("_case"), {}).get("pause14", 0)
                    > t
                ):
                    record["decisions"].append([t, 0, "case_snoozed"])
                    continue
                sent = (
                    await self.notify(p, message, remind=True)
                    if remind
                    else await self.notify(p, message)
                )
                if p.get("phones"):
                    record["attempts"].extend(
                        [
                            self.places[p["id"]]["phones"].index(phone) + 1,
                            self.delivery.get(p["id"], {}).get(phone, [t, bool(sent)])[1],
                        ]
                        for phone in p["phones"]
                    )
                    record["status"] = "accepted" if all(r[1] for r in record["attempts"]) else "failed"
                    if sent and record["status"] == "accepted" and record.get("_bundle"):
                        cache = self.states[p["id"]].setdefault("bundled", {})
                        cache.update(dict.fromkeys(record["_bundle"], t))
                        self.states[p["id"]]["bundled"] = dict(list(cache.items())[-128:])
                    self.record(
                        t,
                        p["id"],
                        "delivery",
                        (
                            "Partial delivery failure"
                            if any(not v[1] for v in self.delivery.get(p["id"], {}).values())
                            else "Accepted by notify service"
                        )
                        if sent
                        else "Notify service failed",
                    )
            for p, message in reminders:
                await self.notify(p, message)
            if messages or reminders:
                await self.save()

    def plan14(self, t, messages):
        for key, p in self.places.items():
            d = self.desks[key]
            transitions = []
            candidates = flows14.step(d, p, self.snap, t, not self.warm14, transitions)
            inspector15.inspect(self, p, t, transitions)
            if not candidates:
                continue
            clocks = d.setdefault("device_clock14", {})
            trace = d["trace14"]
            combined = {}
            for phone in p.get("phones", []):
                device = p["phones"].index(phone) + 1
                choices = []
                for name, label, case in candidates:
                    cfg = d["stages14"][name]
                    if phone not in cfg["targets"]:
                        continue
                    why = self.stage_block(p, d, phone, name, case, t)
                    if why:
                        trace.append([t, name, "live", f"#{device} {why}"])
                        continue
                    choices.append((name, label, case))
                    clocks.setdefault(phone, {})[name] = t
                if not choices:
                    continue
                # Split shared targets so a recipient can only see their own stage reasons.
                existing = next(
                    (
                        i
                        for i, m in enumerate(messages)
                        if m[0]["id"] == key
                        and phone in m[0]["phones"]
                        and not (
                            not m[0].get("_topics")
                            and d.get("cases", {}).get(m[0].get("_case"), {}).get("pause14", 0) > t
                        )
                    ),
                    None,
                )
                names = [v[0] for v in choices]
                text = (
                    " · ".join(v[1] for v in choices)
                    + " · Fire and exposure unverified. Review the recorded evidence."
                )
                case = next((v[2] for v in choices if v[2]), None)
                for j, name in enumerate(names):
                    state = "combined" if existing is not None or j else "queued"
                    trace.append([t, name, "live", f"#{device} {state}"])
                if existing is not None:
                    target, body, remind, record = messages.pop(existing)
                    others = [v for v in target["phones"] if v != phone]
                    if others:
                        messages.append((dict(target, phones=others), body, remind, record))
                    record.setdefault("stages14", []).append([device, names, case])
                    messages.append(
                        (
                            dict(target, phones=[phone], _stage_case=case),
                            text + "\n" + body,
                            remind,
                            record,
                        )
                    )
                    continue
                combined.setdefault((text, case, tuple(names)), []).append(phone)
            d["trace14"] = trace[-72:]
            for (text, case, names), recipients in combined.items():
                record = dict(
                    id=token_hex(8),
                    place=key,
                    time=t,
                    events={"stage14": text},
                    case=case,
                    escalation=[],
                    status="selected",
                    stages14=[[p["phones"].index(v) + 1, list(names), case] for v in recipients],
                    evidence=evidence(p, self.snap[key]),
                    attempts=[],
                    decisions=[],
                )
                self.journal.insert(0, record)
                messages.append(
                    (
                        dict(p, phones=recipients, _incident=record["id"], _case=case),
                        text,
                        False,
                        record,
                    )
                )

    def stage_block(self, p, d, phone, name, case, t):
        key = p["id"]
        if not p.get("alerts") or phone not in p.get("phones", []):
            return "disabled"
        if quiet(p, t):
            return "quiet"
        if (
            self.states[key].get("snoozed", 0) > t
            or d.get("cases", {}).get(case, {}).get("pause14", 0) > t
        ):
            return "snoozed"
        if (
            self.preferences.get(key, {}).get(phone, "all") != "all"
            or p.get("profile") == "zones_smoke"
            or (name in ("elevated", "significant", "custom") and not p.get("smoke_enabled", True))
            or not delivery_allowed(p, self.rules.get(key, {}).get(phone, {}), "any", t)
        ):
            return "policy"
        if (
            t - d.get("device_clock14", {}).get(phone, {}).get(name, -DAY)
            < d.get("stages14", {}).get(name, {}).get("cooldown", 60) * 60
        ):
            return "cooldown"
        return None

    def relevant(self, event, key, entry=None):
        s, p = self.snap[key], self.places[key]
        original = (entry or {}).get("evidence", {})
        if event in air20.TOPICS:
            return air20.current(self.air20[key], event, int(time()))
        if event.startswith("rule_"):
            return any(
                r["id"] == event
                and (not r["support"] or p.get("smoke_enabled", True))
                and not r.get("disabled")
                and assessment.condition(r, s) is True
                and (not r.get("hold") or self.states[key].get("signal", {}).get(event) is True)
                for r in self.desks[key].get("rules", [])
            )
        if event in ("detection", "zone", "area", "property", "repeat", "closer", "buffer"):
            keys = original.get("trigger_points", {}).get(event, [])
            return any(r in s.get("live_points", []) for r in keys)
        if event in SMOKE - {"alignment", "ended", "aloft"}:
            old = original.get("smoke")
            now = s.get("decision_smoke")
            if old and (not now or old["row"][:4] != now["row"][:4]):
                return False
        if event in {"recovered", "restored", "ended"}:
            return False
        return active(event, p, s)

    def device_rules(self, key, p):
        phones = p.get("phones", [])
        result = []
        for phone in phones:
            rule = self.rules.get(key, {}).get(phone, {})
            result.append(
                dict(
                    start=rule.get("start", "00:00"),
                    end=rule.get("end", "00:00"),
                    escalate=rule.get("escalate", p.get("repeat_limit", 1)),
                    backup=phones.index(rule["backup"]) if rule.get("backup") in phones else -1,
                )
            )
        return result

    async def control(self, key, field, value):
        async with self.lock:
            if self.closed:
                raise ValueError
            old = self.places[key]
            if field in ("threshold", "radius", "cooldown"):
                low, high = {"radius": (1, 150), "cooldown": (10, 720), "threshold": (1, 500)}[field]
                value = checked_number(value, low, high)
            elif field == "profile" and value in ("all", "zones_smoke", "off"):
                pass
            elif (
                field not in ("push_enabled", "smoke_enabled", "brief", "low", "shared_ack", "evening")
                or type(value) is not bool
            ):
                raise ValueError
            p = dict(old, **{field: value})
            if field == "radius":
                if value <= max(p.get("inner", 0), p.get("outer", 0)):
                    raise ValueError
                for ring in [self.boundaries[key], *(a["ring"] for a in self.areas[key])]:
                    validate_boundary(ring, p, position)
                self.summary[key] = {}
                self.states[key].pop("observed_hours", None)
                self.states[key].pop("nearest", None)
            self.places[key] = p
            self.options = dict(self.options, places=list(self.places.values()))
            self.hass.config_entries.async_update_entry(self.entry, options=self.options)
            await self.save()
        await self.tick()

    def history_slice(self, t, hours, place):
        result = {}
        for k, v in self.archive.items():
            if place and k != place:
                continue
            result[k] = list(compact_frames(a for a in v if a[0] >= t - hours * 3600))
        return result

    def receipts18(self, stop, start):
        if stop >= len(self.rows):
            return []
        if getattr(self, "_receipt_rows18", None) is not self.rows:
            self._receipt_rows18 = self.rows
            self._late18 = [
                (i, r) for i, r in enumerate(self.rows) if len(r) > 7 and r[7] and r[7] > r[0]
            ]
        return [r for i, r in self._late18 if i >= stop and r[7] >= start]

    def detector_data(self):
        from .household import payload

        return payload(self)

    def payload(self, revision=None, window=None, admin=False, place=None, prefix=None):
        t = int(time())
        hours = min(window or self.days * 24, self.days * 24)
        stop = bisect_right(self.rows, -(t - hours * 3600), key=lambda r: -r[0])
        delta = self.delta if self.delta and revision == self.delta["revision"] else None
        # Extended windows can request a fresh slice if the previous prefix is too short.
        if delta and (delta["keep"] > stop or len(delta["rows"]) > stop):
            delta = None
        return dict(
            now=t,
            revision=self.revision,
            cap=self.max_rows,
            started=self.boot12,
            first_evaluation=self.first12,
            # Home normally requests 24 h by observation time. Do not silently
            # drop late receipts outside that slice.
            receipts18=self.receipts18(stop, t - hours * 3600),
            recent_rows=bisect_right(self.rows, -(t - DAY), key=lambda r: -r[0]),
            desks={
                k: desk.public_desk(self.desks.get(k, {}), p, admin) for k, p in self.places.items()
            },
            tail=self.rows[prefix:stop]
            if prefix is not None and revision == self.revision and 0 <= prefix < stop
            else None,
            rows=self.rows[:stop] if revision != self.revision and not delta else None,
            delta=delta,
            version=VERSION,
            size=stop,
            total=len(self.rows),
            window=hours,
            gaps=self.gaps,
            journal=self.journal,
            notes=self.notes if admin else {},
            rules={k: self.device_rules(k, p) for k, p in self.places.items()} if admin else {},
            summary=self.summary,
            modes={
                k: [self.preferences.get(k, {}).get(phone, "all") for phone in p.get("phones", [])]
                for k, p in self.places.items()
            },
            places=[
                {
                    k: v
                    for k, v in p.items()
                    if k not in ("phones", "detectors", *air20.CONTEXT) and (admin or k != "room20")
                }
                | {"targets": len(p.get("phones", []))}
                for p in self.places.values()
            ],
            home={
                "latitude": self.hass.config.latitude,
                "longitude": self.hass.config.longitude,
            },
            snap=self.snap,
            last_good=self.last_good,
            health={k: dict(h, failed=unavailable(h, t)) for k, h in self.health.items()},
            audit=self.audit,
            saws=self.saws,
            delivery={
                k: [self.delivery.get(k, {}).get(phone) for phone in p.get("phones", [])]
                for k, p in self.places.items()
            },
            storage_bytes=sum(v[1] for v in getattr(self.store, "index", {}).values()),
            days=self.days,
            archive=self.history_slice(t, hours, place),
            calendar15=self.calendar15,
            notices17=self.notices17 if admin else {},
            air20={
                k: {
                    **air21.payload(v, self.places[k], t),
                    "context": air20.context(self.hass, self.places[k], t),
                }
                for k, v in self.air20.items()
                if not place or k == place
            }
            if admin
            else {},
            reviewed17=self.review17 if admin else {},
            detectors16=self.detector_data() if admin else {},
            sensors15={k: inspector15.readiness(self.hass, p, t) for k, p in self.places.items()}
            if admin
            else {},
            stats14=self.stats14,
            recovered14=getattr(self.store, "recovered14", []),
            coverage=self.coverage,
            history=self.history,
            truncated=self.truncated,
            notification_error=self.notification_error,
        )
