# Weekend Atlas

[Weekend Atlas](https://holiday.njmurray.com) learns which long weekends from London a traveller would take. Choose between fictional itineraries and periodically decide whether a deal is worth booking. Every ten answers the next round is selected from the current preference model.

Guests keep their choices in this browser. Optional username and password accounts sync training across devices using D1. New accounts can move existing guest choices. Signing into an existing account keeps guest data separate unless explicitly imported. Return fares are illustrative training estimates from low-end route benchmarks. Local expenses are shown as broad bands.

Trip cards and scoring results show the average daily high for the departure month, rounded to the nearest °C. New routes added in model 1.6 use approximate illustrative highs. Earlier climate estimates use nearby stations from [WMO Climate Normals](https://www.ncei.noaa.gov/products/wmo-climate-normals), [GHCN Daily](https://www.ncei.noaa.gov/products/land-based-station/global-historical-climatology-network-daily) and [IPMA](https://www.ipma.pt/en/oclima/normais.clima/). Where nearby stations lack coverage, estimates use [ERA5-Land or ERA5 via Open-Meteo](https://open-meteo.com/en/docs/historical-weather-api). The primary reference period is 1991–2020, with 2011–2020 estimates for some destinations. Island and regional entries use a representative town. Temperature is displayed alongside the season. The preference model still learns at the season level.

## Scoring

Use the Score trips tab for an actual itinerary or a shortlist. From For your AI, export a profile containing learned weights and coverage counts. POST it with up to 20 real itineraries to `/api/score`. The endpoint is stateless. GET on the same path returns the input example.

The model learns country and city preferences, seasonal effects, return timing, leave and fare. London departures use a fixed price-equivalent curve with a peak at 11:00–11:30 and a £25 penalty at 09:00. Weekday evening departures have a second peak around 20:00. Flights from 19:00 can also save the departure day's leave. Usable time and late arrival remain separate factors. Heathrow and Gatwick are fixed at a £28 advantage over the other London airports, implemented as an equivalent fare penalty. Training uses only Heathrow and Gatwick. Both options in a pair use the same airport. The scorer accepts all six London airports. Old airport-only answers remain stored but are excluded from the fit. Scoring checks for a weekend day, up to four leave days, two usable days or more, up to six nights, London airport and short-haul timing. London weekday leave uses a Monday–Friday schedule and can be overridden. Recommendations such as Likely yes depend on training coverage and complete itinerary details.

## How a round is selected

Each round uses the full eligible history through the last ten-answer boundary. The model estimates which comparisons would reduce uncertainty about booking other plausible weekends. It samples 32 possible sets of preferences and evaluates how the predicted answers vary with booking predictions across a separate set of simulated deals. It discounts repetitive questions and pairs where both options look poor. Each round compares two lengths on the same route and rotates late returns and after-work starts. The third and fourth leave days have separate marginal costs. London landings after 23:00 have an additional £20 per hour penalty plus a learned cost before working mornings. Late destination arrivals also add £20 per hour after 23:00. A distance comparison tests five nights with up to 6.5 hours in the air each way. A same-country comparison tests two cities on matching dates and outbound times. Ljubljana and Rome start with a positive city preference and Milan starts with a negative one. City rankings in My profile include season and country filters. Two seasonal comparisons per round test winter against summer and a spring or autumn alternative. Dates determine the trip length and leave. Desirability uses a four-season model with shared seasonal patterns, country adjustments and city adjustments. Older saved answers are refitted and older exported monthly curves are averaged into seasons when scored.

Country estimates are part of the same regularised Bradley–Terry fit that scores itineraries. For active ranking, the model ranks each country under each posterior draw and estimates the probability of a top-five place, overall and in the round’s comparison season. For each candidate question, the selector temporarily reweights those draws for either possible answer. It favours questions with a larger expected improvement in the number of correctly identified top-five countries while also considering booking decisions. The profile can display overall or season-specific airfare premiums.

Each round also includes a single offer near the estimated booking threshold and an independently sampled offer. Choosing a winner gives weak evidence of willingness to book. Choosing neither counts as one rejection split across both trips. Skips supply no preference signal.

## Development

Use Node 22.13 or newer.

```sh
npm ci
npm run dev
node --test tests/*.test.mjs
node tests/simulate.mjs
npm run build
```

The live app is deployed through ChatGPT Sites. This repository holds the public product source and contains no private training records.
