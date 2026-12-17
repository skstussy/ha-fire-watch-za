"""Prepare simplified boundaries with coordinate order preserved for the card."""

import json
from pathlib import Path


def simplify(points):
    if len(points) < 3:
        return points
    x, y = points[0]
    a, b = points[-1]
    dx, dy = a - x, b - y
    length = dx * dx + dy * dy

    def distance(v):
        u, w = v[0] - x, v[1] - y
        f = max(0, min(1, (u * dx + w * dy) / (length or 1)))
        return (u - f * dx) ** 2 + (w - f * dy) ** 2

    idx = max(range(1, len(points) - 1), key=lambda i: distance(points[i]))
    if distance(points[idx]) < 0.004**2:
        return [points[0], points[-1]]
    return simplify(points[: idx + 1])[:-1] + simplify(points[idx:])


data = []
for feature in json.loads(Path(".work/provinces.json").read_text())["features"]:
    g = feature["geometry"]
    name = feature["properties"]["shapeName"].replace("Nothern", "Northern")
    for polygon in g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]:
        for ring in polygon:
            if len(ring) > 10 and ring[0][1] > -36:
                data.append([name, [[round(x, 4), round(y, 4)] for x, y in simplify(ring)]])
Path("custom_components/ha_fire_watch_za/www/outline.js").write_text(
    "// OCHA ROSEA, MDB via geoBoundaries, CC BY 3.0 IGO. Simplified.\nexport const outlines="
    + json.dumps(data, separators=(",", ":"))
    + ";\n"
)
