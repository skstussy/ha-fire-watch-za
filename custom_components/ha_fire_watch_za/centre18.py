"""Local-only review, wind comparison and detector maintenance."""

from datetime import datetime
from time import time

from .analytics import measurement
from .const import DOMAIN
from .model import SAST
from .operations import reading
from .review17 import aligned, rehearsal, sustained


def capture(log, snap, t, place=None):
    """Compact evaluation inputs. Never reconstruct an observation from later data."""
    base = t - t % 3600
    slots = {h["time"]: h for h in snap["outlook"]}
    flags = "".join(
        "?"
        if "weather" in snap.get("failed", [])
        else {None: "?", True: "+", False: "-"}[aligned(slots.get(base + i * 3600))]
        for i in range(12)
    )
    row = [t, snap.get("run17", 0), flags]
    if place is not None:
        row.append(
            [
                place.get(k, d)
                for k, d in (
                    ("persist17", 0),
                    ("cool17", 180),
                    ("reset17", 30),
                    ("require_pm", False),
                    ("threshold", 35),
                    ("radius", 25),
                )
            ]
        )
    if log and log[-1][0] == t:
        log[-1] = row
    else:
        log.append(row)
    while log and (len(log) > 580 or log[0][0] < t - 172800):
        del log[0]


def compare(log, settings):
    """Replay two independent trackers through the live transition function."""
    results = []
    for required in settings:
        if not 2 <= required <= 12:
            raise ValueError
        state = {}
        times = []
        unknown = held = gaps = 0
        prior = None
        decisions = []
        for t, run, flags, *_ in log:
            if prior is not None and t - prior > 600:
                gaps += 1
                state.get("wind17", {}).pop("clear", None)
            prior = t
            if "?" in flags[:required]:
                unknown += 1
            outlook = [
                dict(
                    time=t - t % 3600 + i * 3600,
                    level={"+": "possible", "-": "none", "?": "unknown"}[v],
                    point=[0],
                )
                for i, v in enumerate(flags[:required])
            ]
            tracker = state.get("wind17", {})
            latch = tracker.get("active")
            if sustained(
                state,
                dict(persist17=required, cool17=settings[required][0], reset17=settings[required][1]),
                dict(run17=run, outlook=outlook),
                t,
            ):
                times.append(t)
                reason = "event"
            elif run >= required and "?" not in flags[:required]:
                held += 1
                reason = "latched" if latch else "cooldown"
            else:
                reason = "unknown" if "?" in flags[:required] else "short"
            decisions.append([t, reason, run, flags[:required]])
        results.append(
            dict(
                hours=required,
                events=times,
                unknown=unknown + gaps,
                missing=unknown,
                intervals=gaps,
                decisions=decisions,
                cooldown=settings[required][0],
                reset=settings[required][1],
                held=held,
            )
        )
    return dict(
        results=results,
        count=len(log),
        start=log[0][0] if log else None,
        end=log[-1][0] if log else None,
    )


def candidates(states, now):
    """Admin-initiated scan. Reuse production validators. Never assign an entity."""
    result = []
    for state in states:
        role = {
            "wind_speed": "wind",
            "wind_direction": "direction",
            "pm25": "pm25",
            "pm10": "pm10",
        }.get(state.attributes.get("device_class"))
        if not role:
            continue
        unit = state.attributes.get("unit_of_measurement")
        try:
            stamp = int(state.last_reported.timestamp())
        except AttributeError, ValueError, TypeError, OverflowError:
            stamp = None
        value = measurement(state, now, role) if role.startswith("pm") else reading(state, role, now)
        reason = (
            "Compatible"
            if value
            else "Missing unit"
            if not unit
            else "Unavailable"
            if state.state in ("unknown", "unavailable")
            else "Invalid time"
            if stamp is None or stamp > now
            else "Stale report"
            if now - stamp > 1800
            else "Check units or range"
        )
        result.append(dict(entity=state.entity_id, role=role, unit=unit, at=stamp, reason=reason))
    return result


def exercise():
    """No services or runtime references. Run production functions on private fixtures."""
    from .household import complete, observe
    from .watchdesk import outlook

    steps = rehearsal()
    log = []
    for i, angle in enumerate([90, 270]):
        t = 3600 + i * 300
        snap = dict(hours=[dict(time=h, wind=12, direction=angle) for h in [3600, 7200]], failed=[])
        live = [([3300, -30, 20, "N21"], 4, 270)] if i else []
        snap["outlook"], _ = outlook({}, snap, live, t)
        capture(log, snap, t)
    result = compare(log, {2: (180, 30), 3: (180, 30)})
    two, three = result["results"]
    # A latched rule, a known short run and an unknown hour are distinct.
    short = compare([[3600, 2, "++-"]], {3: (180, 30)})["results"][0]
    held = compare([[3600, 2, "++"], [3900, 2, "++"]], {2: (180, 30)})["results"][0]
    cooldown = compare(
        [[3600, 2, "++"], [3900, 0, "--"], [4200, 0, "--"], [4500, 2, "++"]], {2: (180, 5)}
    )["results"][0]
    row = {}
    observe(row, "on", 1)
    complete(row, row["episode"], ["Failed"])
    return [
        ["Before receipt · no qualifying heat", log[0][1] == 0],
        ["Heat observed at 3300 · received at 3900 · wind from 90° to 270°", log[1][1] == 2],
        [
            "Two-hour rule fires once · third hour unknown",
            two["events"] == [3900]
            and not three["events"]
            and three["missing"] == 2
            and not three["held"],
        ],
        [
            "Short run with known third hour",
            not short["events"] and not short["unknown"] and not short["held"],
        ],
        [
            "Repeated qualifying reading held by active rule",
            held["events"] == [3600] and held["held"] == 1,
        ],
        ["Rearmed rule held by cooldown", cooldown["events"] == [3600] and cooldown["held"] == 1],
        ["Simultaneous smoke and gas alarms", steps[1]["events"][:2] == [["detector_alarm"]] * 2],
        ["Third detector unavailable", steps[2]["events"][2] == ["detector_lost"]],
        ["Mock destination failed", row.get("delivery") == "Failed"],
        ["Restart without repeated activation", not any(steps[3]["events"])],
        ["Late completion ignored", steps[6]["ignored"]],
        ["Last active alarm observed clear", steps[7]["events"][0] == ["detector_clear"]],
    ]


def due(rt, t):
    """Only an explicit future reminder creates a maintenance trigger."""
    today = datetime.fromtimestamp(t, SAST).date().isoformat()
    for key, devices in rt.household.items():
        for eid, row in devices.items():
            last = row.get("schedule18")
            if not last:
                continue
            if last[0] == "remind" and last[1] <= today and row.get("reminded18") != last:
                row["reminded18"] = last
                yield (
                    rt.hass,
                    DOMAIN + "_household",
                    "detector_maintenance",
                    rt.places[key]["name"],
                    "Manual reminder due " + last[1],
                    row["room"],
                    row["kind"],
                    eid,
                )


def request(rt, hass, action, msg):
    if action == "exercise18":
        return exercise()
    if action == "scan18":
        return candidates(hass.states.async_all("sensor"), int(time()))
    place = rt.places[msg["place"]]
    item = msg["item"]
    a, b = (int(item[k]) for k in ("a", "b"))
    if a == b and not all(k in item for k in ("coola", "reseta", "coolb", "resetb")):
        raise ValueError

    def settings(k):
        cool = int(item.get("cool" + k, place.get("cool17", 180)))
        reset = int(item.get("reset" + k, place.get("reset17", 30)))
        if not (0 <= cool <= 1440 and 0 <= reset <= 1440):
            raise ValueError
        return (cool, reset)

    log = rt.samples18[place["id"]]
    current = [
        place.get(k, d)
        for k, d in (
            ("persist17", 0),
            ("cool17", 180),
            ("reset17", 30),
            ("require_pm", False),
            ("threshold", 35),
            ("radius", 25),
        )
    ]
    changed = [row[0] for row in log if len(row) < 4 or row[3] != current]
    left, right = settings("a"), settings("b")
    if a == b and left == right:
        raise ValueError
    output = compare(log, {a: left})
    output["results"].extend(compare(log, {b: right})["results"])
    return dict(history=rt.history, prior19=changed, **output)


def record_health(rt, t):
    """Bounded local history. No assumed device reporting interval."""
    for key, rows in rt.household.items():
        for det in rt.places[key].get("detectors", []):
            eid = det["entity"]
            row = rows[eid]
            current = rt.hass.states.get(eid)
            reported = int(current.last_reported.timestamp()) if current else None
            labels = []
            for role, entity in det.get("health", {}).items():
                value = rt.hass.states.get(entity)
                if value:
                    labels.append(role + " " + str(value.state)[:22])
            log = row.setdefault("reports18", [])
            status = ", ".join(labels)
            if not log or t - log[-1][0] >= 3600 or status != log[-1][2]:
                log.append([t, reported, status])
                del log[:-168]
