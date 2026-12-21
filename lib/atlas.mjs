import { DESTINATIONS, PRACTICAL, VERSION, fit, learnedProfile, weekendDecision } from "./desire-model.mjs";

export const PROFILE_FORMAT = "weekend-atlas/1";
export const SCORE_URL = "https://holiday.njmurray.com/api/score";
export const MAX_TRIPS = 20;
export const PROFILE_DISCLAIMER = "This profile estimates fit from past choices. Show the actual itinerary and fare before booking.";
const countries = new Set(DESTINATIONS.map(place => place.country));
const weightKey = /^(?:(?:country|destination|region|stay|airport):[a-z\d-]{1,64}|(?:month|pattern):[a-z\d-]{1,64}:[0-3]|local:[a-z\d-]{1,64}:[a-z\d-]{1,64}:[0-3])$/i;

export function snapshot(answers, model = fit(answers)) {
  const { coverage, bookings } = learnedProfile(answers, model);
  const weights = Object.fromEntries(Object.entries(model.weights).filter(([key])=>!key.startsWith('airport:')).map(([key, value]) => [key, Number(value.toFixed(5))]));
  return { format: PROFILE_FORMAT, choices: model.n, booking_checks: bookings, country_coverage: coverage, weights };
}

export function validateProfile(profile) {
  if (profile === null || typeof profile !== "object" || profile.format !== PROFILE_FORMAT) {
    throw new Error("Export a Weekend Atlas profile from the For your AI tab.");
  }
  const { choices, booking_checks, country_coverage, weights } = profile;
  if (!Number.isInteger(choices) || choices < 0 || choices > 5000 ||
      !Number.isInteger(booking_checks) || booking_checks < 0 || booking_checks > choices) {
    throw new Error("Invalid training counts in profile.");
  }
  if (!weights || typeof weights !== "object" || Array.isArray(weights) || Object.keys(weights).length > 2500) {
    throw new Error("Invalid profile weights.");
  }
  const validated = Object.assign(Object.create(null), PRACTICAL);
  for (const [key, value] of Object.entries(weights)) {
    if ((key !== "calendar" && !Object.hasOwn(PRACTICAL, key) && !weightKey.test(key)) ||
        !Number.isFinite(value) || value < -6 || value > 12) {
      throw new Error("Invalid weight in profile.");
    }
    // Older exports remain accepted. Airport coefficients do not apply.
    if (!key.startsWith('airport:')) validated[key] = value;
  }
  if (validated.fare < .65 || validated.fare_cliff < 0) throw new Error("Invalid fare weights.");
  const coverage = new Map();
  if (!country_coverage || typeof country_coverage !== "object" || Array.isArray(country_coverage) ||
      Object.keys(country_coverage).length > countries.size) throw new Error("Invalid profile coverage.");
  for (const [country, count] of Object.entries(country_coverage)) {
    if (!countries.has(country) || !Number.isInteger(count) || count < 1 || count > choices) throw new Error("Invalid country coverage.");
    coverage.set(country, count);
  }
  return { choices, booking_checks, coverage, weights: validated };
}

export function rankTrips({ profile, holidays } = {}) {
  if (!Array.isArray(holidays) || holidays.length < 1 || holidays.length > MAX_TRIPS) {
    throw new Error("Supply between 1 and "+MAX_TRIPS+" holidays.");
  }
  const fitted = validateProfile(profile);
  const ranked = holidays.map((raw, index) => {
    try {
      const result = weekendDecision(raw, fitted.weights);
      const country_choices = fitted.coverage.get(result.country) || 0;
      const provisional = fitted.choices < 15 || fitted.booking_checks < 4 || country_choices < 2 || result.missing.length > 0;
      const recommendation = !result.eligible ? "outside_scope" : provisional ? "review" :
        result.model_utility >= .4 ? "likely_yes" : result.model_utility < -.4 ? "likely_pass" : "review";
      const { model_utility, ...details } = result;
      return { index, recommendation, country_choices, ...details };
    } catch (error) {
      return { index, recommendation: "invalid", error: error.message, eligible: false };
    }
  }).sort((a,b) => Number(b.eligible)-Number(a.eligible) || (b.score_out_of_10||0)-(a.score_out_of_10||0));
  return { model_version: VERSION, training_choices: fitted.choices, booking_checks: fitted.booking_checks,
    price_basis: "Return flight per person in GBP", results: ranked, note: PROFILE_DISCLAIMER };
}

export function agentPrompt(profile) {
  return `Find real London weekend flight deals with at least one Saturday or Sunday, no more than three working days of leave, at least two usable days away and no more than five nights. Use return fares in GBP per person. Check actual airport and local times. Send a POST request with Content-Type: application/json to ${SCORE_URL} using {"profile": PROFILE_BELOW, "holidays": [UP_TO_20_REAL_TRIPS]}. Trip fields: destination, country, departure_date, return_date (date back in London), outbound_departure, outbound_arrival, return_departure, return_arrival (HH:MM local), airport (e.g. LGW), flight_duration_hours, return_airfare_gbp, annual_leave_days and usable_days (optional overrides). Use the ranked results to shortlist suitable options and show the actual itinerary and quoted fare. A "review" result needs judgement. Avoid presenting scores as certainty. Ask before booking.

Profile:
${JSON.stringify(profile)}`;
}
