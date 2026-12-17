# Fire Watch ZA · User manual

**Version 0.2.0** · [Overview](../README.md) · [Source checks and limitations](SOURCES.md)

Fire Watch ZA displays observed heat, forecast weather and possible smoke near places you choose. It cannot dispatch help or verify a fire is out. Follow local authorities. Never wait for an alert from this integration before responding to an emergency.

## Installation

Use Home Assistant Core **2026.12.0 or newer**. The visual trigger implementation targets the December 2026 API. No YAML, cloud account or provider key is needed.

### From the local ZIP

1. Extract `ha-fire-watch-za-0.2.0.zip`. Copy the entire `custom_components/ha_fire_watch_za` directory into your Home Assistant configuration directory under `custom_components`. The manifest should be at `/config/custom_components/ha_fire_watch_za/manifest.json` on Home Assistant OS.
2. Restart Home Assistant. Open **Settings → Devices & services → Add integration** and search for **Fire Watch ZA**.
3. Choose the pin and preferences below. Reload the browser or Companion App after setup so it loads the bundled dashboard module.
4. Edit your dashboard and select **Add card → Fire Watch ZA**. Give the card a full-width section for the map and reading panels to appear side by side. Smaller sections stack automatically.

### Through HACS

Use [Add to HACS](https://my.home-assistant.io/redirect/hacs_repository/?owner=skstussy&repository=ha-fire-watch-za&category=integration) or open **HACS → Custom repositories** and add `https://github.com/skstussy/ha-fire-watch-za` as an **Integration**. Download Fire Watch ZA, restart Home Assistant and continue from step 2. Use one installation method at a time. The dashboard card is bundled and loads automatically.

## Upgrading from v0.1.1

Install the update, restart Home Assistant and refresh the dashboard. Existing configuration, cooldowns, mutes and stored observations carry over. Previously saved rows without fire radiative power (FRP) show a dash until refreshed. If extended history was on, the default remains seven days. If off, only the last day is kept.

In **Configure → Data providers**, choose 7, 14 or 30 days with extended playback enabled. The initial satellite import covers up to seven days. Additional days accumulate on this installation. The 75,000-row limit can shorten the visible period. Reducing retention discards older entries. The integration saves at most one local sample per hour per place for historical wind and PM2.5. Review storage and backup privacy before enabling longer retention.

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

**Activity** groups available observations from the last day around an anchor pixel within two kilometres and no more than 12 hours since the previous match. Repeated means observations at least 30 minutes apart. Groups may merge unrelated sources or split the same event. IDs can change when the oldest row expires. The list shows the nearest 100 groups and up to 12 recent observation times per group. Select **Show on map** to inspect the nearest member. FRP is the largest reported pixel value in megawatts. Group size and FRP cannot establish affected area, incident status or danger to a property.

![Observation groups using fictional data](activity.png)

**Smoke** compares recent heat observations with up to 24 forecast hours. Each coloured hour represents part of a run of at least two matching wind hours. The outlook assumes the heat persists and uses forecast wind at the monitoring location. It does not predict smoke arrival. Direct alert evaluation uses only the next six hours. The short alert window describes the first matching pair of hours. An amber map sector shows a direction, with a fixed illustrative extent. Its width and length carry no plume or spread information. Toggle **Estimated smoke direction** and **Wind at location** separately under Layers. The dashboard respects reduced-motion preferences.

![Wind alignment and PM2.5 using fictional data](smoke.png)

**Household readings** are optional. Choose a PM2.5 sensor under the place settings. Readings must be numeric, reported within 30 minutes and expressed in µg/m³ or mg/m³. Values are converted to µg/m³. A change of at least 3 µg/m³ over available samples spanning 10–60 minutes gives a rising or falling trend. The household threshold is independent of the regional one. Enable **Require elevated household PM2.5** to make a current elevated reading an additional condition for possible smoke alerts. A missing required measurement makes the estimate unknown. Particle readings alone cannot identify the source. Choose a suitable outdoor sensor for outdoor conditions.

### Historical playback

Choose **History** or select a range in the playback panel. Pick 24 hours, 48 hours, seven days, 14 days or 30 days within your retention setting. The bars count visible observations inside the active radius in 48 equal intervals. Drag the slider or step one interval at a time. Play at 1×, 2×, 4× or 8×. Use Earlier pass or Later pass to jump to the adjacent nearby observation time. Loop starts the range again after the last frame. In History, CSV and GeoJSON export the selected time range within the current radius for visible instruments, including observation coordinates and UTC times. Keep downloads private. Higher speeds shorten the time between frames and keep every observation window. Each frame shows the preceding one, two, seven, 14 or 30 hours respectively. Time labels use SAST.

![Seven-day playback with simulated retrieval history](history.png)

The retrieval strip records local provider checks. Grey includes periods before installation. Importing a seven-day file does not reconstruct past service health. Green means the file was checked successfully, regardless of whether a satellite passed overhead. Orange indicates a failed or delayed check. No continuous coverage is implied.

Replay hides current forecasts and the amber direction layer. The archived arrow and Saved conditions panel use only the preceding hourly sample, up to one hour old. A gap means no suitable local sample was recorded. Scrubbing cannot generate alert events. Live monitoring continues in the backend while you view history. Select **Go live** to restore the current map. The rolling files can change and the oldest observations expire. A 75,000-row cap limits storage on busy weeks. The dashboard indicates truncation.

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
| Provider restored | A delayed source becomes available at this place. |
| Household PM2.5 elevated | The measured value reaches the household threshold after a lower baseline. Rearms below 90%. |
| Closer heat observation | A new eligible pixel is over 100 metres closer than the previous nearest eligible pixel. |
| Repeated heat observations | A group gains a repeat reading with a fresh eligible detection. |
| Forecast wind shifts towards location | A new potential smoke match starts later while the current wind direction is outside the alignment angle. |
| Possible smoke window begins | A previously forecast window starts with current supporting evidence. |

The integration adds per-place sensors for observation count over six hours, groups over 24 hours, nearest observation age and receipt delay, peak FRP, last satellite check, remaining forecast coverage, wind alignment time and duration, and household trend when configured. Receipt delay includes polling and initial history import. Binary sensors expose nearby heat, degraded coverage, smoke alignment, aligned wind and elevated household particles where supported.

**Phone buttons** open the configured dashboard, acknowledge a notification or snooze direct pushes for that place for 30 minutes. Enter a relative dashboard path such as `/lovelace/fire` under **Data providers**. Acknowledge and Snooze share a one-use action valid for an hour across the targeted phones. Snooze affects all phones for that place. Automations continue. Service acceptance does not prove handset receipt. Test each device in the Companion App.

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
