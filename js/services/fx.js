/**
 * FX — CHF exchange rates with layered fallbacks.
 * ---------------------------------------------------------------------------
 *   1. Frankfurter (ECB reference rates, free, no key)
 *   2. open.er-api.com (free, no key) if Frankfurter is unreachable
 *   3. the last rate fetched (works offline)
 *   4. your trip's planning rate (CHF→GBP 0.91) / built-in reference rates
 * A manual rate set in the converter overrides all of the above.
 */
import { fetchJSON, liveData, peek } from '../core/net.js';
import { getState } from '../core/store.js';
import { TRIP } from '../data/trip.js';

const PRIMARY = 'https://api.frankfurter.dev/v1/latest?base=CHF&symbols=GBP,EUR,USD';
const BACKUP = 'https://open.er-api.com/v6/latest/CHF';

/** Reference rates (Frankfurter, 11 Dec 2026) used only if nothing was ever fetched. */
const BUILT_IN = { EUR: 1.0756, USD: 1.1638 };

export const SYMBOLS = { CHF: 'CHF', GBP: '£', EUR: '€', USD: '$' };

export function loadRates({ force = false } = {}) {
  return liveData('fx', async () => {
    try {
      const j = await fetchJSON(PRIMARY);
      if (!j.rates?.GBP) throw new Error('bad response');
      return { date: j.date, rates: j.rates, source: 'Frankfurter · ECB reference rate' };
    } catch {
      const j = await fetchJSON(BACKUP);
      if (j.result !== 'success') throw new Error('backup failed');
      return { date: (j.time_last_update_utc || '').slice(5, 16), rates: { GBP: j.rates.GBP, EUR: j.rates.EUR, USD: j.rates.USD }, source: 'open.er-api.com' };
    }
  }, { maxAge: 6 * 60 * 60 * 1000, force });
}

/**
 * The CHF → `cur` rate to use right now, with where it came from.
 * @returns {{ rate:number, kind:'custom'|'live'|'trip'|'builtin', source:string, savedAt:number|null, date?:string }}
 */
export function rateInfo(cur = getState().prefs.homeCurrency) {
  const s = getState();
  if (s.fxCustomRate && cur === s.prefs.homeCurrency) {
    return { rate: Number(s.fxCustomRate), kind: 'custom', source: 'Your manual rate', savedAt: null };
  }
  const cached = peek('fx');
  if (cached?.data?.rates?.[cur]) {
    return { rate: cached.data.rates[cur], kind: 'live', source: cached.data.source, savedAt: cached.savedAt, date: cached.data.date };
  }
  if (cur === TRIP.currency.homeCode) {
    return { rate: TRIP.currency.rateToHome, kind: 'trip', source: 'Trip planning rate', savedAt: null };
  }
  return { rate: BUILT_IN[cur] || 1, kind: 'builtin', source: 'Built-in reference rate (11 Dec 2026)', savedAt: null };
}

export const chfTo = (chf, cur) => chf * rateInfo(cur).rate;
export const toChf = (amount, cur) => amount / rateInfo(cur).rate;
