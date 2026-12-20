"""Build a self-contained fictional demo from the shipping card."""

import base64
import json
import random
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from custom_components.ha_fire_watch_za.const import VERSION  # noqa: E402
from custom_components.ha_fire_watch_za.model import snapshot  # noqa: E402
from custom_components.ha_fire_watch_za.operations import evidence  # noqa: E402

WWW = ROOT / "custom_components/ha_fire_watch_za/www"


def sample():
    rng = random.Random(421)
    t = 1797517800
    places = [
        dict(
            id=k,
            name=n,
            location={"latitude": a, "longitude": b},
            radius=r,
            threshold=35,
            require_pm=False,
            start="22:00",
            end="06:00",
            cooldown=60,
            alerts=["smoke", "detection"],
            targets=1,
        )
        for k, n, a, b, r in [
            ("home", "Home", -33.879, 18.722, 25),
            ("farm", "Farm", -25.87, 28.17, 50),
        ]
    ]
    rows = []
    for i, (lat, lon) in enumerate(
        [
            (-33.87, 18.57),
            (-33.76, 18.85),
            (-34.03, 18.84),
            (-33.74, 18.64),
            (-33.925, 18.914),
            (-34.07, 18.61),
            (-33.72, 18.97),
            (-33.96, 18.45),
            (-33.79, 19.01),
            (-33.69, 18.55),
            (-34.12, 18.97),
            (-25.95, 28.28),
        ]
    ):
        for _j in range([1, 6, 2, 1, 1, 4, 1, 1, 3, 1, 1, 1][i]):
            rows.append(
                [
                    t - 7800 - (i // 3) * 4500,
                    lat + rng.uniform(-0.01, 0.01),
                    lon + rng.uniform(-0.01, 0.01),
                    ["N20", "N21"][i % 2],
                    ["high", "nominal", "high", "low", "nominal"][i % 5],
                    "N21" if i % 2 else "N20",
                    "2.0NRT",
                    t - 3000,
                ]
            )
    for _ in range(170):
        rows.append(
            [
                t - rng.randrange(86400),
                rng.uniform(-32, -25),
                rng.uniform(20, 30),
                "MODIS",
                rng.randint(10, 98),
                "A",
                "6.1NRT",
                t,
            ]
        )
    for _ in range(210):
        stamp = t - rng.randrange(86400, 604800)
        rows.append(
            [
                stamp,
                rng.uniform(-34.06, -33.73),
                rng.uniform(18.46, 18.95),
                "N20",
                "nominal",
                "N20",
                "2.0NRT",
                stamp + 7200,
            ]
        )
    rows.extend(
        [
            [t - 15300, -33.87, 18.57, "N21", "high", "N21", "2.0NRT", t - 11900],
            [t - 23500, -33.76, 18.85, "N20", "nominal", "N20", "2.0NRT", t - 15800],
        ]
    )
    for row in rows:
        row.extend([round(rng.uniform(0.3, 36), 1), 0.48, 0.43])
    rows.sort(reverse=True)
    health = {
        k: dict(
            minutes=v,
            ok=t - 900,
            attempt=t - 900,
            published=t - 2800,
            due=t + v * 60 - 900,
            calls=12,
            failed=False,
        )
        for k, v in zip(
            ["N20", "N21", "MODIS", "weather", "air"],
            [60, 60, 60, 180, 720],
            strict=True,
        )
    }
    series = [
        dict(
            time=t - t % 3600 + i * 3600,
            pm=v,
            temperature=round(29 - i * 0.45, 1),
            wind=23 - i % 8,
            direction=268 + (i % 12) * 4,
            wind80=31 - i % 6,
            dir80=277 + i * 2,
            wind180=37 - i % 6,
            dir180=285 + i * 2,
            pbl=934,
            soil=0.18,
            et=0.3,
            pm10=v + 8,
            dust=4,
            aod=0.22,
            gust=36 - i % 10,
            humidity=32 + i,
            rain=0,
        )
        for i, v in enumerate(
            [
                18,
                21,
                28,
                33,
                37,
                36,
                30,
                26,
                21,
                19,
                14,
                13,
                11,
                9,
                10,
                12,
                14,
                15,
                17,
                13,
                10,
                9,
                7,
                6,
            ]
        )
    ]
    past = [
        dict(time=series[0]["time"] - 3600 * i, rain=0.3 if i == 76 else 0) for i in range(168, 0, -1)
    ]
    future = [
        dict(
            series[i % 24],
            time=series[0]["time"] + i * 3600,
            temperature=36 if i < 32 else 27,
            humidity=18 if i < 32 else 49,
            gust=55 if i < 32 else 25,
        )
        for i in range(24, 182)
    ]
    series = past + series + future
    places[0].update(indoor_pm="sensor.demo_indoor", room20="Living room", indoor_limit=35)
    places[0].update(inner=5, outer=15, brief=True, brief_at="07:00", remind=20)
    area = [[18.70, -33.88], [18.71, -33.85], [18.76, -33.86], [18.75, -33.9]]
    states = {p["id"]: {} for p in places}
    snap = {
        p["id"]: snapshot(
            p,
            rows,
            {"weather": {p["id"]: series}},
            set(),
            t,
            [],
            state=states[p["id"]],
            ring=area if p["id"] == "home" else [],
        )[0]
        for p in places
    }
    snap["home"].update(
        support="corroborated",
        observed_alignment=True,
        station={
            "wind": [t - 120, 22],
            "direction": [t - 120, 272],
            "temperature": [t - 120, 28.7],
            "humidity": [t - 120, 31],
            "gust": [t - 120, 35],
            "rain": [t - 120, 0],
        },
        trend="rising",
        indoor_trend="steady",
        satellites={
            k: next((r for r in rows if r[3] == k and abs(r[1] + 33.879) < 0.16), None)
            for k in ("N20", "N21", "MODIS")
        },
        areas=[
            dict(
                name="Orchard",
                margin=0.5,
                color="purple",
                ring=[[18.64, -33.87], [18.67, -33.86], [18.67, -33.89]],
                count=0,
                alert=True,
                hit=False,
            )
        ],
        indoor=9,
        local=22,
        local_time=t - 200,
        indoor_time=t - 100,
    )
    from custom_components.ha_fire_watch_za import (
        assessment,
        briefing,
        intelligence14,
        mission,
        observatory,
        review,
        studio,
        watchdesk,
    )
    from custom_components.ha_fire_watch_za.insights import vertical
    from custom_components.ha_fire_watch_za.model import nearby

    desks = {}
    for p in places:
        s = snap[p["id"]]
        d = desks[p["id"]] = {}
        items = list(nearby(p, rows))
        s.setdefault("failed", [])
        s["outlook"], windows = watchdesk.outlook(p, s, items, t)
        s["pairs"] = watchdesk.corroboration(items[:12], p, set())
        watchdesk.update_cases(d, states[p["id"]], s, items, t, 30, lambda k: None)
        s["verification"] = dict(
            pm=dict(count=18, mae=3.6, latest=[t - 1800, 2, 20, 22, t - 23400]),
            direction=dict(count=22, mae=12, latest=[t - 1800, 8, 264, 272, t - 23400]),
        )
        s["rooms"] = {
            k: dict(high=False, minutes=n) for k, n in [("indoor", 90), ("room2", 72), ("room3", 35)]
        }
        s["pm_gap"] = -13
        s["monitor_health"] = "current"
        assessment.assess(p, s, {}, items, windows, t, lambda *_: None, lambda *_: None)
        review.evaluate(
            p, s, states[p["id"]], items, items, set(), t, 30, lambda *_: None, lambda *_: None
        )
        s.update(history_percent=96, integrity_gap=False, storage_load=0.42, provider_percent=98)
        s.setdefault("hotspots", [])
        s.setdefault("areas", [])
        studio.evaluate(p, d, s, states[p["id"]], t, lambda *_: None, lambda *_: None)
        s["calendar"] = {
            str((t + 7200) // 86400 - i): dict(
                samples=24 if i else 15,
                inside=i % 3,
                outside=2 + i % 6,
                wind=4 + i % 5,
                combined=i % 4,
                paired=20,
                missing=int(i in (3, 9)),
            )
            for i in range(14)
        }
        s["verification_table"] = [
            dict(metric=k, count=20, mae=e, bias=y)
            for k, e, y in [
                ("direction", 12, None),
                ("temperature", 1.4, 0.5),
                ("wind", 2.3, -0.6),
                ("pm", 3.6, 1.1),
            ]
        ]
        s.update(
            history_percent=96,
            growth_rate=0.19,
            verification_count=43,
            calibration=[
                dict(key="+1 h", n=16, mae=2.2, bias=0.4),
                dict(key="+6 h", n=15, mae=3.6, bias=-1.5),
                dict(key="+12 h", n=12, mae=4.1, bias=-1.9),
            ],
        )
        if windows:
            first = windows[0]
            s["changes"] = [
                dict(
                    point=first["point"],
                    time=t - 300,
                    kind="earlier",
                    before=[[first["start"] + 3600, first["end"]]],
                    after=[[first["start"], first["end"]]],
                )
            ]

        s["assessment"] = vertical(s)
        s["particles"] = {
            k: dict(
                value=v,
                means=[[v, 3], [v - 2, 9], [v - 1, 42]],
                time=t - 270,
                mean=v - 2,
                trend="steady",
            )
            for k, v in zip(
                ("local", "indoor", "pm10_out", "pm10_in", "room2", "room3"),
                (22, 9, 34, 16, 11, 8),
                strict=True,
            )
        }
        s["equipment"] = {"opening": False, "hvac": True}
        observatory.evaluate(p, d, s, states[p["id"]], t, items, lambda *_: None, lambda *_: None)
        s["evaluated"] = t
        briefing.evaluate(p, d, s, states[p["id"]], t, lambda *_: None, lambda *_: None, True)
        mission.evaluate(p, d, s, states[p["id"]], t, 30, s["aligned_sources"], s["ranked"])
        intelligence14.update(p, s, states[p["id"]], d, t, 99.2)
    return dict(
        demo=True,
        version=VERSION,
        desks=desks,
        journal=[
            dict(
                place="home",
                id="sample",
                time=t - 2800,
                events={"smoke": "Possible smoke · 13.9 km W. Exposure unverified."},
                attempts=[[1, True]],
                status="accepted",
                evidence=evidence(places[0], snap["home"]),
            )
        ],
        now=t,
        places=places,
        home=places[0]["location"],
        rows=rows,
        health=health,
        snap=snap,
        history=True,
        days=30,
        archive={
            "home": [
                [
                    t - i * 3600,
                    14 + i % 13,
                    210 + i % 90,
                    10 + i % 20,
                    14 + i % 14,
                    8 + i % 5,
                    i % 5 == 0,
                    {},
                    snap["home"]["profile"],
                    "supported" if i % 5 == 0 else "possible",
                    area,
                    [],
                    {},
                    13.9 if i % 5 == 0 else None,
                    False,
                    13.9 if i % 5 == 0 else None,
                    "moderate" if i % 5 == 0 else "none",
                    3200,
                    1,
                    950,
                    26,
                    False,
                    dict(
                        priority="elevated" if i % 5 == 0 else "review",
                        weather=[26 + i % 5, 32 + i % 7, 23 + i % 3, 0],
                    ),
                ]
                for i in range(165, -1, -1)
            ]
        },
        air20={
            "home": dict(
                fresh=True,
                last=t - 100,
                verified=t - 86400,
                gap=600,
                base=8,
                review21=dict(
                    baseline=dict(hours=108, days=6, typical=9.5),
                    coverage=dict(percent=94, count=68, expected=72),
                    evidence="none",
                ),
                ended=[t - 8100, t - 2400, False],
                n=48,
                evaluated=t,
                settled=t - 83000,
                trace=[
                    [
                        t - 100 - i * 300,
                        round(9 + 32 * max(0, 1 - abs(i - 24) / 16) + i % 4, 1),
                        t - i * 300,
                        19 < i < 32,
                        i < 22,
                        False,
                        22,
                        None,
                    ]
                    for i in reversed(range(230))
                    if not 45 < i < 50
                ],
                journal=[
                    dict(
                        id="sample",
                        kind="reading",
                        room="Study",
                        at=t - 4200,
                        entered=t - 4100,
                        pm25=25,
                        pm10=34,
                    )
                ],
                context=dict(
                    temp20=[t, 23.5, "°C"],
                    humidity20=[t, 48, "%"],
                    co20=[t, 1, "ppm"],
                    co2_20=[t, 580, "ppm"],
                    tvoc20=[t, 0.034, "mg/m³"],
                ),
            )
        },
        detectors16={
            "home": [
                dict(
                    entity=f"binary_sensor.example_{i}",
                    kind=kind,
                    room=room,
                    state="off",
                    since=t - 86400,
                    changed=t - i * 900 - 900,
                    reported=t - 300,
                    reports18=[
                        [t - 300, t - 300, "battery 98" if i == 0 else "battery 91" if i == 1 else ""]
                    ],
                    routes=0,
                    history=[[t - 86400, "off"], [t - 7200, "unavailable"], [t - i * 900 - 900, "off"]],
                )
                for i, (kind, room) in enumerate(
                    [("smoke", "Hall"), ("smoke", "Workshop"), ("gas", "Galley")]
                )
            ]
        },
        audit=[
            dict(
                place="home",
                time=t - 2800,
                event="smoke",
                reason="Simulated westerly wind alignment. Exposure unverified.",
            ),
            dict(
                place="home",
                time=t - 3000,
                event="detection",
                reason="Sample heat observations west of Home.",
            ),
        ],
        coverage=[[t - i * 3600, k, i != 5] for i in range(167) for k in ("N20", "N21", "MODIS")],
    )


def build():
    dist = ROOT / "dist"
    dist.mkdir(exist_ok=True)
    assets = {
        p.name: "data:image/"
        + ("svg+xml" if p.suffix == ".svg" else "webp")
        + ";base64,"
        + base64.b64encode(p.read_bytes()).decode()
        for p in WWW.iterdir()
        if p.suffix in (".webp", ".svg")
    }
    code = "\n".join(
        line.replace("export const ", "const ")
        .replace("export class ", "class ")
        .replace("export function ", "function ")
        for name in [
            "outline.js",
            "locale.js",
            "style.js",
            "map.js",
            "views.js",
            "desk.js",
            "horizon.js",
            "command.js",
            "municipal.js",
            "review.js",
            "studio.js",
            "observatory.js",
            "mission.js",
            "command8.js",
            "command9.js",
            "command10.js",
            "command11.js",
            "command12.js",
            "command13.js",
            "air20.js",
            "readiness.js",
            "daily21.js",
            "fire-watch.js",
        ]
        for line in (WWW / name).read_text(encoding="utf8").splitlines()
        if not line.startswith("import ")
    )
    document = (
        """<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Fire Watch ZA · Fictional demo</title>
    <style>body{margin:0;background:#0b1116;padding:16px}fire-watch-za{max-width:1280px;margin:auto}@media(max-width:600px){body{padding:4px}}</style>
    <fire-watch-za></fire-watch-za><script type="module">
    window.fireWatchAssets="""
        + json.dumps(assets)
        + ";\n"
        + code
        + "\nconst card=document.querySelector('fire-watch-za');card.data="
        + json.dumps(sample())
        + ";card.setConfig({theme:'dark'});</script></html>"
    )
    file = dist / "fire-watch-za-preview.html"
    file.write_text(document, encoding="utf8")
    return file


if __name__ == "__main__":
    build()
