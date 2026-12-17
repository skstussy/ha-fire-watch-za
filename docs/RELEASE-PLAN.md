# Fire Watch ZA · Proposed v0.1.0

**Release goal** — A household anywhere in South Africa can see nearby satellite heat detections, understand when wind could carry smoke towards a saved location, and replay a week of observations. The integration runs locally in Home Assistant with free public data, no required account, API key, YAML or paid feature tier.

[Source assessment and field checks](SOURCES.md) · [Project overview](../README.md)

## What the first release should do

1. **Choose places visually.** Start with Home Assistant Home or a map pin. Add named places with independent radii, alert preferences and quiet hours. Show the distance and compass bearing both from Home and from the selected place. Support all nine provinces, including radius matches across administrative boundaries.
2. **Read the map at a glance.** Show satellite time, platform, native confidence, age and source on every detail sheet. Selecting a row zooms to the observation with an approximate pixel footprint and a Google Maps satellite link. Group close markers by screen distance and time, split them on zoom and preserve individual readings. Always label counts as observations.
3. **Understand conditions.** Offer modelled temperature, humidity, rainfall, wind speed, direction, gusts and PM2.5 with forecast times. Include the official SAWS Fire Danger Index link. Target a dated GWIS forecast overlay with its own legend, subject to attribution, geographic alignment and date tests. If those checks fail, ship a clearly labelled external viewer link.
4. **Control alerts.** Pick Companion App targets visually, send a test, choose thresholds and configure quiet hours across midnight in SAST. Start with notifications off. Provide distinct visual automation triggers for a new nearby detection, possible wind-driven smoke, a regional PM2.5 threshold crossing and a stale provider. Automations remain independently configurable.
5. **Find help.** Keep verified emergency contacts accessible offline with jurisdiction, source and date checked. Include national mobile guidance and only verified local dispatch numbers. Make incomplete local coverage explicit. Require a deliberate tap to open the dialler.

## Two priority features

### Wind-aware smoke alerts

**Example notification using fictional readings**

> **Possible smoke near Home**
>
> Satellite heat detected 14 km west at 14:10 SAST. Forecast winds from the west could carry smoke towards Home between 16:00 and 18:00. Regional PM2.5 forecast 28 µg/m³. Smoke at Home is unverified.

- Use a recent, eligible heat observation inside the user's radius. Compare the bearing **from the location to the observation** with forecast meteorological wind **from** direction. An observation west of Home aligns with a westerly wind. Show arrows pointing towards travel, 180° from the reported wind direction.
- Initial trial settings for testing only — acquisition age up to six hours, separation within 30° of the forecast wind direction, sustained wind at least 5 km/h and two consecutive aligned hourly slots in the next six hours. Test sensitivity and false positives before choosing defaults. These are software filters with no health or evacuation meaning.
- Use shortest angular separation across north. Exclude calm, missing, unstable, stale or ambiguous inputs. Do not extrapolate a plume across long distances from a single forecast point. Start with a conservative local distance cap and validate matched winds near both ends for longer distances before widening it. Explain the cap in setup.
- A separate opt-in PM2.5 threshold can raise a **regional air quality** alert independently. Display the value, units, time and model scale. If the user requires both signals, require overlapping valid times. Missing PM2.5 stays unknown. Never substitute zero or apply a daily health guideline to a single hour.
- Each alert opens **Why this alert?** with the heat source, observation age, angle, wind hours, model age if known, PM2.5 availability and enabled rules. No arrival countdown, predicted fire front, source attribution for pollution or all-clear.
- **Acceptance** — pass west/east reversal, 359°/1° wraparound, adjacent forecast slots, calm conditions, stale data, missing particles, changing winds, duplicate samples and restart tests. Run a shadow trial that logs explanations locally with delivery disabled.

### Seven-day historical playback

- Import the three seven-day files once when history is enabled. Merge recent files into a bounded, restart-safe local store, then expire rows by acquisition time. Fill gaps on demand within the available window. Keep the history separate from Home Assistant Recorder attributes.
- Index observations by instrument, platform, UTC acquisition time and source coordinates. Preserve product versions and corrections. Distinguish exact duplicate rows from separate nearby observations. Apply notification grouping separately.
- Offer 24 h, 48 h and 7 d ranges, play/pause, speed, step, scrub and **Return to live**. Show SAST, the selected time window and a coverage strip for each sensor. Distinguish a failed fetch, an empty valid result and unknown satellite coverage. Never imply continuous observation.
- Recompute clusters for each visible time window. Draw discrete observations only. Avoid interpolating heat, connecting detections into fire tracks, or showing present-day wind over historical observations. Label historical mode persistently.
- **Acceptance** — first sync, replay, gap repair and re-import can never emit a historical push or automation trigger. Live monitoring continues during playback. Once loaded, scrubbing requires no provider requests. Verify retention and responsiveness with at least 10,000 observations and a larger synthetic regional peak.

## Dashboard design

A charcoal map with warm amber observation markers, distinct shapes for confidence, pale blue wind arrows and a high-contrast radius outline. Use restrained colour, text and symbols together. Reserve a separate verified-authority symbol for future confirmed incidents. Avoid flame animations that suggest ongoing combustion.

- **Desktop** — place switcher and source health across the top. A large national-to-street map sits beside a time-ordered list. The timeline spans the map below. Selection stays in sync in both directions.
- **Mobile** — compact status strip, full-width map, draggable details sheet and thumb-sized playback controls. Keep freshness, attribution and return-to-live visible. Support dark and light themes, keyboard operation, reduced motion and screen-reader equivalents.
- **Independent layers** — NOAA-20, NOAA-21, MODIS, wind, radius, saved locations and forecast danger. Do not let layer visibility silently change alert rules. Provide a local province overview, optional policy-compliant street tiles and a visual card editor for default location, layers, layout and timeline.
- **Brand** — create an original flame and observation-ring icon with light and dark wordmarks. Check legibility at small sizes. Include fictional desktop and phone screenshots and an offline demo clearly marked as sample data.

## Provider behaviour and privacy

These proposed intervals are local defaults. Respect longer provider instructions, cache headers and retry times. Offer slower settings, a disable switch and a manual refresh that honours the same limits.

| Source | Starting policy | Failure behaviour |
| --- | --- | --- |
| FIRMS | One shared recent file per sensor per hour, staggered. Use ETag or Last-Modified where supported. | Mark individual feeds delayed after two missed cycles. Use file publication age as a separate check, even with HTTP 200. Never use the age of the nearest detection as feed health. |
| Open-Meteo weather | Batch enabled locations every three hours. | Show last retrieval and valid hours. Suppress wind estimates after two missed cycles or outside valid coverage. |
| CAMS via Open-Meteo | Batch every twelve hours, aligned to model availability where known. | Flag a missed model update when detectable. Suppress threshold alerts on expired forecasts or after two missed cycles. |
| GWIS | Fetch the selected dated overlay only when visible. Cache by date and extent. | Suppress invalid, blank, misaligned or wrong-date overlays. Keep viewer access. |
| Official websites and contact directory | User-opened links and versioned local entries. | No scraping, automatic dialing or silent status changes. |

One provider coordinator per installation shares cached responses and in-flight requests across locations and cards. Timeouts, bounded response sizes, jitter and exponential backoff apply independently. Honour HTTP 429 and Retry-After across all consumers. Stop polling disabled features. Show attempts, last successful validation, publication or model time where supplied, data validity, next retry, local request counts and known limits. Label unavailable quota counters as unknown.

Calculate bearings, radius matches and history locally. Explain that forecast requests send approximate coordinates to Open-Meteo and street tiles reveal the viewed area. Make external requests optional. Redact locations, notification destinations and credentials from diagnostics. Removing a location clears its preferences and alert history. Removing the integration clears local data.

**Alert lifecycle.** Establish a quiet initial baseline. Group adjacent pixels from the same pass into one message per place and target. Preserve evidence from distinct passes, apply a configurable cooldown and re-arm threshold alerts with hysteresis. Store delivery fingerprints across restart. After quiet hours, offer one digest of still-relevant conditions. Expired, stale and replayed observations are ineligible. No automatic emergency calls.

## Delivery estimate and release gates

Estimate for one developer familiar with Home Assistant, with part of the field trial running alongside later work. Allow **four to six weeks** including validation. This is a proposal, with no committed release date.

| Stage | Effort | Exit check |
| --- | --- | --- |
| Data and setup | 4–6 days | Keyless onboarding, multiple places, provincial and border fixtures, sensor parsing, caching, privacy and provider health work independently. |
| Map and playback | 5–7 days | Responsive national/street views, zoom, layers, clusters, history controls and offline fallback work on desktop and mobile. |
| Wind and alerts | 4–6 days | Trial settings evaluated, native notifications and visual triggers tested, no retrospective or duplicate delivery. |
| Release candidate | 4–6 days | At least seven days of monitored source behaviour, outage drills, directory review, accessibility checks, original icon, README, manual, screenshots and green CI. |

**Project conventions.** Independent repository and integration domain `ha_fire_watch_za`. No runtime dependency on another skstussy integration. Target the same visual configuration, local card registration, diagnostics and documentation quality. Use the [current Home Assistant trigger API](https://contributors.home-assistant.io/core/integrations/triggers-and-conditions/) and test it before declaring a minimum HA version. Verify [Companion App delivery](https://companion.home-assistant.io/docs/notifications/notifications-basic/) on Android and iOS. Follow [HACS integration requirements](https://www.hacs.xyz/docs/publish/integration/) including local brand assets.

**Validation.** Use synthetic fixtures for CI, with separate opt-in provider checks. Run Ruff, pytest, Home Assistant config entry and reload tests, Playwright desktop/mobile flows, hassfest and HACS validation on GitHub. Test partial failures, 429s, stale HTTP 200s, malformed data, unavailable tiles, cross-midnight quiet hours, overlapping radii and startup without network. Verify a clean HACS custom install and upgrade path before tagging.

## What should wait

| Capability | Evidence required before enabling |
| --- | --- |
| Official nearby incident and resolution alerts | A permitted, attributable authority feed with reliable geography, time, references and explicit lifecycle updates. Preserve the issuer's exact status. A contained fire may still burn. Missing reports become “status unknown”. Only an explicit matching official resolution can trigger resolution. |
| Numeric danger increase trigger | A permitted, dated numeric feed or a fully validated local calculation with rainfall history, correct units and documented classes. Keep the authority's warning and any calculated index separate. |
| AFIS enrichment and optional NASA key | Confirm AFIS access and reuse rights. Add an optional personal FIRMS key only if measured bandwidth warrants it. |
| Smoke transport model and longer history | Validate a suitable plume product and its local skill. Offer longer local retention only after storage and privacy testing. |

**Recommended additions.** Support a household PM2.5 sensor alongside the forecast with an explicit “measured here” label. Add a per-place alert preview showing how many messages the last week would have produced. Permit temporary muting of recurrent industrial heat sources while keeping those observations visible and official notices unaffected.
