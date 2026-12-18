"""1.0.1 regression cases, independent of external providers."""

from hashlib import sha256

from test_assessment import hour
from test_watch import NOW, ROW, P

from custom_components.ha_fire_watch_za import review, studio, watchdesk


def test_overlap_last_half_hour():
    point = [NOW, -30, 25, "N20"]
    live = [(point, 8, 270)]
    s = dict(hours=[hour(0), hour(1)], review_limit=35, support_grade="moderate", same_unknown=False)
    state = {}
    s["outlook"] = [dict(x, level="supported", point=point) for x in s["hours"]]
    assert review.overlap(P, s, state, live, NOW)[0]["end"] == NOW + 7200
    s["hours"] = [hour(1), hour(2, 0)]
    s["outlook"] = [dict(x, level="none", point=None) for x in s["hours"]]
    s["coincidence"] = review.overlap(P, s, state, live, NOW + 5400)
    edges = {}
    studio.compare(dict(s, aligned_sources=[]), state, NOW + 5400, edges.__setitem__)
    assert edges["overlap_short"]
    s["hours"][0]["pm"] = 2
    assert not review.overlap(P, s, state, live, NOW + 5450)


def scenario(n=1, archived=False):
    rows = [
        dict(
            id=str(i),
            score=7,
            point=ROW[:4],
            km=5,
            count=2,
            agreement=1,
            fresh=False,
            passes=[
                dict(at=NOW - 3600, received=NOW - 10, span=0),
                dict(at=NOW - 1800, received=NOW - 100, span=0),
            ],
        )
        for i in range(n)
    ]
    case = dict(
        star=True,
        last=NOW - 1800,
        first=NOW - 3600,
        sources=["N20"],
        ack_until=NOW - 30,
        archived=archived,
    )
    if archived or n > 1:
        rows[-1]["passes"][-1]["received"] = NOW - 9
    s = dict(
        ranked=rows[:20],
        _all_ranked=rows,
        failed=[],
        hotspots=[],
        areas=[],
        relevance="priority",
        support_grade="insufficient",
        aligned_sources=[],
        indoor=None,
        local=None,
        outlook=[{}],
        history_percent=None,
    )
    studio.evaluate({}, dict(cases={str(n - 1): case}), s, {}, NOW, lambda *a: None, lambda *a: None)
    return s


def test_late_receipt():
    assert scenario()["pending_reviews"] == 1


def test_archived():
    assert scenario(archived=True)["pending_reviews"] == 0


def test_priority_count():
    assert scenario(21)["priority_total"] == 21


def test_watched_outside_ranking():
    assert scenario(21)["pending_reviews"] == 1
    assert scenario(21)["watch_distance"] == 5
    assert scenario(archived=True)["watch_distance"] is None


def test_purifier_gap():
    state = {}
    for t, v in [(NOW - 2400, 50), (NOW, 10)]:
        s = dict(indoor=v, local=5, particles=dict(indoor=dict(time=t, value=v)))
        flag = watchdesk.air_history(s, state, t, True)
    assert flag is None


def test_large_trail():
    rows = [[NOW - i, *ROW[1:]] for i in range(120)]
    desk = {"cases": {"watch": {"last": NOW, "first": NOW - 120, "sources": ["N20"]}}}
    state = {"members": {sha256(str(r[:4]).encode()).hexdigest()[:16]: "watch" for r in rows}}
    for _ in range(2):
        watchdesk.update_cases(
            desk, state, dict(groups=[], failed=[]), [(r, 2, 30) for r in rows], NOW, 7, lambda _: None
        )
    assert len(desk["cases"]["watch"]["passes"]) == 120


def test_unknown_quality():
    s = dict(aligned_sources=[{"profile": [[NOW, "unknown"]]}], support_grade="insufficient")
    studio.compare(s, {}, NOW, lambda *a: None)
    assert s["balance"][0]["unknown"] == 1
