/**
 * STORE — all personal state, persisted to localStorage (works offline).
 * ---------------------------------------------------------------------------
 *  • state   : your ticks, notes, journal, expenses, codes, preferences
 *  • cache   : last-fetched live data (weather, FX, departures) + timestamps
 *  • backup  : JSON export / import (also imports the previous app's backups)
 *  • legacy  : one-time import of data saved by the previous app version
 *              (same-origin localStorage / IndexedDB), so nothing is lost.
 */

export const APP_VERSION = '2.1.0';
const NS = 'zermatt26';
const STATE_KEY = `${NS}:state:v1`;
const CACHE_PREFIX = `${NS}:cache:`;
const BACKUP_FORMAT = 'zermatt-2026-pwa-backup';
const LEGACY_FORMAT = 'swiss-travel-companion-backup';
const LEGACY_TRIP_ID = 'zermatt-2026';

export function defaultState() {
  return {
    schema: 1,
    createdAt: new Date().toISOString(),
    updatedAt: null,
    prefs: {
      theme: 'auto', // auto | light | dark | glare
      textScale: 'md', // md | lg | xl
      homeCurrency: 'GBP', // GBP | EUR | USD
      blurCodes: false,
      sim: null, // { target, setAt } — preview mode clock
      installHintDismissed: false,
    },
    checks: {}, // pre-trip checklist ticks (trip.checklist ids + custom)
    customChecklist: [], // [{ id, title, desc, isCustom: true }]
    packing: {}, // packing ticks
    customPacking: [], // [{ id, cat, label }]
    doneSteps: {}, // itinerary steps ticked off
    dayPicks: {}, // { day3: ['sug-sunrise', …] } suggestions added to a day
    customSteps: {}, // { day3: [{ id, time, end, title, note }] }
    finalMile: {}, // { d2s5: 'walk' | 'ebus' | 'taxi' }
    gvaTicketMode: 'free',
    gvaStep: 0,
    gvaExit: '13:35',
    lockerSize: 'none',
    quick: {
      zermatt_lockbox: '2015',
      zermatt_door: '19573 ok',
    }, // quick-access codes (lockbox, night door, Wi-Fi, …)
    bookingNotes: {},
    customBookings: [], // same shape as trip.bookings
    favorites: [], // map pin ids
    photos: {}, // { spotId: { at } } — photo spots captured
    photoNotes: {}, // { spotId: 'note' }
    foods: {}, // { foodId: { at, rating, note } }
    journal: [], // [{ id, at, dayId, mood, text }]
    notes: '', // free scratchpad
    expenses: [], // [{ id, at, dayId, title, amount, currency, category, paidBy }]
    fxCustomRate: null, // manual CHF → home-currency rate
    passCalc: { gornergrat: false, sunnegga: true, furi: false, glacier: false, museum: true, zone10Paid: false, extraRides: 0 },
    emergency: { insurance: '', medical: '' },
    legacyImported: false,
  };
}

let state = null;
const listeners = new Set();

/* ───────────────────────── persistence ───────────────────────── */

function safeParse(text) {
  try { return text ? JSON.parse(text) : null; } catch { return null; }
}

/** Deep-merge saved data onto defaults so new fields always exist. */
function mergeDefaults(base, saved) {
  if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return base;
  const out = { ...base };
  for (const [key, val] of Object.entries(saved)) {
    const def = base[key];
    out[key] = def && typeof def === 'object' && !Array.isArray(def) && val && typeof val === 'object' && !Array.isArray(val)
      ? mergeDefaults(def, val)
      : val;
  }
  return out;
}

function persist() {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn('[store] could not save state', err);
  }
}

export function initStore() {
  state = mergeDefaults(defaultState(), safeParse(localStorage.getItem(STATE_KEY)));
  return state;
}

export const getState = () => state;

/** Mutate state, persist, and notify subscribers (unless silent). */
export function update(mutator, { silent = false } = {}) {
  mutator(state);
  state.updatedAt = new Date().toISOString();
  persist();
  if (!silent) listeners.forEach((fn) => fn(state));
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/* ───────────────────────── path helpers ───────────────────────── */

function walk(path) {
  const parts = path.split('.');
  const last = parts.pop();
  let obj = state;
  for (const p of parts) {
    if (obj[p] == null || typeof obj[p] !== 'object') obj[p] = {};
    obj = obj[p];
  }
  return [obj, last];
}

export function getPath(path) {
  return path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), state);
}

export function setPath(path, value, opts) {
  update(() => {
    const [obj, key] = walk(path);
    if (value === undefined) delete obj[key];
    else obj[key] = value;
  }, opts);
}

/**
 * Toggle a tick. Boolean maps store `true`; "record" maps (photos, foods)
 * store `{ at }` so we remember when you did it.
 */
export function togglePath(path, { record = false } = {}) {
  let nowOn = false;
  update(() => {
    const [obj, key] = walk(path);
    if (obj[key]) delete obj[key];
    else { obj[key] = record ? { at: new Date().toISOString() } : true; nowOn = true; }
  });
  return nowOn;
}

/* ───────────────────────── live-data cache ───────────────────────── */

export const cache = {
  get(name) {
    return safeParse(localStorage.getItem(CACHE_PREFIX + name));
  },
  set(name, data) {
    const record = { savedAt: Date.now(), data };
    try {
      localStorage.setItem(CACHE_PREFIX + name, JSON.stringify(record));
    } catch {
      // Storage full: drop other caches (never personal state), then retry once.
      Object.keys(localStorage).filter((k) => k.startsWith(CACHE_PREFIX)).forEach((k) => localStorage.removeItem(k));
      try { localStorage.setItem(CACHE_PREFIX + name, JSON.stringify(record)); } catch { /* give up quietly */ }
    }
    return record;
  },
  keys() {
    return Object.keys(localStorage).filter((k) => k.startsWith(CACHE_PREFIX)).map((k) => k.slice(CACHE_PREFIX.length));
  },
};

/** Approximate bytes used by this app in localStorage. */
export function storageBytes() {
  let total = 0;
  for (const k of Object.keys(localStorage)) {
    if (k.startsWith(NS)) total += (k.length + (localStorage.getItem(k) || '').length) * 2;
  }
  return total;
}

/* ───────────────────────── backup / restore ───────────────────────── */

export function exportBundle() {
  return { format: BACKUP_FORMAT, schema: 1, app: APP_VERSION, exportedAt: new Date().toISOString(), state };
}

export function importBundle(obj) {
  if (obj && obj.format === BACKUP_FORMAT && obj.state) {
    const prefs = state.prefs; // keep this device's display preferences
    state = mergeDefaults(defaultState(), obj.state);
    state.prefs = { ...state.prefs, theme: prefs.theme, textScale: prefs.textScale, sim: null };
    persist();
    listeners.forEach((fn) => fn(state));
    return 'backup';
  }
  if (obj && obj.format === LEGACY_FORMAT && obj.userState) {
    applyLegacyUserState(obj.userState);
    return 'legacy';
  }
  throw new Error('This file is not a Zermatt app backup.');
}

export function resetState() {
  const prefs = state.prefs;
  state = defaultState();
  state.prefs.theme = prefs.theme;
  state.legacyImported = true; // don't re-import old data after a deliberate reset
  persist();
  listeners.forEach((fn) => fn(state));
}

/* ───────────────────────── legacy import ───────────────────────── */

const pad = (n) => String(n).padStart(2, '0');

function legacyStepToCustom(step) {
  const m = String(step.timeLabel || '').match(/(\d{1,2}):(\d{2})(?:\s*[–-]\s*(\d{1,2}):(\d{2}))?/);
  const lines = [...(step.bullets || []), ...(step.notes || []), step.costEstimate ? `Cost: ${step.costEstimate}` : ''].filter(Boolean);
  return {
    id: step.id || `legacy-${Math.random().toString(36).slice(2, 9)}`,
    time: m ? `${pad(m[1])}:${m[2]}` : '',
    end: m && m[3] ? `${pad(m[3])}:${m[4]}` : '',
    title: step.title || 'Plan item',
    note: lines.join('\n'),
    legacy: true,
  };
}

/** Map the previous app's TripUserState onto this app's state (additive). */
export function applyLegacyUserState(u) {
  if (!u || typeof u !== 'object') return false;
  update((s) => {
    Object.assign(s.checks, u.checks || {});
    if (Array.isArray(u.customChecklist)) {
      for (const item of u.customChecklist) if (!s.customChecklist.some((c) => c.id === item.id)) s.customChecklist.push({ ...item, isCustom: true });
    }
    Object.assign(s.doneSteps, u.doneSteps || {});
    for (const [dayId, steps] of Object.entries(u.customStepsByDay || {})) {
      if (!Array.isArray(steps) || !steps.length) continue;
      s.customSteps[dayId] = s.customSteps[dayId] || [];
      for (const st of steps) if (!s.customSteps[dayId].some((c) => c.id === st.id)) s.customSteps[dayId].push(legacyStepToCustom(st));
    }
    if (Array.isArray(u.customBookings)) {
      for (const b of u.customBookings) if (!s.customBookings.some((c) => c.id === b.id)) s.customBookings.push({ ...b, isCustom: true });
    }
    Object.assign(s.bookingNotes, u.bookingNotes || {});
    if (Array.isArray(u.favoritePinIds)) s.favorites = [...new Set([...s.favorites, ...u.favoritePinIds])];
    if (u.notes && !s.notes.includes(u.notes)) s.notes = s.notes ? `${s.notes}\n\n${u.notes}` : u.notes;
    for (const [k, v] of Object.entries(u.quickAccessValues || {})) if (v && !s.quick[k]) s.quick[k] = v;
    if (u.gvaTicketMode) s.gvaTicketMode = u.gvaTicketMode;
    if (typeof u.gvaStep === 'number') s.gvaStep = u.gvaStep;
    Object.assign(s.finalMile, u.selectedFinalMile || {});
    if (u.customExchangeRate) s.fxCustomRate = u.customExchangeRate;
    if (u.zermattLockerSize) s.lockerSize = u.zermattLockerSize;
    if (Array.isArray(u.expenses)) {
      for (const e of u.expenses) {
        if (s.expenses.some((x) => x.id === e.id)) continue;
        s.expenses.push({
          id: e.id, at: e.createdAt || new Date().toISOString(), dayId: e.dayId || 'day3', title: e.title,
          amount: Number(e.amount) || 0, currency: e.currency === 'home' ? 'GBP' : 'CHF',
          category: e.category || 'food', paidBy: e.paidBy || '',
        });
      }
    }
    if (u.passComparison) {
      const p = u.passComparison;
      s.passCalc = { ...s.passCalc, gornergrat: !!p.gornergrat, sunnegga: !!p.sunnegga, museum: !!p.museum, glacier: !!p.glacierParadise, extraRides: p.extraBusTramRides || 0 };
    }
  });
  return true;
}

/** Read the previous app's IndexedDB key/value store (same origin only). */
function readLegacyIdb(key) {
  return new Promise((resolve) => {
    if (!('indexedDB' in window)) return resolve(null);
    let req;
    try { req = indexedDB.open('swiss_travel_companion_db', 1); } catch { return resolve(null); }
    req.onupgradeneeded = () => {
      // Create the same schema the previous app used (also used for documents).
      const db = req.result;
      if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv');
      if (!db.objectStoreNames.contains('documents')) {
        db.createObjectStore('documents', { keyPath: 'id' }).createIndex('by_trip', 'tripId', { unique: false });
      }
    };
    req.onerror = () => resolve(null);
    req.onsuccess = () => {
      const db = req.result;
      try {
        const get = db.transaction('kv', 'readonly').objectStore('kv').get(key);
        get.onsuccess = () => { resolve(get.result ?? null); db.close(); };
        get.onerror = () => { resolve(null); db.close(); };
      } catch { resolve(null); db.close(); }
    };
  });
}

/**
 * One-time import of data saved by earlier versions of this trip app on the
 * same origin (e.g. if both are served from your-name.github.io).
 */
export async function importLegacyOnce() {
  if (state.legacyImported) return false;
  let imported = false;
  const lsState = safeParse(localStorage.getItem(`stc_backup_v1:trip_state:${LEGACY_TRIP_ID}`));
  const idbState = await readLegacyIdb(`trip_state:${LEGACY_TRIP_ID}`);
  const htmlState = safeParse(localStorage.getItem('zermatt_2026_travel_v1'));
  for (const u of [idbState, lsState]) if (u) imported = applyLegacyUserState(u) || imported;
  if (htmlState) {
    imported = applyLegacyUserState({
      checks: htmlState.checks, doneSteps: htmlState.doneSteps, notes: htmlState.notes,
      gvaTicketMode: htmlState.gvaTicketMode, gvaStep: htmlState.gvaStep,
    }) || imported;
  }
  update((s) => { s.legacyImported = true; }, { silent: !imported });
  return imported;
}

/* ───────────────────────── small helpers ───────────────────────── */

export const uid = (prefix = 'id') => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
