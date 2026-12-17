"""Shared schedule, local history, delivery, snapshots and user actions."""

import asyncio
from secrets import token_hex
from time import time

from .analytics import measurement
from .const import DAY, DOMAIN, SENSORS
from .intelligence import schedule, validate_boundary
from .language import translate
from .model import decisions, merge, position, quiet, snapshot
from .providers import place_health, set_expiry, unavailable


class Watch:
    def __init__(self, hass, entry, client, store, data, now, dispatch):
        self.dispatch = dispatch
        self.hass, self.entry, self.client, self.store = hass, entry, client, store
        self.options = entry.options
        self.places = {p["id"]: p for p in self.options["places"]}
        self.boundaries = {
            k: data.get("boundaries", {}).get(k, [])
            if data.get("points", {}).get(k) == p["location"]
            else []
            for k, p in self.places.items()
        }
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
        self.archive = {
            k: data.get("archive", {}).get(k, [])
            if data.get("points", {}).get(k) == p["location"]
            else []
            for k, p in self.places.items()
        }
        self.actions = {
            k: a for k, a in data.get("actions", {}).items() if a[0] in self.places and a[1] > now
        }
        self.mutes = {k: data.get("mutes", {}).get(k, []) for k in self.places}
        self.states = {
            k: data.get("states", {}).get(k, {}) if data.get("config", {}).get(k) == p else {}
            for k, p in self.places.items()
        }
        unchanged = data.get("points") == self.points()
        self.forecasts = data.get("forecasts", {}) if unchanged and self.options["forecast"] else {}
        self.health = {}
        self.audit = [a for a in data.get("audit", []) if a["place"] in self.places][:200]
        self.client.blocked = data.get("blocked", {})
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
                boundaries=self.boundaries,
                delivery=self.delivery,
                saws=self.saws,
                audit=self.audit,
                archive=self.archive,
                actions=self.actions,
                health=self.health,
                states=self.states,
                points=self.points(),
                config=self.places,
                forecasts=self.forecasts,
                mutes=self.mutes,
                blocked=self.client.blocked,
                coverage=self.coverage,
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

    def buttons(self, key, now, phone=None, remind=False):
        token = token_hex(16)
        self.actions = {k: a for k, a in self.actions.items() if a[1] > now}
        p = self.places[key]
        delay = p.get("remind", 0) if remind else 0
        self.actions[token] = [key, now + 3600, phone, now + delay * 60 if delay else 0]
        af = p.get("language") == "af"
        return [
            {
                "action": "URI",
                "title": "Open paneel" if af else "Open dashboard",
                "uri": self.options.get("dashboard", "/lovelace"),
            },
            {"action": "FWZA_ACK_" + token, "title": "Erken" if af else "Acknowledge"},
            {
                "action": "FWZA_WAIT_" + token,
                "title": ("Sluimer " if af else "Snooze place ") + str(p.get("snooze", 30)) + " min",
            },
        ]

    async def phone_action(self, event):
        action = event.data.get("action")
        if not isinstance(action, str) or not action.startswith(("FWZA_ACK_", "FWZA_WAIT_")):
            return
        async with self.lock:
            if self.closed:
                return
            t = int(time())
            entry = self.actions.pop(action.split("_", 2)[2], None)
            if not entry or entry[1] <= t:
                return
            key = entry[0]
            waiting = action.startswith("FWZA_WAIT_")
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
            buttons = self.buttons(key, now, phone, remind)
            token = buttons[1]["action"].split("_", 2)[2]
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
                        "data": {"actions": buttons},
                    },
                    blocking=True,
                )
                delivered = True
                outcomes[phone] = [now, True]
            except HomeAssistantError:
                self.actions.pop(token, None)
                self.notification_error = True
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
                success = await self.notify(p, "Test notification · no incident reported by this test.")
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
            self.states[place] = {
                k: v
                for k, v in self.states[place].items()
                if k in ("snoozed", "brief_day", "members", "tracks", "last")
            }
            await self.save()
        await self.tick()

    def evaluate(self, t, fresh, imported, readings, indoor=None):
        """Run spatial work off the event loop using captured sensor readings."""
        results = {}
        events = {}
        for key, p in self.places.items():
            self.mutes[key] = [m for m in self.mutes[key] if m[2] > t]
            health = {k: place_health(h, key) for k, h in self.health.items()}
            failed = {k for k, h in health.items() if unavailable(h, t)}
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
            )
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
                    ]
                )
            self.archive[key] = [a for a in history if self.history and a[0] >= t - self.days * DAY]
            results[key] = snap
            events[key] = decisions(p, snap, valid, fresh, failed, self.states[key], t, imported)
            snap.pop("_schedule", None)
            snap.pop("_repeats", None)
            if not quiet(p, t) and (brief := schedule(p, snap, self.states[key], t)):
                events[key]["briefing"] = brief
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
                content = await self.client.fetch(source, list(self.places.values()), h, t, backfill)
                changed = True
                self.coverage.append([t, source, content is not None and not unavailable(h, t)])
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
            if incoming or (self.rows and self.rows[-1][0] < t - days * DAY):
                self.rows, new, limited = await self.hass.async_add_executor_job(
                    merge, self.rows, incoming, t, days
                )
                self.truncated = limited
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
                key: measurement(self.hass.states.get(p["local_pm"]), t)
                for key, p in self.places.items()
                if p.get("local_pm")
            }
            indoor = {
                key: measurement(self.hass.states.get(p["indoor_pm"]), t)
                for key, p in self.places.items()
                if p.get("indoor_pm")
            }
            before = {k: len(v) for k, v in self.archive.items()}
            self.snap, events = await self.hass.async_add_executor_job(
                self.evaluate, t, fresh, imported, readings, indoor
            )
            if self.closed:
                return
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
                    action[3] = 0
                    changed = True
                    if (
                        phone in p.get("phones", [])
                        and p.get("remind")
                        and not quiet(p, t)
                        and self.states[key].get("snoozed", 0) <= t
                    ):
                        reason = (
                            "Earlier alert unacknowledged. Check the dashboard for current conditions."
                        )
                        reminders.append((dict(p, phones=[phone]), reason))
                        events[key]["overdue"] = reason
            for key, items in events.items():
                p = self.places[key]
                state = self.states[key]
                selected = {k: v for k, v in items.items() if k in p["alerts"] or k == "briefing"}
                if state.get("snoozed", 0) > t:
                    if selected:
                        self.record(t, key, "response", "Direct push skipped during snooze")
                    continue
                if quiet(p, t):
                    if selected:
                        state["pending"] = sorted(set(selected) | set(state.get("pending", [])))
                else:
                    pending = state.pop("pending", [])
                    snap = self.snap[key]
                    digest = []
                    if "smoke" in pending and snap["smoke"]:
                        digest.append("Possible smoke")
                    if "particles" in pending and (snap["peak"] or 0) >= p["threshold"]:
                        digest.append("Elevated regional particles")
                    if "stale" in pending and state.get("failed"):
                        digest.append("Provider delayed")
                    if "detection" in pending and snap["count"]:
                        digest.append("Heat observed in the last 24 h")
                    if "local" in pending and (snap["local"] or 0) >= p.get("local_threshold", 35):
                        digest.append("Elevated household PM2.5")
                    if (
                        set(pending).intersection({"shift", "window"})
                        and snap["smoke"]
                        and "smoke" not in pending
                    ):
                        digest.append("Possible smoke")
                    if (
                        set(pending).intersection({"repeat", "closer"})
                        and snap["count"]
                        and "detection" not in pending
                    ):
                        digest.append("Heat observed in the last 24 h")
                    if "restored" in pending and not state["failed"]:
                        digest.append("Providers available")
                    if "indoor" in pending and (snap["indoor"] or 0) >= p.get("indoor_limit", 35):
                        digest.append("Indoor PM2.5 elevated")
                    if "weather_watch" in pending and snap["fire_weather"]:
                        digest.append("Personal weather thresholds met")
                    if set(pending).intersection({"property", "zone"}) and snap["count"]:
                        digest.append("Earlier heat observation in a monitored zone")
                    if digest or selected:
                        messages.append((p, "\n".join([*selected.values(), *digest])))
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
            for p, message in messages:
                sent = (
                    await self.notify(p, message, remind=True)
                    if p.get("remind") and "briefing" not in events[p["id"]]
                    else await self.notify(p, message)
                )
                if p.get("phones"):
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

    def payload(self, revision=None):
        t = int(time())
        return dict(
            now=t,
            revision=self.revision,
            rows=self.rows if revision != self.revision else None,
            places=[
                {k: v for k, v in p.items() if k != "phones"} | {"targets": len(p.get("phones", []))}
                for p in self.places.values()
            ],
            home={
                "latitude": self.hass.config.latitude,
                "longitude": self.hass.config.longitude,
            },
            snap=self.snap,
            health={k: dict(h, failed=unavailable(h, t)) for k, h in self.health.items()},
            audit=self.audit,
            saws=self.saws,
            delivery={
                k: [self.delivery.get(k, {}).get(phone) for phone in p.get("phones", [])]
                for k, p in self.places.items()
            },
            storage_bytes=sum(v[1] for v in getattr(self.store, "index", {}).values()),
            days=self.days,
            archive=self.archive,
            coverage=self.coverage,
            history=self.history,
            truncated=self.truncated,
            notification_error=self.notification_error,
        )
