# Weekend Atlas

[Weekend Atlas](https://holiday.njmurray.com) learns which long weekends from London a traveller would take. Choose between fictional itineraries and periodically decide whether a deal is worth booking. Every ten answers the next round is selected from the current preference model.

Guests keep their choices in this browser. Optional username and password accounts sync training across devices using D1. New accounts can move existing guest choices. Signing into an existing account keeps guest data separate unless explicitly imported. Return fares are illustrative training estimates from low-end route benchmarks. Local expenses are shown as broad bands.

## Scoring

Use the Score trips tab for an actual itinerary or a shortlist. From For your AI, export a profile containing learned weights and coverage counts. POST it with up to 20 real itineraries to `/api/score`. The endpoint is stateless. GET on the same path returns the input example.

The model learns country and city preferences, seasonal effects, flight times, leave and fare. Heathrow and Gatwick are fixed at a £28 advantage over the other London airports, implemented as an equivalent fare penalty. Airports remain itinerary facts and are held constant in comparisons. Old airport-only answers remain stored but are excluded from the fit. Scoring checks for a weekend day, up to three leave days, two usable days or more, up to five nights, London airport and short-haul timing. London weekday leave uses a Monday–Friday schedule and can be overridden. Recommendations such as Likely yes depend on training coverage and complete itinerary details.

## Development

Use Node 22.13 or newer.

```sh
npm ci
npm run dev
node --test tests/*.test.mjs
npm run build
```

The live app is deployed through ChatGPT Sites. This repository holds the public product source and contains no private training records.
