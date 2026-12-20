"""Accelerated thirty-day hourly schedule with five-minute recovery drills. No wall-clock stability or device claims."""

import asyncio
import json
import sys
from pathlib import Path
from time import perf_counter
from types import SimpleNamespace

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from custom_components.ha_fire_watch_za.household import observe
from custom_components.ha_fire_watch_za.runtime import Watch

START = 1797508800


class Memory:
    async def async_save(self, value):
        self.data = json.loads(json.dumps(value))


async def main(days=30):
    begin = perf_counter()
    points = [
        dict(
            id=f"place{i}",
            name=f"Test {i}",
            location=dict(latitude=-30, longitude=20 + i / 2),
            radius=25,
            cooldown=30,
            threshold=35,
            indoor_pm=f"sensor.indoor{i}",
            # Hourly ticks exceed the gap limit and restart settling each hour.
            # Use pre-settled synthetic channels for this sparse, accelerated run.
            settle20=0,
            detectors=[dict(entity=f"binary_sensor.synthetic{i}", kind="smoke", room="Test")],
            phones=[],
            alerts=[],
            require_pm=False,
            start="22:00",
            end="06:00",
        )
        for i in range(20)
    ]
    entry = SimpleNamespace(
        options=dict(
            history=True,
            days=days,
            forecast=True,
            places=points,
            firms=60,
            weather=180,
            air=720,
            statistics=True,
        )
    )
    store = Memory()
    w = None
    outages = 0
    ticks = 0
    for step in range(days * 24 * 12):
        if step % 12 and step % 288 not in (140, 141, 142, 143):
            continue
        ticks += 1
        t = START + step * 300
        if step % 288 == 0:
            if w:
                await w.save()
            w = Watch(
                SimpleNamespace(),
                entry,
                SimpleNamespace(blocked={}),
                store,
                getattr(store, "data", {}),
                t,
                None,
            )
        for alarms in w.household.values():
            row = next(iter(alarms.values()))
            phase = step % 288
            status = {132: "on", 140: "unavailable", 141: "on"}.get(phase, "off")
            fired = observe(row, status, t, initial=phase == 0)
            if phase == 141:
                assert fired == ["detector_restored"] and row["open"]
            elif phase == 142:
                assert fired == ["detector_clear"]
        for h in w.health.values():
            h.update(ok=t, due=t + 3600, valid_until=t + 3600, error=None)
        if step % 288 in (140, 141):
            w.health["N20"]["error"] = "Test interruption"
            outages += 1
        fresh = set()
        if step % 12 == 0:
            incoming = [
                [t, -30, p["location"]["longitude"] - 0.1, "N20", "high", "N20", "test", t, 8]
                for p in points
            ]
            w.rows = incoming + w.rows
            fresh = {tuple(v[:4]) for v in incoming}
            hours = [
                dict(
                    time=t + i * 3600,
                    direction=270,
                    wind=15,
                    dir80=270,
                    wind80=22,
                    pm=40 if i < 3 else 18,
                )
                for i in range(24)
            ]
            w.forecasts = {"weather": {p["id"]: hours for p in points}}
        snaps, _ = w.evaluate(
            t,
            fresh,
            set(),
            {p["id"]: [t, 12 + step % 41] for p in points},
            indoor={p["id"]: [t, 15 + step % 33] for p in points},
        )
        assert len(snaps) == 20
        for s in snaps.values():
            assert len(s["outlook"]) == 48
            if "N20" in s["failed"]:
                assert s["relevance"] is None
            else:
                assert s["ranked"]
    await w.save()
    assert all(len(s.get("scores13", [])) <= 504 for s in w.states.values())
    assert all(len(v) == days * 24 for v in w.archive.values())
    assert all(len(v["samples9"]) <= 577 for v in w.states.values())
    assert all(0 < len(d["trace"]) <= 288 and d["last"] == t for d in w.air20.values())
    # The seven-day context must remain bounded across outages and restores.
    assert all(0 < len(d["hours21"]) <= 169 for d in w.air20.values())
    assert all(d["hours21"][0][0] >= t - 7 * 86400 for d in w.air20.values())
    assert ticks == days * 28 and outages == days * 2
    print(
        f"{ticks} ticks, {ticks * 20} property evaluations, {days - 1} restarts,",
        outages,
        "interrupted ticks. Seconds",
        round(perf_counter() - begin, 2),
    )


if __name__ == "__main__":
    asyncio.run(main(60 if "--sixty" in sys.argv else 30))
