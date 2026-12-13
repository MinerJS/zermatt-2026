/**
 * WEATHER — Open-Meteo multi-elevation forecast (free, no API key).
 * ---------------------------------------------------------------------------
 * One request returns Zermatt (1,620 m), Gornergrat (3,089 m), Glacier
 * Paradise (3,883 m) and Geneva. The last good copy is kept in localStorage
 * so the Peaks tab still works in tunnels and cable cars.
 *
 * Matterhorn visibility is an ESTIMATE derived from low/mid/high cloud cover,
 * precipitation probability and horizontal visibility over Zermatt.
 * Weather data by Open-Meteo.com (CC BY 4.0).
 */
import { fetchJSON, liveData, peek } from '../core/net.js';
import { WEATHER_SITES } from '../data/guides.js';
import { isoDateIn, fmtTime, CH } from '../core/time.js';

const CURRENT = ['temperature_2m', 'apparent_temperature', 'weather_code', 'wind_speed_10m', 'wind_gusts_10m', 'cloud_cover', 'is_day', 'snowfall', 'precipitation'];
const HOURLY = ['temperature_2m', 'apparent_temperature', 'weather_code', 'cloud_cover_low', 'cloud_cover_mid', 'cloud_cover_high', 'visibility', 'precipitation_probability', 'snowfall', 'wind_speed_10m', 'freezing_level_height', 'is_day'];
const DAILY = ['weather_code', 'temperature_2m_max', 'temperature_2m_min', 'sunrise', 'sunset', 'precipitation_sum', 'snowfall_sum', 'precipitation_probability_max', 'wind_speed_10m_max', 'wind_gusts_10m_max', 'uv_index_max'];

export const ATTRIBUTION = { label: 'Weather data by Open-Meteo.com', url: 'https://open-meteo.com/', license: 'CC BY 4.0' };

function buildUrl() {
  const q = (k) => WEATHER_SITES.map((s) => s[k]).join(',');
  return 'https://api.open-meteo.com/v1/forecast'
    + `?latitude=${q('lat')}&longitude=${q('lon')}&elevation=${q('elevation')}`
    + `&current=${CURRENT.join(',')}&hourly=${HOURLY.join(',')}&daily=${DAILY.join(',')}`
    + '&timezone=Europe%2FZurich&forecast_days=10&wind_speed_unit=kmh';
}

function normalize(json) {
  const list = Array.isArray(json) ? json : [json];
  const sites = {};
  WEATHER_SITES.forEach((site, i) => {
    const r = list[i];
    if (r && r.hourly && r.daily) sites[site.id] = { current: r.current || null, hourly: r.hourly, daily: r.daily };
  });
  if (!Object.keys(sites).length) throw new Error('Unexpected weather response');
  return { sites };
}

export function loadWeather({ force = false } = {}) {
  return liveData('weather', async () => normalize(await fetchJSON(buildUrl())), { maxAge: 30 * 60 * 1000, force });
}

export const peekWeather = () => peek('weather');

/* ───────────────────────── lookups ───────────────────────── */

/** "2026-12-17T14:00" — the hourly key for an instant (Zermatt time). */
export function hourKey(t) {
  return `${isoDateIn(t, CH)}T${fmtTime(t, CH).slice(0, 2)}:00`;
}

export function hourIndex(site, t) {
  return site?.hourly?.time?.indexOf(hourKey(t)) ?? -1;
}

export function dayIndex(site, dateIso) {
  return site?.daily?.time?.indexOf(dateIso) ?? -1;
}

/** Conditions at instant t: live "current" block if t ≈ real now, else the hourly forecast. */
export function conditionsAt(site, t) {
  if (!site) return null;
  if (site.current && Math.abs(t.getTime() - Date.now()) < 45 * 60 * 1000) {
    const c = site.current;
    return { temp: c.temperature_2m, feels: c.apparent_temperature, code: c.weather_code, wind: c.wind_speed_10m, gusts: c.wind_gusts_10m, isDay: c.is_day === 1, snow: c.snowfall, live: true };
  }
  const i = hourIndex(site, t);
  if (i < 0) return null;
  const h = site.hourly;
  return { temp: h.temperature_2m[i], feels: h.apparent_temperature[i], code: h.weather_code[i], wind: h.wind_speed_10m[i], isDay: h.is_day[i] === 1, snow: h.snowfall[i], live: false };
}

/* ───────────────────────── Matterhorn visibility ───────────────────────── */

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/** 0–100 estimate for hour index i of a site's hourly arrays. */
export function visibilityScore(site, i) {
  const h = site.hourly;
  const low = (h.cloud_cover_low[i] ?? 0) / 100;
  const mid = (h.cloud_cover_mid[i] ?? 0) / 100;
  const high = (h.cloud_cover_high[i] ?? 0) / 100;
  const obstruct = 1 - (1 - low * 0.85) * (1 - mid * 0.9) * (1 - high * 0.15);
  let score = 100 * (1 - obstruct);
  score -= (h.precipitation_probability[i] ?? 0) * 0.25;
  const vis = h.visibility[i];
  if (vis != null && vis < 10000) score -= ((10000 - vis) / 10000) * 30;
  return Math.round(clamp(score, 0, 100));
}

export function visibilityLabel(score) {
  if (score == null) return { label: 'No data', tone: 'muted' };
  if (score >= 75) return { label: 'Excellent', tone: 'good' };
  if (score >= 55) return { label: 'Good', tone: 'good' };
  if (score >= 35) return { label: 'Patchy', tone: 'warn' };
  return { label: 'Poor', tone: 'bad' };
}

/** Daylight-hour scores for one date + the best two-hour window. */
export function dayVisibility(site, dateIso) {
  if (!site) return null;
  const h = site.hourly;
  const hours = [];
  h.time.forEach((key, i) => {
    if (key.startsWith(dateIso) && h.is_day[i] === 1) hours.push({ i, key, clock: key.slice(11, 16), score: visibilityScore(site, i) });
  });
  if (!hours.length) return null;
  let best = null;
  for (let k = 0; k < hours.length - 1; k += 1) {
    const avg = (hours[k].score + hours[k + 1].score) / 2;
    if (!best || avg > best.score) best = { start: hours[k].clock, end: `${String(Number(hours[k + 1].clock.slice(0, 2)) + 1).padStart(2, '0')}:00`, score: Math.round(avg) };
  }
  const avg = Math.round(hours.reduce((a, x) => a + x.score, 0) / hours.length);
  return { hours, best: best || { start: hours[0].clock, end: hours[0].clock, score: hours[0].score }, avg };
}

/** Daily summary for a site/date. */
export function daySummary(site, dateIso) {
  const i = dayIndex(site, dateIso);
  if (i < 0) return null;
  const d = site.daily;
  return {
    code: d.weather_code[i], max: d.temperature_2m_max[i], min: d.temperature_2m_min[i],
    sunrise: d.sunrise[i]?.slice(11, 16), sunset: d.sunset[i]?.slice(11, 16),
    precip: d.precipitation_sum[i], snow: d.snowfall_sum[i], precipProb: d.precipitation_probability_max[i],
    wind: d.wind_speed_10m_max[i], gusts: d.wind_gusts_10m_max[i], uv: d.uv_index_max[i],
  };
}

/** Freezing level (m) at instant t over Zermatt. */
export function freezingLevel(site, t) {
  const i = hourIndex(site, t);
  return i < 0 ? null : site.hourly.freezing_level_height[i];
}

export const fmtTemp = (v) => (v == null || Number.isNaN(v) ? '–' : `${Math.round(v)}°`);
