"""One shared installation with individually editable monitoring places."""

import re
from time import time
from uuid import uuid4

import probatio as vol
from homeassistant import config_entries
from homeassistant.core import callback
from homeassistant.helpers.selector import selector

from . import air20, air21
from .analytics import conflicts
from .const import ADVANCED, DOMAIN, INTERVALS, NAME, PARTICLES
from .household import SOUNDS, destinations, sound_routes
from .operations import STATION


def number(low, high, unit):
    return selector(
        {
            "number": {
                "min": low,
                "max": high,
                "step": 1,
                "mode": "box",
                "unit_of_measurement": unit,
            }
        }
    )


def choices(values, multiple=False, translation=None):
    return selector(
        {
            "select": {
                "options": values,
                "multiple": multiple,
                "mode": "dropdown",
                **({"translation_key": translation} if translation else {}),
            }
        }
    )


def place_schema(hass, p):
    home = {"latitude": hass.config.latitude, "longitude": hass.config.longitude}
    phones = sorted(
        s for s in hass.services.async_services().get("notify", {}) if s.startswith("mobile_app_")
    )
    form = {
        **{
            vol.Optional(k, description={"suggested_value": p[k]} if p.get(k) else {}): selector(
                {"entity": {"filter": [{"domain": domain} for domain in choices11]}}
            )
            for k, choices11 in {
                "opening": ["binary_sensor"],
                "hvac": ["fan", "climate", "switch"],
            }.items()
        },
        **{
            vol.Optional(
                field, description={"suggested_value": p[field]} if p.get(field) else {}
            ): selector(
                {
                    "entity": {
                        "filter": [
                            {
                                "domain": "sensor",
                                "device_class": "pm10" if field.startswith("pm10") else "pm25",
                            }
                        ]
                    }
                }
            )
            for field in PARTICLES
        },
        vol.Optional(
            "purifier", description={"suggested_value": p["purifier"]} if p.get("purifier") else {}
        ): selector({"entity": {"filter": [{"domain": "fan"}, {"domain": "switch"}]}}),
        vol.Required(
            "persist17", default=str(max(2, int(p["persist17"])) if int(p.get("persist17", 0)) else 0)
        ): choices(["0", *[str(n) for n in range(2, 13)]]),
        vol.Required("cool17", default=p.get("cool17", 180)): number(0, 1440, "min"),
        vol.Required("reset17", default=p.get("reset17", 30)): number(5, 180, "min"),
        vol.Required("group_push", default=p.get("group_push", False)): bool,
        vol.Required("pair_radius", default=p.get("pair_radius", 2)): number(1, 10, "km"),
        vol.Required("pair_minutes", default=p.get("pair_minutes", 90)): number(10, 360, "min"),
        vol.Required("pm10_limit", default=p.get("pm10_limit", 50)): number(1, 1000, "µg/m³"),
        vol.Required("dry_limit", default=p.get("dry_limit", 7)): number(1, 30, "d"),
        vol.Required("estate_type", default=p.get("estate_type", "home")): choices(
            [
                "home",
                "farm",
                "vineyard",
                "smallholding",
                "forest",
                "industrial",
                "reserve",
                "holiday",
                "business",
                "school",
                "remote",
            ],
            translation="estate_type",
        ),
        vol.Required("include_summary", default=p.get("include_summary", False)): bool,
        vol.Required("profile", default=p.get("profile", "all")): choices(
            ["all", "zones_smoke", "off"], translation="profile"
        ),
        vol.Required("evening", default=p.get("evening", False)): bool,
        vol.Required("evening_at", default=p.get("evening_at", "18:00:00")): selector({"time": {}}),
        vol.Required("weekdays", default=p.get("weekdays", False)): bool,
        vol.Required("changes_only", default=p.get("changes_only", False)): bool,
        vol.Required("shared_ack", default=p.get("shared_ack", False)): bool,
        vol.Required("repeat_limit", default=p.get("repeat_limit", 1)): number(1, 3, "×"),
        vol.Required("expiry", default=p.get("expiry", 60)): number(60, 240, "min"),
        **{
            vol.Optional(
                field, description={"suggested_value": p[field]} if p.get(field) else {}
            ): selector({"entity": {"filter": [{"domain": "sensor"}]}})
            for field in STATION
        },
        vol.Required("escalate", default=p.get("escalate", True)): bool,
        vol.Required("push_enabled", default=p.get("push_enabled", True)): bool,
        vol.Required("smoke_enabled", default=p.get("smoke_enabled", True)): bool,
        vol.Required("name", default=p.get("name", "Home")): str,
        vol.Required("location", default=p.get("location", home)): selector({"location": {}}),
        vol.Required("radius", default=p.get("radius", 25)): number(1, 150, "km"),
        vol.Required("inner", default=p.get("inner", 0)): number(0, 149, "km"),
        vol.Required("outer", default=p.get("outer", 0)): number(0, 149, "km"),
        vol.Required("hot", default=p.get("hot", 32)): number(15, 50, "°C"),
        vol.Required("dry", default=p.get("dry", 25)): number(5, 90, "%"),
        vol.Required("gust_limit", default=p.get("gust_limit", 45)): number(5, 160, "km/h"),
        vol.Optional(
            "indoor_pm", description={"suggested_value": p["indoor_pm"]} if p.get("indoor_pm") else {}
        ): selector({"entity": {"filter": [{"domain": "sensor", "device_class": "pm25"}]}}),
        vol.Required("indoor_limit", default=p.get("indoor_limit", 35)): number(1, 500, "µg/m³"),
        vol.Required("brief", default=p.get("brief", False)): bool,
        vol.Required("brief_at", default=p.get("brief_at", "07:00:00")): selector({"time": {}}),
        vol.Required("remind", default=p.get("remind", 0)): number(0, 55, "min"),
        vol.Required("snooze", default=p.get("snooze", 30)): number(5, 240, "min"),
        vol.Required("language", default=p.get("language", "en")): choices(
            [{"label": "English", "value": "en"}, {"label": "Afrikaans", "value": "af"}]
        ),
        vol.Required("threshold", default=p.get("threshold", 35)): number(1, 500, "µg/m³"),
        vol.Required("local_threshold", default=p.get("local_threshold", 35)): number(1, 500, "µg/m³"),
        vol.Required("require_local", default=p.get("require_local", False)): bool,
        vol.Required("require_pm", default=p.get("require_pm", False)): bool,
        vol.Required("low", default=p.get("low", False)): bool,
        vol.Required("cooldown", default=p.get("cooldown", 60)): number(10, 720, "min"),
        vol.Required("start", default=p.get("start", "22:00:00")): selector({"time": {}}),
        vol.Required("end", default=p.get("end", "06:00:00")): selector({"time": {}}),
        vol.Optional("alerts", default=p.get("alerts", [])): choices(
            [
                *ADVANCED,
                "station_lost",
                "divergence",
                "alignment",
                "rising",
                "area",
                "approaching",
                "weather_watch",
                "zone",
                "property",
                "indoor",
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
            ],
            True,
            "alerts",
        ),
        vol.Optional(
            "local_pm", description={"suggested_value": p["local_pm"]} if p.get("local_pm") else {}
        ): selector({"entity": {"filter": [{"domain": "sensor", "device_class": "pm25"}]}}),
    }
    if phones:
        form[vol.Optional("phones", default=[v for v in p.get("phones", []) if v in phones])] = choices(
            phones, True
        )
    return vol.Schema(form)


def valid(place, others):
    loc = place["location"]
    return (
        1 <= len(place["name"].strip()) <= 36
        and max(place.get("inner", 0), place.get("outer", 0)) < place["radius"]
        and (not place.get("outer") or place["outer"] > place.get("inner", 0))
        and not conflicts(place)
        and (not place.get("require_local") or bool(place.get("local_pm")))
        and -35 <= loc["latitude"] <= -22
        and 16 <= loc["longitude"] <= 33.1
        and not any(p["name"].casefold() == place["name"].strip().casefold() for p in others)
    )


def sources(data):
    return vol.Schema(
        {
            vol.Required("row_limit", default=data.get("row_limit", 150000)): number(
                1000, 250000, "rows"
            ),
            vol.Required("annual", default=data.get("annual", False)): bool,
            vol.Required("statistics", default=data.get("statistics", False)): bool,
            vol.Required("forecast", default=data.get("forecast", False)): bool,
            vol.Required("history", default=data.get("history", True)): bool,
            vol.Required("days", default=str(data.get("days", 7))): choices(
                ["7", "14", "30", "60", "90"], translation="retention"
            ),
            vol.Optional("dashboard", default=data.get("dashboard", "/lovelace")): str,
            **{
                vol.Required(k, default=data.get(k, v)): number(v, v * 4, "min")
                for k, v in INTERVALS.items()
            },
        }
    )


class Setup(config_entries.ConfigFlow, domain=DOMAIN):
    VERSION = 1

    async def async_step_user(self, user_input=None):
        if self._async_current_entries():
            return self.async_abort(reason="single_instance_allowed")
        if user_input and valid(user_input, []):
            self.place = dict(user_input, id=uuid4().hex)
            return await self.async_step_providers()
        return self.async_show_form(
            step_id="user",
            data_schema=place_schema(self.hass, user_input or {}),
            errors={"base": "place"} if user_input else {},
        )

    async def async_step_providers(self, user_input=None):
        if user_input and not re.fullmatch(
            r"/[A-Za-z0-9_-]+(?:/[A-Za-z0-9_-]+)*", user_input.get("dashboard", "/lovelace")
        ):
            return self.async_show_form(
                step_id="providers", data_schema=sources(user_input), errors={"dashboard": "dashboard"}
            )
        if user_input:
            return self.async_create_entry(
                title=NAME, data={}, options=dict(user_input, places=[self.place])
            )
        return self.async_show_form(step_id="providers", data_schema=sources({}))

    @staticmethod
    @callback
    def async_get_options_flow(config_entry):
        return Manage()


class Manage(config_entries.OptionsFlowWithReload):
    async def async_step_init(self, user_input=None):
        self.settings = dict(self.config_entry.options)
        rt = self.config_entry.runtime_data
        self.places = [
            dict(
                p,
                detectors=[
                    {k: v for k, v in d.items() if k != "diagnostics"}
                    for d in rt.places[p["id"]].get("detectors", [])
                ],
            )
            if rt and p["id"] in rt.places
            else p
            for p in self.settings.pop("places")
        ]
        return self.async_show_menu(
            step_id="init",
            menu_options=["edit", "monitor20", "detectors", "delivery16", "add", "providers"]
            + (["remove"] if len(self.places) > 1 else []),
        )

    def finish(self):
        return self.async_create_entry(data=dict(self.settings, places=self.places))

    async def async_step_providers(self, user_input=None):
        if user_input and not re.fullmatch(
            r"/[A-Za-z0-9_-]+(?:/[A-Za-z0-9_-]+)*", user_input.get("dashboard", "/lovelace")
        ):
            return self.async_show_form(
                step_id="providers", data_schema=sources(user_input), errors={"dashboard": "dashboard"}
            )
        if user_input:
            self.settings = user_input
            return self.finish()
        return self.async_show_form(step_id="providers", data_schema=sources(self.settings))

    def choose(self, step):
        return self.async_show_form(
            step_id=step,
            data_schema=vol.Schema(
                {
                    vol.Required("place"): choices(
                        [{"value": p["id"], "label": p["name"]} for p in self.places]
                    )
                }
            ),
        )

    async def async_step_remove(self, user_input=None):
        if user_input and len(self.places) > 1:
            self.places = [p for p in self.places if p["id"] != user_input["place"]]
            return self.finish()
        return self.choose("remove")

    async def async_step_edit(self, user_input=None):
        if not user_input:
            return self.choose("edit")
        self.place = next(p for p in self.places if p["id"] == user_input["place"])
        return await self.async_step_place()

    async def async_step_add(self, user_input=None):
        if len(self.places) >= 20:
            return self.async_abort(reason="limit")
        self.place = {"id": uuid4().hex, "name": ""}
        return await self.async_step_place()

    async def async_step_place(self, user_input=None):
        others = [p for p in self.places if p["id"] != self.place["id"]]
        if user_input and valid(user_input, others):
            replacement = dict(
                user_input,
                id=self.place["id"],
                detectors=self.place.get("detectors", []),
                **{k: self.place[k] for k in air20.OPTIONS if k in self.place},
            )
            self.places = [replacement if p["id"] == self.place["id"] else p for p in self.places]
            if len(others) == len(self.places):
                self.places.append(replacement)
            return self.finish()
        return self.async_show_form(
            step_id="place",
            data_schema=place_schema(self.hass, user_input or self.place),
            errors={"base": "place"} if user_input else {},
        )

    async def async_step_monitor20(self, user_input=None):
        if not user_input and len(self.places) > 1:
            return self.choose("monitor20")
        self.site20 = user_input["place"] if user_input else self.places[0]["id"]
        self.suggestions21 = {}
        self.candidates21 = air21.monitor_channels(
            self.hass, self.hass.states.async_all("sensor"), int(time())
        )
        if "indoor_pm" in self.candidates21.values():
            return await self.async_step_discover21()
        return await self.async_step_airmap20()

    async def async_step_discover21(self, user_input=None):
        from homeassistant.helpers import entity_registry as er

        p = next(v for v in self.places if v["id"] == self.site20)
        if user_input is not None:
            primary = user_input.get("primary")
            if primary:
                reg = er.async_get(self.hass)
                fresh = air21.monitor_channels(
                    self.hass, self.hass.states.async_all("sensor"), int(time())
                )
                devices = {eid: item.device_id for eid in fresh if (item := reg.async_get(eid))}
                self.suggestions21 = air21.suggestions(primary, fresh, devices, p)
            return await self.async_step_airmap20()
        candidates = sorted(k for k, v in self.candidates21.items() if v == "indoor_pm")
        return self.async_show_form(
            step_id="discover21", data_schema=vol.Schema({vol.Optional("primary"): choices(candidates)})
        )

    async def async_step_airmap20(self, user_input=None):
        p = next(v for v in self.places if v["id"] == self.site20)
        roles = {
            "indoor_pm": "pm25",
            "pm10_in": "pm10",
            "local_pm": "pm25",
            "pm10_out": "pm10",
            **{k: v[0] for k, v in air20.CONTEXT.items()},
        }
        errors = {}
        if user_input is not None:
            updated = {k: v for k, v in p.items() if k not in roles}
            updated.update(user_input)
            fields = [updated[k] for k in roles if updated.get(k)]
            if (
                conflicts(updated)
                or any(v in {p.get(k) for k in STATION} for v in fields)
                or len(set(fields)) != len(fields)
                or (p.get("require_local") and not updated.get("local_pm"))
                or not 1 <= len(updated["room20"].strip()) <= 32
            ):
                errors["base"] = "mapping20"
            elif any(
                eid
                in {other.get(k) for k in ("indoor_pm", "local_pm", "pm10_in", "pm10_out", *PARTICLES)}
                for eid in fields
                for other in self.places
                if other["id"] != p["id"]
            ):
                errors["base"] = "mapping20"
            else:
                self.places = [updated if v["id"] == p["id"] else v for v in self.places]
                return self.finish()
        defaults = user_input if user_input is not None else {**p, **self.suggestions21}
        fields = {vol.Required("room20", default=defaults.get("room20", "Indoor")): str}
        for k, kind in roles.items():
            match = {"domain": "sensor"}
            if k == "tvoc20":
                match["device_class"] = [
                    "volatile_organic_compounds",
                    "volatile_organic_compounds_parts",
                ]
            elif kind != "formaldehyde":
                match["device_class"] = kind
            fields[
                vol.Optional(k, description={"suggested_value": defaults[k]} if defaults.get(k) else {})
            ] = selector({"entity": {"filter": [match]}})
        for k, lo, hi, initial, unit in (
            ("cadence20", 5, 15, 5, "min"),
            ("settle20", 0, 120, 30, "min"),
            ("indoor_limit", 1, 500, 35, "µg/m³"),
            ("rise20", 1, 500, 10, "µg/m³"),
            ("dwell20", 5, 60, 15, "min"),
        ):
            fields[vol.Required(k, default=defaults.get(k, initial))] = number(lo, hi, unit)
        return self.async_show_form(step_id="airmap20", data_schema=vol.Schema(fields), errors=errors)

    async def async_step_detectors(self, user_input=None):
        if not user_input and len(self.places) > 1:
            return self.choose("detectors")
        self.site16 = user_input["place"] if user_input else self.places[0]["id"]
        return await self.async_step_alarms()

    async def async_step_alarms(self, user_input=None):
        from .household import TYPES

        p = next(v for v in self.places if v["id"] == self.site16)
        current = {d["entity"]: d for d in p.get("detectors", [])}
        errors = {}
        if user_input is not None:
            ids = list(user_input.get("alarms", []))
            if not user_input.get("remove_missing"):
                ids.extend(e for e in current if e not in ids)
            other = {d["entity"] for v in self.places if v != p for d in v.get("detectors", [])}
            chosen = []
            for eid in ids:
                state = self.hass.states.get(eid)
                if eid in current and (not state or not state.attributes.get("device_class")):
                    chosen.append(current[eid])
                    continue
                kind = state.attributes.get("device_class") if state else None
                if eid in other or not eid.startswith("binary_sensor.") or kind not in TYPES:
                    errors["base"] = "detector"
                    break
                prior = current.get(eid, {})
                if prior.get("kind") != kind:
                    prior = {}
                room = prior.get("room") or state.name
                chosen.append(
                    dict(
                        entity=eid,
                        kind=kind,
                        room=room,
                        health=self.health16(eid),
                        targets=prior.get("targets", []),
                        sounds18=prior.get("sounds18", {}),
                        ready19=prior.get("ready19", []),
                        feedback19=prior.get("feedback19", False),
                        identity=prior.get("identity"),
                    )
                )
            if not errors and len(chosen) == len(set(ids)):
                self.places = [dict(v, detectors=chosen) if v == p else v for v in self.places]
                return self.finish()
        return self.async_show_form(
            step_id="alarms",
            errors=errors,
            data_schema=vol.Schema(
                {
                    **({vol.Optional("remove_missing", default=False): bool} if current else {}),
                    vol.Optional("alarms", description={"suggested_value": list(current)}): selector(
                        {
                            "entity": {
                                "multiple": True,
                                "filter": [
                                    {"domain": "binary_sensor", "device_class": k} for k in TYPES
                                ],
                            }
                        }
                    ),
                }
            ),
        )

    def health16(self, eid):
        from homeassistant.helpers import entity_registry as er

        reg = er.async_get(self.hass)
        selected = reg.async_get(eid)
        result = {}
        if selected and selected.device_id:
            for row in er.async_entries_for_device(reg, selected.device_id):
                ent = self.hass.states.get(row.entity_id)
                if not ent:
                    continue
                kind = ent.attributes.get("device_class")
                if kind in ("battery", "tamper", "problem") and row.domain in (
                    "sensor",
                    "binary_sensor",
                ):
                    result[kind if row.domain == "sensor" else "binary_" + kind] = row.entity_id
        return result

    async def async_step_delivery16(self, user_input=None):
        choices16 = {d["entity"]: p for p in self.places for d in p.get("detectors", [])}
        if not choices16:
            return self.async_abort(reason="no_alarms")
        if user_input:
            self.eid16 = user_input["entity"]
            self.site16 = choices16[self.eid16]["id"]
            return await self.async_step_room16()
        return self.async_show_form(
            step_id="delivery16",
            data_schema=vol.Schema(
                {
                    vol.Required("entity"): choices(
                        [{"value": k, "label": v["name"] + " · " + k} for k, v in choices16.items()]
                    )
                }
            ),
        )

    async def async_step_room16(self, user_input=None):
        p = next(v for v in self.places if v["id"] == self.site16)
        d = next(v for v in p["detectors"] if v["entity"] == self.eid16)
        phones = sorted(
            s
            for s in self.hass.services.async_services().get("notify", {})
            if s.startswith("mobile_app_")
        )
        try:
            sound_map = sound_routes(d, phones, user_input or {})
        except ValueError:
            sound_map = None
        if (
            user_input
            and sound_map is not None
            and user_input["room"].strip()
            and set(user_input.get("targets", [])) <= set(phones)
        ):
            ds = [
                dict(
                    v,
                    room=user_input["room"].strip(),
                    sounds18=sound_map,
                    feedback19=user_input.get("feedback19", False),
                    ready19=[
                        k
                        for k in user_input.get("ready19", [])
                        if k in user_input.get("targets", [])
                        and sound_map.get(k) == d.get("sounds18", {}).get(k)
                    ],
                    targets=user_input.get("targets", [])
                    if user_input.get("drop_offline")
                    else destinations(d, phones, user_input.get("targets", [])),
                )
                if v == d
                else v
                for v in p["detectors"]
            ]
            self.places = [dict(v, detectors=ds) if v == p else v for v in self.places]
            return self.finish()
        fields = {vol.Required("room", default=d["room"]): str}
        if set(d["targets"]) - set(phones):
            fields[vol.Optional("drop_offline", default=False)] = bool
        fields[vol.Optional("feedback19", default=d.get("feedback19", False))] = bool
        if phones:
            fields[
                vol.Optional("ready19", default=[x for x in d.get("ready19", []) if x in phones])
            ] = choices(phones, True)
            fields[vol.Optional("targets", default=[x for x in d["targets"] if x in phones])] = choices(
                phones, True
            )
            for mode in SOUNDS:
                selected = [
                    k
                    for k, v in d.get("sounds18", {}).items()
                    if v == mode and k in phones and k in d["targets"]
                ]
                fields[vol.Optional(mode, default=selected)] = choices(phones, True)
        return self.async_show_form(
            step_id="room16",
            data_schema=vol.Schema(fields),
            errors={"base": "sound18" if sound_map is None else "detector"} if user_input else {},
        )
