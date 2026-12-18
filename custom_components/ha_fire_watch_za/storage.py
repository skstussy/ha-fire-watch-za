"""Keep observation days separate from fast-changing settings and alert state."""

import json
from collections import defaultdict
from hashlib import sha256

from .const import DAY


def partition(rows):
    days = defaultdict(list)
    for r in rows:
        days[str(r[0] // DAY)].append(r)
    result = {}
    for d, items in days.items():
        data = json.dumps(items, separators=(",", ":")).encode()
        result[d] = (sha256(data).hexdigest(), len(data), items)
    return result


def verified(part, day, expected):
    try:
        rows = part["rows"]
        chunks = partition(rows)
        return len(chunks) == 1 and list(chunks[day][:2]) == expected
    except TypeError, KeyError, IndexError, ValueError:
        return False


SCHEMA = 2


def migrate(raw):
    """Read the original embedded rows and v1 daily partitions without modifying their input."""
    data = dict(raw or {})
    version = data.get("schema", 1)
    if type(version) is not int or version not in (1, SCHEMA):
        raise ValueError("Unsupported Fire Watch ZA storage schema. Restore a compatible backup.")
    if any(not str(day).isdigit() for day in data.get("parts", {})):
        raise ValueError("Invalid partition day")
    data["schema"] = SCHEMA
    return data


def suffix(day, slots):
    return "." + day + (".next" if slots.get(day) else "")


class HistoryStore:
    def __init__(self, hass, key):
        self.hass = hass
        self.key = key
        self.index = {}
        self.slots = {}
        self.rows = None
        self.recovered14 = []
        self.recoveries15 = []
        self.mirrors = set()
        self.backups = {}

    def store(self, suffix=""):
        from homeassistant.helpers.storage import Store

        return Store(
            self.hass,
            1,
            self.key + suffix,
            private=True,
            atomic_writes=True,
            serialize_in_event_loop=False,
        )

    async def async_load(self):
        data = migrate(await self.store().async_load())
        self.backups = data.get("backup_slots", {})
        self.slots = data.get("slots", {})
        self.recovered14.clear()
        self.recoveries15 = data.get("recoveries15", [])[-90:]
        self.mirrors = set(data.get("mirrors", [])) & data.get("parts", {}).keys()
        self.index = data.get("parts", {})
        if self.index:
            rows = []
            for d in sorted(self.index, key=int, reverse=True):
                try:
                    part = await self.store(suffix(d, self.slots)).async_load()
                except OSError, ValueError:
                    part = None
                if not await self.hass.async_add_executor_job(verified, part, d, self.index[d]):
                    if d in self.mirrors:
                        try:
                            backup = await self.store(suffix(d, self.backups) + ".mirror").async_load()
                        except OSError, ValueError:
                            backup = None
                        if await self.hass.async_add_executor_job(verified, backup, d, self.index[d]):
                            rows.extend(backup["rows"])
                            self.recovered14.append(d)
                            # A failed repair must not discard the verified in-memory copy.
                            try:
                                await self.store(suffix(d, self.slots)).async_save(backup)
                            except OSError:
                                status = "memory only"
                            else:
                                status = "restored"
                            from time import time

                            self.recoveries15 = [*self.recoveries15, [int(time()), d, status]][-90:]
                            continue
                    data.setdefault("gaps", []).append(d)
                    self.index[d] = ["invalid", 0]
                    for source in data.get("health", {}).values():
                        source["history"] = False
                else:
                    rows.extend(part["rows"])
            data["rows"] = rows
        return data

    async def async_save(self, data):
        data = dict(data)
        rows = data.pop("rows")
        index = self.index
        slots = dict(self.slots)
        retired = set()
        mirrors = self.mirrors.copy()
        backups = self.backups.copy()
        if rows is not self.rows:
            parts = await self.hass.async_add_executor_job(partition, rows)
            index = {}
            for d, (digest, size, items) in parts.items():
                index[d] = [digest, size]
                if self.index.get(d) != index[d]:
                    if d in self.index:
                        retired.add(suffix(d, self.slots))
                        slots[d] = not slots.get(d, False)
                    await self.store(suffix(d, slots)).async_save({"rows": items})
                # The manifest digest is authoritative even if a write is interrupted.
                if d not in mirrors or self.index.get(d) != index[d]:
                    if d in mirrors:
                        retired.add(suffix(d, self.backups) + ".mirror")
                        backups[d] = not backups.get(d, False)
                    await self.store(suffix(d, backups) + ".mirror").async_save({"rows": items})
                    mirrors.add(d)
        for d in self.index.keys() - index.keys():
            if d in mirrors:
                retired.update(("." + d + ".mirror", "." + d + ".next.mirror"))
                backups.pop(d, None)
                mirrors.discard(d)
            retired.update(("." + d, "." + d + ".next"))
            slots.pop(d, None)
        # The previous manifest stays readable until the atomic pointer switch succeeds.
        await self.store().async_save(
            {
                **data,
                "parts": index,
                "recoveries15": self.recoveries15,
                "schema": SCHEMA,
                "slots": slots,
                "mirrors": sorted(mirrors),
                "backup_slots": backups,
            }
        )
        self.rows = rows
        self.index = index
        self.backups = backups
        self.mirrors = mirrors
        self.slots = slots
        for name in retired:
            await self.store(name).async_remove()

    async def preview15(self):
        """Verify both active generations without writing files or changing the manifest."""

        location = getattr(self.store(), "path", None)

        def usage():
            import re
            from pathlib import Path

            if not location:
                return None
            path = Path(location)
            pattern = re.compile(re.escape(path.name) + r"(?:\.\d+(?:\.next)?(?:\.mirror)?)?")
            try:
                return sum(f.stat().st_size for f in path.parent.iterdir() if pattern.fullmatch(f.name))
            except OSError:
                return None

        async def valid(day, ending):
            try:
                part = await self.store(ending).async_load()
            except OSError, ValueError:
                return False
            return await self.hass.async_add_executor_job(verified, part, day, self.index[day])

        parts = []
        for d in sorted(self.index, key=int, reverse=True):
            primary = await valid(d, suffix(d, self.slots))
            mirror = await valid(d, suffix(d, self.backups) + ".mirror") if d in self.mirrors else None
            parts.append([d, primary, mirror])
        return dict(
            parts=parts,
            bytes=await self.hass.async_add_executor_job(usage),
            recovered=self.recoveries15,
        )

    async def async_remove(self):
        data = migrate(await self.store().async_load())
        for d in data.get("parts", {}):
            await self.store("." + d + ".next.mirror").async_remove()
            await self.store("." + d + ".mirror").async_remove()
            await self.store("." + d).async_remove()
            await self.store("." + d + ".next").async_remove()
        await self.store().async_remove()
