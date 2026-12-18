"""Local automation plans. Shadow evaluations cannot enqueue notifications."""

from math import isfinite
from time import time

from . import assessment
from .const import DAY, SENSORS
from .model import quiet

STAGES = ("observe", "review", "elevated", "significant", "follow", "custom")
PRIORITY = ("significant", "elevated", "review", "observe", "custom", "follow")
LABELS = (
    "Nearby satellite heat",
    "Repeated or multiple instruments",
    "Wind alignment",
    "Wind and elevated regional particles",
    "Evidence change or gap",
    "Custom rule",
)
FIELDS = ("rule_distance", "same_km", "local", "indoor", "wind", "pm", "direction", "watch_distance")


def validate(tree, places, depth=0):
    if not isinstance(tree, dict) or depth > 3:
        raise ValueError
    op = tree["op"]
    if op in ("all", "any", "not"):
        kids = tree["kids"]
        if not isinstance(kids, list) or not 1 <= len(kids) <= (1 if op == "not" else 4):
            raise ValueError
        return dict(op=op, kids=[validate(v, places, depth + 1) for v in kids])
    value = tree["value"]
    if (
        tree["place"] not in places
        or tree["field"] not in (*FIELDS, "hour")
        or op not in ("gte", "lte")
        or type(value) not in (int, float)
        or not 0 <= value <= 10000
        or not isfinite(value)
        or (tree["field"] == "hour" and value > 23)
    ):
        raise ValueError
    return {k: tree[k] for k in ("op", "field", "value", "place")}


def check(tree, snapshots, t):
    op = tree["op"]
    if op == "not":
        v = check(tree["kids"][0], snapshots, t)
        return None if v is None else not v
    if op in ("all", "any"):
        values = [check(k, snapshots, t) for k in tree["kids"]]
        decisive = op == "any"
        if decisive in values:
            return decisive
        return None if None in values else not decisive
    s = snapshots.get(tree["place"])
    if not s:
        return None
    name = tree["field"]
    v = (t // 3600 + 2) % 24 if name == "hour" else s.get(name)
    if name in ("rule_distance", "same_km", "watch_distance"):
        if set(s.get("failed") or ()).intersection(SENSORS) or (
            name == "same_km" and (s.get("same_unknown") or s.get("wind_complete") is False)
        ):
            return None
        if v is None and name in s and s.get("failed") is not None:
            return False
    if v is None:
        return None
    return v >= tree["value"] if op == "gte" else v <= tree["value"]


def backtest(tree, places, states, p, details=False, intervals=None):
    tree = validate(tree, places)
    grouped = {}

    def references(node):
        if "kids" not in node:
            return {node["place"]}
        return set().union(*(references(k) for k in node["kids"]))

    for key in references(tree):
        for t, *values in states[key].get("samples9", []):
            grouped.setdefault(t, {})[key] = dict(zip(assessment.FIELDS, values, strict=False))
    rows = sorted(grouped.items())
    matches = suppressed = unknown = usable = gaps = 0
    last = None
    before = None
    bins = {}
    for t, snaps in rows:
        day = (t + 7200) // DAY
        bucket = bins.setdefault(day, [0, 0, 0, 0])
        if details and last is not None:
            a = last
            while a < t:
                d = (a + 7200) // DAY
                end = min(t, (d + 1) * DAY - 7200)
                bins.setdefault(d, [0, 0, 0, 0])[1] += end - a
                a = end
        v = check(tree, snaps, t)
        if last is not None and t - last > 600:
            gaps += 1
            before = None
        elif last is not None and v is not None and before is not None:
            if intervals is not None:
                intervals[last, t] = v is True and before is False
            usable += t - last
            if details:
                a = last
                while a < t:
                    d = (a + 7200) // DAY
                    end = min(t, (d + 1) * DAY - 7200)
                    bins[d][0] += end - a
                    a = end
        if v is True and before is False:
            matches += 1
            suppressed += int(quiet(p, t))
            bucket[2] += 1
            bucket[3] += int(quiet(p, t))
        unknown += int(v is None)
        before = v
        last = t
    span = (rows[-1][0] - rows[0][0]) if rows else 0
    return dict(
        **({"calendar15": [[d, *bins[d]] for d in sorted(bins)], "span15": span} if details else {}),
        samples=len(rows),
        matches=matches,
        quiet=suppressed,
        unknown=unknown,
        minutes=usable // 60,
        gaps=gaps,
        daily=round(matches * DAY / usable, 1) if usable >= DAY and usable >= 0.9 * span else None,
    )


def revisions(desk):
    # Legacy pairs are numbered once, before the first post-upgrade eviction.
    return [
        row if len(row) >= 4 else [*row[:2], i, None]
        for i, row in enumerate(desk.get("versions15", []), 1)
    ]


def configure(item, p, desk, places):
    if item["op"] == "tree14":
        new = validate(item["tree"], places) if item.get("tree") is not None else None
        versions = revisions(desk)
        parent = item.get("parent")
        if parent is not None and not any(row[2] == parent and row[1] == new for row in versions):
            raise ValueError
        for at, tree in ((None, desk.get("tree14")), (int(time()), new)):
            if tree and (not versions or versions[-1][1] != tree):
                versions.append(
                    [at, tree, versions[-1][2] + 1 if versions else 1, parent if at else None]
                )
        desk["versions15"] = versions[-8:]
        if new is None:
            desk.pop("tree14", None)
        else:
            desk["tree14"] = new
        desk.get("previous14", {}).pop("custom", None)
        desk.get("shadow14", {}).pop("custom", None)
        desk.pop("live14", None)
        desk.get("stages14", {}).pop("custom", None)
        return
    if item["op"] == "links14":
        if item["view"] not in ("incident", "map", "replay", "contacts") or item["second"] not in (
            "snooze",
            "follow",
            "case",
        ):
            raise ValueError
        desk["links14"] = dict(view=item["view"], second=item["second"])
        return
    name = item["stage"]
    if name not in STAGES or (name == "custom" and not desk.get("tree14")):
        raise ValueError
    rows = desk.setdefault("stages14", {})
    if item["mode"] == "off":
        rows.pop(name, None)
        return
    wait = item["cooldown"]
    devices = item["devices"]
    if (
        type(wait) is not int
        or not 5 <= wait <= 1440
        or not isinstance(devices, list)
        or len(devices) > len(p.get("phones", []))
    ):
        raise ValueError
    if any(type(i) is not int or not 0 <= i < len(p["phones"]) for i in devices):
        raise ValueError
    if item["mode"] not in ("shadow", "live") or (
        item["mode"] == "live" and (not devices or not p.get("alerts"))
    ):
        raise ValueError
    rows[name] = dict(
        mode=item["mode"], cooldown=wait, targets=list(dict.fromkeys(p["phones"][i] for i in devices))
    )
    desk.get("previous14", {}).pop(name, None)
    desk.get("sent14", {}).pop(name, None)


def view(desk, phones):
    return dict(
        versions15=revisions(desk),
        inspect15=desk.get("inspect15", []),
        tree14=desk.get("tree14"),
        links14=desk.get("links14", {}),
        trace14=desk.get("trace14", []),
        stages14={
            k: dict(
                mode=v["mode"],
                cooldown=v["cooldown"],
                devices=[phones.index(d) for d in v["targets"] if d in phones],
            )
            for k, v in desk.get("stages14", {}).items()
        },
    )


def wind_case(desk, s, name, t):
    """Choose an active qualifying pixel, preferring an unpaused case."""
    ids = {}
    for cid, c in desk.get("cases", {}).items():
        for row in c.get("passes", []):
            ids[tuple(row[:4])] = cid
    paused = None
    joint = name == "significant"
    for r in s.get("joint_windows" if joint else "contributors") or ():
        if not r.get("point") or (not joint and r.get("level") != "supported"):
            continue
        if joint and not r.get("start", 0) <= t < r.get("end", t + 1):
            continue
        cid = ids.get(tuple(r["point"][:4]))
        if cid:
            if desk["cases"][cid].get("pause14", 0) <= t:
                return cid
            paused = paused or cid
    return paused


def step(desk, p, snaps, t, initial, transitions=None):
    """Return live candidates. Delivery policy and per-target clocks belong to routing."""
    if not desk.get("stages14") and not desk.get("tree14"):
        return []
    s = snaps[p["id"]]
    ranking = s["ranked"]
    valid = s["relevance"] is not None and not set(s.get("failed") or ()).intersection(SENSORS)
    repeat = s.get("repeat_cases14") or [
        r["id"] for r in ranking if r.get("count", 0) > 1 or r.get("agreement", 0) > 1
    ]
    gaps = s.get("gap_cases14") or ([None] if s.get("oldest_gap") else [])
    changes = s.get("escalations") or []
    reasons = (
        [("change", x["id"], str(x.get("why", ""))) for x in changes]
        if isinstance(changes, list)
        else [("change", None, "")]
    )
    reasons.extend(("gap", k, "") for k in gaps)
    conditions = [
        s.get("rule_distance") is not None if valid else None,
        s.get("repeat14") if valid else None,
        s.get("wind_now") == "supported"
        if valid and s.get("wind_complete") and s.get("wind_now") not in ("unknown", "conflict")
        else None,
        bool(s.get("window_left")) if valid and s.get("joint_windows") is not None else None,
        bool(reasons) if valid else None,
        check(desk["tree14"], snaps, t) if desk.get("tree14") else None,
    ]
    old = desk.setdefault("previous14", {})
    clock = desk.setdefault("sent14", {})
    prior = desk.get("last14")
    trace = desk.setdefault("trace14", [])
    decisions = []
    for name in PRIORITY:
        i = STAGES.index(name)
        value = conditions[i]
        cfg = desk.get("stages14", {}).get(name)
        if not cfg and not (name == "custom" and desk.get("tree14")):
            continue
        case = ranking[0]["id"] if name == "observe" and ranking else None
        if name == "review":
            case = next(iter(repeat), None)
        if value and name in ("elevated", "significant"):
            case = wind_case(desk, s, name, t)
        known_before = name in old
        previous = old.get(name)
        old[name] = value
        if name == "follow" and valid:
            known = {tuple(x) for x in desk.get("reasons14", [])}
            desk["reasons14"] = [list(v) for v in reasons]
            fresh = [v for v in reasons if v not in known]
            if previous is True and fresh:
                previous = False
            if fresh:
                case = fresh[0][1]
        if known_before and previous is value and not initial:
            continue
        mode = (cfg or {}).get("mode", "shadow")
        reason = (
            "unknown"
            if value is None
            else "clear"
            if not value
            else "baseline"
            if initial or previous is not False or prior is None or not 0 < t - prior <= 600
            else "matched"
        )
        if reason == "matched":
            wait = (cfg or {}).get("cooldown", 60) * 60
            if desk.get("cases", {}).get(case, {}).get("pause14", 0) > t:
                reason = "snoozed"
            elif quiet(p, t):
                reason = "quiet"
            elif mode == "shadow":
                shadow = desk.setdefault("shadow14", {})
                if t - shadow.get(name, clock.get(name, -DAY)) < wait:
                    reason = "cooldown"
                else:
                    shadow[name] = t
            elif t - clock.get(name, -DAY) < wait:
                # Legacy live-only cooldown restored by older installations.
                reason = "cooldown"
            else:
                decisions.append((name, LABELS[i], case))
        if transitions is not None:
            transitions.append((t, name, mode, reason, case))
        trace.append([t, name, mode, reason])
    desk["trace14"] = trace[-72:]
    desk["last14"] = t
    return decisions


def compare15(item, places, states, p, details=True):
    trees = item["trees"]
    if not isinstance(trees, list) or len(trees) not in (1, 2):
        raise ValueError
    spans = [{} for _ in trees]
    rows = [backtest(x, places, states, p, details, spans[i]) for i, x in enumerate(trees)]
    if len(trees) == 2:
        common = spans[0].keys() & spans[1].keys()
        seconds = sum(z - a for a, z in common)
        for r, values in zip(rows, spans, strict=True):
            r["paired15"] = dict(
                minutes=seconds // 60,
                matches=sum(values[k] for k in common),
                sufficient=seconds >= DAY and seconds >= 0.9 * max(x.get("span15", 0) for x in rows),
            )
    return rows
