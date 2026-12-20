# Fire Watch ZA · User manual

**Version 2.1.0** · [Overview](../README.md) · [Source checks and limitations](SOURCES.md)

Fire Watch ZA displays observed heat, forecast weather and possible smoke near places you choose. It cannot dispatch help or verify a fire is out. Follow local authorities. Never wait for an alert from this integration before responding to an emergency.

## Start here

1. [Install or update](../README.md#install), restart Home Assistant and refresh your dashboard. Under **Settings → Devices & services → Fire Watch ZA → Configure**, verify the location, radius and optional sources. Choose the Home Assistant appearance in the card editor.
2. Open **Household → System readiness**. Review detector assignments and report times. Leave phone destinations and alert events empty for silent use. A startup gap means the state is unknown. Check the live strip independently of recorded observations.
3. Choose **More → Everyday**. The wind arrow points downwind. It disappears in calm conditions and when coverage is insufficient. Heat is a satellite observation. Wind support is a forecast estimate. Select the four tiles to investigate heat, wind, room readings or reporting problems. Choose **Advanced** to restore the full Command Centre. This preference is per browser and location.
4. Choose **More → Emergency overview** for latest reported states, times and a link to the directory. Opening this view does not call anyone or send messages. Choose **Full household** to see mappings, routes and maintenance. Only private admin dashboards expose these panels.

![Everyday with fictional South African observations](day21.png)

<img src="phone21.png" width="300" alt="Everyday on a phone with fictional readings"> <img src="quick21.png" width="300" alt="Emergency overview with fictional detectors">

## Connect a monitor

Pair through the device’s own Home Assistant integration. Go to **Configure → Air monitor setup** and select a location. If fresh PM2.5 channels are available, pick one to review. The setup can suggest a single compatible reading per role from the same registered device. It skips ambiguous channels and keeps existing secondary assignments. Check the room, indoor and outdoor locations and every selected entity before submitting. Leave the initial choice blank to map manually. If no compatible sensor reports, the original form opens directly.

Use **Household → Air monitor → Setup** for the Tuya and HA walkthrough. If Smart Life displays a value that HA cannot see, look for a disabled entity first. Manual entries remain available. Do not substitute a gas sensor or a regional model for missing indoor particles. The guide never confirms hardware or enables alerts automatically. Review existing automations before mapping.

## Read the room profile

| Indicator | Meaning |
| --- | --- |
| 7-day reference | Median of observed, completed hourly means. Requires 24 observed hours across at least three SAST dates. The window is capped by history retention. Only settled continuous-channel reports count. Spot checks are excluded. |
| Reporting consistency | Fraction of expected intervals containing a report, over up to six hours. A minimum of six intervals is required. Duplicate reports in one interval count once. This measures availability, not accuracy. |
| Possible outdoor influence | Requires a verified ongoing indoor episode, two distinct matched outdoor reports and aligned forecast wind from recent satellite heat. Indoor and outdoor readings must reach the indoor review threshold and be within five minutes of each other. The matches must span five minutes in the last hour and include the latest report. This cannot establish the source. |
| Recovery timeline | Rise, wind overlap when available, and easing or return near baseline. Gaps leave duration uncertain. A drop cannot establish safety. |

The reference does not replace the shorter baseline used by advisory rules. Up to 169 hourly sums and counts are retained privately including the incomplete hour. Turning off history clears these records. New room or sensor mappings reset the reference. No Tuya credentials or extra provider polling are required.

## Dashboard maintenance

**Restore Home Assistant appearance** clears the browser’s colour, OLED and high-contrast selections. It keeps saved locations, map choices, alerts and the HA profile unchanged. An explicit high-contrast setting in the card editor stays in force. Use **Anonymous diagnostic preview** to review counts and flags before saving the local JSON file. It contains no room names, coordinates, destinations, sensor IDs or measurements. Sharing is manual.

## Task index

- [Wind and particle evidence](REFERENCE.md#wind-particles-and-recorded-evidence) · [Replay](REFERENCE.md#replay-and-a-private-report) · [Map layers](REFERENCE.md#optional-map-context)
- [Places and regions](REFERENCE.md#properties-and-monitoring-zones) · [Weather](REFERENCE.md#seven-day-fire-weather) · [Provider troubleshooting](REFERENCE.md#providers-privacy-and-troubleshooting)
- [Phone alerts and automation](REFERENCE.md#notifications-and-automation) · [Optional emergency sound](REFERENCE.md#optional-emergency-sound) · [Practise without sending](REFERENCE.md#practise-without-sending)
- [Earlier features and upgrades](REFERENCE.md) · [Changelog](../CHANGELOG.md)

## System readiness

Open **Home → System readiness** on the private dashboard. Check detectors, provider coverage, indoor reporting, phone routes and any appearance override. Each shortcut opens the relevant area. Mark reviewed records the version on this browser for this location. It does not change system status, place calls or test devices.

During startup, Initialising means unknown for up to 90 seconds after an unavailable first observation. An alarm or unresolved episode takes precedence. An unexpected reporting gap remains visible. Detector mapping history loads the latest 12 events first. Use Show older for additional batches.

With private history enabled, at least six consecutive equal PM2.5 readings spanning an hour or two reporting gaps among the last 48 samples prompt a display check. Stable readings can be genuine. The check never changes the sensor value or triggers a notification.

If the readiness row shows OLED, use **Home → All details → OLED** to switch it off. Review High contrast in the card editor and the Home toolbar. Explicit accessibility choices remain available.

## Following your Home Assistant theme

In the card editor, set **Appearance → Home Assistant**. This is the default for new cards. On an existing dashboard also check **Home → Customize dashboard → Appearance**. That choice is saved for the current location in this browser. Choose **Home Assistant** there to clear a fixed colour choice without resetting the rest of the layout.

The dashboard uses the active Home Assistant background, card, text, divider and primary colours. It follows light, dark and custom palettes. You can change themes while reviewing history or entering a reading. Satellite imagery, active alarm warnings and explicit high contrast or OLED views retain their own treatments. Ember Dark, Satellite Night and Daylight remain available as fixed alternatives.

## Using v2.0.0

### Choose how you measure

Open **Home → Air monitor** or **Household → Air monitor** on your private administrator dashboard. Use **Setup** to compare three options. No mapping, credential, new provider request or phone destination is required to upgrade.

* **No monitor** opens Smoke. The regional model is a forecast and wind evidence is an estimate. Existing assignments stay in place. To remove a mapping, clear its selector in the integration options.
* **Manual** opens a spot check. Enable history first. Record room, time in South Africa, PM2.5 and optional PM10 in µg/m³. The form accepts 0–10,000 and rejects future times and entries outside retention. Cooking, cleaning, window and purifier notes provide context. They cannot dismiss a rise. **Correct** appends a revision. The original remains visible in Room history until retention or the 256-entry limit removes it.
* **Connected** uses **Settings → Devices & services → Fire Watch ZA → Configure → Air monitor setup**. Select a location when prompted. Choose each existing HA entity explicitly. Assign separate indoor and outdoor devices. A single portable sensor moved between rooms cannot establish simultaneous conditions. Existing threshold rules can use a newly mapped sensor immediately, so review Alerts before saving. The five new rules need separate verification.

**Portable use.** Log **Move monitor** at the time of each move and use consistent room names. The settling interval defaults to 30 minutes. The manual comparison uses up to 12 earlier spot checks since the move, with at least three in that room after settling. These spot checks never enter automatic decisions. For a permanently moved connected sensor, change its room mapping and verify again.

### Pairing an optional Wi-Fi monitor

Pair a compatible monitor through its own integration first. For a Tuya or Smart Life product, check the [Home Assistant Tuya instructions](https://www.home-assistant.io/integrations/tuya/). Look for disabled entities on its device page. A display or a “14-in-1” label cannot establish which channels are accessible. This release was exercised with fictional HA inputs. Specific monitor variants still require a hardware test. Fire Watch does not request device credentials or poll the monitor. Other apps can use the same HA entities.

| Reading | How it is used |
| --- | --- |
| PM2.5 | Main continuous particle channel and private trace. Select the PM2.5 class with a supported mass concentration unit. |
| PM10 | Companion value with its own timestamp. Its ratio to PM2.5 cannot identify smoke. |
| Temperature, relative humidity | Indoor context separate from the weather forecast. |
| CO, CO₂ | Separate device classes. CO₂ uses ppm. CO uses ppm, ppb or supported mass units. Neither can drive a critical alarm here. |
| TVOC, HCHO | Optional validated concentrations. An unclassified or VOC sensor for formaldehyde must identify HCHO or formaldehyde in its name. |
| Device AQI, PM0.3 counts | Leave unmapped. An unknown index or particle count cannot substitute for PM2.5 mass. |

Context readings expire after 30 minutes. Check **Household → Mappings, live readings and history** for missing or rejected particle sensors. Compare the displayed value and unit after warm-up, confirm repeat reports, then check a disconnect, reconnect and startup. Watch for zero placeholders. HA report time can differ from the time an instrument sampled the air. Confirm the checkbox in **Setup** only after those checks. **Pause new rules** revokes that verification. Reconfiguration of the feed resets its learned state. Independent smoke and gas detectors remain essential.

### Read the evidence

**Home and regional air** shows 6, 12 or 24 hours in SAST. Solid segments join continuous indoor reports. Diamonds are spot checks. The dashed curve is the archived regional PM2.5 model. Triangles mark satellite receipt times. Arrows indicate wind alignment at a report and question marks indicate unavailable evidence. Expand **Inspect the timeline** for a keyboard-accessible list. A gap leaves the source unknown. No trend confirms smoke, a fire or its resolution.

Use a matched wind time to review the source. Replay and A/B show only retained measurements known by each cursor. A late entry or correction appears after entry. The private trace retains at most 288 reports from the last 24 hours. Missing portions stay blank. Under **Replay**, opt into **Indoor PM2.5** for a redacted review with counts and gaps. The report excludes room labels, notes, entity identifiers and exact position. Check the preview before sharing. Disabling history clears the private journal and trace.

**What changed?** counts distinct hourly overlap windows in the retained rise. Outdoor pairs need separate readings within five minutes. An outdoor-first lag needs repeated evidence. Equipment comparisons match non-overlapping 15-minute windows with unchanged state, at least three readings and starting levels within 5 µg/m³. At least three pairs are needed for mean changes. They describe associations. Fire Watch never operates the equipment.

### Advisory rules and a silent check

Set expected cadence, settling time, absolute level, rise and dwell in **Air monitor setup**. The gap limit is twice cadence, bounded to 10–30 minutes. After settling the baseline uses a rolling median of up to 24 prior reports from the past hour, with at least three spanning 15 minutes to the current report. A rise must meet both the absolute threshold and the change from the frozen baseline for the dwell interval. Defaults are 35 µg/m³, +10 µg/m³ and 15 minutes. These are configurable review thresholds.

Recovery needs fresh readings below the absolute level and within half the configured rise above baseline for the dwell interval. Missing data leaves a rise open. An interrupted duration is unknown. A return near baseline cannot prove air safety.

After owner verification, use the visual HA triggers for a sustained rise, overlapping wind and heat evidence, interrupted reporting, resumed reporting and easing. **Silent air drill** runs all five with synthetic inputs and sends no events or messages. Direct notifications require event and destination selection. Quiet hours apply to direct delivery. External HA automations have their own schedules. No air advisory requests the emergency sound.
