# Fire Watch ZA · Source assessment

**Checked 17 December 2026, South Africa.** These are feasibility checks for a proposed Home Assistant integration. The samples test access, field availability and geographic reach. They cannot establish continuous availability, incident accuracy or an alert delivery time. No account, API key or household coordinate was used in the checks.

## Satellite observations

**Recommend NASA FIRMS regional files for the default service.** The [active fire catalogue](https://firms.modaps.eosdis.nasa.gov/content/active_fire/) offers regional files for 24 hours, 48 hours and seven days. All six links below returned CSV data over HTTPS without authentication. A server may label a CSV as binary. Validate the header, required fields, dates and bounds before replacing cached observations.

| Instrument | Typical pixel | Recent | Playback | Regional rows in seven-day file |
| --- | --- | --- | --- | ---: |
| VIIRS NOAA-20 | 375 m | [24 h](https://firms.modaps.eosdis.nasa.gov/data/active_fire/noaa-20-viirs-c2/csv/J1_VIIRS_C2_Southern_Africa_24h.csv) | [7 d](https://firms.modaps.eosdis.nasa.gov/data/active_fire/noaa-20-viirs-c2/csv/J1_VIIRS_C2_Southern_Africa_7d.csv) | 14,051 |
| VIIRS NOAA-21 | 375 m | [24 h](https://firms.modaps.eosdis.nasa.gov/data/active_fire/noaa-21-viirs-c2/csv/J2_VIIRS_C2_Southern_Africa_24h.csv) | [7 d](https://firms.modaps.eosdis.nasa.gov/data/active_fire/noaa-21-viirs-c2/csv/J2_VIIRS_C2_Southern_Africa_7d.csv) | 12,935 |
| MODIS | 1 km | [24 h](https://firms.modaps.eosdis.nasa.gov/data/active_fire/modis-c6.1/csv/MODIS_C6_1_Southern_Africa_24h.csv) | [7 d](https://firms.modaps.eosdis.nasa.gov/data/active_fire/modis-c6.1/csv/MODIS_C6_1_Southern_Africa_7d.csv) | 1,420 |

**Coverage check.** The three rolling files totalled 2,363,859 bytes at the time of testing. For a mainland sample, I filtered pixel centres to 16–33.1° E and 22–35° S, then tested membership in each province polygon, excluding holes. Of 28,406 Southern African rows, 9,770 fell inside those boundaries. Counts include repeat passes and neighbouring pixels. These are historical observations, **never counts of fires**. The links roll forward and the next sample will differ.

| Province | NOAA-20 | NOAA-21 | MODIS | Observations |
| --- | ---: | ---: | ---: | ---: |
| Eastern Cape | 309 | 267 | 27 | 603 |
| Free State | 58 | 55 | 6 | 119 |
| Gauteng | 62 | 49 | 0 | 111 |
| KwaZulu-Natal | 140 | 128 | 16 | 284 |
| Limpopo | 271 | 272 | 27 | 570 |
| Mpumalanga | 724 | 737 | 45 | 1,506 |
| North West | 291 | 301 | 31 | 623 |
| Northern Cape | 91 | 120 | 16 | 227 |
| Western Cape | 3,200 | 2,113 | 414 | 5,727 |
| **Total** | **5,146** | **4,042** | **582** | **9,770** |

The [geoBoundaries ZAF ADM1 metadata](https://www.geoboundaries.org/api/current/gbOpen/ZAF/ADM1/) identified nine units, dataset ZAF-ADM1-76434192, representing 2020. [Simplified geometry used for the check](https://www.geoboundaries.org/data/snapshots/1c423398df24ddf6e730b116567d2181c9782778d0459c3f3b76ca2f9f12b6bc/gbOpen/ZAF/ADM1/geoBoundaries-ZAF-ADM1_simplified.geojson). Credit OCHA ROSEA and the South African Municipal Demarcation Board via geoBoundaries under [CC BY 3.0 IGO](https://creativecommons.org/licenses/by/3.0/igo/). Record geometry and label changes. Correct the source label “Nothern Cape” for display. Simplification can change edge assignments. Use geographic distance for radius alerts, including across borders, even where the province is uncertain.

**Interpretation.** Combine acquisition date and zero-padded time as UTC. Keep sensor, platform, version, confidence and first receipt time. Some rows in the nominal 24-hour samples were older than 24 hours. Filter on acquisition time. VIIRS reports low, nominal or high, while MODIS reports a numeric score. [NASA explains why confidence differs by instrument](https://forum.earthdata.nasa.gov/viewtopic.php?t=5182). It measures pixel detection quality. It cannot establish the probability of a wildfire, its cause, its perimeter or its impact on a building.

Allow for hours of [global processing latency](https://www.earthdata.nasa.gov/s3fs-public/2023-03/FIRMS_OnePager_2022_Prnt-Web.pdf) after an overpass, plus the wait for an overpass and local polling. Clouds, small fires and gaps between passes can hide activity. Agriculture and industrial heat can produce detections. Follow the [FIRMS safety notice](https://firms.modaps.eosdis.nasa.gov/map2/) and [NASA open data and citation guidance](https://forum.earthdata.nasa.gov/viewtopic.php?t=5184). Credit NASA FIRMS, LANCE and the underlying products, link the disclaimer and describe filtering. No guaranteed service level or regional download quota was verified.

**Optional later.** The [area API](https://firms.modaps.eosdis.nasa.gov/api/area/) requires a [free MAP_KEY](https://firms.modaps.eosdis.nasa.gov/api/map_key/), with 5,000 transactions per ten minutes. A query can cost multiple transactions. Consider it only for smaller transfers. Never embed a shared key. Exclude Suomi NPP from live polling because [NASA lists its final date as 2 November 2026](https://firms.modaps.eosdis.nasa.gov/download/).

### Fire radiative power in v0.2.0

The public Southern Africa 24-hour NOAA-20, NOAA-21 and MODIS CSV feeds above each returned a numeric `frp` column during release checks. The integration reads fire radiative power in megawatts from the CSV without rescaling. It leaves missing, non-finite, negative and unparseable values unknown. Older stored observations can have no FRP field. For a group or location the display uses the highest reported individual value. It does not sum repeated observations or translate FRP into severity, burned area or risk to a building.

## Weather, PM2.5 and smoke

**Recommend opt-in Open-Meteo for personal use.** These [weather](https://api.open-meteo.com/v1/forecast?hourly=temperature_2m,relative_humidity_2m,wind_speed_10m,wind_direction_10m,wind_gusts_10m,rain,precipitation&latitude=-33.92,-33.96,-29.86,-29.12,-28.74,-26.2,-25.86,-25.47,-23.90&longitude=18.42,25.60,31.02,26.22,24.77,28.05,25.64,30.98,29.45&forecast_days=2&timezone=Africa%2FJohannesburg) and [air quality](https://air-quality-api.open-meteo.com/v1/air-quality?hourly=pm2_5&domains=cams_global&latitude=-33.92,-33.96,-29.86,-29.12,-28.74,-26.2,-25.86,-25.47,-23.90&longitude=18.42,25.60,31.02,26.22,24.77,28.05,25.64,30.98,29.45&forecast_days=2&timezone=Africa%2FJohannesburg) requests each returned 48 hourly slots for Cape Town, Gqeberha, Durban, Bloemfontein, Kimberley, Johannesburg, Mahikeng, Mbombela and Polokwane. These are two calendar days in SAST. Use forecast hours for a rolling forecast.

- [Weather fields](https://open-meteo.com/en/docs) include temperature, relative humidity, wind speed and direction at 10 m, gusts, rain and precipitation. Keep rain separate from total precipitation. These are model estimates.
- [CAMS global via Open-Meteo](https://open-meteo.com/en/docs/air-quality-api) supplies regional PM2.5 in µg/m³. The underlying grid is roughly 45 km with three-hour steps and twelve-hour updates. Hourly output does not add independent hourly observations. No dedicated surface wildfire smoke concentration field was verified here.
- Wind, terrain and plume height complicate [smoke transport](https://www.weather.gov/media/abq/Aviation/SAWSX/AvoidingWildfires%26Smoke.pdf). PM2.5 has many sources. Show **possible smoke** and **forecast fine particles** as separate signals. A wind alignment cannot verify smoke, predict arrival or establish that fire is spreading. A low grid forecast cannot rule out local smoke.
- The [free service terms](https://open-meteo.com/en/terms) cover personal home automation and voluntary donations. They exclude commercial service use. Stay below 600 calls/minute, 5,000/hour and 10,000/day, and respect the [monthly allowance and weighted counting](https://open-meteo.com/en/pricing). Data use is [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Display Open-Meteo and CAMS attribution, link the licence and identify derived estimates. Keep satellite functions available with forecasts disabled.

## v0.3.0 verification

The [Open-Meteo weather API](https://open-meteo.com/en/docs) returned 265 hourly records for a South African sample with 168 past and 97 forecast hours. The integration uses those model values for local weather thresholds and rolling rain history. There is no derivation of a SAWS or ECMWF index from local thresholds or map colours.

The [WMO-listed SAWS index](https://alertingauthority.wmo.int/authorities.php?recId=152) responded with 931 RSS items in the release check. No title matched the fire search terms. This count cannot establish the presence or absence of actual warnings. The integration only checks index shape and publication dates when an administrator requests it. It never follows CAP item links or sends official alerts. Enabling public fire bulletins requires eligible samples, reuse verification, issuer matching, geographic checks, expiry handling and linked updates and cancellations.

[GWIS](https://gwis.jrc.ec.europa.eu/about-gwis/technical-background/fire-danger-forecast) provides forecasts on several days. The optional WMS layer requests one chosen date and shows the provider legend. The South African [official danger index](https://www.weathersa.co.za/forecast/FireIndex) remains separate.

## Fire danger and official warnings

| Source | Evidence and limits | Recommendation |
| --- | --- | --- |
| [SAWS Fire Danger Index](https://www.weathersa.co.za/forecast/FireIndex) | National maps for today, tomorrow and day three. A documented, reusable numeric point service was not established. | Link directly. Preserve SAWS terminology. Do not scrape map colours. |
| [SAWS warning feed](https://caps.weathersa.co.za/Home/RssFeed) listed by [WMO](https://alertingauthority.wmo.int/authorities.php?recId=152) | HTTPS RSS returned 931 items. No fire title was found. The channel said public domain, but a linked thunderstorm CAP message carried restricted scope. The linked XML was accessible over HTTPS. | Treat RSS discovery and CAP reuse separately. Require an actual public fire example, permission for the intended use, valid geography, issue and expiry times, update and cancellation handling. Suppress restricted items. Empty results say nothing about danger. |
| [GWIS forecast](https://gwis.jrc.ec.europa.eu/about-gwis/technical-background/fire-danger-forecast) via Copernicus/EFFIS | [WMS capabilities](https://maps.effis.emergency.copernicus.eu/gwis?service=WMS&request=GetCapabilities) advertised global ECMWF FWI with point querying disabled. A [dated South African request](https://maps.effis.emergency.copernicus.eu/gwis?service=WMS&version=1.1.1&request=GetMap&layers=ecmwf.fwi&styles=&srs=EPSG:4326&bbox=16,-35,33,-22&width=320&height=240&format=image/png&transparent=true&time=2026-12-18) returned a PNG and a one-hour cache lifetime. The default date was several days ahead. | Use GWIS for global coverage, with explicit forecast date and native legend. Check the [GWIS licence](https://gwis.jrc.ec.europa.eu/about-gwis/data-license) and layer-specific credits before bundling. EU-owned material generally permits CC BY 4.0 reuse with changes indicated. Third-party exceptions apply. Never equate global FWI classes with official SAWS levels. |
| [Copernicus Early Warning Data Store](https://ewds.climate.copernicus.eu/) | [Historical fire danger](https://ewds.climate.copernicus.eu/datasets/cems-fire-historical-v1?tab=overview) and [seasonal outlooks](https://ewds.climate.copernicus.eu/datasets/cems-fire-seasonal?tab=overview) serve different time scales. | Useful for evaluation. No dependency on bulk downloads for household monitoring. |
| [National fire danger rating method](https://nda.gov.za/phocadownloadpap/Acts/National%20Fire%20Danger%20Rating%20system.pdf) | Temperature and humidity alone omit the wind and antecedent rainfall corrections. | Evaluate a separately labelled local estimate only after validating the full method, input history and test cases. Withhold numeric alerts until validated. |

## Local fire information and emergency services

- **CSIR AFIS Southern Africa.** The [viewer and API information](https://www.afis.co.za/afisapi/) describe delayed satellite data, registration for API access and separate archive arrangements. [AFIS data sources](https://viewer.afis.co.za/data/) overlap with NASA. A free viewer does not establish third-party polling rights. Offer a viewer link. Verify terms, quotas and credentials before adding a connector. A second view of the same pass cannot confirm a fire.
- **Municipal and provincial notices.** [Theewaterskloof's Grabouw update](https://twk.gov.za/advisory-update-on-grabouw-fires/) describes contained fires with residual burning. A [Western Cape provincial report](https://www.gov.za/news/media-statements/western-cape-environmental-affairs-coordinates-firefighting-response-multiple) covers several districts. These are credible sources for individual reports. No consistent nationwide incident ID, location, closure feed or blanket redistribution permission was verified. The [Cape Town service API](https://github.com/cityofcapetown/service-alerts-connector) returned only electricity and water/sanitation in the [current unplanned sample](https://service-alerts.cct-datascience.xyz/v1.3/service-alerts/current/unplanned). Do not interpret a service interruption as fire confirmation.
- **Directory.** [Western Cape Government](https://www.westerncape.gov.za/know-who-you-can-call-emergency) lists **112 from a mobile phone**. [eThekwini](https://www.durban.gov.za/page/public-safety-emergency-services) lists **031 361 0000** for the fire brigade. [Tshwane](https://www.tshwane.gov.za/?page_id=602) lists **107** locally for fire and disaster management. These are publication checks only. Use the [National Disaster Management Centre](https://www.ndmc.gov.za/Centres/ContactDetails), [North West PDMC](https://pdmc.nwpg.gov.za/?page_id=26) and [Eastern Cape PDMC](https://www.eccogta.gov.za/pdmc/) to locate authorities. Exclude named officials' personal details and administrative numbers from emergency dial buttons. Verify each jurisdiction separately and record its check date. No district-wide or national directory completeness claim.

## Mapping

Ship a local outline map for offline context. For optional street detail, follow [OpenStreetMap tile policy](https://operations.osmfoundation.org/policies/tiles/) and [attribution rules](https://www.openstreetmap.org/copyright). Show credit on the map, honour caching, preserve a valid referrer and load only visible tiles. No bulk/offline tile harvesting. Disable remote detail when the client cannot comply. Opening a map exposes the viewed area and IP to the tile host. Use [Google Maps URLs](https://developers.google.com/maps/documentation/urls/get-started) for user-initiated satellite close-ups without a Maps API key. Send only the selected observation coordinates. Imagery can predate the event.

## Packaged map assets and directory

The two local relief images are derived from [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/). Elevation sources include SRTM from NASA and USGS and GMTED2010 from USGS. See the [Tilezen attribution record](https://github.com/tilezen/joerd/blob/master/docs/attribution.md). The build applies original elevation colours and hill shading to the national and Cape Town extents. No OpenStreetMap street tiles are bundled. To reproduce, install Pillow and NumPy, then run `python tools/terrain.py` with curl available. Save the linked simplified geoBoundaries geometry to `.work/provinces.json` and run `python tools/geometry.py` for the more compact outline used at national zoom.

The optional GWIS layer requests ECMWF FWI for the current SAST calendar date only. The client reprojects the image by latitude into Web Mercator. Credit European Union, GWIS and ECMWF. The provider's own WMS legend accompanies the overlay. No numeric risk is estimated from map colours. A test for 17 December 2026 returned an 850 × 650 pixel image for the supplied geographic bounds and a six-class legend.

Additional local directory entries were checked against authority publications on 17 December 2026. These are municipal services with specific jurisdictions. No test calls were made.

| Province | Municipality or service | Published source |
| --- | --- | --- |
| Eastern Cape | Nelson Mandela Bay | [Municipal awareness brochure, p. 8](https://nelsonmandelabay.gov.za/DataRepository/Documents/awareness-brochure-english-template-2024_mMBpX.pdf#page=8) |
| Free State | Mangaung | [Municipal call centre listing](https://www.mangaung.co.za/2024/11/29/) |
| Gauteng | Tshwane | [Emergency service requests](https://www.tshwane.gov.za/?page_id=602) |
| KwaZulu-Natal | eThekwini | [Public safety and emergency services](https://www.durban.gov.za/page/public-safety-emergency-services) |
| Limpopo | Polokwane | [Municipal visitor guide, p. 55](https://www.polokwane.gov.za/wp-content/uploads/2023/07/Visitors-Guide.pdf#page=55) |
| Mpumalanga | Mbombela | [Municipal emergency numbers](https://www.mbombela.gov.za/) |
| Northern Cape | Sol Plaatje | [Municipal contact directory](https://www.solplaatje.org.za/wordpress/councillors-contact-information/) |
| North West | Rustenburg | [Customer care, option 3](https://www.rustenburg.gov.za/pages/customer_care.php) |
| Western Cape | Cape Town | [City emergency contacts](https://www.capetown.gov.za/general/contact-us/) |

## Meteosat evaluation · 18 December 2026 SAST

[EUMETSAT LSA SAF](https://lsa-saf.eumetsat.int/en/data/map-service/) describes quarter-hourly MSG fire radiative power. See the [LSA SAF access and attribution policy](https://lsa-saf.eumetsat.int/en/data/data-access/) for CC BY 4.0 terms. Product licensing alone does not guarantee service availability, polling capacity or alert suitability.

The standalone command `python tools/check_meteosat.py` makes one anonymous [GetCapabilities request](https://adaguc.lsasvcs.ipma.pt/adagucserver?dataset=MSG-FRP&service=WMS&version=1.1.1&request=GetCapabilities) without user coordinates. Both FRP and FRP_details advertised a southern edge of 26.67°S, short of the 35°S monitoring limit. At 22:20 UTC on 17 December the advertised end was 21:45 UTC, a 35-minute difference. Bounds may describe a particular product instance. This sample proves neither permanent geographic exclusion nor operational latency. Map imagery cannot confirm property hits.

No Meteosat layer, automatic requests or alerts ship. Reconsider only after confirming the domain, attribution, structured access and acceptable request frequency. Compare at least 14 days of availability, publication lag, cloud gaps and spatial agreement with FIRMS across all nine provinces. Keep matching observations from different sources distinct from independent incident confirmation.

## v0.5.0 provider review · 18 December 2026 SAST

**Open-Meteo.** A public Cape Town test location returned 901 hourly positions for the 13 requested [weather fields](https://open-meteo.com/en/docs) and 48 for [air quality](https://open-meteo.com/en/docs/air-quality-api). A position can be null. The longer weather query includes up to 720 past hours for rainfall and 181 current/future hours. Surface and elevated winds, boundary-layer height, 0–1 cm soil water and reference evapotranspiration describe model grid conditions. CAMS PM10, PM2.5, dust and aerosol optical depth have multiple possible sources. These fields use the existing optional batched provider requests. No extra per-hour polling or plume service is involved. Larger multi-variable queries can consume more quota. See [free non-commercial access limits](https://open-meteo.com/en/pricing).

**NASA FIRMS.** The optional footprint layer uses published scan and track lengths. See [NASA's explanation of pixel dimensions](https://forum.earthdata.nasa.gov/viewtopic.php?t=5157). Map rectangles are approximate, without scan rotation or ground perimeter information. A change in pixel fire radiative power can arise from sampling geometry, cloud or instrument differences. Multiple detections need not represent multiple fires.

**Meteosat Third Generation.** The [LSA-509 product](https://lsa-saf.eumetsat.int/en/data/products/fire-products/mtfrp/) is a demonstration product with a ten-minute interval and stated 45-minute timeliness. The [public directory](https://datalsasaf.lsasvcs.ipma.pt/PRODUCTS/MTG/MTFRPPixel/NATIVE/) advertised 1,999 of 2,016 expected slots from 3 to 16 December 2026 UTC. Daily counts in date order were 141, 144, 144, 144, 143, 144, 144, 144, 144, 137, 142, 141, 144 and 143. To inspect a single day's CSV listing use `python tools/check_meteosat.py --mtg 2026-12-16`. Each invocation reads one directory without credentials or property coordinates.

Anonymous HEAD requests for sample NetCDF and compressed CSV data returned HTTP 401. A directory listing cannot establish actual delivery, latency, cloud effects, geographic coverage or agreement with FIRMS. No authenticated files were retrieved. A nationwide comparison remains outstanding. The integration makes no Meteosat requests.

## v0.6.0 source and access review · 18 December 2026 SAST

The release adds local processing and no new scheduled provider requests. This review covers published access paths. It does not establish a service-level guarantee. No user addresses, private accounts or unverified incident reports were used.

| Source | Evidence and decision |
|---|---|
| [NASA FIRMS](https://firms.modaps.eosdis.nasa.gov/content/active_fire/) | Retain regional 24-hour and seven-day files. Pair distinct spacecraft using their recorded acquisition time and coordinates. A successful request is independent of an overpass, visibility or ground confirmation. |
| [AFIS Data API](https://afis.co.za/afisapi/) | The production data interface advertises active fires, MSG, VIIRS and archive CSVs. It requests sign-in and directs historical access enquiries to CSIR. Unattended use, redistribution permission and polling limits remain unverified. No account was created. |
| [SAWS via WMO](https://alertingauthority.wmo.int/authorities.php?recId=152) | Keep the existing user-initiated metadata check and official links. Publication of a fire danger warning and confirmation of a particular incident are different. Automated national warning ingestion still needs verified area codes, cancellation semantics, rights and coverage. |
| [EUMETSAT MTG](https://lsa-saf.eumetsat.int/en/data/products/fire-products/mtfrp/) | LSA-509 remains a demonstration product. The anonymous data probes and availability sample above are insufficient for production integration. Authenticated access remains a research path. |
| [CAMS via Open-Meteo](https://open-meteo.com/en/docs/air-quality-api) | Use the existing global forecast for particle and dust context. Carbon monoxide is available as a model variable but has multiple sources. No extra query or source attribution to an individual fire was introduced. |
| [GWIS](https://gwis.jrc.ec.europa.eu/about-gwis/technical-background/fire-danger-forecast) | Numerical fire-weather indices exist for different models. The current dated overlay remains optional. A stable licensed numerical interface and model identity need verifying before adding a point value. |
| [City of Cape Town](https://www.capetown.gov.za/departments/fire-and-rescue-service-department/) and [Western Cape disaster management](https://www.westerncape.gov.za/local-government/disaster-management-and-fire-and-rescue-services-overview) | These examples provide departmental and situation-report information. The review did not establish a reusable, uniquely identified active and resolved incident feed across all nine provinces. Manual official links remain separate from investigations. |

Phone updates can use [Companion App grouping and replacement](https://companion.home-assistant.io/docs/notifications/notifications-basic/) with an entry, property and case-specific identifier. A service response records acceptance or failure. Only an actual action event records an acknowledgement.

### Reproducible performance sample

On the development Windows computer, a deterministic set of 150,000 synthetic rows and 12 locations with 25 km radii returned 1,422 identical matches in identical order. A full scan took 364 ms, building the degree index took 61 ms and querying that index took 34 ms. These are single-run local measurements. Resource use on a Home Assistant appliance can differ. Run `python tools/benchmark.py` from the repository root for local measurements. The browser regression suite also exercises a 150,000-row timestamp sort, a virtualised list and separate offline playback.

## v0.7.0 · Provider review and validation plan

| Candidate | Access and next verification |
| --- | --- |
| [AFIS production API](https://www.afis.co.za/afisapi/) | The interface describes sign-in and separate historical access. Obtain unattended access terms, quota and redistribution rights before testing. Compare source instrument, timestamp and pixel position against FIRMS to avoid counting duplicate products as independent evidence. |
| [EUMETSAT LSA SAF MTG LSA-509](https://lsa-saf.eumetsat.int/en/data/products/fire-products/mtfrp/) | The product is still labelled demonstration. The catalogue lists 45-minute timeliness and CC BY 4.0 attribution. Licensing and download authorisation are separate. No authenticated sample was available for this release. A directory listing does not validate an observation. |
| [SAWS authority record](https://alertingauthority.wmo.int/authorities.php?recId=152) | Check issuer, scope, timestamps, area codes, supersession and cancellation on authorised samples before automating warnings. Warning cancellation says nothing about incident resolution. |
| [Copernicus GWIS forecasts](https://gwis.jrc.ec.europa.eu/about-gwis/technical-background/fire-danger-forecast) | Retain the optional dated map context. Check [reuse terms](https://gwis.jrc.ec.europa.eu/about-gwis/data-license) per layer. Compare valid time, missing cells and model changes before any numeric alert work. |
| [Western Cape emergency services update](https://www.westerncape.gov.za/local-government/article/western-cape-strengthens-summer-readiness-wildfire-heat-and-water-risks-increase) | A provincial notice gives local context. No reusable nationwide incident identifier and resolution feed was verified. Require an official issuer, explicit location and dated incident status with a stable update chain. Do not infer resolution from silence. |
| [Open-Meteo air quality](https://open-meteo.com/en/docs/air-quality-api) | Keep existing batched requests and cadence. The requested horizon now includes the next 48 hours and the scheduled refresh interval. Missing values remain unknown. [Free service terms](https://open-meteo.com/en/terms) apply. The corridor uses already authorised saved locations and does no additional polling. |

Before enabling a new satellite feed, collect authorised observations for at least 14 days and report sample count, acquisition-to-delivery median and 95th percentile, missing intervals, cloud gaps and cross-instrument matches separately for each province. Preserve raw timestamps, source identifiers, licence credits and unmatched rows. Reject stale or malformed data in replay tests. No candidate feed was enabled through this research.

**Local capacity test.** With 250,000 synthetic rows, 12 locations and 25 km radii, both algorithms found 2,418 matching observations in identical order. A single Windows run measured 469.1 ms for a full scan, 54.4 ms to build the index and 44.6 ms to query it. These timings depend on hardware. The default for longer retention remains 150,000. Browser tests cover a quarter-million timestamp pairs separately from rendering.

## v0.8.0 · Public source checks on 18 December 2026 UTC

These checks used public metadata only. No new experimental provider is enabled. Every existing background schedule remains unchanged.

| Source | Check and decision |
| --- | --- |
| [NASA FIRMS](https://firms.modaps.eosdis.nasa.gov/content/active_fire/) | The Southern Africa 24-hour HEAD requests for NOAA-20, NOAA-21 and MODIS returned HTTP 200 with modification times of 05:42:33, 05:45:32 and 05:47:28 UTC respectively. The recovery panel now reports publication age separately from request duration. Receipt lag includes provider and local polling delay. |
| [AFIS](https://www.afis.co.za/afisapi/) | The production interface still describes registration and separate historical access. No automation rights, quota or redistribution terms were assumed. No extra calls. |
| [LSA SAF MTG fire radiative power](https://lsa-saf.eumetsat.int/en/data/products/fire-products/mtfrp/) | The catalogue labels LSA-509 a demonstration product with EUMETSAT CC BY 4.0 terms. The public 17 December listing contained 144 of 144 expected ten-minute time slots. Reproduce the metadata check with `python tools/check_meteosat.py --mtg 2026-12-17`. No authentication, data file downloads or automatic polling. Listing completeness cannot verify coverage, detection accuracy or timeliness. |
| [SAWS via the WMO authority register](https://alertingauthority.wmo.int/authorities.php?recId=152) | The HTTPS RSS index returned 200 and contained 932 items at the check. This count is not a count of active warnings. Only the index structure was checked. Item links were not followed. Maintain the administrator-initiated metadata check. No automated CAP alert or cancellation inference. |
| [Copernicus GWIS](https://gwis.jrc.ec.europa.eu/about-gwis/technical-background/fire-danger-forecast) | Dated map context remains optional. The [historical numerical catalogue](https://ewds.climate.copernicus.eu/datasets/cems-fire-historical-v1?tab=overview) and [seasonal catalogue](https://ewds.climate.copernicus.eu/datasets/cems-fire-seasonal?tab=overview) have different validities from near-term warnings. A suitable keyless point feed with verified rights and update semantics remains unconfirmed. Check [layer rights](https://gwis.jrc.ec.europa.eu/about-gwis/data-license) individually. |
| [City of Cape Town Fire and Rescue](https://www.capetown.gov.za/departments/fire-and-rescue-service-department/) and [Western Cape Government](https://www.westerncape.gov.za/local-government/article/western-cape-strengthens-summer-readiness-wildfire-heat-and-water-risks-increase) | Local service pages and dated bulletins are useful human references. The checks did not establish a reusable nationwide incident feed with identifiers and explicit resolution updates. No scraping or automatic confirmation. |

### Processing benchmark

The seeded 500,000-row spatial test in `tools/benchmark.py` found 4,786 identical matches in identical order for twelve 25 km locations. One development Windows run measured 915.1 ms for a full scan, 110.4 ms to build the index and 92.0 ms for indexed queries. The offline browser tests separately sort 500,000 timestamp pairs. These are synthetic processing checks. They do not establish continuous recording capacity on a Home Assistant appliance. Existing retention and storage defaults remain unchanged.


## Municipal reference layer and provider review for v0.9.0

The offline municipal explorer uses [geoBoundaries gbOpen ZAF ADM3](https://www.geoboundaries.org/api/current/gbOpen/ZAF/ADM3/), boundary ID ZAF-ADM3-15628383. The 213 features represent **2020**. Source credit goes to OCHA ROSEA and the South African Municipal Demarcation Board, via [HDX](https://data.humdata.org/dataset/south-africa-admin-level-1-boundaries) and geoBoundaries. These polygons remain subject to [CC BY 3.0 IGO](https://creativecommons.org/licenses/by/3.0/igo/). No endorsement is implied. The code licence does not replace these terms.

To reproduce, download the [simplified snapshot](https://www.geoboundaries.org/data/snapshots/1c423398df24ddf6e730b116567d2181c9782778d0459c3f3b76ca2f9f12b6bc/gbOpen/ZAF/ADM3/geoBoundaries-ZAF-ADM3_simplified.geojson) and run `python tools/municipal.py path-to-file.geojson`. The generator checks the source digest, simplifies rings with 0.004 degree tolerance, rounds to four decimals, removes degenerate rings and exports outlines and names. Border assignments can be approximate, omitted or ambiguous. Local seasonal counts use loaded satellite pixels. They cannot establish legal jurisdiction or a municipal fire count.

- [NASA FIRMS](https://firms.modaps.eosdis.nasa.gov/content/active_fire/) remains the acquisition source. The timing table measures detection intervals at this property. Sampling, clouds and heat occurrence all influence intervals. They cannot predict an orbit or guarantee the next observation. No additional orbit requests are made.
- Existing [Open-Meteo terms](https://open-meteo.com/en/terms) apply to the free non-commercial service. The [air-quality forecast](https://open-meteo.com/en/docs/air-quality-api) uses CAMS. Verification compares forecasts against a household sensor and does not identify particle sources.
- The [AFIS interface](https://www.afis.co.za/afisapi/) still requires login. [LSA-509](https://lsa-saf.eumetsat.int/en/data/products/fire-products/mtfrp/) stays disabled. [SAWS](https://alertingauthority.wmo.int/authorities.php?recId=152) remains the warning authority. [GWIS](https://gwis.jrc.ec.europa.eu/about-gwis/data-license) remains optional map context. No municipal notices, incident statuses or resolution updates are generated from this map.
- Notification replacement uses [Home Assistant Companion grouping and tags](https://companion.home-assistant.io/docs/notifications/notifications-basic/). Actual presentation depends on device and app settings.

### One million synthetic rows

The local benchmark in `tools/benchmark.py` compared twelve locations with 25 km radii. Both paths returned the same 9,596 matches in the same order. A Windows run measured 1,920 ms for a full scan, 220 ms to build the index and 185 ms for indexed queries. This exercises search only. Retention limits are unchanged.

## Historical map context

The optional [ESA WorldCover data](https://esa-worldcover.org/en/data-access) are available under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). © ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2020, 2021) processed by ESA WorldCover consortium. The dashboard scales and blends requested images over its base map.

The [Terrascope MapProxy service](https://docs.terrascope.be/Developers/WebServices/OGC/MapProxy.html) serves one EPSG:3857 WMS image per deliberate request. Public checks for the 2021 land cover and both 2020 and 2021 true-colour layers returned PNG images and allowed cross-origin browser access. This confirms a sample request only. No image is distributed in the integration. Images stay in the current view until cleared or the property changes. The external server receives the requested bounds and browser network address. No tiling, prefetching or scheduled refresh is used for this feature. Annual composites mix dates and conditions. Do not read a visual difference as evidence of a fire or its effects.

## Provider review for v1.0.0

- [NASA FIRMS](https://firms.modaps.eosdis.nasa.gov/content/active_fire/) remains the heat source. VIIRS and MODIS observe different footprints. Delays, cloud cover, overpass timing and industrial heat limit interpretation.
- [Open-Meteo air quality](https://open-meteo.com/en/docs/air-quality-api) provides regional CAMS model context subject to [free non-commercial terms](https://open-meteo.com/en/terms). A local particle reading cannot attribute pollution to a specific fire.
- [AFIS](https://www.afis.co.za/afisapi/) requires access. The [LSA-509 product](https://lsa-saf.eumetsat.int/en/data/products/fire-products/mtfrp/) review used public metadata only. Meteosat ingestion remains disabled. [GWIS terms](https://gwis.jrc.ec.europa.eu/about-gwis/data-license) still apply to optional map context.
- [SAWS](https://alertingauthority.wmo.int/authorities.php?recId=152) is the warning authority. No verified national source for machine-readable municipal incident status, resolution or emergency facility locations was established. Existing official links remain for direct checks. A household acknowledgement has no official meaning.

## Release workload

On one Windows development machine, the deterministic 2,000,000-row search benchmark returned identical results for the scan and index across 20 places and 32,929 matches. The scan took 6.04 s, index build 0.44 s and indexed queries 0.89 s. This synthetic benchmark does not change retention limits. Run `python tools/benchmark.py` to reproduce.

`python tools/endurance.py` advanced a seven-day synthetic clock through 2,016 five-minute ticks, 40,320 property evaluations, six simulated restarts and 14 interrupted ticks. Elapsed time was 254 s. The in-memory workload excludes a real week of uptime, live provider availability and physical handset delivery. Browser tests use fictional data.

## Provider assessment for v1.1.0

The review used public documentation and public metadata. No authenticated samples, third-party keys or new automatic provider requests were introduced.

| Source | Decision and limitations |
|---|---|
| [NASA FIRMS](https://firms.modaps.eosdis.nasa.gov/content/active_fire/) | Retain existing NOAA-20, NOAA-21 and MODIS ingestion. The public near-real-time catalogue distinguishes 375 m VIIRS and 1 km MODIS. Archive and standard products can differ from what was available in real time. A download listing alone does not establish compatible South African coverage for another sensor. |
| [AFIS Data API](https://www.afis.co.za/afisapi/) | Keep disabled pending authorised access and clear redistribution terms. |
| [SAWS authority record](https://alertingauthority.wmo.int/authorities.php?recId=152) | Refer to the warning authority. A local trigger and personal verification remain independent of government warnings. |
| [GWIS licence](https://gwis.jrc.ec.europa.eu/about-gwis/data-license) and [ESA WorldCover](https://esa-worldcover.org/en/data-access) | Retain optional map context with existing credits. No programmatic claim about land damage or incident status. Third-party layers can have additional rights. |
| [Open-Meteo](https://open-meteo.com/en/docs) and [CAMS regional particles](https://open-meteo.com/en/docs/air-quality-api) | Compare forecasts with local readings, reusing hourly wind profiles and PM2.5. Coverage and accuracy vary by location and lead. The [free API terms](https://open-meteo.com/en/terms) apply to non-commercial use. |
| [Western Cape Disaster Management](https://www.westerncape.gov.za/local-government/disaster-management-and-fire-rescue-services) and [City of Cape Town reporting](https://www.capetown.gov.za/city-connect/report/report-an-emergency/report-fires-flooding-or-rockfalls/) | Human-facing authority references. This review established no reusable nationwide incident and resolution feed. The integration does not scrape reports or infer official status. |
| [EUMETSAT LSA SAF MTG FRP](https://lsa-saf.eumetsat.int/en/data/products/fire-products/mtfrp/) | Metadata review only. The published product licence and demonstration status are separate from operational access and validation. MTG remains disabled. |

### Development measurements

- The accelerated integration workload in `tools/endurance.py` simulated 14 days with 20 locations. It completed 4,032 five-minute ticks, 80,640 property evaluations, 13 simulated restarts and 28 interrupted ticks in 790.94 seconds on one Windows machine.
- The spatial benchmark in `tools/benchmark.py` used 5,000,000 synthetic rows and 20 locations with 25 km radii. Both methods produced the same 82,828 matches in the same order. Elapsed times were 17.62 seconds for a scan, 1.12 seconds for index construction and 2.31 seconds for indexed queries. This measures search, not archive capacity or end-to-end response time.
- These are development measurements with synthetic data. The endurance run used in-memory storage and a simulated clock. Separate tests exercise interrupted writes. Real-time fortnight uptime, physical handset delivery, vibration and actual household equipment were not validated. Check notification permissions and test real devices after upgrading.

## v1.4.0 review · 18 December 2026

No additional network source is enabled. The integration continues to use the established FIRMS and Open-Meteo paths under the conditions above.

- [AFIS Data API](https://www.afis.co.za/afisapi/) remains a reference pending suitable access, reuse terms and tested responses.
- [SAWS authority entry](https://alertingauthority.wmo.int/authorities.php?recId=152) establishes the issuer. The [Western Cape readiness notice](https://www.westerncape.gov.za/local-government/article/western-cape-strengthens-summer-readiness-wildfire-heat-and-water-risks-increase) provides regional context. Neither establishes a nationwide incident and closure feed.
- [GWIS terms](https://gwis.jrc.ec.europa.eu/about-gwis/data-license) require attention to individual datasets and attribution. Optional existing layers remain separate from incident confirmation.
- [EUMETSAT LSA-509](https://lsa-saf.eumetsat.int/en/data/products/fire-products/mtfrp/) lists demonstration status and CC BY 4.0. Only public metadata was reviewed. MTG remains disabled pending an authorised sample, quality-flag validation and coverage tests.
- [Companion actions](https://companion.home-assistant.io/docs/notifications/actionable-notifications/) inform the three-action design. Test the preview and verify each intended platform before relying on delivery.
