<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="custom_components/ha_fire_watch_za/brand/dark_logo.png"><img width="520" src="custom_components/ha_fire_watch_za/brand/logo.png" alt="Fire Watch ZA"></picture></p>

# Fire Watch ZA

[![GitHub release](https://img.shields.io/github/v/release/skstussy/ha-fire-watch-za?color=e17032)](https://github.com/skstussy/ha-fire-watch-za/releases/latest) [![Validation](https://github.com/skstussy/ha-fire-watch-za/actions/workflows/validate.yml/badge.svg)](https://github.com/skstussy/ha-fire-watch-za/actions/workflows/validate.yml) [![Add to HACS](https://img.shields.io/badge/HACS-Custom-41BDF5)](https://my.home-assistant.io/redirect/hacs_repository/?owner=skstussy&repository=ha-fire-watch-za&category=integration)

<p align="center">
  <strong>☕ Tip Me</strong> · <a href="https://ko-fi.com/skstussy43571">Ko-fi</a> · <a href="https://www.paypal.com/donate/?hosted_button_id=G2PU9CH6A53HU">PayPal</a>
</p>

Monitor satellite heat detections, compare observations across all nine provinces and see when forecast wind could carry smoke towards a saved location anywhere in mainland South Africa.

**v2.1.0 · Home Assistant Core 2026.12+ · Visual setup · No mandatory API keys · Free for personal use**

[User manual](docs/MANUAL.md) · [Sources and licensing](docs/SOURCES.md) · [Download the interactive demo](https://github.com/skstussy/ha-fire-watch-za/releases/download/v2.1.0/fire-watch-za-preview.html) · [Releases](https://github.com/skstussy/ha-fire-watch-za/releases)

> **Situational awareness only.** A satellite hotspot can have several causes. Missing observations never establish extinguishment. Forecast conditions and wind alignment cannot confirm a fire, smoke at your home or a safe route. Follow emergency services and official warnings.

## Everyday or Advanced

Select **More → Everyday** for a wind compass, live household strip, heat and smoke evidence, indoor PM2.5 and source coverage. **Advanced** restores the full investigation dashboard. The card uses your [Home Assistant theme](docs/MANUAL.md#following-your-home-assistant-theme).

![Everyday mode with fictional observations](docs/day21.png)

| Task | Where to go |
| --- | --- |
| See detector states on a phone | **More → Emergency overview** |
| Check an upgrade or display override | **Household → [System readiness](docs/MANUAL.md#system-readiness)** |
| Connect a monitor | **Configure → [Air monitor setup](docs/MANUAL.md#connect-a-monitor)** |
| Compare indoor and outdoor evidence | **Household → Air monitor → [Room profile](docs/MANUAL.md#read-the-room-profile)** |
| Review a historical change | **Replay** with the live detector strip still visible |
| Review phone delivery and quiet hours | **More → Alerts** and each detector’s own settings |

Companion notifications and the [optional emergency tone](docs/REFERENCE.md#optional-emergency-sound) require explicit setup. The integration does not confirm receipt from service acceptance. A specific Tuya monitor must expose compatible entities in Home Assistant before its readings can be verified.

[Full reference](docs/REFERENCE.md) · [Afrikaans](docs/HANDLEIDING.md) · [Changelog](CHANGELOG.md) · [Light example](docs/theme-light.png) · [Phone example](docs/phone21.png)

## Install

1. [Add Fire Watch ZA to HACS](https://my.home-assistant.io/redirect/hacs_repository/?owner=skstussy&repository=ha-fire-watch-za&category=integration) as a custom integration and download it. For manual installation, [download the v2.1.0 ZIP](https://github.com/skstussy/ha-fire-watch-za/releases/download/v2.1.0/ha-fire-watch-za-2.1.0.zip) and copy `custom_components/ha_fire_watch_za` into your Home Assistant configuration's `custom_components` directory.
2. Restart Home Assistant. Open **Settings → Devices & services → Add integration → Fire Watch ZA**.
3. Choose a pin, radius and optional alert settings. Enable Open-Meteo to use the weather, regional PM2.5 and smoke features.
4. Refresh the frontend. Edit the dashboard and add the **Fire Watch ZA** card. Try a full-width section. Use the visual editor to choose the default location, layers, appearance and playback range.

## Coverage and limitations

NASA FIRMS provides VIIRS NOAA-20, NOAA-21 and MODIS regional files. A seven-day feasibility sample matched 9,770 satellite observations across all nine provinces. Repeated observations and adjacent pixels can describe the same heat source. Overpasses and publication can be hours apart.

Forecasts are optional. Open-Meteo receives coordinates rounded to two decimals. The global CAMS particle grid is roughly 45 km. The GWIS overlay shows dated global fire weather classes. Check the [official SAWS Fire Danger Index](https://www.weathersa.co.za/forecast/FireIndex) separately.

Automated official incident confirmations, resolution messages, AFIS ingestion and numeric danger-increase alerts are outside this release pending suitable authorised feeds. See the [evidence and attribution register](docs/SOURCES.md).

## Development and validation

Use Python 3.14. Install `requirements-test.txt` and the Playwright Chromium headless shell. Run `python -m pytest -q`, `ruff check .` and `ruff format --check .`. The Linux Core test requires the Home Assistant packages pinned in the workflow. Synthetic tests make no provider calls. GitHub Actions also defines HACS and hassfest checks.

Run `python tools/package.py` for the manual installation ZIP, offline HTML demo and checksums in `dist/`. Run `python tools/capture.py` to regenerate screenshots and raster brand files. The checked-in terrain and boundaries are local runtime assets. Rebuilding them is optional and documented in the [source notes](docs/SOURCES.md).

## Support

All features are free for personal use.

Independent project by [skstussy](https://github.com/skstussy). [MIT licence](LICENSE) for project code. Third-party datasets retain their own terms.

<p align="center">
  <strong>☕ Tip Me</strong> · <a href="https://ko-fi.com/skstussy43571">Ko-fi</a> · <a href="https://www.paypal.com/donate/?hosted_button_id=G2PU9CH6A53HU">PayPal</a>
</p>
