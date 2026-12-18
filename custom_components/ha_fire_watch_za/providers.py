"""Strict parsers and shared conditional requests, independent of Home Assistant."""

import asyncio
import csv
import json
import math
import xml.etree.ElementTree as ET
from datetime import UTC, datetime
from email.utils import parsedate_to_datetime
from io import StringIO
from random import randint
from time import monotonic

from aiohttp import ClientError

from .const import AIR, DAY, EXTRA, FIELDS, SENSORS


def dimension(raw):
    try:
        value = float(raw)
        return value if 0 < value <= 25 else None
    except TypeError, ValueError:
        return None


def parse_csv(body, source, now):
    reader = csv.DictReader(StringIO(body.decode("utf-8-sig")))
    if reader.fieldnames:
        reader.fieldnames = [s.strip().lower() for s in reader.fieldnames]
        if len(set(reader.fieldnames)) != len(reader.fieldnames):
            raise ValueError("Duplicate FIRMS columns")
    if not {
        "latitude",
        "longitude",
        "satellite",
        "acq_date",
        "acq_time",
        "confidence",
        "version",
    } <= set(reader.fieldnames or []):
        raise ValueError("Unexpected FIRMS header")
    result = []
    for r in reader:
        if None in r or any(
            r.get(k) is None
            for k in (
                "latitude",
                "longitude",
                "satellite",
                "acq_date",
                "acq_time",
                "confidence",
                "version",
            )
        ):
            raise ValueError("Incomplete FIRMS row")
        lat, lon = float(r["latitude"]), float(r["longitude"])
        if not (-90 <= lat <= 90 and -180 <= lon <= 180):
            raise ValueError
        if not (-37 <= lat <= -20 and 14 <= lon <= 35):
            continue
        date = datetime.strptime(r["acq_date"] + " " + r["acq_time"].zfill(4), "%Y-%m-%d %H%M").replace(
            tzinfo=UTC
        )
        stamp = int(date.timestamp())
        if stamp > now + 600:
            raise ValueError
        if not now - 7 * DAY <= stamp <= now:
            continue
        conf = r["confidence"].lower()
        if source == "MODIS":
            conf = int(conf)
            if not 0 <= conf <= 100:
                raise ValueError
        elif conf not in ("low", "nominal", "high"):
            raise ValueError
        try:
            frp = float(r.get("frp") or "nan")
        except ValueError:
            frp = None
        if frp is not None and (not math.isfinite(frp) or frp < 0):
            frp = None
        result.append(
            [
                stamp,
                lat,
                lon,
                source,
                conf,
                r["satellite"],
                r["version"],
                now,
                frp,
                dimension(r.get("scan")),
                dimension(r.get("track")),
            ]
        )
    return result


def query(source, places, history=False, minutes=0):
    if source in SENSORS:
        suffix = "7d" if history else "24h"
        return (
            f"https://firms.modaps.eosdis.nasa.gov/data/active_fire/{SENSORS[source]}_Southern_Africa_{suffix}.csv",
            {},
        )
    air = source == "air"
    params = {k: ",".join(f"{p['location'][k]:.2f}" for p in places) for k in ("latitude", "longitude")}
    params.update(
        timeformat="unixtime",
        # Keep a full day visible until the next poll, allowing for hourly rounding.
        forecast_hours=max(48, math.ceil(minutes / 60) + 49),
        hourly=",".join(v for k, v in (FIELDS | EXTRA).items() if (k in AIR) == air),
    )
    if not air:
        params.update(forecast_hours=181, past_hours=720)
    if air:
        params.update(domains="cams_global")
        return "https://air-quality-api.open-meteo.com/v1/air-quality", params
    return "https://api.open-meteo.com/v1/forecast", params


def parse_forecast(body, places, source, now):
    payload = json.loads(body)
    if isinstance(payload, dict):
        payload = [payload]
    result = {}
    for place, record in zip(places, payload, strict=True):
        try:
            result[place["id"]] = _parse_record(record, source, now)
        except ValueError, TypeError, KeyError, IndexError, OverflowError:
            # A missing grid cell must not disable other locations in this batch.
            continue
    if not result:
        raise ValueError("No valid forecast")
    return result


def _parse_record(record, source, now):
    series = record["hourly"]
    slots = []
    for i, stamp in enumerate(series["time"]):
        if not isinstance(stamp, int) or (slots and stamp - slots[-1]["time"] != 3600):
            raise ValueError
        h = {"time": stamp}
        for key, field in FIELDS.items():
            if (source == "air") != (key == "pm"):
                continue
            value = series[field][i]
            if value is not None and (
                not math.isfinite(value)
                or not -100 <= value <= 10000
                or (key != "temperature" and value < 0)
                or (key == "direction" and value > 360)
                or (key == "humidity" and value > 100)
            ):
                raise ValueError
            h[key] = value
        for key, field in EXTRA.items():
            if (source == "air") != (key in AIR):
                continue
            values = series.get(field)
            value = values[i] if isinstance(values, list) and i < len(values) else None
            upper = 360 if key.startswith("dir") else 1 if key == "soil" else 10000
            h[key] = value if type(value) in (int, float) and 0 <= value <= upper else None
        slots.append(h)
    if (
        not slots
        or slots[0]["time"] > now
        or slots[-1]["time"] < now + 5 * 3600
        or not any(any(v is not None for k, v in h.items() if k in FIELDS) for h in slots)
    ):
        raise ValueError
    return slots


def forecast_expiry(series):
    """First uncovered hour across saved places, ignoring trailing empty slots."""

    def expiry(slots):
        for slot in reversed(slots):
            if any(value is not None for key, value in slot.items() if key != "time"):
                return slot["time"] + 3600
        return 0

    return min((expiry(slots) for slots in series.values()), default=0)


def set_expiry(health, series, places):
    health["valid_by_place"] = {
        p["id"]: forecast_expiry({"slots": series.get(p["id"], [])}) for p in places
    }
    health["valid_until"] = min(health["valid_by_place"].values(), default=0)


def place_health(health, place):
    if "valid_by_place" not in health:
        return health
    return {**health, "valid_until": health["valid_by_place"].get(place, 0)}


def date_seconds(value):
    try:
        return int(parsedate_to_datetime(value).timestamp())
    except TypeError, ValueError, OverflowError:
        return 0


def failure(health, status, now, retry=""):
    if status == 429:
        health["limited14"] = [
            *[u for u in health.get("limited14", []) if 0 <= now - u < 30 * DAY][-719:],
            now,
        ]
    n = health.get("errors", 0) + 1
    seconds = int(retry) if retry.isdigit() else date_seconds(retry) - now
    delay = max(seconds, min(DAY, 900 * 2 ** min(n - 1, 7)), 3600 if status == 429 else 0)
    if n >= 3:
        delay = max(delay, min(DAY, health.get("minutes", 60) * 60))
        health["circuit_until"] = now + delay
    health.update(
        errors=n,
        error=f"HTTP {status}" if status else "Network or invalid response",
        due=now + delay + randint(1, 60),
    )


def unavailable(h, now):
    period = h["minutes"] * 60
    return bool(
        h.get("error")
        or not h.get("ok")
        or ("valid_until" in h and now >= h["valid_until"])
        or now - h["ok"] >= period * 2
        or (h.get("published") and now - h["published"] > max(14400, 2 * period))
    )


def inspect_index(body):
    """Check RSS shape only. Neither forward text nor follow links to restricted CAP."""
    if b"<!DOCTYPE" in body.upper() or b"\x00" in body:
        raise ValueError
    root = ET.fromstring(body)
    if root.tag != "rss" or root.find("channel/title") is None:
        raise ValueError
    dates = [date_seconds(item.findtext("pubDate") or "") for item in root.findall("channel/item")]
    return max(dates, default=0)


class Client:
    def __init__(self, session, executor):
        self.session = session
        self.executor = executor
        self.blocked = {}

    async def check_saws(self, health, now):
        """Administrator-initiated metadata check, isolated from alert evaluation."""
        if now < health.get("due", 0):
            return
        health.update(attempt=now, calls=health.get("calls", 0) + 1)
        try:
            async with asyncio.timeout(20):
                async with self.session.get(
                    "https://caps.weathersa.co.za/Home/RssFeed", allow_redirects=False
                ) as response:
                    if response.status != 200:
                        failure(health, response.status, now, response.headers.get("Retry-After", ""))
                        health["due"] = max(now + 3600, health["due"])
                        return
                    body = bytearray()
                    async for part in response.content.iter_chunked(65536):
                        body.extend(part)
                        if len(body) > 6000000:
                            raise ValueError
                    delay = 3600
                    for item in response.headers.get("Cache-Control", "").split(","):
                        if item.strip().startswith("max-age="):
                            delay = max(delay, int(item.split("=")[1].strip('"')))
            published = await self.executor(inspect_index, bytes(body))
            health.update(ok=now, published=published, due=now + delay, error=None, errors=0)
        except ClientError, OSError, TimeoutError, ET.ParseError, ValueError, LookupError:
            failure(health, 0, now)
            health["due"] = max(now + 3600, health["due"])

    async def fetch(self, source, places, health, now, history):
        if health.get("circuit_until", 0) > now:
            health["due"] = max(health.get("due", 0), health["circuit_until"])
            return None
        health.pop("circuit_until", None)
        started = monotonic()
        url, params = query(source, places, history, health["minutes"])
        group = "firms" if source in SENSORS else "open-meteo"
        if self.blocked.get(group, 0) > now:
            health.update(due=self.blocked[group], error="Provider rate limit")
            return None
        headers = {}
        if source in SENSORS and not history and health.get("etag"):
            headers["If-None-Match"] = health["etag"]
        health.update(attempt=now, calls=health.get("calls", 0) + 1)
        try:
            async with asyncio.timeout(45):
                async with self.session.get(url, params=params, headers=headers) as response:
                    due = now + health["minutes"] * 60 + randint(0, 60)
                    for directive in response.headers.get("Cache-Control", "").split(","):
                        if directive.strip().startswith("max-age="):
                            due = max(due, now + int(directive.split("=")[1].strip('"')))
                    if response.status == 304 and headers:
                        health.update(
                            ok=now, errors=0, error=None, due=due, cached=health.get("cached", 0) + 1
                        )
                        return []
                    if response.status != 200:
                        failure(
                            health,
                            response.status,
                            now,
                            response.headers.get("Retry-After", ""),
                        )
                        if response.status == 429:
                            self.blocked[group] = health["due"]
                        return None
                    body = bytearray()
                    async for chunk in response.content.iter_chunked(65536):
                        body.extend(chunk)
                        if len(body) > 32 * 1024 * 1024:
                            raise ValueError
                    published = date_seconds(response.headers.get("Last-Modified", ""))
                    etag = response.headers.get("ETag")
            if source in SENSORS:
                parsed = await self.executor(parse_csv, body, source, now)
                health.update(
                    etag=None if history else etag,
                    published=published,
                    history=history or health.get("history", False),
                )
            else:
                parsed = (
                    await self.executor(parse_forecast, body, places, source, now)
                    if self.executor
                    else parse_forecast(body, places, source, now)
                )
                set_expiry(health, parsed, places)
            health.update(ok=now, error=None, errors=0, due=due)
            return parsed
        except (
            ClientError,
            OSError,
            TimeoutError,
            KeyError,
            IndexError,
            ValueError,
            TypeError,
            AttributeError,
            OverflowError,
            csv.Error,
        ):
            # Never put exception text with user coordinates into diagnostics.
            failure(health, 0, now)
            return None
        finally:
            health["elapsed_ms"] = round((monotonic() - started) * 1000)
