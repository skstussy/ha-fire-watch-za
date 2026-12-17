"""Fire Watch ZA button platform."""

from time import time

from homeassistant.components.button import ButtonEntity
from homeassistant.exceptions import HomeAssistantError

from .controls import Control


async def async_setup_entry(hass, entry, async_add_entities):
    rt = entry.runtime_data
    async_add_entities(
        [
            WatchControl(rt, key, field)
            for key in rt.places
            for field in ["test", "clear", "refresh", "ack"]
        ]
    )


class WatchControl(Control, ButtonEntity):
    async def async_press(self):
        try:
            if self.field == "ack":
                record = next(
                    (
                        r
                        for r in self.rt.journal
                        if r["place"] == self.place
                        and r["attempts"]
                        and r["status"] != "ack"
                        and r["time"] + 60 * self.place_data.get("expiry", 60) > time()
                    ),
                    None,
                )
                if record:
                    await self.rt.manage(self.place, "ack", {"id": record["id"]})
            else:
                await self.rt.command(self.field, self.place, None)
        except ValueError as err:
            raise HomeAssistantError("Check phone services and the test cooldown.") from err
