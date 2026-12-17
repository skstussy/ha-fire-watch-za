"""Build local shaded relief from public Mapzen elevation tiles."""

import math
import subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image

OUT = Path("custom_components/ha_fire_watch_za/www")
WORK = Path(".work")
WORK.mkdir(exist_ok=True)


def tile(coords):
    z, x, y = coords
    file = WORK / f"{z}-{x}-{y}.png"
    if not file.exists():
        subprocess.run(
            [
                "curl.exe" if __import__("os").name == "nt" else "curl",
                "-fsSL",
                "--retry",
                "2",
                "--max-time",
                "40",
                f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png",
                "-o",
                str(file),
            ],
            check=True,
        )
    with Image.open(file) as im:
        rgb = np.asarray(im.convert("RGB"), dtype=float)
    return rgb[:, :, 0] * 256 + rgb[:, :, 1] + rgb[:, :, 2] / 256 - 32768


def relief(name, z, west, north, east, south):
    def xy(lon, lat):
        return (
            int((lon + 180) / 360 * 2**z),
            int((1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * 2**z),
        )

    x0, y0 = xy(west, north)
    x1, y1 = xy(east, south)
    keys = [(z, x, y) for y in range(y0, y1 + 1) for x in range(x0, x1 + 1)]
    print(name, x0, y0, x1, y1, flush=True)
    with ThreadPoolExecutor(5) as pool:
        tiles = dict(zip(keys, pool.map(tile, keys), strict=True))
    h = np.block([[tiles[z, x, y] for x in range(x0, x1 + 1)] for y in range(y0, y1 + 1)])
    dy, dx = np.gradient(np.maximum(0, h))
    shade = np.tanh((dx + dy) * (0.016 if z == 7 else 0.06))
    a = np.clip(h / 1800, 0, 1)[:, :, None]
    land = (1 - a) * [31, 55, 50] + a * [75, 72, 62] + shade[:, :, None] * [37, 39, 35]
    sea = np.clip(-h / 500, 0, 1)[:, :, None]
    water = (1 - sea) * [17, 41, 56] + sea * [11, 27, 42]
    result = np.where((h > 0)[:, :, None], land, water)
    Image.fromarray(np.clip(result, 0, 255).astype("uint8")).save(OUT / f"{name}.webp", quality=89)


if __name__ == "__main__":
    relief("relief", 7, 15, -21, 34, -35.5)
    relief("cape", 10, 17.97, -33.48, 19.35, -34.45)
