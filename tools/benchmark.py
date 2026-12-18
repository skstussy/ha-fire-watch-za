"""Time a reproducible 20-place synthetic spatial query. No network access."""

import sys
from pathlib import Path
from time import perf_counter

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from random import Random

from custom_components.ha_fire_watch_za.model import nearby
from custom_components.ha_fire_watch_za.watchdesk import GeoIndex

r = Random(62026)
rows = [[1800000000 - i * 40, r.uniform(-34.75, -22.05), r.uniform(16.3, 32.9)] for i in range(2000000)]
places = [{"radius": 25, "location": {"latitude": a, "longitude": b}} for _, a, b in rows[:20]]
start = perf_counter()
ref = [list(nearby(p, rows)) for p in places]
a = perf_counter()
index = GeoIndex(rows)
b = perf_counter()
result = [list(nearby(p, index.candidates(p))) for p in places]
c = perf_counter()
assert ref == result
print(
    "2000000 rows, 20 locations, 25 km",
    sum(map(len, ref)),
    "matches, scan/index-build/index-query (ms)",
    [round((x - y) * 1000, 1) for x, y in [(a, start), (b, a), (c, b)]],
)
