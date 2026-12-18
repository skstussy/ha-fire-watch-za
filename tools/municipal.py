"""Build small offline reference outlines from the attributed 2020 ADM3 snapshot."""

import json
import sys
from hashlib import sha256
from pathlib import Path


def simplify(points):
    if len(points) < 3:
        return points
    (x, y), (a, b) = points[0], points[-1]
    dx, dy = a - x, b - y

    def distance(i):
        u, v = points[i]
        f = min(1, max(0, ((u - x) * dx + (v - y) * dy) / (dx**2 + dy**2 or 1)))
        return (u - x - f * dx) ** 2 + (v - y - f * dy) ** 2

    i = max(range(1, len(points) - 1), key=distance)
    if distance(i) < 0.004**2:
        return [points[0], points[-1]]
    return simplify(points[: i + 1])[:-1] + simplify(points[i:])


def convert(file):
    raw = file.read_bytes()
    assert sha256(raw).hexdigest() == "62a5fc98836b1b810863eede91860b57692803456e50c11cf478d0dce074febe"
    result = []
    for f in json.loads(raw)["features"]:
        g = f["geometry"]
        regions = [g["coordinates"]] if g["type"] == "Polygon" else g["coordinates"]
        rings = []
        for region in regions:
            for line in region:
                ring = simplify(line)
                if len(ring) < 4:
                    continue
                rings.append([[round(x, 4), round(y, 4)] for x, y in ring])
        assert rings
        result.append([f["properties"]["shapeName"], rings])
    dest = Path(__file__).resolve().parents[1] / "custom_components/ha_fire_watch_za/www/municipal.js"
    dest.write_text(
        "// 2020 MDB and OCHA ROSEA via geoBoundaries, CC BY 3.0 IGO. Simplified. See docs/SOURCES.md.\nexport const municipalities = "
        + json.dumps(sorted(result), separators=(",", ":"))
        + ";\n",
        "utf8",
    )
    print(len(result), dest.stat().st_size)


if __name__ == "__main__":
    convert(Path(sys.argv[1]))
