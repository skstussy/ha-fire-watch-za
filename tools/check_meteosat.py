"""Manual provider evaluation only. Never imported by Home Assistant."""

import json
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


if __name__ == "__main__":
    with urlopen(URL, timeout=20) as response:
        print(json.dumps(inspect(response.read(2_000_001), datetime.now(UTC))))
