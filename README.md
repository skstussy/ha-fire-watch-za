<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="custom_components/ha_fire_watch_za/brand/dark_logo.png"><img width="520" src="custom_components/ha_fire_watch_za/brand/logo.png" alt="Fire Watch ZA"></picture></p>

# Fire Watch ZA

[![GitHub release](https://img.shields.io/github/v/release/skstussy/ha-fire-watch-za?color=e17032)](https://github.com/skstussy/ha-fire-watch-za/releases/latest) [![Validation](https://github.com/skstussy/ha-fire-watch-za/actions/workflows/validate.yml/badge.svg)](https://github.com/skstussy/ha-fire-watch-za/actions/workflows/validate.yml) [![Add to HACS](https://img.shields.io/badge/HACS-Custom-41BDF5)](https://my.home-assistant.io/redirect/hacs_repository/?owner=skstussy&repository=ha-fire-watch-za&category=integration)

Monitor satellite heat detections, compare observations across all nine provinces and see when forecast wind could carry smoke towards a saved location anywhere in mainland South Africa.

**v2.0.2 · Home Assistant Core 2026.12+ · Visual setup · No mandatory API keys · Free for personal use**

[User manual](docs/MANUAL.md) · [Sources and licensing](docs/SOURCES.md) · [Download the interactive demo](https://github.com/skstussy/ha-fire-watch-za/releases/download/v2.0.2/fire-watch-za-preview.html) · [Releases](https://github.com/skstussy/ha-fire-watch-za/releases)

![Fire Watch ZA with fictional heat detections near Cape Town](docs/theme-light.png)

> **Situational awareness only.** A satellite hotspot can have several causes. Missing observations never establish extinguishment. Forecast conditions and wind alignment cannot confirm a fire, smoke at your home or a safe route. Follow emergency services and official warnings.

## Fire Watch ZA v2.0.2

Open [System readiness](docs/MANUAL.md#system-readiness) to review detector startup, reporting gaps, display overrides and notification settings after an upgrade.

**[Follow your Home Assistant theme](docs/MANUAL.md#following-your-home-assistant-theme)** across Home, Smoke, Household and Replay. Select **Home Assistant** under **Appearance** to use your dashboard colours. The [custom dark example](docs/theme-custom.png) shows the same fictional data with a different palette.

**[Air monitor](docs/MANUAL.md#using-v200)** brings room readings, the regional forecast, wind and satellite receipt times onto one SAST timeline. Record a portable spot check, connect existing Home Assistant sensors or use forecasts alone. Review corrections and compare what was known at two moments in replay.

![Private air review showing fictional indoor PM2.5, regional forecast and heat receipts](docs/air20.png)

New advisory triggers need a verified continuous indoor PM2.5 feed. Manual entries and optional gas measurements never trigger air warnings. Check the [monitor setup guide](docs/MANUAL.md#pairing-an-optional-wi-fi-monitor) and [mobile example](docs/pocket20.png). Specific Tuya models and their available channels still require verification.

Review each detector and its phone settings, follow a heat observation through changing winds and compare two moments on one map. The Household panel separates service acceptance, reported app receipt and human acknowledgement. Phone destinations and Companion feedback are opt-in.

**[Optional Fire Watch ZA emergency tone](docs/MANUAL.md#optional-emergency-sound)** · [iPhone](https://github.com/skstussy/ha-fire-watch-za/releases/download/v2.0.2/FireWatchZA.wav) · [Android](https://github.com/skstussy/ha-fire-watch-za/releases/download/v2.0.2/FireWatchZA-Android.wav). One original sound. Phone setup and explicit recipient selection required.

[Command Centre 13](docs/MANUAL.md#using-v190) adds a live alarm banner, private printable timeline, station comparisons, source coverage tracks and a guided sound setup. Start with the silent drill. [Preview the dashboard offline](https://github.com/skstussy/ha-fire-watch-za/releases/download/v2.0.2/fire-watch-za-preview.html).

[v1.7.2 reliability notes](docs/MANUAL.md#using-v172) cover sustained wind, source comparisons, review history, shared displays, coverage and detector rehearsals.

[Command Centre 11](docs/MANUAL.md#using-v170) brings the map, wind and household lanes together on one playback clock. Switch between the evidence available at the time and observations received later. Move to the next change and keep today's live detector states in sight.

Compare six or 24 hours of wind by heat source. Review startup gaps, record detector maintenance, preview routes without sending and rehearse three fictional alarms. A counts-only card is available for shared screens. Existing phone settings are preserved.

### Earlier capabilities


[Command Centre 10](docs/MANUAL.md#using-v160) keeps live household smoke, gas and CO alarms visible during fire playback. Map existing Home Assistant binary sensors, review room history, compare measured PM2.5 and inspect hourly wind alignment. Try simultaneous alarms in the silent drill. Household phone routes start empty and are independent of wildfire schedules.

Local detector states are separate from regional risk. Always follow your physical alarms. [Validation and limitations](docs/VALIDATION-160.md).

### Introduced in v1.5.1

[Eleven reliability changes](docs/MANUAL.md#using-v151) cover snoozed wind cases, comparable rule history, source selection, forecast gaps, playback, provider checks and persistent dashboard reports.

## Fire Watch ZA v1.5.0

[Command Centre 9](docs/MANUAL.md#using-v170) adds a decision inspector, a silent routing drill, paired rule revisions and a smoke timeline. Follow the same heat observation across sites, compare forecast revisions and check archive integrity without changing saved history.

See [validation and performance](docs/VALIDATION-150.md) for test workloads and limitations.

### Introduced in v1.4.1

[Ten reliability fixes](docs/MANUAL.md#using-v141) cover combined notifications, shadow mode, per-device cooldowns, investigation links, sparse history, indoor readings and interrupted archive writes.

### Introduced in v1.4.0

[Command Centre 8](docs/MANUAL.md#using-v140) brings five situation indicators, three dashboard layouts and a 48-hour outlook. Select a heat pixel to compare wind directions at three heights. Replay the same moment in four views, compare household measurements and export an investigation with relative pass maps.

**Automation Studio 2.0** lets you compare nested rules and save a shadow evaluation that sends no phone messages. Direct stages require explicit configuration. The release adds 12 optional entities, provider reliability history and verified recovery of damaged observation days. Allow extra disk space for the local mirror. See the [upgrade notes and limitations](docs/MANUAL.md#using-v140).

### Introduced in v1.3.1

[Eight reliability changes](docs/MANUAL.md#using-v131) improve busy-day alerts, smoke highlights, forecast verification, household readings, reconstruction, rule simulations and startup recovery.

### Introduced in v1.3.0

**Command Centre 7** puts a six-hour wind and PM2.5 outlook on Monitor. Pick an hour to examine wind at three heights, inspect potential sources or compare a saved forecast with a local reading. History links observation and receipt times and shows what was known at capture. Export a private investigation report or compare two alert drafts without sending a message.

[Explore the 20 changes and their limits](docs/MANUAL.md#using-v130). Existing settings carry over. No new cloud service, API key or polling is required.

### Fixed in v1.2.1

[Seven reliability fixes](docs/MANUAL.md#using-v121) cover full-set smoke and escalation checks, partial forecasts, quiet hours, bookmark ranges, indexed playback and weekday controls.

### Introduced in v1.2.0

**Monitor** opens with a local briefing. Review the next six hours in **Smoke**, compare individual satellite passes in **Activity**, then replay a case under **History**. Observed time and first local receipt stay separate. Missing weather stays missing.

**Alerts → Test centre** checks conditions against retained or fictional readings without contacting any device. Three new visual triggers and six optional sensors are available. No extra provider, key or polling is needed. [Explore the 20 changes and their limits](docs/MANUAL.md#using-v120).

### Reliability changes in v1.1.2

Strong smoke evidence now requires regional particles during both supported hours. Followed cases can be restricted to the same wind-supported pixel. Each matched rule keeps its own distance. Forecast comparisons use elapsed time. Administrators can simulate a draft without selecting a phone.

### Fullscreen changes in v1.1.1

**Fullscreen playback** now fits the map above the timeline. Play, pause, speed, the SAST timestamp and **Go live** stay visible while you scrub. Use **Exit fullscreen** to keep the historical view or **Go live** to return to monitoring.

### Introduced in v1.1.0

**Command Centre 6.0** brings a new map-first dashboard, resizable review panel, six standalone cards, mobile investigation controls and a privacy display. Open **Smoke → Inspect on map** to explore the wind forecast over the next six hours.

- **Smoke Intelligence 5.0** compares wind at three heights, surface reversals and other saved properties along the direction of interest. The animated bands are schematic. They cannot verify a plume, exposure or arrival time.
- **Historical Playback 7.0** adds frame stepping, hourly heat, wind, particle and decision tracks, a cinema view and saved grouping summaries from the time of collection.
- Monitor six rooms, compare forecasts at three lead times, review recurring sources by season and print property and investigation reports.
- Create multi-property rules and compare drafts with saved versions. Choose from 153 visual triggers, 26 standalone cards, 31 additional optional sensors since v1.0 and 20 automation blueprints.
- [Read the 1.2 guide](docs/MANUAL.md#using-v120) · [Afrikaanse handleiding](docs/HANDLEIDING.md#nuut-in-120) · [Data sources and testing](docs/SOURCES.md)

[![Illustrative wind paths over fictional Cape Town observations](docs/wind-paths.png)](docs/MANUAL.md#smoke-intelligence-50)

## Reliability in v1.0.1

Smoke overlap keeps its final hour while the same heat source, wind and particle evidence remain eligible. Delayed receipts reopen review. Archived investigations are excluded from pending counts. Priority and pending counts include all qualifying groups beyond the first 20. Purifier alerts respect reading gaps. Case trails retain up to 4,096 pixels with a partial-history warning. Unknown wind evidence is shown separately. Historical image requests can complete independently.

## Highlights of v1.0.0

**Command Centre 5.0** puts the map, property evidence and investigation history together. Select an investigation to compare pass times and receipt delays. Follow a case and acknowledge a review without changing the public status of a fire.

- **Smoke and air quality** compares wind at different heights with particles measured outdoors and in up to three rooms. Inspect conflicting hours, past forecast errors and the new daily calendar.
- **Historical Playback 6.0** lets you step through receipts, decisions and annotations, compare two dates and play a private or redacted investigation. The latter contains sample values, so check it before sharing.
- **Places and alerts** supports 20 saved locations, property presets, named multi-device rules, selected weekdays and overnight shifts. Choose from 120 triggers and [12 automation blueprints](docs/MANUAL.md#using-v100).
- **Imagery** requests historical ESA WorldCover or Sentinel-2 composites only on demand. The browser sends the selected map bounds to Terrascope. No key is needed.
- **Upgrade** via HACS after making a backup. Restart Home Assistant, refresh your dashboards and review any Repairs. [Read the upgrade guide](docs/MANUAL.md#using-v100) or [Afrikaanse handleiding](docs/HANDLEIDING.md#nuut-in-100).

[![Wind agreement and measured air quality in the fictional demo](docs/exposure.png)](docs/smoke.png)

## Reliability in v0.9.1

Escalations now have independent investigation cooldowns. Pass detection handles simultaneous expiry. Rule simulation preserves cooldowns across gaps. Restored wind and particle inputs no longer count as new evidence by themselves. Simultaneous rises are excluded from lag measurements and an ongoing episode preserves the previous completed duration in available history. Investigation playback scopes decisions and pauses to the selected case.

**Command Centre 5.0** explains which heat observations warrant a closer look at this property. Select a ranked investigation to compare instruments, pixel counts, observed span and peak radiative power. Save the current view in **Workspaces** or enable **High contrast**.

**Wind and particles** highlights consecutive hours when forecast wind support and elevated regional PM2.5 overlap. Review the individual wind pairs, measured indoor and outdoor changes, and forecast errors by lead time, season and direction. The wind sector is a directional illustration. No arrival time or plume extent is calculated.

**Historical Playback 6.0** links recorded conditions to the cursor, lets you isolate an investigation and compares two dates with a draggable divider. A redacted, offline replay is available separately from the private session export.

![Swipe comparison of two sample dates](docs/comparison.png)

- Explore all nine provinces and [213 approximate municipal areas](docs/SOURCES.md#municipal-reference-layer-and-provider-review-for-v090) using a bundled 2020 reference map.
- Combine two condition groups, select hours in SAST and simulate a rule on retained evaluations. Investigation updates can use separate notification threads on supported devices.
- Choose from 120 visual triggers and 20 new optional sensors. Existing alert selections carry over.
- Check [provider limitations](docs/SOURCES.md) and [upgrade instructions](docs/MANUAL.md#using-v100). No extra provider requests or new keys are required.

## Reliability in v0.8.1

The six-hour check now requires the correct forecast timestamps. Current wind conflict stays visible even if the outlook improves. Missing required local measurements leave the rule baseline unknown. Historical rule simulation preserves known baselines through missing readings. Receipt playback hides unreceived case markers. Damaged partitions only invalidate overlapping SAST days, and provincial totals require coverage.

## New in v0.8.0

**Command Centre 3.0** puts the six-hour smoke assessment, map and monitoring status together. Open **Review evidence** to see individual observations, conflicting winds, optional local measurements and what changed since the previous forecast. The 48-hour timeline is a planning tool. It cannot tell you that a fire will keep burning.

![Smoke assessment, two-day timeline and contributing observations](docs/exposure.png)

- **Map** measures distance and bearing, compares authorized monitoring points and highlights pixel density, confidence, archived investigations, gaps and conditions.
- **Playback 4.0** keeps independent clocks for acquisition and receipt. Pause at recorded decisions, add notes, compare dates, export a session and print an investigation report.
- **Activity and Provinces** show recurring heat patterns, comparisons gated by available local coverage, provincial counts and changes across seven and 30 days.
- **Notifications** support AND/OR conditions, same-observation wind matching, minimum duration, rule cooldowns, pause and copy, pass consolidation and stricter quiet-hour rechecks.
- **Dashboard** supports drag-and-drop sections, saved layout files and wall rotation by property. Try the new Smoke evidence, Exposure timeline, Aligned observations and Recovery centre cards.
- **Recovery centre** reviews request times, publication age, missing data, storage estimates and delivery failures. Download a redacted summary for troubleshooting.

[Start with the manual](docs/MANUAL.md#using-v100) · [Afrikaans](docs/HANDLEIDING.md#nuut-in-080) · [Source checks](docs/SOURCES.md) · [Full dashboard](docs/dashboard.png)

Update via HACS or the manual ZIP, restart Home Assistant and refresh your dashboard clients. Existing rules retain their settings. Extra alert categories and consolidation are opt-in. The 500,000-row benchmark tests processing capacity. It does not raise retention limits.

## Reliability patch v0.7.1

Fixes overlapping snooze and quiet hours, rule reminder timing, detection evidence in digests, sustained indoor readings after a sensor gap, custom retention warnings and expired playback dates.

## New in v0.7.0

- **48-hour wind outlook** adds a second day with explicit uncertainty. Compare saved locations along a wind corridor and review mixing height, wind changes and a ventilation indicator. Ordinary smoke alerts still use six hours.
- **Forecast accuracy and room trends** compare earlier forecasts with fresh outdoor readings and track sustained changes indoors.
- **Playback studio** offers two independent or linked cursors, alert markers and six saved comparisons. Review weekly, seasonal, provincial and property activity. Merge, split, classify and archive private evidence collections.
- **Dashboard controls** include an expandable fullscreen map panel, three colour schemes, adjustable sections, a mobile dock, swipe navigation and three new standalone cards.
- **Notifications** add selectable backup timing, a historical rule simulator and a decision history. System checks highlight sensor, configuration and storage problems.

[See the new features in the manual](docs/MANUAL.md#using-v070) · [Afrikaans](docs/HANDLEIDING.md#nuut-in-070) · [Provider review](docs/SOURCES.md)

![Satellite Night with second-day uncertainty](docs/night.png)

## Reliability patch v0.6.1

Sensor changes reset the affected particle history. New satellite pairs take priority in the 40-pair display. Closer and repeated heat reminders retain their evidence. Map mutes preserve unrelated schedules and pending alerts. Saved rules are rechecked at the end of location quiet hours.

## New in v0.6.0

- **Command Centre 2.0** brings a 24-hour wind strip, interactive compass and height selection together. See which hours agree at 10, 80 and 180 m and where data is missing.
- **Investigation register** tracks group history, closest observations, peak pixel FRP and nearby sightings from multiple spacecraft. Bookmark a case or replay it.
- **Historical playback** adds zoom, fine scrubbing, decision markers, saved browser sessions and a private offline HTML replay.
- **Household air** compares indoor and outdoor particles, recorded rolling averages and optional purifier trends.
- **Visual rules** combine heat distance, wind support and local particles. Preview recorded matches, test a phone, simulate reminders or group related notifications.
- **Six compact cards** bring the total to 13. Build a small wall dashboard or use the full command centre. Choose reduced motion, alternative colours and named map presets.
- **50 automation triggers**, location-aware access, geographic indexing, configurable storage limits, seven property profiles and printable household plans are included.

[Read the v2.0.2 manual](docs/MANUAL.md#following-your-home-assistant-theme) · [Provider review](docs/SOURCES.md) · [Checksums](https://github.com/skstussy/ha-fire-watch-za/releases/download/v2.0.2/SHA256SUMS.txt)

![Recurring heat and multi-satellite investigations using fictional observations](docs/activity.png)

## Reliability patch v0.5.1

Recovery imports stay out of live smoke decisions across refreshes and restarts. Quiet-hour summaries include new signals. Reminders recheck evidence. Dashboard actions wait for an active refresh and report the result.

## New in v0.5.0

**Wind-aware smoke review** compares modelled winds at 10, 80 and 180 m. See when the levels agree, conflict or lack data. Check measured indoor and outdoor particles alongside regional PM2.5, PM10 and dust forecasts.

![Wind alignment at three heights using fictional data](docs/smoke.png)

**Historical playback** can follow an observation group, jump to a local time or alert decision and synchronise two dates. Activity brings passes, wind readings, notes and a downloadable case report together. Review observation patterns with a calendar and instrument breakdown.

![Observation calendar with synthetic samples](docs/analytics.png)

**Build your own dashboard.** Choose the full view or 26 standalone cards. Place controls include switches, numbers, selectors, buttons and an event entity. Configure phone policies, optional shared acknowledgement, backup reminders and evening summaries. There are now 95 visual triggers.

**Prepare offline.** Save a household checklist on this browser, print a contact sheet and run a fictional drill. Sources shows provider response times and a separate last complete check. Historical evidence remains subject to retention and gaps.

Upgrading from v0.4.0 also includes the [v0.4.1 corrections](https://github.com/skstussy/ha-fire-watch-za/releases/tag/v0.4.1) for smoke evidence, device digests and outdoor particle rises. Restart Home Assistant and reload the dashboard. Existing forecasts may lack new fields until the next scheduled refresh.

## Command Centre

- **Command Centre** shows activity since the last visit, an hourly wind strip and a shortcut to the latest decision. Choose Mobile Watch or Wall Display, high contrast and optional saved map views.
- **Notification centre** explains decisions, quiet hours, cooldowns and service results. Follow a phone link to the saved evidence, bookmark it and replay observations by satellite time or receipt time.
- **Station comparison** places optional local wind, gust, temperature, humidity and rain-rate measurements beside model data. Compare indoor and outdoor particle trends separately.
- **Named areas** support eight extra polygons per place with individual buffers and trigger settings. Closer rings have independent cooldowns by default.
- **History** loads on demand, verifies stored daily checksums and compares dates on linked maps. Optional daily counts extend to 365 days. Review recurring cells before choosing any temporary mute.
- **Drill** presents six fictional scenarios locally. It does not test real delivery. The standalone Meteosat evaluation remains outside live monitoring.

[English manual](docs/MANUAL.md) · [Afrikaanse handleiding](docs/HANDLEIDING.md) · [Provider evaluation](docs/SOURCES.md)

![Decision reconstruction with fictional observations](docs/reconstruction.png)

## Monitoring features

- **Seven-day fire weather** compares hourly temperature, humidity and gusts with your personal limits. Review modelled rainfall, dry days and dated GWIS map layers.
- **Property protection** adds a visual polygon editor, GeoJSON import and export, and two optional alert rings inside each monitoring radius.
- **Smoke and history** tracks simultaneous wind windows, indoor and outdoor PM2.5, continuing activity groups and two-date comparisons.
- **Briefings and reminders** support morning and evening summaries, weekday and change filters, and one to three optional follow-ups.
- **English and Afrikaans** are available for primary dashboard controls, configuration, sensors, triggers and notifications. Some technical text remains in English.
- **[Seven Home Assistant blueprints](docs/MANUAL.md#optional-automation-blueprints)** cover property heat, possible smoke, measured particles, ventilation review, purifier control, coverage and personal fire weather.

Official SAWS warnings require a direct check. The optional on-demand SAWS index check reports metadata only. Fire Watch ZA does not issue official danger classifications or confirm incidents.

![Personal seven-day forecast with fictional conditions](docs/danger.png)

![Provincial comparison with fictional observations](docs/provinces.png)

## Highlights

- **Activity** groups related observations by time and distance, with the highest reported pixel FRP and a pass timeline.
- **Smoke** shows a 48-hour wind outlook, animated direction layers and optional household PM2.5 thresholds. Alerts evaluate the next six hours.
- **Places** compares saved properties side by side. Expired grid forecasts are isolated by place.
- **Alert history** keeps 200 trigger, response and delivery entries across restarts. Longer history builds locally from an initial seven-day satellite import and is capped at 75,000 observations through 30 days or up to 250,000 for longer settings (150,000 by default).


- **Wind-aware smoke estimates** pair recent nearby heat with two consecutive forecast hours. Expand **Why this alert?** to see the evidence. Compare the regional PM2.5 forecast with an optional household sensor.
- **Historical playback** lets you scrub, step or play one hour to 90 days at 1× to 8×, with optional looping, pass navigation and recorded wind. The display shows discrete observations and local retrieval gaps. No simulated fire spread.
- **One interactive map** supports national and local views, optional street detail, independent layers, radius circles, confidence markers, clustering, wind arrows and Google Maps satellite links.
- **Up to 20 places** can each have a 1–150 km radius, cooldown, quiet hours, phone targets and thresholds. The preview estimates how often detection alerts would have fired. Temporarily mute recurring heat sources.
- **Twenty-three visual automation triggers** include household particles, forecast wind shifts, repeated observations and source recovery. Companion App actions open your dashboard, acknowledge alerts and snooze a place. Direct Companion App pushes start off.
- **Source health** reports retrieval times, publication when available, call counts and retry delays. The offline Help panel includes national mobile guidance and a local authority contact in every province. Check the municipality before calling.

![Smoke outlook with fictional data](docs/smoke.png)

<table><tr><td width="69%"><img src="docs/history.png" alt="Seven-day playback and provider checks"><br><img src="docs/alerts.png" alt="Notification rules and preview"></td><td><img src="docs/mobile.png" alt="Phone dashboard"></td></tr></table>

All screenshots and the offline preview use fictional conditions. The preview disables remote map layers and phone delivery. External site and phone links are real.

## Install

1. [Add Fire Watch ZA to HACS](https://my.home-assistant.io/redirect/hacs_repository/?owner=skstussy&repository=ha-fire-watch-za&category=integration) as a custom integration and download it. For manual installation, [download the v2.0.2 ZIP](https://github.com/skstussy/ha-fire-watch-za/releases/download/v2.0.2/ha-fire-watch-za-2.0.2.zip) and copy `custom_components/ha_fire_watch_za` into your Home Assistant configuration's `custom_components` directory.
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

All features are free for personal use. [Support on Ko-fi](https://ko-fi.com/skstussy43571) · [Donate with PayPal](https://www.paypal.com/donate/?hosted_button_id=G2PU9CH6A53HU)

Independent project by [skstussy](https://github.com/skstussy). [MIT licence](LICENSE) for project code. Third-party datasets retain their own terms.
