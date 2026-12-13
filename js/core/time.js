/**
 * TIME — time-zone maths, the trip clock and the "Now & Next" engine.
 * ---------------------------------------------------------------------------
 * The trip crosses Europe/London (GMT) and Europe/Zurich (CET). Events are
 * stored as wall-clock times in their own zone and converted to absolute
 * instants with the Intl API, so countdowns are correct on any device.
 *
 * Preview mode: `?now=2026-12-17T10:50` (Zermatt time) or Settings → Preview
 * shifts the app clock so you can rehearse any moment of the trip.
 */
import { EVENTS, STAYS, UK, CH, parseWindow } from '../data/timeline.js';
import { TRIP } from '../data/trip.js';
import { STEP_PLACES } from '../data/links.js';
import { getState } from './store.js';

export { UK, CH };

/* ───────────────────────── zone conversion ───────────────────────── */

const dtfCache = new Map();
function dtf(tz, opts) {
  const key = tz + JSON.stringify(opts);
  if (!dtfCache.has(key)) dtfCache.set(key, new Intl.DateTimeFormat('en-GB', { timeZone: tz, ...opts }));
  return dtfCache.get(key);
}

function partsOf(date, tz) {
  const parts = dtf(tz, { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(date);
  return Object.fromEntries(parts.map((p) => [p.type, p.value]));
}

/** Offset (minutes) of `tz` from UTC at instant `date`. */
export function offsetMinutes(date, tz) {
  const p = partsOf(date, tz);
  const asUTC = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second);
  return Math.round((asUTC - date.getTime()) / 60000);
}

/** Wall-clock date + time in a zone → absolute Date. */
export function zoned(dateISO, hhmm, tz) {
  const [y, m, d] = dateISO.split('-').map(Number);
  const [hh, mm] = hhmm.split(':').map(Number);
  const guess = Date.UTC(y, m - 1, d, hh, mm);
  const off = offsetMinutes(new Date(guess), tz);
  let ts = guess - off * 60000;
  const off2 = offsetMinutes(new Date(ts), tz);
  if (off2 !== off) ts = guess - off2 * 60000;
  return new Date(ts);
}

const tupleCache = new Map();
export function toDate(tuple) {
  const key = tuple.join('|');
  if (!tupleCache.has(key)) tupleCache.set(key, zoned(tuple[0], tuple[1], tuple[2]));
  return tupleCache.get(key);
}

/** YYYY-MM-DD of an instant in a zone. */
export function isoDateIn(date, tz = CH) {
  const p = partsOf(date, tz);
  return `${p.year}-${p.month}-${p.day}`;
}

/** Parse a datetime-local string ("2026-12-17T10:50") as wall time in tz. */
export function parseLocalInput(value, tz = CH) {
  const m = String(value || '').match(/^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2})/);
  return m ? zoned(m[1], m[2], tz) : null;
}

/* ───────────────────────── trip clock (with preview) ───────────────────────── */

let urlSim = null;

export function initClock() {
  const param = new URLSearchParams(location.search).get('now');
  const t = param && parseLocalInput(param, CH);
  if (t) urlSim = { target: t.getTime(), setAt: Date.now() };
}

export function simInfo() {
  return urlSim || getState()?.prefs?.sim || null;
}

export function clearUrlSim() { urlSim = null; }

export function now() {
  const s = simInfo();
  return new Date(s ? s.target + (Date.now() - s.setAt) : Date.now());
}

export const isSimulated = () => !!simInfo();

/* ───────────────────────── formatting ───────────────────────── */

export const fmtTime = (d, tz = CH) => dtf(tz, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(d);
export const fmtTimeSec = (d, tz = CH) => dtf(tz, { hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).format(d);
export const fmtDay = (d, tz = CH) => dtf(tz, { weekday: 'short', day: 'numeric', month: 'short' }).format(d);
export const fmtLongDay = (d, tz = CH) => dtf(tz, { weekday: 'long', day: 'numeric', month: 'long' }).format(d);
export const fmtDayTime = (d, tz = CH) => `${fmtDay(d, tz)} · ${fmtTime(d, tz)}`;

/** "3d 21h", "4h 05m", "12 min", "45 s". */
export function fmtCountdown(ms, { seconds = false } = {}) {
  if (ms <= 0) return 'now';
  const s = Math.floor(ms / 1000);
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m`;
  if (m >= 10 || !seconds) return `${Math.max(1, m)} min`;
  return m > 0 ? `${m} min ${String(sec).padStart(2, '0')} s` : `${sec} s`;
}

/** Large countdown split into units for the hero clock. */
export function countdownUnits(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}

/** "just now", "5 min ago", "3 h ago", "2 days ago". */
export function fmtAgo(ts, ref = Date.now()) {
  if (!ts) return 'never';
  const diff = Math.max(0, ref - ts);
  const min = Math.round(diff / 60000);
  if (min < 1) return 'just now';
  if (min < 60) return `${min} min ago`;
  const h = Math.round(min / 60);
  if (h < 36) return `${h} h ago`;
  return `${Math.round(h / 24)} days ago`;
}

export const minutesBetween = (a, b) => Math.round((b - a) / 60000);

export function addMinutesToClock(hhmm, mins) {
  const [h, m] = hhmm.split(':').map(Number);
  const t = (h * 60 + m + mins + 1440) % 1440;
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
}

/* ───────────────────────── events & Now/Next ───────────────────────── */

/** Which zone a custom time on a given day refers to (UK before/after flights). */
function zoneForDayTime(dayId, hhmm) {
  if (dayId === 'day1' && hhmm < '13:00') return UK;
  if (dayId === 'day4' && hhmm >= '19:10') return UK;
  return CH;
}

/** All events, including suggestions you've added and your own plan items. */
export function buildEvents(s = getState()) {
  const list = EVENTS.map((e) => ({ ...e, startAt: toDate(e.start), endAt: toDate(e.end) }));
  for (const day of TRIP.days) {
    for (const sugId of s.dayPicks?.[day.id] || []) {
      const sug = (day.suggestions || []).find((x) => x.id === sugId);
      const w = sug && parseWindow(sug.timeLabel);
      if (!w) continue;
      const start = [day.dateIso, w.start, CH];
      const end = [day.dateIso, w.end, CH];
      list.push({
        id: `pick-${sug.id}`, dayId: day.id, kind: sug.category === 'dining' ? 'meal' : 'activity',
        start, end, startAt: toDate(start), endAt: toDate(end),
        title: sug.title, detail: sug.summary, suggestionId: sug.id, place: STEP_PLACES[sug.id],
      });
    }
    for (const c of s.customSteps?.[day.id] || []) {
      if (!/^\d{2}:\d{2}$/.test(c.time || '')) continue;
      const endClock = /^\d{2}:\d{2}$/.test(c.end || '') && c.end > c.time ? c.end : addMinutesToClock(c.time, 60);
      const start = [day.dateIso, c.time, zoneForDayTime(day.id, c.time)];
      const end = [day.dateIso, endClock, zoneForDayTime(day.id, endClock)];
      list.push({
        id: `custom-${c.id}`, dayId: day.id, kind: 'custom', start, end,
        startAt: toDate(start), endAt: toDate(end), title: c.title, detail: c.note || '', customId: c.id,
      });
    }
  }
  return list.sort((a, b) => a.startAt - b.startAt || (a.background ? 1 : 0) - (b.background ? 1 : 0));
}

export const TRIP_START = toDate(EVENTS[0].start);
export const TRIP_END = toDate(EVENTS[EVENTS.length - 1].end);
export const FIRST_FLIGHT = toDate(EVENTS.find((e) => e.kind === 'flight').start);

/** Trip day id for an instant (by Zermatt calendar date). */
export function dayIdFor(t) {
  const iso = isoDateIn(t, CH);
  return TRIP.days.find((d) => d.dateIso === iso)?.id || null;
}

/** Everything the dashboard needs to know about "right now". */
export function resolveNow(t = now(), events = buildEvents()) {
  const fg = events.filter((e) => !e.background);
  const phase = t < TRIP_START ? 'pre' : t >= TRIP_END ? 'post' : 'trip';
  const current = fg.filter((e) => e.startAt <= t && t < e.endAt);
  const upcoming = fg.filter((e) => e.startAt > t);
  const background = events.find((e) => e.background && e.startAt <= t && t < e.endAt) || null;
  const stay = STAYS.find((st) => toDate(st.start) <= t && t < toDate(st.end)) || null;
  return {
    t, phase, current, next: upcoming[0] || null, upcoming, background, stay,
    dayId: dayIdFor(t), events,
  };
}

/** Status of an itinerary step relative to now: past | now | next | later | null. */
export function stepStatus(stepId, ctx) {
  const evs = ctx.events.filter((e) => e.stepId === stepId && !e.background);
  if (!evs.length) return null;
  if (evs.some((e) => e.startAt <= ctx.t && ctx.t < e.endAt)) return 'now';
  if (evs.every((e) => e.endAt <= ctx.t)) return 'past';
  if (ctx.next && ctx.next.stepId === stepId) return 'next';
  return 'later';
}

/** Where you're sleeping tonight / which stay card to show the driver. */
export function currentStayId(t = now()) {
  if (t < toDate(['2026-12-17', '10:35', CH])) return 'auteuil-manotel';
  return 'home-zermatt';
}
