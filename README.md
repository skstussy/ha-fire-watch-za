# Fire Watch ZA

A proposed free Home Assistant integration for monitoring satellite heat detections, fire weather and possible smoke near saved locations across South Africa.

**Planning stage · v0.1.0 is not available for installation yet.**

[Data sources and verification](docs/SOURCES.md) · [Proposed v0.1.0 release plan](docs/RELEASE-PLAN.md)

## What the research established

On 17 December 2026, three NASA FIRMS seven-day files contained 9,770 satellite observations within the sampled South African provincial boundaries. All nine provinces were represented. Open-Meteo returned weather and regional PM2.5 forecasts for a public location in every province. Neither test needed an API key.

The first release would focus on two questions.

- **Could winds carry smoke towards my location?** Compare recent satellite observations with forecast winds. Show regional fine-particle forecasts alongside the estimate.
- **When did satellites observe heat nearby?** Replay up to seven days of observations on a map, including times when the data was unavailable.

Official incident confirmation and resolution require separate evidence from the responsible authority. The [source assessment](docs/SOURCES.md) records what could be verified and what still needs work.

## Safety

Satellite detections can miss fires or reflect other heat sources. A gap in detections never establishes that a fire is out. Forecast fire danger, possible smoke and official reports have different meanings. Follow local emergency services and [SAWS](https://www.weathersa.co.za/forecast/FireIndex). Do not rely on this project for emergency response or the protection of life or property.

## Project

Fire Watch ZA is independent of other integrations by [skstussy](https://github.com/skstussy). Personal use will require no paid plan or mandatory API key. Voluntary support through [Ko-fi](https://ko-fi.com/skstussy43571) or [PayPal](https://www.paypal.com/donate/?hosted_button_id=G2PU9CH6A53HU) is welcome.
