# Fire Watch ZA · User manual

**Version 2.0.2** · [Overview](../README.md) · [Source checks and limitations](SOURCES.md)

Fire Watch ZA displays observed heat, forecast weather and possible smoke near places you choose. It cannot dispatch help or verify a fire is out. Follow local authorities. Never wait for an alert from this integration before responding to an emergency.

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

## Using v1.9.1

Fire Watch ZA now checks the particle device class, units and sample time on every read. A direct indoor–outdoor comparison needs measurements within five minutes. A gap over 30 minutes restarts the trend. Unknown evidence cannot count as a recovery. PM10 is included in discovery and readiness. Each particle entity can occupy only one slot per property.

The hourly archive shows the first snapshot with actual sample times where available. Earlier measurements are marked as carried over. Averages include a distinct sample count, elapsed coverage and age. Sparse means fewer than three readings, less than half the interval covered, or a last reading older than half the window or 30 minutes, whichever is shorter. The percentages count intervals between recorded samples up to 30 minutes apart.

Review the sensor readiness panel after upgrading. Duplicate assignments or missing device classes need correction before reuse. Phone settings remain unchanged.

## Using v1.9.0

Install from Marketplace or HACS, restart Home Assistant and reload the dashboard. Locations, provider schedules and existing notification choices are preserved. **Leave recipients empty to keep phone alerts off.** No new API keys are required.

### Home and Household

Home puts the live detector strip above the map and Watch log. Use **Collapse details** for more map space. On Places, review open alarms first, then monitoring gaps and changed wind windows. Two places can share a leading observation while retaining independent settings.

![Three fictional devices and their independent phone settings](household19.png)

In **Household**, select a detector for its mapping, live readings and history. The two timestamps distinguish changes from reports. Startup is a baseline, so an already active detector can be visible without a new activation message. Loss of contact leaves open episodes unresolved. The live warning stays visible during replay for authorised administrators. Missing battery reports leave gaps. Numeric gas readings are diagnostic only.

1. **Silent drill** runs fictional cases with no notification, automation event, physical test or audio.
2. **Sound setup** shows QR links to the public WAV files. They contain no Home Assistant address or location. Follow [the import guide](#optional-emergency-sound) for your platform. **Play here** requests 8% volume until playback ends or you select **Stop**. Lower device volume first as phones may ignore the request.
3. To opt in, save the desired recipient and profile in detector options. Check setup on that phone, then mark it as checked in options. This is an owner declaration. Changing the profile requires a new check.
4. **Review phone test** shows the selected destination and profile. Confirming within 45 seconds makes one real TEST attempt to that phone. Critical audio may override mute. A five-minute cooldown applies per recipient until reload. No automatic retries. A detector with an open episode cannot be tested.
5. Optional [Companion receipts](https://companion.home-assistant.io/docs/notifications/notification-received/) and [actions](https://companion.home-assistant.io/docs/notifications/actionable-notifications/) are disabled by default. A service call, an app receipt and **I've seen this** are separate records. A missing receipt stays unknown. Neither receipt nor acknowledgement proves audio played. Feedback uses separate single-use identifiers per attempt, valid for up to one hour while the same episode is open, expiring on reload. It never silences hardware or changes the alarm. **Open incident** targets the standard /fire-watch-za/command-centre dashboard path. Custom paths may require manual navigation.

Up to 64 attempts per detector stay in local storage. Treat the phone names and the Home Assistant event history as private. Platform support and phone permissions vary. Automated checks use mock recipients only. Verify sound on your own phone before relying on it.

### Smoke and wind

Pin a heat observation to follow it on the map or jump to its receipt in Replay. The live list ranks 12 observations and can follow pins down to rank 256. A source leaving this list may still exist. **Since review** compares the same forecast hours with a retained capture near the checkpoint. Without matching evidence a revision stays unknown. A change in alignment cannot establish where smoke actually travelled.

**Measured and modelled** pairs same-hour station readings with previously retained forecasts. The hourly table shows the most recent qualifying forecast. The lead groups include earlier forecasts too. Angular error excludes missing direction and speeds below 5 km/h. Indoor and outdoor PM2.5 need separate measurements. A blank cell gives no evidence of clean air.

In the private 48-hour rule comparison set persistence, cooldown and reset for each rule. Open **Reasons** for timestamped inputs. An asterisk marks a sample with different or unknown settings. The simulation uses captured alignment flags, makes no calls to phones and leaves live rules untouched.

<img src="mobile19.png" width="310" alt="Mobile Home"> <img src="smoke19.png" width="310" alt="Mobile smoke review">

### Replay and a private report

Set A and B, then drag the divider or focus it and use the arrow keys. Open **Observation differences** for a keyboard-accessible list. A late receipt changes the evidence available at a given time. Leaving a six-hour window does not establish resolution. The map and time controls update while scrubbing. Longer lists return after a short pause.

![Replay with fictional evidence](replay19.png)

Open **Source and detector coverage** to review 12 hours by satellite feed, particle channel and room. A tick means a usable check or known sample, a cross marks a failed check, a dot means a request was not due, and a question mark means unknown. Older records without scheduling information cannot establish that a request was not due.

**Incident timeline & print** filters the 6, 12, 24 or 48 hours up to the cursor. Times use SAST. Select the evidence to include. Household events start unchecked. Time proximity does not connect a detector to a wildfire. Published records are manually cited. New citations require a publisher. A compact origin summary can survive rotation of the original entry. Only an explicit published resolution represents resolution.

Administrators can review a redacted preview, download local HTML and print it from the browser. The timeline lists the latest 200 matching entries and the report includes up to 2,000. Room names, coordinates, phone identities and free-form citation text are excluded from the report. Check the times and categories before sharing. Export is unavailable on shared displays.

## Using v1.8.1

Version 1.8.1 isolates recipient failures, retains outstanding reminders separately from the log and validates corrections against the original record. Wind comparisons preserve selected hours and distinguish missing samples, gaps and policy holds. Checkpoints retain the identities already seen in the same second. A partial map comparison is marked even while history is still loading. Pre-upgrade ambiguous reviews remain unassigned.

**Command Centre 12** brings review checkpoints, source-specific wind comparisons, short replays and household history to the visual card. Install via Marketplace or HACS, restart Home Assistant and refresh the dashboard. Existing locations and phone routes stay in place. This release adds no provider requests, account requirements or mandatory keys.

![Command Centre with fictional detections](command12.png)

<img src="mobile12.png" width="320" alt="Home on mobile"> <img src="wind12.png" width="320" alt="Wind detail on mobile">

### Optional emergency sound

Fire Watch ZA includes one original 6.75-second rising and falling tone encoded for both platforms. All detector phone destinations are optional. Nothing plays automatically during setup. With no recipients, phone delivery stays off. A configured household alarm can notify during regional quiet hours. The app cannot verify handset permissions, silence settings or receipt.

1. Choose Household and find Emergency sound. Download the version for your phone. The files are also attached to the release.
2. **iPhone** — Import [FireWatchZA.wav](https://github.com/skstussy/ha-fire-watch-za/releases/download/v2.0.2/FireWatchZA.wav) into Home Assistant Companion notification sounds. Keep the filename unchanged. This is a 48 kHz, 32-bit floating-point WAV. Follow the [Companion sounds guide](https://companion.home-assistant.io/docs/notifications/notification-sounds/). Allow critical alerts in iOS. The default critical option works without a custom filename. Both critical options request full volume and can override mute and Focus.
3. **Android** — Save [FireWatchZA-Android.wav](https://github.com/skstussy/ha-fire-watch-za/releases/download/v2.0.2/FireWatchZA-Android.wav) in Notifications. When the Fire Watch ZA channel exists, select that file as its sound in the phone’s notification settings. Channel creation can require a first notification. Until configured, the channel may use the device default. Alternatively choose the alarm stream, which uses the device alarm settings. The stream does not install the custom tone. See [notification channels](https://companion.home-assistant.io/docs/notifications/notifications-basic/) and [critical notifications](https://companion.home-assistant.io/docs/notifications/critical-notifications/).
4. In the integration options open detector phone delivery, select a detector and choose recipients. Assign at most one optional sound profile per selected phone. Leave profiles empty to use standard delivery. Remove both the profile and the recipient to disable a phone. Unavailable destinations remain until explicitly removed. Preview routes is silent.
5. Critical payloads apply only to a new physical detector alarm episode reported through HA. Replays, wind estimates, smoke forecasts, reminders, scans and drills never use the emergency tone. Phone notifications are supplementary. Physical alarms remain essential.

### Home and Places

Choose **Home**. The four counters show retained receipts and changes in the last day, or since **Set checkpoint**. Checkpoints are explicit, local to this browser, HA user and place. Clearing browser storage removes them. They never acknowledge an alert. Counts can be incomplete when only a shorter slice is loaded, the archive is truncated or an outage spans the interval. Select a category and open a row. Use **Back to review** to return to the map. Inspect source checks and exclusions below it. The receipt count can differ from the observation-time map and its filters. Neither a successful check nor an empty map establishes that an area is clear.

**More** opens the remaining sections, including Places, Activity, Fire danger, Air quality via Household, Provinces, Alerts and Sources. Places compares new receipts, wind runs and unavailable providers. One observation may be counted at more than one property. Shared screens retain their restricted counts-only response. The user-specific review controls require a signed-in account.

### Smoke

Choose a ranked observation and select **Pin this source**. Even if another observation takes first place, the original remains selected until released. Pins last for this card session. Inspect 6 or 24 hours in SAST. The rows compare the current snapshot with an earlier distinct local wind capture for the same source where available. Select an hour to inspect the bearing, angular difference, speed, vertical agreement and optional particle threshold. Older archives can lack individual source masks. The hour symbols describe a qualifying pair, conflicting inputs, no qualifying pair or an unknown. A plus or minus shows a gain or loss between comparable hours. Neither the model issue time nor smoke arrival is inferred.

The rule strip shows the strongest same-source run from the current hour, persistence, reset and cooldown. **Compare silently** runs two different persistence lengths through independent copies of the wind tracker with the current cooldown and reset. Both start armed. Up to 48 hours of evaluation inputs accumulate with history enabled after upgrade. The summary includes events unique to either rule, held evaluations, missing inputs and gaps. It cannot recreate missing observations or predict phone receipt. No automation fires from this comparison.

### Replay

Pin A, move the time control and pin B. The paired maps use the same scale, location, six-hour observation window and evidence basis. Switch both between records available at each moment and all retained observations including late receipts. Compare unique observations and captured winds. Availability tracks independently report satellite checks, wind captures, measured particles and household history over twelve hours. A checkmark means a sample or known state was retained. Select a cell to inspect limitations.

Select **Replay around cursor** or open a Home change and choose **Replay change**. The short replay uses 15, 30 or 60 minutes on either side within retained bounds. Repeat is optional. The live detector strip stays independent. Use **Go live** to exit.

### Household

Episodes link activations, unavailable periods, restarts, restorations, clear reports and recorded delivery outcomes from this version onward. History is bounded. Reports do not assume a fixed device cadence. The latest 168 hourly or changed health summaries are retained per detector. No health reading means the device did not supply that diagnostic.

Choose a future date under **Plan or correct a date** to schedule a dashboard reminder. **Detector maintenance reminder due** is an optional visual trigger filtered by place, room, entity and type. It runs on the first evaluation on or after the due SAST date. It has no built-in phone destination. Cancel or replace a reminder explicitly. Corrections append a record alongside the original. Records cannot test, silence or reset equipment.

**Check local sensors** inspects existing HA wind, PM2.5 and PM10 sensor candidates on request for administrators. Check device classes, units and freshness. Map compatible entities explicitly in integration settings. Diagnostic gas values remain separate. **Run silent drill** tests a fictional delayed receipt, changing wind, simultaneous alarms, outage, failed mock outcome and restart using private in-memory state.

Use the **Published** inbox to enter a public source, publication time if known and HTTPS link. Choose a new report or link an update, correction or explicit resolution to the same incident. Entries remain administrator-supplied citations. They cannot confirm a different incident, and the absence of further detections cannot resolve one.

## Using v1.7.2

Update via Marketplace or HACS, restart Home Assistant and refresh the card. Phone routes stay as configured.

- Sustained forecast alignment now follows each satellite observation independently through ranking changes. Review existing automations before upgrading. Previously missed qualifying windows can now trigger. Select 0 for off or 2–12 hours. A legacy value of 1 uses the two-hour minimum. Individual wind conflicts are excluded. Older archives without separate source flags can only show the retained aggregate evidence.
- Ranked windows compare mutually usable samples and report their count. The inbox separates changes in support from revisions to weather or particles. Previous and Next group simultaneous records. Open the group to focus an individual entry.
- Persistent transition and citation identifiers preserve separate review marks through repeated timestamps and retention. Ambiguous legacy marks may need review again. Failed manual saves roll back and retried requests are deduplicated.
- Shared displays expire after two missed minutes and refresh when visible. A request times out after 12 seconds. The coverage grid always spans seven consecutive SAST dates. Support reports separate scheduled checks, backoff, rate limits and pauses.
- Rehearsal now passes two fictional completions through the household result handler. It checks that a delayed earlier response cannot overwrite the new episode. No real notification or automation is sent.

## Using v1.7.1

The Evidence button and review panel now leave the map toolbar accessible in fullscreen replay. The panel sits beside the controls on taller screens and above the horizontal controls on short screens. After an update restart Home Assistant and refresh the dashboard. No settings or notification routes change.

## Using v1.7.0

Command Centre 11 includes synchronised evidence playback, event navigation, ranked wind windows, station comparisons, an optional sustained wind trigger, per-detector automation filters, room maintenance records, an isolated three-detector rehearsal, reviewed items, a count-only shared screen and a redacted support export.

Update in Marketplace or HACS, restart Home Assistant and refresh the dashboard. New wind triggers start disabled. No new phone recipients are added. Published reports use manually supplied citations. Heat observations and wind forecasts do not confirm fire or smoke exposure.

![Command Centre 11 with fictional data](command11.png)

**Upgrading from v1.6.1.** A replaced detector with the same entity ID could reacquire a prior phone route on a second restart if legacy options were still stored. This release retains the replacement marker through repeated reloads. Review the mapping before assigning routes. If a replacement has already been through multiple restarts on an earlier version, verify its routing manually. The original identity may no longer be recoverable.

### History and the map

Select History, then scrub to a time or use Previous and Next in the evidence panel. These stop playback and jump among recorded detector transitions, satellite receipts, locally entered notices and changes in overlapping forecast values. The main map and lanes follow the cursor. The household strip continues to show live states. On mobile or in fullscreen select Evidence to open the overlay and Close review to return space to the map.

**Known then** limits visible heat to points with observation and receipt times at or before the cursor. It hides future lane transitions and later citations. **Later evidence** allows delayed observations to be compared using their actual acquisition and receipt times. The optional cyan overlay highlights later receipts. The panel is a reconstruction from retained data. Older legacy records, unknown intervals, changed filters and bounded history can leave gaps. An archived wind direction is a model estimate at the selected height.

<img src="mobile11.png" width="320" alt="Mobile evidence sheet with fictional alarms"> <img src="wind11.png" width="320" alt="Forecast windows by heat source">

### Smoke and forecast verification

On Smoke, open Ranked wind windows. Choose 6 h or 24 h and select a source. Each diamond represents a surface wind of at least 5 km/h from within 30 degrees of the source bearing. A dot is outside the cone. A question mark excludes missing, calm, conflicting or unsupported evidence. The list favours persistent alignment, available observations, shorter distance and younger detections. Source age is shown separately. Changes compare overlapping wind values with the most recent different saved forecast. The provider does not expose a reliable issue ID here, so identical values are treated as unchanged. Earlier coverage can be partial.

Measured direction comparisons require compatible local wind and direction observations in the target hour. A target hour counts at most once. The first eligible forecast within the previous day is used. Check sample count and gaps before interpreting angular error. PM2.5 comparison uses paired local indoor and outdoor sensors, timestamps and sample ages. Configure them in integration settings. Modelled PM2.5 stays separate.

Under Configure, edit a location to enable consecutive forecast wind hours. Zero disables this trigger. Set a cooldown and the time outside alignment required before rearming. Use the **Sustained forecast wind alignment** visual trigger in an automation. It requires consecutive eligible hours for the same source from the current hour. Missing or conflicting data blocks activation and breaks reset continuity. No direct notification route is created.

### Household and review

Select a detector tile. Group by room to place alarms together while keeping their individual binary states. Select a room button in the maintenance section to open the native HA entity. The startup review lists the initial observation and any unobserved interval. Inspect diagnostics for additional entities and missing units. A blank gas unit has no concentration interpretation. Record test, battery, manufacturing and replacement dates under manual records. The latest 64 records are retained per detector. A recorded test cannot verify hardware readiness.

Filter any of the four native detector triggers by entity, room, alarm type and property. Empty filters match any. **Preview routes** checks configured mobile services without calling them. **Rehearse 3 alarms** runs fictional overlapping alarms, disconnection, restart and a delayed result. Select Return to live to close the report. No actual hardware or production event bus is used for rehearsal.

The evidence inbox separates detector history, satellite heat, published notices and forecasts. Only enter notices from a verified source with a public HTTPS URL, without credentials or private details. A resolution requires an explicit statement from the source. Citations record local entry time and are not independently verified. Review marks leave alarms and incidents unchanged. The latest 64 citations and 128 review marks per property are stored locally. These records and detector details require an administrator.

### Privacy, coverage and support

In the visual card editor, enable **Shared screen** for an aggregate alarm, unresolved, unknown and clear count across permitted mappings. This card requests a separate counts-only payload every minute. It is unsuitable for instant alarm monitoring. Use a dedicated restricted account for a shared device. A display option cannot restrict the account itself.

Seven days of source coverage show successful usable checks over attempts per day for the installation. These counts cannot prove satellite visibility over an individual home. See Sources for detailed archive verification. Review storage and missing days before changing retention in integration settings. Download redacted report explicitly generates a local JSON file containing the release, numeric storage and timing summaries, provider error counts and scheduling flags. No household names, coordinates, entity IDs, service IDs, credentials or raw provider errors are included. No report is uploaded.

## Using v1.6.1

Detector events now dispatch independently of provider refreshes and history writes. Each alarm retains its own delivery outcomes. Editing a room preserves unavailable phone destinations. Restart gaps, unresolved alarms and mixed service results are visible. Archived wind comparisons exclude uncertain evidence, and paired PM2.5 changes require current, continuous samples on both sides.

Use the explicit removal checkbox when unmapping detectors or removing unavailable recipients. Check existing mappings after the first upgrade. Legacy rows have no registry identity until first bound. A verified registry rename follows the detector on reload. A replacement starts without the prior routes. Review the new mapping before enabling any.

A storage warning means history may be incomplete. The integration retries saving without repeating notifications. An interrupted request can leave its outcome unknown. Service acceptance does not establish receipt. Check the physical device independently. After an interruption the timestamp of an observed clear is the first report available to Home Assistant. The exact transition time may be unknown.

Old forecasts remain viewable. Missing validity and issue times cannot be reconstructed. Historical wind agreement excludes records without validity. Indoor and outdoor changes use one-to-one pairs within five minutes and a 30-minute maximum gap on each side.

## Using v1.6.0

![Command Centre 10 with fictional data](command10.png)

### Add household detectors

1. Open **Settings → Devices & services → Fire Watch ZA → Configure → Household detectors**. Select a property if prompted.
2. Select the existing binary alarms for smoke, gas or carbon monoxide. Choose each device at one property. Submit to reload. An empty selection removes the mappings and their retained history on the next save. Regular property edits preserve mappings.
3. Use **Detector room and phone alerts** to shorten each room label and review recipients. Leave the phone list empty for silent monitoring. A recipient selected here receives an activation once per episode, independently of regional alerts, quiet hours and snoozes. Remove recipients here to disable this route. No test alert is sent. Check any separate HA automations independently.

Only supported binary sensor classes are accepted. Numeric gas readings, raw smoke levels, PM2.5 and switches cannot activate these routes. The integration never operates a detector or appliance. Fire Watch is supplementary. Follow your physical alarms and emergency services. An HA clear state means the entity reports off. No household state verifies a regional incident or establishes that a property is safe.

### Monitor a room

The admin dashboard displays a live household strip above the map, including in fullscreen history. The status and change time follow Home Assistant state updates independently of regional data. Disconnected means the card cannot verify current readings. Open a tile to see mapping, last report, available battery, fault and tamper entities on the same HA device, and local history. No time limit is assumed for a normally quiet alarm. A missing entity can also mean a disabled or renamed device. Check the HA device page.

The first observation after setup or restart establishes a baseline without sending an activation. An outage records a gap and preserves an open episode. Returning to the same alarm does not repeat it. A reported off state after an alarm ends that episode. Reconnection without an open alarm cannot issue a clear. Retention is limited to the latest 256 changes and restart markers per detector. A restart marker means history was interrupted.

Select **Air quality → Silent household drill** for a fictional sequence with simultaneous smoke and gas alarms, connectivity loss, restart and explicit clears. The drill writes no live history, triggers no automations and calls no services. Four visual HA automation triggers cover activation, clear after an alarm, loss and restoration of signal. Each supplies the property name, room, detector class and reason. The separate automation and phone routes can both deliver messages if both are configured.

### Compare local measurements with regional evidence

- **Smoke** groups consecutive aligned surface wind hours for the selected heat observation. Select a window to open the map. A gap, conflict or calm hour breaks a run. Earlier usable captures for the selected hour show how often the wind geometry agreed. These captures may repeat a model run. They cannot provide a probability or a smoke arrival time.
- **Air quality** adds a six-hour median of earlier readings for each room with at least three earlier samples, 15 covered minutes and a recent reading. Trends use at least three continuous indoor and outdoor pairs within five minutes. Dashes indicate insufficient measurements.
- **History** shows recorded detector events within 12 hours either side of the cursor, with last recorded state. Unknown intervals stay visible. **Later receipts** outlines heat received after the selected time in cyan. Jump to the next receipt or past an archived gap. The household strip stays live. Overlapping events can be inspected individually in room history.
- **Monitor** shows the highest recorded change and current condition in the visit summary. **Places** sorts household alarms, gaps or regional conditions independently. **Alerts** shows saved provider status on new decision records. Older records may have no coverage snapshot.

![Mobile preview with fictional rooms](mobile10.png)

### Upgrades, privacy and recovery

Restart Home Assistant and reload the browser after upgrading. Existing regional settings carry over. Household mappings start empty. Only administrators receive detector details in Fire Watch. The privacy display hides them, and shared diagnostics omit entity IDs, room labels, household history and exact coordinates. Native entity access is governed separately by HA. The frontend reads the existing HA connection. No new cloud account, provider poll or API key is needed.

Back up HA before upgrading. To roll back, restore the backup matching the previous release and refresh the browser. A previous release cannot process household mappings or triggers. The integration does not control standalone alarm operation.

## Using v1.5.1

Wind stages use the matching active case before snoozes and cooldowns. A separate unpaused case remains eligible. Shared comparison results use identical valid sample intervals for both rules. Saved revisions retain their numbers through eviction. The inspector, comparisons and archive preview show when results were checked and survive redraws within the same property.

A missing selected source requires reselection. Unknown or conflicting forecasts stay labelled. Threshold shifts require continuous overlapping forecasts. Later in-hour updates are labelled separately. The history panel checks every UTC partition intersecting the six-hour interval. Unmatched observations omit case actions. The calendar separates requests, successful responses and usable checks. Older entries may lack these times.

## Using v1.5.0

![Command Centre 9 on fictional data](command9.png)

### Explain and test alerts

- In **Alerts → Decision inspector**, admins can select a transition to inspect its case, evidence, limits, cooldown and live policy by device. The latest 36 stage changes per site are retained. The event journal supplies combined reasons, attempts and acknowledgement times where available. Device numbers are relative to the configuration at evaluation. An accepted service call does not prove phone receipt. Shadow eligibility uses the live policy without queuing or consuming a live cooldown.
- **Run silent drill** creates an isolated watch with two fictional recipients. It exercises the normal stage and recipient logic across overlapping cases, a missing reading, delayed heat and a restart. It cannot call a phone service or the Home Assistant event bus.
- Save a rule to start revision history. Under **Saved rule comparison**, choose **Keep A** and then **Load B**. Both are evaluated against one copy of retained inputs. The SAST chart splits time at midnight and counts only known intervals up to ten minutes. Daily estimates need at least 24 usable hours and 90% coverage. Quiet matches are included in raw totals. **Restore to shadow** replaces the custom rule and turns its live routes off. Eight revisions are retained per location.

### Investigate a change

- **Monitor** highlights the highest-priority recorded status change since the previous visit on this browser, within the last 24 hours. Select the change to enter History. **Aa** cycles through three sizes. Keyboard outlines, symbols and reduced motion complement the existing wall settings. On mobile, **Inspect** opens a drawer over the map.
- In **Smoke**, select a contributing pixel and a forecast hour to compare wind from 10, 80 and 180 metres. Directions more than 60° apart are highlighted. Speeds below 5 km/h are treated as calm. The timeline separates historical hourly snapshots from forecast hours. Regional PM2.5 is modelled. Outdoor and indoor readings require local sensors. Unknown or missing values never establish absence of smoke.
- **History → Forecast revision playback** steps through retained forecasts covering the cursor hour. Compare regional threshold timing with the preceding capture and subsequent local samples. This cannot predict smoke arrival. **Replay decision** scopes synchronized playback to the case when retained. **Known then · known now** shows later receipts and next-hour revisions. A partial or missing capture cannot establish a complete picture.
- **Air quality** shows readiness, high minutes and the most recent measured return below the limit by room. Use Configure to select PM2.5 entities in µg/m³, ug/m3 or mg/m³. Stale, future and invalid readings are excluded. Equipment states are context only. The integration never controls appliances. **Places** shows shared pixels seen within six hours with separate distances, wind geometry and health.

### Verify sources and history

**Sources** records up to 30 SAST days of checks from upgrade onward. An accepted response may still be unusable. Latest heat acquisition and receipt are distinct from feed validation. **Verify archive** reads primary and mirror files against the manifest, reports bytes on disk and previews the UTC days eligible for recovery. No repair is started by this check. On load, only a matching verified mirror can recover a damaged primary. Restore a trusted backup if both copies are damaged. A gap never closes a case.

Restart Home Assistant and hard-refresh the card after upgrading. See the [validation notes](VALIDATION-150.md).

## Using v1.4.1

Update via Marketplace or HACS, restart Home Assistant and refresh the dashboard. Existing phone settings carry over.

- Simultaneous stages share a message per recipient. Significant takes priority over Elevated, Review, Observe, Custom and Follow-up, in that order. An ordinary alert keeps its own text. A linked Review points to the qualifying case, including cases outside the top 20. A persistent gap cannot hide an unrelated escalation.
- Stage edits reset only that stage. Shadow decisions have independent clocks. Delivery cooldown begins when a message is queued for that device. A blocked or snoozed rise is never replayed automatically.
- Backtests require 24 usable hours and at least 90% coverage to give matches per day. Unknown intervals and gaps over ten minutes do not contribute. Raw transitions and usable minutes remain visible.
- Household lag excludes gaps over 30 minutes. Equipment comparisons in the six-hour panel use the same time range as the room readings.
- A changed daily archive writes an independent primary and mirror before switching the manifest. The original pair stays available until the manifest commits. Keep normal backups.

## Using v1.4.0

![Command Centre 8 with fictional observations](command8.png)

### Read the overview

1. **Monitor** shows heat, smoke evidence, fire weather, household particles and monitoring. Select a tile to open the underlying evidence. The word Watch describes a local weather screening rule. Consult SAWS for official danger warnings.
2. In the card editor choose **Command Centre 8**. Everyday simplifies Monitor, Command Centre keeps the investigation panel and Situation Room expands the map and readings. Existing compact, privacy and wall controls remain available.
3. Map controls include terrain contrast, zoom-sensitive labels, selection rings, trails and a focused view. Reduced motion suppresses animated effects. The terrain control adjusts visibility of the existing basemap.
4. On **History**, open **Activity timeline** to jump to retained satellite passes, changes in wind, particles or gusts, provider interruptions and alert decisions. Up to 256 recent events are shown. A pass with retained membership can centre the map. Other changes use the property view.

### Explore wind and household conditions

5. On **Smoke**, choose a contributing pixel, then select a forecast hour and 10, 80 or 180 metres on the map. The sector starts at that pixel and uses the property's forecast wind. Adjacent aligned hours use a 30° tolerance, with winds of at least 5 km/h. Wider sectors illustrate directional uncertainty. Calm, incomplete or conflicting conditions can limit interpretation. No arrival time, spread perimeter or observed plume is established.
6. **Exposure outlook** has 48 hourly slots. Select a slot to inspect regional particles, wind, mixing height, agreement and ventilation. The first six hours can use recent heat evidence. Later bars provide planning context. Missing values are grey. Older scenario charts can assume continuing heat.
7. Expand **Evidence completeness** for the five input checks. Each contributes 20 points. Completeness, agreement and direction stability describe inputs. None measures the probability of exposure.
8. **Air quality** compares six hours of indoor and outdoor readings, paired threshold crossings, measured room episodes and recorded equipment state. Only consecutive high samples at most 30 minutes apart count as elevated minutes. Episode length ends at the next observed lower reading. Lag pairs use a two-hour window and cannot establish source or purifier effectiveness. Configure optional PM2.5 and equipment entities to populate these views. No device control is performed.

### Review evidence

9. **Activity** classifies up to 500 retained investigations per place by new or repeated observations, instrument evidence, following, gaps and interruptions. A gap over six hours never closes a case. No authoritative resolution feed is enabled.
10. Compare peak and summed pixel MW, pixel counts, high confidence, spacing, distance and instrument history. A sum covers one platform pass with complete FRP readings. It does not measure energy or fire size. Sampling differences can change all of these measures.
11. **Recurring source fingerprints** adds SAST hour distributions to the day, seasonal, recurrence and power comparisons. Labels are personal context. Unusual activity remains visible. Short observation periods cannot establish seasonal patterns.
12. **Places** compares properties, recent common pixel identities and monitoring status. Select a property or its history. Shared evidence uses retained case membership, including lower-ranked cases. Partial histories can miss overlaps.

### Replay and export

13. Use **History → Event speed** to advance between changes. **Track camera** follows nearby observations. **Pause at events**, trails, fullscreen, keyboard playback and Go live work with the historical cursor. The recorded wind overlay only represents available samples.
14. **Four views** links observed heat, heat received by the cursor time, recorded atmosphere and household conditions. Each map has independent zoom. Missing historical conditions remain unknown. A late delivery can legitimately change a later reconstruction.
15. In an investigation, review **Preview and export evidence** and the privacy checkbox before saving JSON or a printable HTML report. Relative grids show up to 12 recent passes and 500 points per pass. Reports can include timestamps, source attribution, indicated gaps, wind, particles, milestones and decisions. Names and private annotations are opt-in. Even relative positions and timestamps can be identifying. Review the file before sharing.

### Test a rule without a phone

16. In **Alerts → Automation Studio 2.0**, stage settings apply to the destination property. Observe, review, elevated, significant and follow-up are independent rising conditions. Custom uses your saved group. Choose a 5–1,440 minute cooldown and targets. Direct notification requires existing phone events and eligible recipients. Quiet hours, snooze, full delivery and device policy apply. One message per recipient is preferred when stages coincide with standard alerts. Stage decisions are distinct from delivery receipts.
17. **Companion action preview** configures the dashboard destination, acknowledgement and an optional place snooze or case action. Follow and case snooze require a linked case. A case snooze applies to case updates only. Configure your dashboard path in integration options. Actual buttons and launch behaviour depend on the phone.
18. Build nested AND, OR and single-child NOT groups across places and SAST hours. Drag siblings or use arrows. Choose **Keep comparison**, change the draft and **Backtest**. Up to two days of retained samples are used. A missing input remains unknown unless another condition determines the result. A valid heat check without a matching pixel is a non-match. Gaps over ten minutes reset transitions. Daily frequency needs at least a day and excludes delivery policy. **Save in shadow mode** replaces the one saved group per destination and disables its direct stage. Review the last 72 stage decisions. Shadow mode sends nothing. Independent alerts are unaffected. Remove the group to end its automatic shadow evaluation.

### Check service health

19. **Sources** shows seven- and 30-day successful checks divided by attempted checks, recent latency, failures, HTTP 429 responses, latest valid retrieval and next scheduled check. Early windows are partial, with up to 30,000 checks overall and 720 rate limits per source. These are local measurements. See [source review](SOURCES.md) for coverage limits.
20. The integration reuses unchanged calculations and indexes large observation sets. It verifies daily partitions during load. New or updated days get a private local mirror. A repaired day must match the active manifest's digest and size. Otherwise a gap remains and backfill can be requested. Primary observation bytes exclude the mirror and metadata. Allow approximately twice the indicated size plus overhead. Keep normal Home Assistant backups.

Twelve optional entities are disabled by default. They cover supported particle overlap start and duration, forecast wind stability, evidence completeness, thermal and priority changes, elevated indoor minutes, crossing lag, current room episode duration, verification samples, seven-day provider success and 24-hour archive coverage. Missing inputs can leave them unavailable.

Upgrade via Marketplace or HACS, restart Home Assistant, then refresh the dashboard. The card can reconnect automatically after startup. Home Assistant may briefly report a configuration error before it has registered the card. The Sources version comes from the running backend.

## Using v1.3.1

Escalations now track all eligible cases. Smoke highlights and totals use the complete evidence before display limits. Both forecast checks use elapsed lead times, including the full 12–13 hour band. Replacing sensors resets their related statistics. Purifier comparisons require distinct indoor timestamps. Partial replay captures leave additions unknown. Draft comparisons count all quiet transitions. A loaded card retries automatically while Core starts.

## Using v1.3.0

Update the integration, restart Core and refresh all dashboards. Monitoring and phone settings carry over. Leave devices and events empty for a silent trial. The preview uses fictional data. Keep history enabled for reconstruction. Older versions did not record case membership or future wind at each capture, so some panels will be empty at first.

![Monitor with fictional observations](command7.png)

### Monitor and map

1. **Command Centre 7** shows the next six hours in SAST. Select an hour to open Smoke. Colours flag overlapping wind and particle conditions.
2. **Wall and OLED** change this browser's display. Leave Wall for the full controls. Use the compact view on narrow screens.
3. **Confidence and Density** group the strongest confidence and observation counts into screen cells. Zoom for detail. Repeated observations can come from a single source.
4. **Spread and Declutter** let you compare height directions or reduce map detail. The coloured fans illustrate uncertainty around the selected location. They do not predict a fire perimeter or particle concentration.

### Smoke and household readings

5. **Wind desk** steps through 24 forecast hours. Select a height to see its direction on the map. Wind bands assume heat persists.
6. **Agreement** counts usable pairs at 10, 80 and 180 m within 30°. Speeds under 5 km/h are excluded. Spread is the largest angular separation. Missing levels can prevent a comparison.
7. **Potential sources** ranks up to twelve observations. Wind support, range, recency and start time contribute points. Select a row to locate it. Points are an inspection aid, never an exposure probability.
8. **Forecast verification** keeps the first available regional PM2.5 estimate per target hour in each elapsed lead band of 1–2, 6–7 and 12–13 hours, excluding the upper endpoints. Compare against the first usable outdoor reading in that hour, no older than 30 minutes. Seven-day counts apply current regional and outdoor thresholds. Missing readings stay separate.
9. **Room trends** show changes within thirty minutes and recovery values when available. Very low outdoor readings make the indoor/outdoor ratio unreliable, so the paired sensor requires at least 5 µg/m³ outside.
10. **Purifier comparison** summarises indoor changes over 5–7 minute intervals in the last six hours, with at least three pairs in the same state. Other factors can affect readings. This feature never operates equipment.

### Investigations

11. **Investigation brief** opens the selected case in Activity. Review the closest retained range, platform, power changes, map position and evidence timeline. Comparable power uses the same instrument and platform. Review milestones accumulate after upgrade.
12. **Grouping review** flags nearby cases with supporting instrument history and pass gaps of at least three hours. Review suggestions manually. They never merge or split observations automatically.
13. **Recurring patterns** show peak local hour, season and the difference between two seven-day counts. Short histories are incomplete. A season label only describes the retained sample.
14. **Printable report** downloads a local HTML file. Open it and print or save as PDF. It includes a relative diagram of up to 500 positions, trend, passes and changes. Property name and bookmark notes require opt-in. Review before sharing as times and relative distances may still be sensitive.

### Historical playback

15. **Jump to evidence changes** finds first passes, late receipt, large power changes, wind shifts, particle increases and interruptions where recorded. A gap never demonstrates resolution.
16. **Linked review** compares observation and receipt, the previous day, or the latest two retained passes. Calendars and minute controls use SAST. The maps show cumulative retained pixels within each selected day, radius and enabled layers.
17. **Reconstruction** compares six-hour membership recorded at the capture with subsequent grouping. Each snapshot keeps at most 256 positions from the ranked list. Missing captures remain unknown. Forecast vs local uses a prior forecast and any matching archived household PM2.5 and station direction. A question mark indicates missing direction.

### Rules and diagnostics

18. **Visual rule designer** in Alerts changes joins in the draft. Administrators can compare a saved draft with the current one against the same history. Simulations send no messages.
19. **Recent rule decisions** shows up to 48 evaluations for administrators. Inspect the actual distance, schedule, wind, particles, quiet hours and outcome. Followed cases can progress through new evidence and sustained review. Case delays apply to repeat escalation. No stage verifies an incident.
20. **Optional sensors** cover overlap remaining, source range, wind agreement and spread, reversal, paired ratio, recovery, power change, instrument agreement, observation gap, verification coverage and evaluation time. Enable individual entities in Home Assistant. Repeated spatial queries and recurrence calculations reuse unchanged rows. Run `python tools/month.py` for an accelerated 30-day workload with 20 fictional locations, hourly updates and five-minute recovery drills. This cannot reproduce real provider latency, physical devices or a month of continuous operation.

## Using v1.2.1

Smoke windows and sustained reviews use all eligible observations and cases before display limits. Missing PM2.5 invalidates only affected pairs. A partial outlook without a known match remains unknown. Quiet matches are labelled in the test timeline. Bookmarks restore the saved range, widening only if the cursor would otherwise fall outside it. Replay uses a time index and weekday labels stay together.

## Using v1.2.0

Update through Marketplace or HACS, restart Core and reload the dashboard. No new provider or key is needed. Phone recipients and selected events stay as configured. For silent testing keep devices and events empty.

### Investigations

1. **Activity → Case explorer** lists retained investigations, including quiet cases. The latest 64 pass summaries per case show platform, peak fire radiative power in MW, confidence counts and last receipt in the batch. They build locally from the rolling day after upgrade. Older history may only have individual observations.
2. The comparison uses the same instrument and platform, with a ten-minute grouping interval. Differences in pixels or peak power cannot establish a perimeter, growth or fire control.
3. A cell observed across three different weekdays is suggested for manual review as recurring. No label changes automatically. A suggestion cannot filter alerts or establish an industrial or agricultural origin.
4. Six hours without observations flags a gap. A last receipt over three hours after the start of a batch flags delay. Cloud, sampling and feed interruptions can all obscure activity. The integration cannot confirm whether a satellite passed over a given site.

### Smoke and indoor air

5. **Smoke** shows six hourly forecast columns. A highlighted interval requires the same pixel supported across two adjacent hours and regional PM2.5 at or above your configured threshold in both. Consecutive qualifying pairs merge. Missing required wind or conflicting overall evidence leaves the result unknown. The 24-hour overview separately follows the leading hourly point.
6. Arrows show flow towards the indicated direction at 10, 80 and 180 m. A dash means missing or calm. Map bands use a visual half-width of 30° plus half the disagreement between valid wind levels, capped at 85°. These are illustrative directions without any estimate of plume reach or arrival.
7. Review up to 12 qualifying windows from all eligible aligned pixels, ordered by start, duration and proximity. Select a source to centre the map. Wind agreement cannot attribute measured particles to a particular pixel.
8. **Air quality** compares the highest available indoor reading with the local outdoor reading. Adjust the contrast display on this browser. An advisory cannot control any appliance.

### Dashboard and playback

9. **Monitor** summarises freshness and nearby evidence. Follow its action to investigate interruptions, wind support or ranked heat.
10. Select a case in **Activity** and choose a pass timestamp to review that observation. Satellite basemap links open Google Maps with the observation coordinates. Imagery may predate the observation.
11. Under **Map settings**, toggle pixel power, age, wind, property, recurring heat and coverage separately. Grey age rings mark older observations. Recurrence uses live history only.
12. **Compact** reduces the briefing for smaller or wall displays. Layer, contrast and compact preferences stay on this browser per property.
13. **Replay from first pass** opens the first retained observation and restricts playback to the case. This is a retrospective grouping. It may include relationships established later.
14. **History** shows observed and already received counts for the same local acquisition interval and enabled instruments. Late means received after the cursor. The map can separately use receipt time as its clock.
15. Recorded weather uses the preceding hourly sample less than one hour old. Older installations may lack temperature, rain, wind levels or humidity. No current forecast fills a historical gap.
16. Name a bookmark and add a private note. Recall restores time, case and clock. The latest 32 within retention live in this browser profile. Anyone sharing the profile can access them. **Private report** downloads the bookmark list with notes as plain text. Remove individual bookmarks on shared screens.

### Alerts and diagnostics

17. **Alerts → Test centre** runs the draft through the same conditions and hold logic against retained history or fictional five-minute samples. Check the transition table. The fictional runs start on a Monday at 06:00 SAST. Only the condition engine is exercised. No delivery, live timers or saved rules change.
18. The optional sustained-review trigger requires a followed, unarchived, unacknowledged case scoring at least seven with supported wind for 15 minutes. Incomplete evidence or a gap over ten minutes interrupts the hold. An acknowledgement blocks it until another receipt. Standard cooldown and delivery controls apply.
19. Reuse up to six visual condition drafts on this browser. Recipient lists are excluded. Check destinations before saving an actual rule. The new HA triggers cover the start of a qualifying overlap, a sustained review and elevated indoor PM2.5 at least 10 µg/m³ above outdoor. The last threshold is independent of the browser contrast setting. The six optional sensors cover qualifying pixels, minutes to overlap, indoor difference, observation gaps, delayed batches and sustained reviews. Enable individually on the device.
20. **Sources → System readiness** shows time to first evaluation, last provider successes and retry times, configured delivery state and row capacity. The estimate scales the last 24 hours of retained rows by retention days. It can change rapidly during backfill. It cannot predict free disk space or guarantee delivery.

### Included reliability fixes

**Alerts → Simulate rule** works for administrators without a phone. Saving delivery rules still needs a configured recipient. Selecting both the followed-case and same-observation options requires a supported observation in a followed investigation. Older samples without this intersection are unknown. Strong evidence requires elevated local particles and elevated regional forecasts for both hours of the current supported pair. It cannot identify the source of the particles.

<a id="using-v111"></a>

Open **History**, select a time range, then choose **Fullscreen replay**. Scrub or step between intervals, change speed, or pause with the play button. A focused playback button also accepts Space. **Observed** uses satellite acquisition time. **Received** uses first local receipt. **Exit fullscreen** keeps the current history view. **Go live** stops playback, exits fullscreen and returns to Monitor.

<a id="using-v110"></a>

### Upgrade checklist

1. Back up Home Assistant, including its storage directory. Install v1.5.1 via HACS or the manual ZIP and restart Core. Refresh each dashboard resource in the browser and Companion App. Restore the matching backup before downgrading.
2. Existing selections remain in place. In **Devices & services → Fire Watch ZA → Configure**, review the sensors for each property and confirm quiet hours. Additional sensors start disabled. Activate individual measurements on each device as needed. A forecast-enabled entry exposes 31 optional readings added since v1.0. The integration now offers 153 visual triggers.
3. Allow the new comparison and playback fields to accumulate. Old records without wind direction or followed-case data cannot reconstruct every rule. Missing observations remain unknown. See **Sources** for current limitations. A redacted diagnostic export excludes personal notes. Keep any private reports and saved workspaces on trusted devices.

### Smoke Intelligence 5.0

Select **Smoke**. Each hour displays the surface forecast and a compass pointing downwind. Inspect the aligned pixels in the table, the number of usable heights and the readings from other saved places located approximately along the route. Intermediate checks are independent and available only where another configured place has a suitable forecast. They do not change the alert decision.

**Inspect on map** enables wind paths. Choose 10, 80 or 180 m, adjust opacity, and use **Animate** to cycle through six forecast hours at 1× or 2×. A broader band means greater directional disagreement between usable levels. Its length is fixed on screen. It represents neither distance travelled nor an estimated plume edge. Arrows follow the selected height at the property. Missing wind, calm air and missing layers can remove arrows. Overlay colours distinguish support, surface-only alignment and disagreement.

A reversal is a turn of at least 120° between adjacent hours with speeds of at least 5 km/h at both times. Missing profile data limits the reversal count. Supporting pixels count distinct satellite observations, including repeat detections. The six-hour summary considers up to 32 aligned pixels. Wind and particle changes cannot identify the source of measured pollution.

### Command Centre 6.0

The overview shows smoke evidence, elevated investigation count, wind, modelled PM2.5 and the next qualifying overlap. Select a tile to open its detail page. The review dial shows the existing evidence score out of nine. It has no probability interpretation.

- In **Map settings**, select an eight-point viewing sector, change the desktop investigation width or enable low bandwidth mode. This setting suppresses street, GWIS and wind path rendering. Normal integration polling continues. The sector filters the view only.
- **Snapshot** saves the map canvas and credits. External imagery can block canvas export. The base layer is the most reliable option. Treat snapshots as location-sensitive. **Privacy display** hides dashboard details on this screen until manually restored. Anyone at the screen can restore them. Use Home Assistant permissions to control access.
- On phones, swipe the distance panel sideways to change investigations. Drag vertically to expand or dock it. Optional vibration depends on browser support. Wall rotation pauses in privacy display. Choose a fixed colour theme or follow Home Assistant and enable high contrast or reduced motion as needed.
- Add the standalone cards through the visual picker. **Smoke influence**, **Investigation timeline**, **Property matrix**, **Room air quality**, **Forecast confidence** and **Fire Watch briefing** bring the total to 26 plus the full dashboard.

### Investigations, properties and seasonal context

**Activity** shows observations by instrument, pass time and receipt delay. Power ratios and pixel changes compare the same instrument. Multiple instruments can have different footprints. A new observation after a gap and a change of peak power do not establish fire growth or renewed ignition.

Administrators can record a source reference and a household note. The latest personal record is stored privately with the case. It never generates an official status. The change history keeps the last 100 relevant edits per property. Merging and splitting produce collections and leave automatic case membership intact. The printable report omits the private record but can include the property name, case name and timestamps.

Use **Label cells in a monitoring area** to classify recurring sources within a previously drawn boundary. This updates existing cells only. Labels and temporary exclusions are separate. Seasonal and weekday patterns reflect the retained data. A missing season cannot establish an absence of activity.

The property matrix links places that share a representative satellite pixel in their ranked lists. Different representative pixels may hide a shared event. Use **Provinces** to save up to 12 municipalities in the current browser. The rate per 100 km² uses approximate spherical areas of simplified boundaries. Short history, incomplete observation coverage and different satellite sampling limit comparisons.

### Historical Playback 7.0

Use **History → Cinema** to enlarge the playback map. **Previous frame** and **Next frame** step through retained local pixels and weather samples. Hourly tracks show heat in range, wind alignment, elevated outdoor PM2.5 and recorded decisions. Stripes mark unavailable samples. Select a column to jump to its time. The tracks describe the property, even when the map is restricted to one case.

**What was known then?** uses local receipt time. The saved grouping table shows up to eight leading case summaries recorded at the latest hourly sample before the cursor. Older versions did not record those summaries. The case filter still uses the selected investigation's retained membership. This is an hourly reconstruction and cannot recreate evidence between evaluations. Use satellite observation time for late arrivals. The newest 48 combined chapters can include notes, decisions, receipt events, changes in smoke evidence and the end of a sampling gap.

### Rooms, equipment and forecast comparisons

Select the main indoor PM2.5 entity and up to five additional room sensors. Name the six slots in **Air quality**. The optional exterior contact uses on for open. A fan or switch uses on for active. Climate devices require a recognised HVAC action. Unknown readings are excluded. The equipment table compares up to 288 samples over 24 hours. These are observations at sampling time, not proof of infiltration or purifier performance. Indoor/outdoor ratios require an outdoor reading of at least 5 µg/m³ to avoid unstable division.

**Forecast confidence** compares the first available predictions in the 1–2, 6–7 and 12–13 hour intervals before each target (upper limit excluded). The displayed lead is mean time from first local capture to target. Legacy pairs without an elapsed time are excluded. It compares these predictions with matching local measurements. Each reading contributes at most once per metric, target hour and lead. Wind direction uses shortest-arc error. Temperature, humidity, wind speed and particles include signed bias. The rolling window is seven days. Fewer than six pairs is sparse and fewer than 24 is limited. A large sample does not guarantee low error. Thresholds stay under your control.

### Notifications and visual rules

Start with **Alerts → Wind sectors and logic**. Templates load an editable draft. Wind sectors use the incoming surface direction, wrapping across north. The wind and followed-case filters are additional requirements. Weather conditions can be combined with AND or OR, then inverted as a group with NOT. Inversion preserves unknown results. **Require all enabled readings** blocks evaluation when a requested measurement is missing. A rule always requires eligible heat in range.

Select additional properties to save one independently editable copy per location. They must all have the selected phones, a compatible radius and space for the rule. The entire selection is validated before changes are applied. **Rule comparison** runs the saved and draft versions against the same retained evaluation samples without sending notifications. The version list records creations. The primary device and additional recipients remain governed by location policies.

Optional cross-instrument grouping requires pass consolidation. It combines routine detections in the same automatic group and ten-minute time bucket. Closer detections and escalations remain eligible. Recipient acknowledgements record device slots at response time. Service acceptance cannot prove handset display. Review the settings for shared acknowledgements, expiry, backup devices, deep links and quiet hours separately.

### Reports, diagnostics and blueprints

Open **Analytics** for one-day, seven-day and 30-day sampled summaries. Use the printable offline report for a private copy. **Sources** displays nominal check counts before caching and backoff, estimated data growth and browser heap size where supported. These are estimates and cannot establish provider quota balances.

The eight additional blueprints below complement the twelve earlier templates. Choose the intended input sensors and actions explicitly. The morning template uses Home Assistant local time. Add independent quiet hours for your automation. Templates never control HVAC, doors or windows automatically without your selected actions.

- [Wind reversal](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https://github.com/skstussy/ha-fire-watch-za/blob/v1.6.0/blueprints/automation/skstussy/fire_watch_reversal.yaml)
- [Several properties](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https://github.com/skstussy/ha-fire-watch-za/blob/v1.6.0/blueprints/automation/skstussy/fire_watch_properties.yaml)
- [Elevated room particles](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https://github.com/skstussy/ha-fire-watch-za/blob/v1.6.0/blueprints/automation/skstussy/fire_watch_infiltration.yaml)
- [Purifier review](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https://github.com/skstussy/ha-fire-watch-za/blob/v1.6.0/blueprints/automation/skstussy/fire_watch_purifier_review.yaml)
- [Forecast error](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https://github.com/skstussy/ha-fire-watch-za/blob/v1.6.0/blueprints/automation/skstussy/fire_watch_error.yaml)
- [Review escalation](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https://github.com/skstussy/ha-fire-watch-za/blob/v1.6.0/blueprints/automation/skstussy/fire_watch_escalate.yaml)
- [Missing room readings](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https://github.com/skstussy/ha-fire-watch-za/blob/v1.6.0/blueprints/automation/skstussy/fire_watch_lost_rooms.yaml)
- [Morning briefing](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https://github.com/skstussy/ha-fire-watch-za/blob/v1.6.0/blueprints/automation/skstussy/fire_watch_morning.yaml)

## Using v1.0.1

Smoke overlap keeps its final hour while the same heat source, wind and particle evidence remain eligible. Delayed receipts reopen review. Archived investigations are excluded from pending counts. Priority and pending counts include all qualifying groups beyond the first 20. Purifier alerts respect reading gaps. Case trails retain up to 4,096 pixels with a partial-history warning. Unknown wind evidence is shown separately. Historical image requests can complete independently.

Previously pruned data may be unavailable.

## Using v1.0.0

### Upgrade and recovery

Make a complete Home Assistant backup before updating. Install through HACS or the v1.5.1 ZIP, restart Core and refresh every dashboard. Existing entity identifiers, selections and rule targets are retained. New optional sensors start disabled. Enable the readings you want from the device page. If older dashboard resources remain cached, refresh the browser or reset the Companion App frontend cache.

The local archive accepts older embedded rows and daily partitions. Changed days are written to alternate files before switching the index. A damaged day appears as a gap. Check **Settings → System → Repairs** and **Sources** for history or repeated provider errors. A recovery request may refill recent satellite rows but cannot reconstruct a missed local reading. Restore the matching backup before reverting to an older integration. Never delete individual storage files.

### Investigate a heat observation

1. Select a location in **Monitor**. The ranked list shows recent evidence. Three small charts show peak fire radiative power, pixel span and receipt delay. The final value belongs to the newest pass. Zero span can mean one pixel.
2. Open **Review controls** as administrator. Follow an investigation, acknowledge the latest receipt or set a case escalation cooldown in minutes. Zero inherits the location cooldown. Acknowledging a review records when you looked. A later receipt can put it back on the list.
3. Inspect nearby groups and gaps before manually changing grouping in **Activity**. A gap, a new observation closer to home or a change of instrument does not establish movement, containment or resolution. Grouping can change with incoming evidence.
4. Label recurring heat in **Activity**. The **Places** library uses latitude and longitude rounded to two decimals. Nearby sources can share a cell. Labels persist independently of observation expiry. **Forget** removes a label. Use separate exclusions for routine notifications.
5. Add up to 20 places. Preview the radius and cooldown before applying a property preset, including school, industrial, smallholding and forest edge. Review each property's quiet hours and device selection separately.

### Wind, particles and recorded evidence

**Smoke → Wind agreement** shows up to 32 aligned pixels for adjacent forecast hours. Each column starts a two-hour comparison. Different pixels can disagree. Select a column to see schematic wind arrows on the map. The arrows use the property's surface forecast, not winds measured at the heat source. Use reduced motion for static arrows. The overlap countdown applies only inside an eligible regional PM2.5 and wind window.

The local forecast check pairs readings with previously saved forecasts, up to one pair per target hour over seven days. MAE is mean absolute error. Signed bias is the local reading minus the forecast. Direction uses the shortest angular difference. Small samples and missing readings limit comparisons.

**Air quality** compares the main indoor sensor with two optional rooms and outdoor PM2.5. Episode counts require a measured crossing. Gaps over 30 minutes break continuity. The purifier comparison needs a reading near startup and at least 15 minutes of operation. A change may have other causes.

![Air quality calendar and room comparisons](air.png)

The SAST calendar counts retained hourly samples against today's configured limits. Orange means at least one selected reading met a limit. Check the paired count for sensor coverage. Empty days are unknown. Select **Review day** to jump to the end of that day or the most recent available time. A sample count cannot measure a person's exposure.

### Historical Playback 6.0

Select **Replay investigation** then **What was known then?** to synchronise both comparison clocks to first local receipt. **Observation time** restores satellite timing. Choose a decision or receipt chapter to jump to its time. Case membership reflects the current grouping. The latest 32 chapters are shown. Notes are available in the full history. Use the speed selector up to 64× or pause at events. The redacted offline HTML has Play and Pause controls. It omits names, exact times, coordinates and notes but retains hourly counts and sensor values. The private JSON session can contain personal information.

### Optional map context

Choose **Imagery** in Monitor. Switch streets off and request one image per button press. Terrascope receives the browser IP address and viewport extent. The offline demo makes no imagery requests. Load both Sentinel-2 years at the same zoom and position, then drag the divider. Pan outside the requested area to see the base map. Clear images before changing the area or comparing the land cover layer. These are historical annual composites and a 2021 land cover map. They cannot verify current burn damage. See [credits and limits](SOURCES.md#historical-map-context).

Search municipal names in **Provinces**. **Season CSV** includes only loaded pixels grouped by southern hemisphere season. Partial years and unequal observation coverage make raw counts unsuitable for comparing danger.

### Named alerts and new blueprints

In **Alerts**, give a rule a name, set the primary device and choose additional recipients. Selecting the primary device twice still sends one copy. Empty weekdays means every day. Monday 22:00–05:00 includes early Tuesday. Equal start and end hours cover the selected days. Simulate against retained samples and inspect the breakdown before enabling a rule. Simulation excludes phone delivery. Test Companion notifications on each phone. Device permissions, background settings and connectivity still matter.

The 25 additional triggers and 20 optional sensors cover reviews, direction changes, air readings, forecast performance, archive limits and coverage. The five new blueprints complement the seven below. Enable the input sensor and choose actions explicitly. Independent automations need their own quiet hours.

- [Household announcement](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https://github.com/skstussy/ha-fire-watch-za/blob/v1.6.0/blueprints/automation/skstussy/fire_watch_announce.yaml)
- [Unacknowledged investigation follow-up](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https://github.com/skstussy/ha-fire-watch-za/blob/v1.6.0/blueprints/automation/skstussy/fire_watch_backup.yaml)
- [Farm watch](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https://github.com/skstussy/ha-fire-watch-za/blob/v1.6.0/blueprints/automation/skstussy/fire_watch_farm.yaml)
- [Forecast accuracy review](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https://github.com/skstussy/ha-fire-watch-za/blob/v1.6.0/blueprints/automation/skstussy/fire_watch_forecast.yaml)
- [Visual review indicator](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https://github.com/skstussy/ha-fire-watch-za/blob/v1.6.0/blueprints/automation/skstussy/fire_watch_lamp.yaml)

## Using v0.9.1

Escalations now have independent investigation cooldowns. Pass detection handles simultaneous expiry. Rule simulation preserves cooldowns across gaps. Restored wind and particle inputs no longer count as new evidence by themselves. Simultaneous rises are excluded from lag measurements and an ongoing episode preserves the previous completed duration in available history. Investigation playback scopes decisions and pauses to the selected case.

Update via HACS or install the release ZIP, restart Home Assistant, then refresh each browser or Companion App dashboard. Existing rules and history remain available. New fields, simulation samples and forecast comparisons accumulate after the upgrade. Missing older fields stay blank. The 15 additional sensors start disabled. Enable individual ones from the device's entity list.

### Start with the property

Command Centre 4.0 puts the map above the detailed cards on a fresh installation. Existing custom layouts keep their order. **Workspaces** saves up to eight named combinations per property in the current browser. The saved view includes the map position, layers, filters, sector hour, review panel, colours and layout. Reusing the same name replaces a view. Keep the browser profile private. **High contrast** improves text and control contrast. Use the existing accessible marker palette and reduced motion settings independently.

<img src="phone.png" alt="Mobile property view with the monitoring circle and sample observations" width="330">

Select a numbered investigation. The map can focus the nearest eligible observation in that group or replay retained members. The review covers the last six hours and excludes imported archive rows. Existing groups use a fixed anchor within 2 km, a maximum 12-hour gap and continuity through shared pixels. Within a group, an instrument's observations within ten minutes of the first pixel form a pass for comparison. This approximation cannot identify a single real-world fire. The table lists up to 16 recent passes. Span is the diagonal of the bounding box around pixel centres. One centre has zero span regardless of its sensor footprint. MW is peak fire radiative power. Pixel trends compare the most recent pass to the preceding pass of the same instrument.

| Review input | Points |
| --- | --- |
| Nearest eligible pixel within 5 km, within 15 km or farther | 3, 2 or 1 |
| Latest pass started within two hours | 1 |
| High confidence in latest pass, including MODIS at least 80 | 1 |
| More than one source in the two hours ending at the latest pass | 1 |
| Supported wind pair within six hours without a current group conflict, subject to required inputs | 2 |
| That wind support plus measured outdoor PM2.5 at the configured limit or higher | 1 |

The top 20 groups appear in descending score order. Five or six points mean elevated review priority and seven to nine mean priority. These are sorting rules. They do not measure hazard, severity, probability or spread. A failed satellite feed makes the overall priority unavailable. Partial observations can still be inspected. **Activity** flags recurring cells on at least three dates. Five or more dates and at least three pixels in each of the last two rolling weeks indicate persistence. A three-hour time band containing at least 75% of the cell's observations suggests regular timing. A private industry or agriculture label remains a personal note.

### Wind-aware smoke assessment 3.0

Open **Smoke** to see the grade and individual two-hour wind pairs. Current conflict stays visible even when a later pair has stronger support. **Wind and particle overlap** requires two consecutive supported hourly outlook entries for the same leading pixel with regional PM2.5 at or above the configured limit in both. It scans 24 hours and respects required measurements. A missing window cannot establish clean air. Select a window to inspect the map. **Wind sector** uses the selected hour's downwind direction at the property with a 30° half-angle widened by half the available directional shear, adding at most 45°. The wedge illustrates angular uncertainty only. Its length follows the viewport and cannot indicate how far smoke travels.

**Air quality** compares indoor and outdoor PM2.5. The ratio needs a positive outdoor reading. Lag compares the most recent upward threshold crossings, outdoor first, up to three hours apart. The last completed indoor episode needs a measured downward crossing. Stored samples cover up to six hours. Gaps over 30 minutes interrupt continuity. Different pollution sources, sensor error and building conditions can all affect timing.

**Regional PM2.5 performance** freezes the earliest available prediction at nominal one-, six- and twelve-hour leads. A fresh outdoor reading is matched once per target hour and lead. The table groups observations by lead, forecast wind quadrant and southern season. MAE is mean absolute error. Bias is measured minus forecast. The sample count covers pairs, not independent days. Retention follows the history duration up to 90 days. Replacing the outdoor sensor or resetting forecast scores clears these comparisons. No automatic correction or threshold adjustment occurs.

### Historical Playback 5.0

Use **History** to choose acquisition or receipt time. **Recorded wind** draws arrows from the archived wind at the cursor. **At the cursor** shows available temperature, humidity, gusts, rain, particle traces, a recorded six-hour outlook and the last retained decision. Gaps and older versions can leave fields blank. **Pause at events** also pauses on a change of archived evidence grade. Add a note to bookmark a chapter. **Replay investigation** filters the main pixel layer to remembered members of that case. **Show all observations** removes that filter. Comparisons remain property-wide.

Use the two date selectors and time controls above **Swipe comparison**. Drag on the image or use the slider and arrow keys. Pan buttons move both maps. Zoom changes both scales. Each date retains its own acquisition or receipt selection. Late receipts affect the latter. A reconstruction is limited to retained observations, hourly snapshots and recorded events.

![Shared-centre map comparison with draggable divider](comparison.png)

**Redacted replay** downloads a standalone HTML file with relative hours, wind, PM2.5, sample availability and loaded pixel counts. It excludes absolute timestamps, coordinates, property names, messages, notes and identifiers. Measurements can still be sensitive. Inspect the file before sharing. The full JSON session and printable case reports remain private.

### Municipal explorer and data health

Choose **Provinces → Municipal explorer**, select an area, then open the boundary. Use **Clear municipality** to remove it. These 213 simplified 2020 areas are approximate. Counts use loaded pixels including repeated passes and may span partial seasons. Use complete SAST periods in Analytics for comparable changes. See [map attribution and limitations](SOURCES.md#municipal-reference-layer-and-provider-review-for-v090).

**Sources** reports the latest local acquisition-to-receipt delay, instrument pass count and median observed interval for up to seven days. The absence of heat cannot establish when a satellite observed this property. A coverage percentage measures sampled hours in the current and preceding 23 clock hours, not visibility. Storage volume estimates the mean size of available prior daily observation partitions over the previous week. It excludes the current day and needs at least two nonempty days. Expired exclusion rules are pruned automatically. Larger history windows request only the missing observation tail when the revision still matches. Different revisions use the ordinary refresh path.

### Rules and delivery

Under **Alerts**, choose a target, radius and any extra measurements. In **Schedule and weather group**, set integer SAST start and end hours. Equal hours mean all day. Overnight periods wrap through midnight. The end hour is excluded. Distance, time and any same-observation requirement are mandatory. The first group combines the selected support and particle checks. The second combines minimum wind and regional PM2.5. Choose AND or OR inside each group and again between nonempty groups. Zero disables a minimum.

**Simulate rule** in Home Assistant runs the live condition, hold, transition and cooldown functions on up to 900 evaluations from the last 48 hours, within history retention. Samples only accumulate when history is enabled. Unknown samples reset a pending hold. Gaps over ten minutes establish a fresh simulation baseline. The last 32 transitions show matches, cooldown and location quiet hours. No push is sent. Device permissions, service failures, later summaries and notification acceptance are outside the simulation. The standalone demo retains the basic hourly example.

Select **New evidence for an investigation** in the alert settings to opt in. Eligible changes include a new pixel at least 1 km closer, newly supported wind or newly combined wind and measured particles. Ordinary cooldown, device and quiet-hour controls apply. Enable **Group related notifications** to send separate case updates with stable tags. An accepted service call does not prove receipt. Use the test button on each target device.

The 20 new visual triggers cover priority increases, entry into priority, multiple instruments, nearby relevant heat, persistence, escalation, an additional pass, pixel increase, span increase, current wind conflict, imminent, active or prolonged overlap, a marked wind turn, paired particle rises, sustained indoor elevation, indoor ratio, receipt delay, low monitoring coverage and storage at 95%. Their labels in Home Assistant describe the conditions. They are optional.

## Using v0.8.1

Update through HACS or install the v1.5.1 ZIP, restart Home Assistant and refresh each dashboard client. Keep a backup before upgrading. Existing settings and recorded observations carry over. Historical fields introduced here stay blank on older samples. Additional cards and alert categories are optional.

### Changes since v0.8.0

The current six-hour window cannot borrow a later hour. Conflicting winds now take precedence over a better match later. Check the next match time separately. Missing required local readings cannot arm a same-observation rule. Missing evidence resets the hold while preserving a known transition baseline. Historical estimates still use hourly samples. Receipt playback hides case markers without a known receipt at the cursor. Provincial totals and changes are withheld when coverage is incomplete. Damaged UTC storage days invalidate only the SAST days they overlap.

### Read the smoke assessment

Select **Review evidence** on Monitor. The summary ranks eligible satellite pixels by wind agreement, then alignment start and distance. Two pixels may describe the same heat source. The count covers qualified observations in the next six forecast hours, and the list shows up to 32. Select a row to locate the original observation.

| Label | Evidence at this property |
| --- | --- |
| Insufficient data | A satellite feed or required input is unavailable, or the six-hour wind series is incomplete |
| No alignment | No qualifying wind pair for the available observations |
| Limited support | Two consecutive matching surface hours without matching upper-level support |
| Moderate support | At least one upper level agrees for the same two hours, with no detected wind conflict for that pair |
| Strong support | Moderate evidence with current alignment, local outdoor PM2.5 at or above the local limit and a six-hour regional forecast peak at or above its limit |
| Conflicting evidence | The best available match has conflicting elevated winds or a current station disagreement |

These are evidence categories. No percentage probability is implied. Check the age of the pixel, the times and whether multiple pixels disagree. The leading pair can differ from the nearest observation used for the original possible-smoke alert. Ambient particles may have unrelated sources. Local and regional thresholds are personal settings. A rising particle level indoors does not identify a fire.

Intermediate winds, mixing conditions and indoor readings provide separate context. For privacy, the card only compares locations visible to that Home Assistant user. A conflicting intermediate wind is flagged in the assessment. These user-specific samples never change the shared alert category. The optional requirement for measured outdoor particles still gates the original smoke match.

![Forecast and local evidence](exposure.png)

**Exposure timeline** plots regional PM2.5 and PM10, wind speed and mixing height for the next 48 hours. Move the slider or select a column to inspect an hour and its SAST time. Arrows point downwind every three hours. The second half is more uncertain. Missing inputs leave gaps. See the previous 24 hourly measurements below. Independent chart scales highlight changes within each series.

**Dispersion indicators** show the greatest angular difference between surface and available elevated winds with both speeds at least 5 km/h. Light night wind counts forecast hours below 5 km/h between 18:00 and 06:00 SAST. Low ventilation uses a surface-speed and mixing-height product below 1,000 m²/s. These are screening heuristics and do not model a smoke plume.

**Forecast revisions** compares common, covered hours in successive first-day snapshots for up to 64 eligible recent observations. The panel retains the last 32 changes within 24 hours and distinguishes changes in wind support, timing and window count. No update is inferred when a pixel simply leaves eligibility. A withdrawn match says nothing about incident resolution.

### Map, layouts and wall displays

Open **Data layers** below the map to toggle pixel density, confidence letters, intermediate wind samples, atmosphere, local outdoor sensors, investigation timestamps and coverage status. Density squares indicate points per screen cell at the current zoom. The dashed corridor connects observations and saved places for comparison. It is not a verified path. In playback, mixing height and PM2.5 use the archived hour when available. Coverage describes monitoring availability, not cloud-free satellite visibility.

Choose **Measure** and select two map points. The result shows straight-line distance in kilometres and initial bearing clockwise from north. A third tap starts another measurement. Select **Finish measuring** to resume marker selection.

Under **Customize dashboard**, drag a section or use its arrow buttons. Use a desktop, mobile or wall preset. Save up to eight layouts per property in this browser. Export and import JSON files containing the section order, sizes and theme only. On mobile, slide through property cards and scroll the selected observation sheet for details. Use the card editor to rotate wall views every 15, 30, 45, 60, 120 or 300 seconds. At the end of a cycle the next property opens. Optional alert focus shows a recent relevant decision, then returns to the overview. Check visible banners before treating the display as current.

### Historical Playback 4.0 and investigations

In **History**, select acquisition or receipt independently for each comparison date. Choose separate playback speeds or link the two cursors. Linked playback follows the first speed. A smooth cursor moves between overlapping time windows. Observations always retain their recorded positions and timestamps. Reduced motion disables the interpolated cursor. Choose **Fullscreen replay** on supported devices and **Pause at events** to stop at an alert decision or annotation on the main timeline.

Use **Add note** at the current position. Up to 50 annotations are stored in this browser within retention. **Export session** downloads JSON including coordinates, frames, selected comparisons, decisions and notes. The offline replay remains available separately. Keep these files private.

**Activity → Investigation workspace** shows a chronological list of passes, saved hourly conditions, missing samples, notes and alert decisions. Administrators can link another investigation in this browser. **Printable report** downloads a standalone HTML document. Open it locally and use Print or Save as PDF. Personal classifications and linked records cannot confirm a fire. Recurring cells display peak and minimum observed radiative power, night pixels, recent frequency and the interval between recent observations.

**Analytics** compares loaded counts and reports incomplete coverage. With daily statistics enabled, complete SAST days accumulate from this version onward. A day qualifies only if all 24 hours have a successful monitoring sample with no known satellite outage, truncation or storage gap. Compare yesterday against seven days earlier, adjacent weeks and adjacent 30-day periods. Extended annual statistics also support adjacent 90-day periods and a week roughly one year earlier. The unusual increase flag requires a previous count of at least five and a doubling. This is an activity comparison, not a change in confirmed fire numbers.

**Provinces** compares observed pixel counts for the previous day, week and month against the preceding equal periods, using loaded history. Select a province to open the map. Partial days, cloud, repeated passes and incomplete history can bias totals. Weather readings represent individual saved places. Use the dated GWIS map for broader fire-weather context.

### Build and audit notification rules

1. In **Alerts**, select a device and a radius. Eligible heat inside the selected distance is always required.
2. Add optional multi-level wind, outdoor or indoor particle conditions. Select AND for all additional conditions or OR for any. Zero disables a particle condition. With no additional conditions the rule is distance-only.
3. **Require distance and wind on the same observation** needs multi-level support enabled. It makes a supported observation within the selected radius mandatory, independent of the particle operator. Otherwise separate observations may satisfy distance and wind.
4. Choose a hold of 0–180 minutes, a cooldown of 1–1,440 minutes and a reminder of 0–55 minutes. An interruption longer than ten minutes or missing required evidence resets a pending hold. The initial positive reading establishes a baseline for ordinary transition rules.
5. Select **Simulate rule** to inspect archived results before saving. The simulation uses hourly samples and current settings. It cannot reproduce transitions inside an hour or actual device delivery. Older frames may lack evidence. **Duplicate** fills the form for editing. Change at least one field before saving. **Pause** temporarily excludes a rule.
6. Under **Notification policy**, opt into grouping ordinary detection pushes from the same instrument, ten-minute pass and investigation after an accepted notification. Closer observations remain eligible. The second option requires original heat evidence to remain eligible before sending a location quiet-hour heat summary. Native events remain independent.

Select stronger evidence, local particle or changed forecast alerts in the location settings when wanted. The decision history distinguishes cooldown, quiet hours, filtered recipients, pass consolidation, expired observations, reminders, escalations and service outcomes. A service response cannot prove handset receipt.

### Entities, triggers and recovery

The 20 standalone cards include four additions for smoke evidence, exposure timeline, aligned observations and recovery. Up to eleven additional sensors expose the evidence category, aligned pixel count, next supported time, aligned minutes, ventilation, indoor elevation duration, outdoor PM2.5 error trend, investigation count, 48-hour wind coverage, notification health and monitoring health. The error trend compares the last three absolute errors with the three before them using a 1 µg/m³ mean difference. Availability depends on forecast and sensor configuration.

The 15 new visual triggers bring the total to 75. They cover strong evidence, conflicting winds, multiple aligned pixels, lead changes, later or added or withdrawn windows, three low-ventilation hours, directional shear of at least 60°, forecast light night wind, both indoor and outdoor limits reached, recurring night heat, acquisition-to-receipt lag over three hours, wind coverage below half and storage reaching 90%. Alerts are subject to normal cooldown and availability.

**Sources → Recovery centre** shows up to 24 recent request durations per provider, publication age where available, wind coverage, known history gaps and recorded delivery failures. Time to capacity is a rough estimate based on loaded data spanning at least two days, without future expiry. Recheck sensor units, provider delays, configuration and permissions. Use the spatial index rebuild and comparison reset controls only for their stated purposes. **Download redacted diagnostics** omits exact locations, observation rows, notes and phone names. Review exports before sharing.

## Using v0.7.1

Pending rules wait safely through overlapping snooze and quiet hours. The first reminder uses the same selected interval as subsequent reminders. Digests retain up to 256 original heat observations per event for reminder checks. After a sensor interruption, a new hour of continuous high readings can trigger again. Truncation stays visible at your configured limit. A saved comparison outside retention shows a warning and leaves the current dates unchanged.

## Using v0.7.0

### Explore the 48-hour outlook

Select **Day 1** or **Day 2**, then an hour. Each tab holds 24 consecutive hours starting with the current SAST hour or 24 hours later. Treat the second day as a highly uncertain planning scenario. The recent source may change long before then. No heat check verifies continuing combustion. The six-hour smoke match and the first-day revision alerts keep their original horizons.

Under **Smoke → Wind corridor**, review the chosen observation and the destination wind. To compare intermediate winds, save additional monitoring locations through the usual location settings. The card takes authorised locations between 10% and 90% along the line, within 20% of its length to either side and at most 2 km off it. It compares each available 10 m wind with the same property-to-observation bearing at the same hour. A wind of at least 5 km/h within 30° counts as aligned. Arrows show downwind movement. Adjacent locations can share a forecast grid cell. This check makes no extra requests and cannot estimate exposure, travel time or fire spread. An absent intermediate sample is a gap.

Mixing height is model boundary-layer height. The ventilation proxy multiplies this by 10 m wind speed in m/s. These planning indicators do not measure atmospheric stability directly. A missing input leaves a blank. Changes in direction use the shortest angle between adjacent hours with at least 5 km/h wind.

**Forecast accuracy** freezes the first forecast seen 5–6 hours before a target hour. For each metric, the first fresh reading for that hour counts once. The card shows mean absolute error, sample count and the latest forecast → measurement. It retains up to seven days of hourly comparisons within the retention period. Configure outdoor PM2.5 or compatible station entities. Replacing one resets that comparison. Differences include local conditions and sensor error. These numbers cannot establish smoke prediction accuracy.

**Room trends** compares each fresh PM2.5 sensor with the configured indoor limit. Runs are measured between actual timestamps. A gap over 30 minutes breaks the run. A fall in particles cannot establish fire resolution.

### Compare properties, evidence and time

- **Monitor → Customize dashboard** changes theme and section order, size and visibility per property in this browser. Reset layout restores the defaults. Try Ember Dark, Satellite Night or Daylight. Use the phone dock or swipe horizontally outside the map and controls. The map fullscreen control exposes a collapsible conditions panel on supported browsers. If fullscreen is unavailable, expand the card.
- **Places** compares current counts, proximity, local particles, monitoring status and two-day outlooks. Add this comparison to Monitor or choose one of the three new cards, **Property comparison**, **Wind corridor** and **Forecast accuracy**. There are 20 standalone choices.
- **History** compares two dates with independent minute sliders. Each map includes observations up to that day's cursor. Link cursors, play both, or select a recorded decision. The last six saved comparisons keep dates, time basis and cursor positions in this browser. They rely on retained data. Playback sends nothing.
- **Activity → Evidence collections** lets administrators merge two sets of passes or split before a chosen pass. A merge deduplicates matching evidence. Up to 20 private copies of at most 192 observations each follow history expiry. Classification, archive and restore affect the review list only. Original groups stay visible. A personal category never verifies a fire. On the map, review raw satellite confidence, age, missing coverage and whether a nearby pair is displayed separately.
- **Analytics** compares the last seven days with seven earlier rolling weeks and groups loaded observations by southern hemisphere season. December belongs to the following summer year. **Provinces** ranks observed pixels for the last 24 hours against the prior 24 hours when loaded. Periods may be partial. Repeated passes, clouds, truncation and missing sources affect comparisons. Recurring heat at a new hour merits review when at least five earlier pixels in the same rounded cell fall outside that hour and both adjacent SAST hours.

### Audit notifications and maintain the installation

Use **Alerts → Simulate rule** to replay proposed radius, multi-level wind and outdoor PM2.5 conditions against loaded hourly frames. The result estimates transitions under current location quiet hours and cooldown. Missing hours break continuity. A simulation skips sending, phone-specific policies and later digests. Hourly snapshots can miss short changes.

Choose a backup device and the reminder number that should reach it. Zero disables backup. Eligibility is rechecked when due. An acknowledgement, expiry, snooze, current conditions or device policy can prevent delivery. The decision history explains location and device filtering, delays, rechecks and service outcomes. Service acceptance cannot prove handset delivery.

Use **Sources → System check** to inspect storage, missing data, sensor and timing problems. Check sensor units, stale readings and permissions first. Rebuild index discards the cached spatial index and prunes expired exclusions. Reset local forecast comparisons clears only stored verification data for that place. It requires confirmation. Neither action recovers missing satellite passes.

The ten additional visual triggers are optional. The numeric criteria below are internal comparison rules, with no official hazard classification.

| Signal | Condition |
| --- | --- |
| Shallow mixing | Height below 300 m and speed below 5 km/h |
| Variable wind | At least 60° between adjacent hours within the next three hours |
| Higher ventilation | Proxy reaches 6,000 m²/s |
| Day two alignment | Possible or supported match on the second day |
| Outdoor forecast difference | Absolute PM2.5 difference at least 15 µg/m³ |
| Direction forecast difference | Circular error at least 60° |
| Sustained elevation | Primary room at or above the indoor limit for an hour |
| Sustained recovery | An hour below the limit following a sustained high run |
| Room difference | At least 15 µg/m³ between fresh rooms |
| Unusual timing | New recurring heat outside the previous hourly pattern |

Most signals need an earlier negative sample before a transition. Missing data does not establish a negative sample. The integration applies the location cooldown and skips initial alerts.

### Upgrading from v0.6.1

After a sensor change the affected live means and trends start over. A pending visual rule is rechecked after location quiet hours and only sent to its selected eligible phone if it still matches. Muting a map point leaves other schedules and digests intact. Closer and repeated reminders require the associated detection to remain eligible. New satellite pairs take priority over earlier results in the 40-pair list.

Update through HACS or install the v1.5.1 ZIP. Back up Home Assistant first. Restart and reload the dashboard on each client. Existing locations, history, acknowledgements, mutes and notes carry over from v0.6.1. New settings use defaults. Older hourly samples have no retroactive rule evidence. Optional features need no additional service accounts.

### Read the wind outlook

Choose an hour in either daily strip on **Monitor** or **Smoke**. Change height by tapping a wind row or a height below the map. Read the time above the strip. The compass shows the direction the model wind comes from. Animated particles travel downwind at a representative speed for illustration. These are the winds at the monitored location. A ring around a marker indicates directional alignment with the selected wind, without predicting a plume or arrival time. Use **Now** or the first hour to reset the selection.

The outlook compares eligible heat observed within six hours at 0.5–25 km and within your monitoring radius against consecutive surface wind hours. It can compare different observations at different hours. A supported pair uses the same observation and the same elevated height in both hours. Conflicting upper winds or station disagreement are shown separately. A missing field can leave an hour unknown. Gaps and air pollutants have no all-clear meaning. The banner summarises the six-hour alert decision. The strip is a longer wind comparison. Regional PM2.5 filtering applies when enabled. Requiring a local measurement gates direct smoke matches. Future measurements are unknown.

An overlapping window for the same observation can trigger an earlier start or extension of at least an hour. Reaching the far end of a rolling forecast alone does not establish an extension. The rising-particles trigger compares the local rise with a currently aligned window. Neither event identifies the source of particles.

Under **Air quality**, compare the indoor minus outdoor difference and sample means over 15 minutes, one hour and six hours. Each mean displays its available sample count. These are arithmetic means of recorded readings. The difference trigger uses 15 µg/m³. Select a purifier fan or switch under **Configure → Edit a location** to watch for a fall of at least 5 µg/m³ after 15 minutes of observed operation. Missing evidence resets the comparison. The integration observes that device without operating it. A separate optional blueprint can operate equipment.

### Map settings and investigation register

Use **Layers** to toggle instruments, footprints, repeat markers, wind, street tiles and forecast layers. Open **Map settings** below the map for age, confidence, opacity, FRP scaling, area visibility, height and date. Select **Apply** or name and save a preset. The browser keeps eight presets per property. Set reduced motion or the alternative marker palette here or in the visual card editor. Re-enabling online layers may contact map providers.

**Activity** stores up to 100 recent investigation summaries per property within the configured history period. Each retains up to 96 member observations. Select a record, name or bookmark it, inspect related alert decisions and export its JSON report. Bookmarks give priority when space is limited. Notes and names are private administrator data. Related nearby heat can split into multiple groups after a gap. A quiet record means no recent observation. Interrupted means satellite monitoring is incomplete. Only an authoritative incident source could establish official resolution. No automatic resolution feed is enabled.

**Multi-satellite observations** matches different spacecraft within a configurable 1–10 km and 10–360 minutes, initially 2 km and 90 minutes. The list is bounded to 40 pairs. The instruments may have observed different sources. **Recurring sources** counts observations by SAST weekday and hour. Manual labels describe your interpretation. To temporarily suppress ordinary repeats, first draw a named area. An exclusion snapshots the polygon and known recurring cells with an FRP baseline for 1–168 hours. New cells, high confidence and stronger FRP bypass this particular filter. Other filters still apply. Review and clear exclusions regularly.

![Investigation register with fictional groups](activity.png)

### Replay a decision

In **History**, zoom the histogram range, drag the time slider continuously or jump to a pass, decision or acknowledgement marker. Use **Sync maps** for linked comparison. The wind shown during playback uses only archived samples, including the selected height when available. Change to **Received** to reconstruct what had arrived locally. A later acknowledgement can change a decision's displayed status.

Save up to six sessions per property in this browser. Restoring a session uses retained data, so older observations may have expired. **Offline replay** downloads a separate HTML file with its own time slider, play button, local north-up plot, available wind and particle samples and decision markers. Open it in a browser without internet. It contains precise coordinates and private observations. Keep it off public shares.

### Visual notification rules and delivery

Choose **Alerts** with a configured phone. Combine distance, optional multilevel support, an optional outdoor PM2.5 minimum and a reminder delay. Choose a device and **Preview history**. The preview counts transitions in loaded hourly samples that include the required evidence. It does not reproduce every five-minute scheduler decision, cooldown or phone policy. Up to eight rules can be saved per place. A newly saved rule establishes a baseline. A subsequent transition to a match triggers it. A rule combines property-level signals. The closest detection and the observation supporting wind alignment may differ.

Standard quiet hours, snooze, phone filters and direct push settings apply. Rule delivery requires the all-selected profile. Several matches in one cycle share a message on the same device. The longest applicable reminder delay is used. The existing expiry and maximum repeat count still apply. In the integration settings enable **Group related notifications** to reuse a Companion App tag for the same server entry, property and related investigation. Client support varies. The alert journal remains independent of phone replacement.

Open a device under **Device testing** to review its last service result, acknowledgement and mean response time over at most 20 responses. The ten most recent tests are retained. Set a test interval in days or zero to disable the due reminder. **Send test** calls that one service. Tests are rate limited to one per minute. **Simulate reminders** shows nominal times against quiet hours and expiry without contacting a device. Service acceptance does not prove receipt.

![Phone rules and testing with sample data](alerts.png)

### Profiles and household plans

Under **Places**, preview the radius, cooldown and low-confidence setting before applying a property profile. Existing boundaries must fit. Applying a radius clears radius-dependent summary counts. Temporary Away, Holiday and High monitoring modes change sensitivity and cooldown for 1–720 hours. Normal restores your base settings. No mode changes provider polling intervals.

Under **Help**, create named household plans with a review date, contact verification date, equipment checklist, animals, access notes, meeting point and preferred contacts. Save each plan in the current browser. Select the plan before printing or downloading its offline text pack. Anyone with access to that browser profile or file may read the details. Clearing site storage deletes local plans, presets and sessions.

### Scale, access and new cards

**Sources** shows a trailing 24-hour retrieval timeline and next scheduled checks. Blank hours may reflect normal polling. Disk projections use current daily file sizes and loaded dates. Browser memory appears only where supported and may include other cards. Rebuilding the index also clears expired exclusions. Lowering the maximum observation count in **Configure → Data providers** can permanently discard older rows. The lower of your setting and the retention cap applies. Historical views load in stages. Large sorts use a browser worker where supported and fall back to local sorting.

Read-only users see only locations for which the monitoring sensors and configured household input entities pass Home Assistant read checks. Administrative changes require an administrator. The national satellite catalogue remains shared. Property names and boundaries are visible for permitted locations.

Six additional card options complement the original seven and the three v0.7.0 cards. Choose **Status strip**, **Wind compass**, **Smoke exposure outlook**, **Nearest detection**, **Provider health** or **Mini fire history**. The small cards can open the full dashboard. The 75 visual triggers include twelve new events for forecast changes, investigation activity, paired satellite observations, particles, purifier trends, recurring sources, service failures, test reminders and rule matches.

## Using v0.5.0 and v0.5.1

The patch retains recovery exclusions across restart. One-time observations can be summarised as earlier events. Reminders require matching evidence. Wait for the dashboard confirmation after submitting a change.

Restart Home Assistant after upgrading and reload the dashboard on each device. Existing entries keep their settings. New sensor inputs, reminders, longer retention and forecast fields are optional. The next scheduled weather and air refresh fills the extended forecasts where available. Empty fields in older history stay empty.

### Wind and household air

On **Monitor** choose **Review smoke**. The three arrows show current model wind by height. The first matching forecast window may start later. **Smoke** plots wind agreement at 10, 80 and 180 m. The surface rule requires two consecutive qualifying hours. To show multiple levels aligned, at least one elevated height must also agree for both hours within 30° of the heat bearing at 5 km/h or faster. A conflicting elevated wind or current station disagreement can change the label. Stripes mark unavailable evidence. A forecast alignment ending says nothing about fire resolution. This is a direction comparison at the property, without plume modelling or arrival predictions.

![Wind profile and matching hours](smoke.png)

Use **Configure → Edit a location** to choose local PM2.5 and PM10 sensors, including two extra rooms for PM2.5. **Air quality** separates each reading, timestamp, trend and mean of available samples from regional forecasts. A mean over sparse readings may represent only a few minutes. Dust and particle concentrations cannot identify wildfire smoke. Compare the boundary layer and weather alongside measurements. Thresholds are personal automation settings.

![Household particles and regional forecasts](air.png)

### Replay and investigate

1. In **Activity**, select a group. Compare acquisition and receipt times, peak pixel FRP, pass buckets, distance to saved locations and earlier decisions. A bucket covers one satellite and ten minutes. Groups are approximate and can change with new observations.
2. Use **Follow group** to start at the latest matching observation. **All groups** removes this filter. Jump to a SAST date and time, the first observation or a neighbouring decision. Decision jumps use receipt time. Use **Sync maps** to compare the same local time on two dates.
3. The layers menu can shade by age, scale markers by FRP, show recurring cells and draw approximate scan/track footprints where dimensions exist. A pixel footprint is neither a burn scar nor a fire perimeter. Replay draws the boundary and named areas saved with the hourly sample. The live boundary may have changed.
4. Administrators can attach notes to a group. **Save report** exports a private JSON copy of available observations, notes and related decisions. Download before the history expires. No report is sent to emergency services.

**Analytics** counts individual observations. Monthly totals can include stored daily counts. Instrument and confidence charts use retained raw rows. Wind alignment and high outdoor PM2.5 counts use recorded hourly samples. A blank day may indicate missing coverage. The selected radius affects these totals.

![Calendar and observations by month](analytics.png)

### Cards and controls

Use the visual editor to choose the full dashboard or Overview, Map, Smoke, Weather, Properties, Air quality or Timeline. Each is also available separately in the card picker. Open the full dashboard from a small card and use its back button to return. The editor offers compact, map-first and large-map layouts. Wall Display can rotate through views every 45 seconds. Interaction and replay pause rotation.

On a monitored device in Home Assistant, switches control direct pushes, smoke pushes, morning and evening briefings and shared acknowledgement. Selectors choose detection sensitivity and the delivery profile. Numbers control radius, regional PM2.5 threshold and cooldown. Shrinking a radius requires saved boundaries and rings to fit. Buttons request a due check, test delivery, clear mutes and acknowledge a decision. The event entity and 75 visual triggers support your own automations. Changing phone delivery does not disable monitoring or independent automations.

**Alerts → Device policies** adds quiet hours per device. Use identical start and end times to disable this extra rule. A backup phone can receive the final reminder subject to delivery rules. Enable shared acknowledgement to cancel other pending reminders for the same record. Evening summaries have a separate schedule. Weekday-only and change-only filters apply to both briefings.

### Check coverage and prepare

**Sources** shows check success, response times, cache reuse, failures, recorded storage and integrity gaps. The last complete check is separate from current readings. A disconnected browser can keep the previous view until it reconnects. Its timestamps stop updating. Reloading offline may leave no view. External maps and phone delivery require their own connections.

In **Help**, search the directory by province or municipality. Save a meeting point, personal contacts, checklist and next test date for the current place. The browser stores these locally, including on shared screens. Personal entries are unverified. Print a copy for offline use. The test date prompts a dashboard reminder. **Drill** cycles through fictional scenarios without messaging anyone. Test real device delivery separately.

## Installation

Use Home Assistant Core **2026.12.0 or newer**. The visual trigger implementation targets the December 2026 API. No YAML, cloud account or provider key is needed.

### From the local ZIP

1. Extract `ha-fire-watch-za-1.5.1.zip`. Copy the entire `custom_components/ha_fire_watch_za` directory into your Home Assistant configuration directory under `custom_components`. The manifest should be at `/config/custom_components/ha_fire_watch_za/manifest.json` on Home Assistant OS.
2. Restart Home Assistant. Open **Settings → Devices & services → Add integration** and search for **Fire Watch ZA**.
3. Choose the pin and preferences below. Reload the browser or Companion App after setup so it loads the bundled dashboard module.
4. Edit your dashboard and select **Add card → Fire Watch ZA**. Give the card a full-width section for the map and reading panels to appear side by side. Smaller sections stack automatically.

### Through HACS

Use [Add to HACS](https://my.home-assistant.io/redirect/hacs_repository/?owner=skstussy&repository=ha-fire-watch-za&category=integration) or open **HACS → Custom repositories** and add `https://github.com/skstussy/ha-fire-watch-za` as an **Integration**. Download Fire Watch ZA, restart Home Assistant and continue from step 2. Use one installation method at a time. The dashboard card is bundled and loads automatically.

## Upgrading from v0.3.0

Install the update, restart Core and refresh the dashboard on each device. Keep the existing entry. Entity identifiers and the original 17 triggers are unchanged. Back up before changing retention or relocating a point. Moving the pin resets spatial history for that place. Reducing its radius can remove saved polygons outside the new circle. Language and phone changes preserve tracking and cooldown state.

### First steps in the Command Centre

Select the layout in the card editor. **Mobile Watch** stacks the controls. **Wall Display** enlarges the map and controls. High contrast, reduced motion via the device preference, and remembering the map position on this browser are supported. The last visit is a local browser timestamp, shared by views of that place. The optional map preference stores the map centre and zoom on the device. Clear site data to erase those preferences.

Orange markers show satellite heat with confidence shades. Blue marks historical heat. Purple indicates potential smoke in the wind strip. Grey or dashes indicate gaps. Check **Sources → Satellite timeline** for the latest retained local heat per instrument and its receipt delay. Scheduled checks are provider polls. Future orbit opportunities require NASA orbit data. Neither a poll nor a nearby observation establishes clear coverage of a property.

### Local measurements and smoke

Choose station sensors under **Configure → Edit a location**. Wind speed and gust accept km/h, m/s, mph or knots (kn or knots). Direction is degrees from north, meteorological wind **from**. Choose °C or °F, humidity in percent and rainfall rate in mm/h. Cumulative rainfall is incompatible. Readings older than 30 minutes, future timestamps, unknown units or invalid values are unavailable. Keep sensors clear of obstructions and use representative outdoor measurements.

**Weather** and **Smoke** keep forecast conditions available if the station fails. The regional model drives the forecast. Local readings never replace a future hour. Wind disagreement requires both speeds at least 5 km/h and a direction difference over 45°. A current forecast match can receive local wind support. Local alignment alone uses a valid detection within 0.5–25 km from the previous six hours and a wind within 30°. It does not require a PM threshold. Terrain, smoke origin and plume height are unknown. Never interpret alignment as an arrival time.

Six additional visual triggers cover a lost station reading, divergent wind, local wind alignment, a rapid outdoor rise of at least 10 µg/m³ over 10–60 minutes, a named area hit and a previously tracked eligible window approaching within one hour. Choose each direct notification separately. Triggers remain independent of delivery settings. Sensors need a baseline before change alerts.

### Areas and hotspots

In **Monitor → Named areas**, choose a name, colour, optional 0–10 km buffer and trigger switch. Draw 3–64 points and save. Reusing a name replaces that area. Each of eight additional areas has a separate cooldown. Enable the named-area phone event to receive consolidated messages for overlapping hits. A fresh closer-ring observation can alert during the outer ring cooldown. Disable independent ring cooldowns for shared suppression. A smaller distance cannot establish fire movement.

**Activity → Recurring hotspots** lists up to 20 cells observed on at least three local dates. The 0.01° cells are approximate. Naming a cell and selecting 1, 6 or 24 hours temporarily excludes ordinary repeats from matching. High confidence and a new peak FRP bypass this particular mute. The separate 1 km mute still applies. New fires can share a cell. Review all mutes under Alerts and clear them there. No source is automatically ignored.

### Notification centre and reconstruction

Use **Alerts** to review decisions. Select **All selected**, **Zones & smoke** or **Off** per device. Zones & smoke includes ring, property, area, possible smoke, approaching and current windows. The test button still targets configured phones. Set the dashboard path to the view containing this card. The phone dashboard action opens its record when available. Acknowledgement on the dashboard stops reminders for this record across devices. By default phone acknowledgement cancels that device's reminder. Snooze pauses direct pushes for the place. Acceptance records Home Assistant service acceptance only.

**Replay event** shows the stored inputs and selected rules. The forecast is the six-hour snapshot at evaluation. **Observed** uses acquisition time and **Received** uses first local receipt. An imported record can arrive days later. Time selection changes the plotted heat, not the underlying evidence. Saved hourly conditions can differ from the exact decision. Older samples without geometry omit the boundary. Bookmarks prioritise retention within 200 decisions across all places, subject to the history window. Decisions and local readings can only be reconstructed after installation. Treat storage, browser state, downloaded data and backups as sensitive.

**History → Compare dates** links the two map centres and zoom controls. Both histograms share a scale. Stripes indicate hours lacking saved samples and observations. Expand the hourly data or export both dates as JSON. The normal live request starts with 24 hours. History and Activity request the retained period. Damaged daily files are isolated during startup and trigger a fresh regional import at the next eligible check. A gap remains flagged for the retention period because full recovery cannot be guaranteed. **Data providers → Retain 90 days** stores the highest available daily observation count per place for up to 90 local dates with history enabled. Enable the annual option as well to extend this to 365 dates. It does not extend raw retention.

### Practise without sending

**Drill** displays fictional heat, property, wind, particles, weather and outage scenarios. No simulation action writes to Home Assistant or sends a notification. Live monitoring continues independently. Exit the drill to return to the monitor.

![Fictional exercise](drill.png)

[Lees die Afrikaanse handleiding](HANDLEIDING.md)

## Existing monitoring features

## Installation and upgrade

After updating from v0.2.0, restart Home Assistant and reload the dashboard. Existing saved points, observations, mutes and cooldowns carry over. The first save separates the observation history into private daily files. Subsequent saves write only changed days and the settings file. Back up Home Assistant before changing versions. A rollback to an older version needs the matching pre-upgrade backup to recover the history.

Choose **Configure → Edit a location** to enable new features. New rings, phone reminders and daily briefings start disabled. Forecasts remain optional. A recently cached 0.2.0 forecast may have fewer than three days available until the next scheduled weather request.

### Seven-day fire weather

![Seven-day fire weather and personal thresholds](danger.png)

The **Fire danger** tab shows a personal watch. It checks simultaneous modelled temperature, humidity and gusts at each hour. The initial example settings are at least 32 °C, at most 25% relative humidity and gusts of at least 45 km/h. Adjust these independently per place. They are product defaults, not validated danger ratings or safety thresholds. All three must match in the same hour. Missing values make the daily watch unknown. A day without a match can still have dangerous conditions. Today includes only the remaining hours starting with the current one. All times use South African Standard Time.

The rain panel uses Open-Meteo model output for the preceding 24 and 168 hours. Dry days count consecutive complete 24-hour periods with zero rain, with an extended estimate of up to 30 days when available. A dash means insufficient data. Each day's optional **GWIS map** requests a dated ECMWF Fire Weather Index overlay. The legend is supplied by GWIS. A blank or missing layer has no safety meaning.

**SAWS** remains the place to check official South African fire danger and weather warnings. Use the official link. An administrator can check the public warning index on demand, at most once per hour across all places. The result reports when the index was checked and the newest available item timestamp across all hazards. No background SAWS polling occurs. No CAP bulletin is redistributed. Automatic official warnings, incident confirmation and resolution are unavailable. Do not interpret a successful check, a missing update or an expired warning as an all-clear.

### Properties and monitoring zones

Use **Configure → Edit a location** to set an inner and a second radius, each smaller than the overall radius. Use zero to disable either. For example, 2, 5 and 25 km give two optional notification zones and the normal monitoring circle. New eligible observations are assigned to their tightest ring. One place may produce a combined notification for several events. Each saved place has separate rules and cooldowns.

In **Monitor → Property boundary**, administrators can choose **Draw**, pan and zoom, and tap between 3 and 64 points inside the circle. Select **Undo** to remove the last point. **Save** closes the polygon and replaces the previous one. Crossed outlines, invalid points and boundaries outside the radius are rejected. Use **Export** to keep a copy before changing the location or radius. **Import** accepts one simple GeoJSON Polygon or Feature, with a closed exterior ring, longitude before latitude, in a file up to 64 KB. Review it on the map before saving. Boundaries represent personal monitoring areas. Check boundary accuracy independently. All detection rules continue to apply within the configured radius. Heat distance is the approximate distance to the area and is zero inside or on the edge.

The expanded layout button enlarges the map inside the card. Use the full-screen button for native browser full screen where supported. Press Escape or use the button again to exit.

### Provincial comparison

![National observations by province](provinces.png)

**Provinces** groups cached observations from the previous 24 hours by simplified mainland provincial polygons. Select a province to centre the map. Counts include repeat passes and can include cached data from a delayed source. Boundary simplification can affect edge assignments. National totals omit observations outside the polygons. Radius and property alert checks are independent of these approximations.

### Smoke, sensors and replay

Set separate outdoor and indoor PM2.5 sensors with different entity IDs. The existing household selection serves as the outdoor or household input. The additional indoor measurement has its own threshold and alert. It does not confirm a smoke source. The 24-hour chart compares available hourly local samples and modelled regional values. Independent wind windows track matching observations separately. Each match shows the wind speed range and largest direction offset. Terrain, plume height and future activity are unknown.

**History → Compare dates** shows two daily histograms for visible instruments within the selected radius, the highest reported pixel FRP and indoor/outdoor particle peaks where recorded. The first and last dates may be partial. The paired charts share a scale. **Activity** preserves IDs across overlapping observations and keeps up to 24 recent distance and peak FRP samples per continuing group. Do not infer a fire front, speed or continuous burning. The nearest 100 groups are listed, while all groups participate in alert evaluation.

### Briefings, reminders and language

Choose a briefing time and phone targets. The scheduler sends at most one morning summary per place per SAST day during the first 30 minutes from the selected time. Quiet hours and snooze still apply. The summary uses available evidence and indicates delays. The **Alerts** tab shows service acceptance for each device by number. Test each phone directly.

Set a reminder delay between 1 and 55 minutes, or zero to disable it. Each phone receives its own one-use buttons with a configurable 60–240 minute expiry. Schedule one to three reminders. Choose an expiry long enough for the delay and repeat count. Acknowledgement applies to the corresponding alert on that phone. Snooze applies to the place and suppresses direct pushes to all of its phones. Reminders are suppressed during quiet hours or snooze and do not start another reminder chain. A reminder refers to an earlier message and does not claim continuing activity.

Choose Afrikaans in Home Assistant for translated setup, entity and trigger labels. Use **AF / EN** on the dashboard or set the card language in its visual editor. Select notification language separately per place. Some technical explanations, option labels and source text remain in English.

### Optional automation blueprints

Import a blueprint, select the matching Fire Watch ZA binary sensor, then choose actions and save. Each blueprint reacts to a change from off to on. Startup and unavailable states do not count as a rising edge. Automation conditions, notification recipients and quiet hours are your own choices. An action that affects equipment needs suitable safeguards and manual overrides.

- [Indoor purifier · turns on your selected recirculating purifier](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2Fskstussy%2Fha-fire-watch-za%2Fblob%2Fv1.6.0%2Fblueprints%2Fautomation%2Fskstussy%2Ffire_watch_purifier.yaml)
- [Ventilation review · creates a persistent notification only](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2Fskstussy%2Fha-fire-watch-za%2Fblob%2Fv1.6.0%2Fblueprints%2Fautomation%2Fskstussy%2Ffire_watch_ventilation.yaml)
- [Property heat notification](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2Fskstussy%2Fha-fire-watch-za%2Fblob%2Fv1.6.0%2Fblueprints%2Fautomation%2Fskstussy%2Ffire_watch_property.yaml)
- [Measured air quality response](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2Fskstussy%2Fha-fire-watch-za%2Fblob%2Fv1.6.0%2Fblueprints%2Fautomation%2Fskstussy%2Ffire_watch_particles.yaml)
- [Coverage watchdog](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2Fskstussy%2Fha-fire-watch-za%2Fblob%2Fv1.6.0%2Fblueprints%2Fautomation%2Fskstussy%2Ffire_watch_coverage.yaml)
- [Personal fire weather watch](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2Fskstussy%2Fha-fire-watch-za%2Fblob%2Fv1.6.0%2Fblueprints%2Fautomation%2Fskstussy%2Ffire_watch_weather.yaml)
- [Possible smoke notification](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2Fskstussy%2Fha-fire-watch-za%2Fblob%2Fv1.6.0%2Fblueprints%2Fautomation%2Fskstussy%2Ffire_watch_smoke.yaml)

The manual ZIP includes the same files under `blueprints/automation/skstussy`. The integration works without importing them.

## Upgrading from v0.1.1

Install the update, restart Home Assistant and refresh the dashboard. Existing configuration, cooldowns, mutes and stored observations carry over. Previously saved rows without fire radiative power (FRP) show a dash until refreshed. If extended history was on, the default remains seven days. If off, only the last day is kept.

In **Configure → Data providers**, choose 7, 14, 30, 60 or 90 days with extended playback enabled. The initial satellite import covers up to seven days. Additional days accumulate on this installation. The limit of 75,000 rows through 30 days or up to 250,000 for longer settings (150,000 by default) can shorten the visible period. Reducing retention discards older entries. The integration saves at most one local sample per hour per place for historical wind and PM2.5. Review storage and backup privacy before enabling longer retention.

## Choose your first place

Home Assistant Home is the initial map pin. Check its position before continuing. The form accepts points within the mainland bounding box. The box includes neighbouring territory. Keep your pin within the intended jurisdiction.

| Setting | Behaviour |
| --- | --- |
| Name and pin | Use distinct names of up to 36 characters. Each place is a saved snapshot. Moving Home later does not move saved pins. |
| Radius | 1–150 km, initially 25 km. Distances are straight-line estimates to satellite pixel centres. Radius alerts can include neighbouring countries. |
| Regional PM2.5 threshold | 1–500 µg/m³. The initial 35 is an editable alert preference, with no medical or regulatory meaning. |
| Require elevated PM2.5 | If selected, both aligned forecast hours must reach the threshold. Without this option the wind match is independent of regional particles. |
| Low confidence | Off for alerts by default. Low readings remain on the map. VIIRS uses native classes. MODIS uses scores below 30, 30–79 and 80–100 for display. |
| Cooldown | 10–720 minutes by place and event type. The initial value is 60. A new cluster within a cooldown can be suppressed. |
| Quiet hours | Initially 22:00–06:00 SAST. The end is exclusive. Choose identical times for no quiet hours. |
| Phones and events | Select one or more Companion App targets and event types to enable direct pushes. Empty selections leave delivery off. |
| Household sensor | Optional HA sensor with PM2.5 device class. Its reading and update time appear separately. It never replaces or modifies the model forecast. |

The second setup screen controls polling, local retention and optional forecasts. Enable forecasts to use wind-aware smoke and regional PM2.5 alerts. This sends each selected point rounded to two decimal places to Open-Meteo. The free API is for personal, non-commercial use. If you leave it off, satellite filtering and history still work.

Use **Settings → Devices & services → Fire Watch ZA → Configure** to edit, add or remove places, up to 12. Configure the last place by editing it. Remove the integration to delete everything. Provider preferences are shared. A settings change reloads the integration. The initial sync establishes a quiet baseline, so existing observations do not immediately produce a burst of alerts.

## Read the dashboard

![Desktop monitor with fictional readings](dashboard.png)

- **Monitor** shows visible satellite observations in the trailing 24 hours. The local list counts individual pixels, including repeated passes. Different satellites may observe the same heat source. The timestamp under the title is the oldest successful check among the three satellite providers. Select **Sources** to compare individual ages.
- **Local** centres the radius. **ZA** frames the country. Drag or pinch on touchscreens. On a keyboard focus the map and use arrows or plus and minus. Ctrl-wheel zooms around the pointer. Buttons work with mouse or touch.
- **Layers** controls each satellite, radius, saved places and wind independently. Optional street tiles and the GWIS overlay require internet access. Turning off a layer changes the visible count and chart only. Automation filters remain active.
- **Select a cluster** to zoom in. Counts refer to visible observations. Select a single point or list entry for its acquisition time, coordinates, native confidence and bearings from the selected place and HA Home. The dashed pixel outline is approximate. A satellite close-up opens external imagery that can predate the observation.
- **Weather** contains hourly model values and source links. The compass arrow points downwind. Text gives the direction the wind comes from. The small orange point indicates the bearing of a matched heat source.
- **Help** provides locally bundled contact numbers. Verify the municipality before choosing a number. Dial links require user action. Source links need internet. The directory is a selection of local numbers, with no province-wide dispatch guarantee.

![National overview with fictional data](national.png)

### Places, Activity and Smoke

**Places** compares all saved properties. Open one to centre the map. Each place shows its own forecast status. A missing forecast at a second property does not suppress a healthy local outlook.

![Location comparison using fictional data](places.png)

**Activity** groups available observations from the last day around an anchor pixel within two kilometres and no more than 12 hours since the previous match. Repeated means observations at least 30 minutes apart. Groups may merge unrelated sources or split the same event. A surviving observation preserves the track ID. Gaps, splits and merges can create new identities. The list shows the nearest 100 groups and up to 12 recent observation times per group. Select **Show on map** to inspect the nearest member. FRP is the largest reported pixel value in megawatts. Group size and FRP cannot establish affected area, incident status or danger to a property.

![Observation groups using fictional data](activity.png)

**Smoke** compares recent heat observations with up to 24 forecast hours. Each coloured hour represents part of a run of at least two matching wind hours. The outlook assumes the heat persists and uses forecast wind at the monitoring location. It does not predict smoke arrival. Direct alert evaluation uses only the next six hours. The short alert window describes the first matching pair of hours. An amber map sector shows a direction, with a fixed illustrative extent. Its width and length carry no plume or spread information. Toggle **Estimated smoke direction** and **Wind at location** separately under Layers. The dashboard respects reduced-motion preferences.

![Wind alignment and PM2.5 using fictional data](smoke.png)

**Household readings** are optional. Choose a PM2.5 sensor under the place settings. Readings must be numeric, reported within 30 minutes and expressed in µg/m³ or mg/m³. Values are converted to µg/m³. A change of at least 3 µg/m³ over available samples spanning 10–60 minutes gives a rising or falling trend. The household threshold is independent of the regional one. Enable **Require elevated household PM2.5** to make a current elevated reading an additional condition for possible smoke alerts. A missing required measurement makes the estimate unknown. Particle readings alone cannot identify the source. Choose a suitable outdoor sensor for outdoor conditions.

### Historical playback

Choose **History** or select a range in the playback panel. Pick from one hour to 90 days within your retention setting. The bars count visible observations inside the active radius in 48 equal intervals. Drag the slider or step one interval at a time. Play at 1×, 2×, 4× or 8×. Use Earlier pass or Later pass to jump to the adjacent nearby observation time. Loop starts the range again after the last frame. In History, CSV and GeoJSON export the selected time range within the current radius for visible instruments, including observation coordinates and UTC times. Keep downloads private. Higher speeds shorten the time between frames and keep every observation window. A frame covers one twenty-fourth of the selected range with a minimum of one hour. Time labels use SAST.

![Seven-day playback with simulated retrieval history](history.png)

The retrieval strip records local provider checks. Grey includes periods before installation. Importing a seven-day file does not reconstruct past service health. Green means the file was checked successfully, regardless of whether a satellite passed overhead. Orange indicates a failed or delayed check. No continuous coverage is implied.

Replay hides current forecasts and the amber direction layer. The archived arrow and Saved conditions panel use only the preceding hourly sample, up to one hour old. A gap means no suitable local sample was recorded. Scrubbing cannot generate alert events. Live monitoring continues in the backend while you view history. Select **Go live** to restore the current map. The rolling files can change and the oldest observations expire. Row limits can shorten the available range. The dashboard indicates truncation.

### Wind-aware smoke

For example, heat observed west of a location may align with a wind **from** the west. A wind from the east would fail that test.

The estimate requires all of the following.

1. An eligible, unmuted satellite observation no older than six hours inside the monitoring radius, between 0.5 and 25 km away.
2. Forecast wind at the saved location of at least 5 km/h for two consecutive hourly slots within the current six-hour outlook.
3. In both slots, a forecast wind-from direction within 30° of the observation bearing.
4. If the extra PM2.5 condition is enabled, a qualifying regional value in both slots.

**Why this alert?** shows the evidence and links to the observation. The reported window describes aligned winds. It cannot establish plume height, route, arrival or local exposure. Terrain and changing winds matter. The model uses a single forecast point. PM2.5 on the roughly 45 km CAMS grid can also reflect other sources. A low forecast or lack of a match cannot establish clean air.

## Notifications and automation

![Alert preferences and simulation using sample data](alerts.png)

Register your phone through the Home Assistant Companion App and allow notifications. The place form lists registered mobile app notification services. If your phone is missing, verify that its notification action is present in Home Assistant and reopen Configure. Administrators can use **Alerts → Send test** once a minute. The test goes to the configured targets even during quiet hours.

| Visual trigger | When it fires |
| --- | --- |
| New nearby heat detection | New eligible pixels are grouped once per location, with the nearest reading in the message. Observations over six hours old do not trigger this event. |
| Possible smoke nearby | An eligible wind alignment begins after a known non-match. |
| Regional PM2.5 elevated | The six-hour peak reaches the threshold. The alert re-arms below 90% of the threshold. |
| Provider delayed | Another enabled source enters a failed or delayed state. |
| New heat inside property | A fresh eligible observation falls inside the saved polygon. |
| New heat in a closer zone | A fresh eligible observation falls within a configured ring. |
| Personal fire weather thresholds met | The remaining forecast today changes from no match to a match. |
| Indoor PM2.5 elevated | A fresh indoor sensor reading crosses its threshold. |
| Morning briefing ready | The daily briefing is due and quiet hours allow it. |
| Phone alert acknowledged | A valid acknowledgement arrives before token expiry. |
| Alert acknowledgement overdue | A configured, eligible reminder becomes due. |
| Provider restored | A delayed source becomes available at this place. |
| Household PM2.5 elevated | The measured value reaches the household threshold after a lower baseline. Rearms below 90%. |
| Closer heat observation | A new eligible pixel is over 100 metres closer than the previous nearest eligible pixel. |
| Repeated heat observations | A group gains a repeat reading with a fresh eligible detection. |
| Forecast wind shifts towards location | A new potential smoke match starts later while the current wind direction is outside the alignment angle. |
| Possible smoke window begins | A previously forecast window starts with current supporting evidence. |

The integration adds per-place sensors for observation count over six hours, groups over 24 hours, nearest observation age and receipt delay, peak FRP, last satellite check, remaining forecast coverage, wind alignment time and duration, and household trend when configured. Receipt delay includes polling and initial history import. Binary sensors expose nearby heat, degraded coverage, smoke alignment, aligned wind and elevated household particles where supported.

**Phone buttons** open the configured dashboard, acknowledge a notification or snooze direct pushes for that place for a configurable duration, initially 30 minutes. Enter a relative dashboard path such as `/lovelace/fire` under **Data providers**. Acknowledge and Snooze share a one-use action valid for an hour on each phone. Snooze affects all phones for that place. Automations continue. Service acceptance does not prove handset receipt. Test each device in the Companion App.

Create a visual automation using **Settings → Automations & scenes → Create automation → Add trigger**. Find Fire Watch ZA and choose a trigger. Enter a saved location name to narrow the trigger or leave it blank. Update the filter after renaming a place. Choose any Home Assistant action and save. Quiet hours apply to direct phone delivery only. Add a time condition to a separate automation if desired. Avoid using both a direct push and an automation for the same message.

The **Alerts** panel keeps the latest 200 trigger, delivery and response records across places and restarts, including those without phone delivery. Leave phone selections empty and do not attach outgoing automations to observe matches silently. The preview estimates detection messages from retained acquisition times, current mutes, radius, confidence, cooldown and quiet hours. It cannot reconstruct when an observation arrived or the forecast that was available then.

The first sync establishes a silent baseline. After a source recovers, a previously unseen observation can trigger an alert if the satellite recorded it after the last successful check and within the past six hours. Older observations are retained for history. When smoke alignment or elevated PM2.5 returns during cooldown, Fire Watch checks again at the first scheduled evaluation after cooldown. It sends a single alert if current data still meets the criteria.

A quiet-period digest combines still-relevant event categories on the first check after quiet hours. The integration stores cooldowns and observation identities locally across restarts. Each place is independent, so overlapping radii may alert the same phone for different places. A failed push is recorded as an error without automatic repeated delivery.

An administrator can select a current observation and **Mute 1 km area for 24h**. This affects possible smoke and heat detection alerts for one saved place. A genuine new heat source within the area can also be muted. Markers, regional PM2.5 and source health remain visible. Use **Clear all mutes** to restore matching early. Up to 20 recent mutes are kept per place.

## Providers, privacy and troubleshooting

- The initial history import uses three regional NASA files. Subsequent checks use recent files and conditional requests when available. Forecast requests batch saved locations and request enough hours to cover the polling interval plus a day. The Sources panel shows when the forecast runs out. A missing or expired grid cell affects that place. A failed HTTP request affects the batch. The per-place Sources panel includes local check counts across the whole batch for up to seven days. Default intervals are 60 minutes for NASA, 180 for weather and 720 for air quality. Configure up to four times these intervals. The local scheduler checks every five minutes, with jitter, cache directives and retry delays. **Check due** honours all cooldowns.
- **Sources** shows last attempt, validation, publication when available, next eligible time and persisted local call counters. An HTTP error immediately degrades the affected provider. Two missed intervals also make a source unavailable. The NASA publication-age check uses the greater of four hours or two intervals. A successful contact never establishes a recent local overpass. Failed sources are excluded from fresh alert decisions, while cached observations can remain visible with a warning.
- **Missing card** — restart after installing, refresh the frontend, clear the Companion App frontend cache if necessary, then search the card picker. A blank chart while sources are pending is expected. A disabled forecast source makes forecast-dependent controls unavailable.
- **Missing map detail** — national terrain is local. Extra local detail is bundled for the Cape Town region. Enable street tiles for street-level context elsewhere. The tile host learns the visible area and IP. GWIS receives a fixed national extent and date. A blank or failed forecast layer has no risk meaning. Use the official SAWS link to check the national fire danger index.
- **Privacy** — the card reads saved pins and Home coordinates through an authenticated connection. Limit dashboard and sensor access appropriately. Notification destinations stay on the server. Treat the local Home Assistant configuration, backups and notification history as private. Removing the integration deletes its local store. Home Assistant Recorder and backups have their own retention settings.

## Phone layout

<img src="mobile.png" alt="Fire Watch ZA in a narrow dashboard with fictional conditions" width="380">

Screenshots use fictional observations and forecasts. See [source details](SOURCES.md) for live provider checks and usage conditions.
