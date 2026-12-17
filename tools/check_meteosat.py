"""Manual provider evaluation only. Never imported by Home Assistant."""

import argparse
import json
import re
from datetime import UTC, datetime
from urllib.request import urlopen
from xml.etree import ElementTree

URL = (
    "https://adaguc.lsasvcs.ipma.pt/adagucserver?dataset=MSG-FRP"
    "&service=WMS&version=1.1.1&request=GetCapabilities"
)


def inspect(document, now):
    if len(document) > 2_000_000 or b"<!ENTITY" in document.upper():
        raise ValueError("Unexpected metadata")
    root = ElementTree.fromstring(document)
    layers = {}
    for layer in root.findall(".//Layer"):
        name = layer.findtext("Name")
        if name not in ("FRP", "FRP_details"):
            continue
        box = layer.find("LatLonBoundingBox")
        x, y, e, n = (float(box.attrib[k]) for k in ("minx", "miny", "maxx", "maxy"))
        extent = layer.find("Extent[@name='time']").text.split("/")
        last = datetime.fromisoformat(extent[-2])
        layers[name] = {
            "bounds": [x, y, e, n],
            "covers_monitoring_box": x <= 16 and y <= -35 and e >= 33.1 and n >= -22,
            "interval": extent[-1],
            "latest_advertised": last.isoformat(),
            "advertised_age_minutes": int((now - last).total_seconds() // 60),
        }
    if not layers:
        raise ValueError("No matching layers")
    return {"checked_utc": now.isoformat(), "layers": layers, "enabled": False}


MTG = "https://datalsasaf.lsasvcs.ipma.pt/PRODUCTS/MTG/MTFRPPixel/NATIVE/"


def listing(document, date):
    """Count unique advertised time slots, without downloading fire lists."""
    if len(document) > 2_000_000:
        raise ValueError("Unexpected listing size")
    matches = set(re.findall(rb"LSA-509_MTG_MTFRPPIXEL-ListProduct_MTG-FD_(\d{12})\.csv\.gz", document))
    expected = {f"{date:%Y%m%d}{h:02d}{m:02d}".encode() for h in range(24) for m in range(0, 60, 10)}
    if not matches & expected:
        raise ValueError("Directory unavailable or format changed")
    return {
        "day": date.date().isoformat(),
        "advertised": len(matches & expected),
        "expected": 144,
        "enabled": False,
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--mtg", metavar="YYYY-MM-DD", help="Inspect one UTC day of MTG CSV listings only"
    )
    args = parser.parse_args()
    date = datetime.strptime(args.mtg, "%Y-%m-%d").replace(tzinfo=UTC) if args.mtg else None
    with urlopen(MTG + date.strftime("%Y/%m/%d/") if date else URL, timeout=20) as response:
        document = response.read(2_000_001)
        print(json.dumps(listing(document, date) if date else inspect(document, datetime.now(UTC))))
