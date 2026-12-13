/**
 * SBB — live departure boards via transport.opendata.ch (free, no key).
 * ---------------------------------------------------------------------------
 * Boards are cached so the last copy shows offline. `trackTrain` finds one of
 * your booked trains by its operational number (e.g. IR 90 = train 1817) and
 * reports platform, delay and expected occupancy.
 */
import { fetchJSON, liveData, peek } from '../core/net.js';
import { STATIONS } from '../data/links.js';
import { isoDateIn, fmtTime, CH } from '../core/time.js';

const BASE = 'https://transport.opendata.ch/v1';

function normalize(json) {
  return (json.stationboard || []).map((e) => ({
    ts: (e.stop.departureTimestamp || 0) * 1000,
    delay: e.stop.delay ?? null,
    platform: e.stop.platform || '',
    newPlatform: e.stop.prognosis?.platform && e.stop.prognosis.platform !== e.stop.platform ? e.stop.prognosis.platform : null,
    occupancy: e.stop.prognosis?.capacity2nd ?? null, // 1 low · 2 medium · 3 high
    category: e.category || '',
    line: e.number || '',
    trainNo: String(e.name || '').replace(/^0+/, ''),
    to: e.to || '',
    operator: e.operator || '',
  }));
}

/** Live board for a station key from STATIONS (optionally from a given instant). */
export function loadBoard(key, { limit = 14, at = null, force = false } = {}) {
  const st = STATIONS[key];
  let url = `${BASE}/stationboard?id=${st.id}&limit=${limit}`;
  let cacheKey = `board:${key}`;
  if (at) {
    const stamp = `${isoDateIn(at, CH)} ${fmtTime(at, CH)}`;
    url += `&datetime=${encodeURIComponent(stamp)}`;
    cacheKey += `:${stamp}`;
  }
  return liveData(cacheKey, async () => normalize(await fetchJSON(url)), { maxAge: 60 * 1000, force });
}

export const peekBoard = (key) => peek(`board:${key}`);

/**
 * Status of a booked train (from its departure station's board).
 * @param {{station:string, number:string}} live
 * @param {Date} scheduled  scheduled departure instant
 */
export async function trackTrain(live, scheduled, { force = false } = {}) {
  const from = new Date(scheduled.getTime() - 20 * 60 * 1000);
  const res = await loadBoard(live.station, { at: from, limit: 16, force });
  const row = (res.data || []).find((r) => r.trainNo === live.number) || null;
  return { ...res, row };
}

export function occupancyLabel(n) {
  return { 1: 'Low occupancy', 2: 'Medium occupancy', 3: 'High occupancy' }[n] || '';
}
