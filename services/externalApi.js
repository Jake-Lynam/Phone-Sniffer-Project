// EXTERNAL REST API: live currency exchange rates from Frankfurter
// (https://frankfurter.dev). Free, no API key needed. The rates come from the
// European Central Bank and are updated once per working day.
const RATES_URL = "https://api.frankfurter.dev/v1/latest?base=EUR&symbols=GBP,USD";
const CACHE_MS = 60 * 60 * 1000; // remember the rates for 1 hour
const TIMEOUT_MS = 5000;         // give up if Frankfurter takes over 5 seconds

let cache = null; // { data, fetchedAt }

async function getExchangeRates() {
  // Use the saved rates if they are less than an hour old.
  if (cache && Date.now() - cache.fetchedAt < CACHE_MS) return cache.data;

  try {
    // ASYNC: wait for Frankfurter's reply without blocking the server.
    const response = await fetch(RATES_URL, { signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (!response.ok) throw new Error(`Frankfurter replied with ${response.status}`);

    const body = await response.json();
    const { GBP, USD } = body.rates || {};
    // Never trust outside data blindly: check it's what we expect.
    if (typeof GBP !== "number" || typeof USD !== "number") {
      throw new Error("Unexpected reply from Frankfurter");
    }

    const data = { base: "EUR", date: body.date, rates: { GBP, USD } };
    cache = { data, fetchedAt: Date.now() };
    return data;
  } catch (err) {
    // If Frankfurter is down, use the last rates we had rather than nothing.
    if (cache) return cache.data;
    throw err;
  }
}

module.exports = { getExchangeRates };