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


class HistoryStore:
    def __init__(self, hass, key):
        self.hass = hass
        self.key = key
        self.index = {}
        self.rows = None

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
        data = await self.store().async_load() or {}
        self.index = data.get("parts", {})
        if self.index:
            rows = []
            for d in sorted(self.index, key=int, reverse=True):
                try:
                    part = await self.store("." + d).async_load()
                except OSError, ValueError:
                    part = None
                if not await self.hass.async_add_executor_job(verified, part, d, self.index[d]):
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
        if rows is not self.rows:
            parts = await self.hass.async_add_executor_job(partition, rows)
            index = {}
            for d, (digest, size, items) in parts.items():
                index[d] = [digest, size]
                if self.index.get(d) != index[d]:
                    await self.store("." + d).async_save({"rows": items})
        await self.store().async_save({**data, "parts": index})
        for d in self.index.keys() - index.keys():
            await self.store("." + d).async_remove()
        self.rows = rows
        self.index = index

    async def async_remove(self):
        data = await self.store().async_load() or {}
        for d in data.get("parts", {}):
            await self.store("." + d).async_remove()
        await self.store().async_remove()
