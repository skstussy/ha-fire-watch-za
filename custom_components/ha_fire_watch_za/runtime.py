"""Shared schedule, local history, delivery, snapshots and user actions."""

import asyncio
from secrets import token_hex
from time import time

from .analytics import measurement
from .const import DAY, DOMAIN, SENSORS
from .model import decisions, merge, quiet, snapshot
from .providers import place_health, set_expiry, unavailable


class Watch:
    def __init__(self, hass, entry, client, store, data, now, dispatch):
        self.dispatch = dispatch
        self.hass, self.entry, self.client, self.store = hass, entry, client, store
        self.options = entry.options
        self.places = {p["id"]: p for p in self.options["places"]}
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
        self.notification_error = False

    def points(self):
        return {k: p["location"] for k, p in self.places.items()}

    async def save(self):
        await self.store.async_save(
            dict(
                rows=self.rows,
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

    def buttons(self, key, now):
        token = token_hex(16)
        self.actions = {k: a for k, a in self.actions.items() if a[1] > now}
        self.actions[token] = [key, now + 3600]
        return [
            {
                "action": "URI",
                "title": "Open dashboard",
                "uri": self.options.get("dashboard", "/lovelace"),
            },
            {"action": "FWZA_ACK_" + token, "title": "Acknowledge"},
            {"action": "FWZA_WAIT_" + token, "title": "Snooze place 30 min"},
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
                self.states[key]["snoozed"] = t + 1800
                if key in self.snap:
                    self.snap[key]["snoozed"] = t + 1800
            self.record(
                t,
                key,
                "response",
                "Direct pushes snoozed for 30 minutes" if waiting else "Alert acknowledged",
            )
            await self.save()
            self.dispatch(self.hass, DOMAIN + "_update")

    async def notify(self, p, message):
        from homeassistant.exceptions import HomeAssistantError

        delivered = False
        buttons = self.buttons(p["id"], int(time()))
        for phone in p.get("phones", []):
            if not phone.startswith("mobile_app_") or not self.hass.services.has_service(
                "notify", phone
            ):
                self.notification_error = True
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
            except HomeAssistantError:
                self.notification_error = True
        return delivered

    async def command(self, action, place, index, revision=None):
        t = int(time())
        if action == "refresh":
            await self.tick()
            return
        p = self.places[place]
        if action == "test":
            if t - self.tested < 60:
                raise ValueError
            self.tested = t
            self.notification_error = False
            if not await self.notify(p, "Test notification · no incident reported by this test."):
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
            self.states[place] = {}
            await self.save()
        await self.tick()

    def evaluate(self, t, fresh, imported, readings):
        """Run spatial work off the event loop using captured sensor readings."""
        results = {}
        events = {}
        for key, p in self.places.items():
            self.mutes[key] = [m for m in self.mutes[key] if m[2] > t]
            health = {k: place_health(h, key) for k, h in self.health.items()}
            failed = {k for k, h in health.items() if unavailable(h, t)}
            snap, valid = snapshot(
                p, self.rows, self.forecasts, failed, t, self.mutes[key], readings.get(key), fresh
            )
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
                    [t, snap.get("wind"), snap.get("direction"), snap.get("pm"), snap["local"]]
                )
            self.archive[key] = [a for a in history if self.history and a[0] >= t - self.days * DAY]
            results[key] = snap
            events[key] = decisions(p, snap, valid, fresh, failed, self.states[key], t, imported)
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
            before = {k: len(v) for k, v in self.archive.items()}
            self.snap, events = await self.hass.async_add_executor_job(
                self.evaluate, t, fresh, imported, readings
            )
            if self.closed:
                return
            messages = []
            for key, items in events.items():
                p = self.places[key]
                state = self.states[key]
                selected = {k: v for k, v in items.items() if k in p["alerts"]}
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
                sent = await self.notify(p, message)
                if p.get("phones"):
                    self.record(
                        t,
                        p["id"],
                        "delivery",
                        "Accepted by notify service" if sent else "Notify service failed",
                    )
            if messages:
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
            days=self.days,
            archive=self.archive,
            coverage=self.coverage,
            history=self.history,
            truncated=self.truncated,
            notification_error=self.notification_error,
        )
