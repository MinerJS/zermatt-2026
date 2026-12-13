/**
 * DOCS — ticket PDFs & photos stored on this device (IndexedDB, offline).
 * ---------------------------------------------------------------------------
 * Uses the same database & store as the previous version of the app
 * (`swiss_travel_companion_db` → `documents`), so attachments saved there on
 * the same site appear here automatically. Files never leave your phone.
 */
const DB_NAME = 'swiss_travel_companion_db';
const DB_VERSION = 1;
const STORE = 'documents';
export const TRIP_ID = 'zermatt-2026';
export const MAX_BYTES = 25 * 1024 * 1024;

let dbPromise = null;

function openDb() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) { reject(new Error('Storage unavailable')); return; }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv');
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'id' }).createIndex('by_trip', 'tripId', { unique: false });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => { dbPromise = null; reject(req.error); };
  });
  return dbPromise;
}

function tx(mode, fn) {
  return openDb().then((db) => new Promise((resolve, reject) => {
    const t = db.transaction(STORE, mode);
    const req = fn(t.objectStore(STORE));
    t.oncomplete = () => resolve(req instanceof IDBRequest ? req.result : req);
    t.onerror = () => reject(t.error);
    t.onabort = () => reject(t.error);
  }));
}

/** All attachments for this trip, grouped by booking id. */
export async function listDocs() {
  const all = await tx('readonly', (s) => s.index('by_trip').getAll(TRIP_ID));
  const map = {};
  for (const d of all || []) (map[d.bookingId] ||= []).push(d);
  for (const list of Object.values(map)) list.sort((a, b) => String(a.updatedAt).localeCompare(String(b.updatedAt)));
  return map;
}

export function getDoc(id) {
  return tx('readonly', (s) => s.get(id));
}

export async function saveDoc(bookingId, file) {
  if (file.size > MAX_BYTES) throw new Error('File is larger than 25 MB.');
  const record = {
    id: `${TRIP_ID}:${bookingId}:${Date.now().toString(36)}`,
    tripId: TRIP_ID, bookingId,
    fileName: file.name || 'ticket', mimeType: file.type || 'application/octet-stream',
    size: file.size, updatedAt: new Date().toISOString(), blob: file,
  };
  await tx('readwrite', (s) => s.put(record));
  requestPersistence();
  return record;
}

export function deleteDoc(id) {
  return tx('readwrite', (s) => s.delete(id));
}

/** Ask the browser not to evict our offline data (best effort). */
export async function requestPersistence() {
  try {
    if (navigator.storage?.persisted && !(await navigator.storage.persisted())) await navigator.storage.persist();
  } catch { /* not supported */ }
}

export const fmtBytes = (n) => (n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
