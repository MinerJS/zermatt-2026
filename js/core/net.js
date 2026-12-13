/**
 * NET — fetch with timeout + "last good copy" offline fallback.
 * ---------------------------------------------------------------------------
 * liveData(name, loader) returns the freshest data it can:
 *   1. a recent cached copy (if younger than maxAge) — no network used
 *   2. a fresh network copy (saved to localStorage for later)
 *   3. the last saved copy, flagged stale, when offline or the API fails
 * Add `?offline` to the URL to rehearse dead-zone behaviour.
 */
import { cache } from './store.js';

const FORCE_OFFLINE = new URLSearchParams(location.search).has('offline');

export const isOnline = () => !FORCE_OFFLINE && navigator.onLine !== false;

/**
 * Plain-words reason fresh data is missing: no signal at all, or the live
 * service itself failing (e.g. an API returning 504 while the phone is online).
 * @param {string} service  name shown to the traveller, e.g. 'SBB'
 */
export const whyStale = (service) => (isOnline() ? `${service} isn’t responding` : 'Offline');

export async function fetchJSON(url, { timeout = 12000 } = {}) {
  if (!isOnline()) throw new Error('offline');
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeout);
  try {
    const res = await fetch(url, { signal: ctrl.signal, cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

const inFlight = new Map();

/**
 * @returns {Promise<{data:any, savedAt:number|null, fresh:boolean, error?:Error}>}
 */
export function liveData(name, loader, { maxAge = 10 * 60 * 1000, force = false } = {}) {
  const cached = cache.get(name);
  if (!force && cached && Date.now() - cached.savedAt < maxAge) {
    return Promise.resolve({ ...cached, fresh: true, fromCache: true });
  }
  if (inFlight.has(name)) return inFlight.get(name);
  const job = (async () => {
    try {
      const data = await loader();
      return { ...cache.set(name, data), fresh: true };
    } catch (error) {
      if (cached) return { ...cached, fresh: false, error };
      return { data: null, savedAt: null, fresh: false, error };
    } finally {
      inFlight.delete(name);
    }
  })();
  inFlight.set(name, job);
  return job;
}

/** Synchronous peek at the last saved copy (for instant first paint). */
export function peek(name) {
  return cache.get(name);
}
