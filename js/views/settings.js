/**
 * SETTINGS — theme & text size, preview ("rehearse the trip") clock,
 * offline readiness, install, backup/restore, about & credits.
 */
import { html, raw, cx } from '../core/html.js';
import { icon } from '../core/icons.js';
import { getState, update, exportBundle, importBundle, resetState, storageBytes, cache, APP_VERSION } from '../core/store.js';
import { toast, confirmDialog, shareOrDownload, pickFile } from '../core/ui.js';
import { isOnline } from '../core/net.js';
import { LINK_FIXES } from '../data/links.js';
import { toDate, fmtDayTime, fmtAgo, simInfo, clearUrlSim, parseLocalInput, isoDateIn, fmtTime, now, UK, CH } from '../core/time.js';
import { loadWeather } from '../services/weather.js';
import { loadRates } from '../services/fx.js';
import { loadBoard } from '../services/sbb.js';
import { pageHead, sectionHead } from './shared.js';

const PRESETS = [
  { label: 'Day 1 · 08:20 at Purple Parking', at: ['2026-12-16', '08:20', UK] },
  { label: 'Day 1 · 13:30 landed in Geneva', at: ['2026-12-16', '13:30', CH] },
  { label: 'Day 2 · 10:50 leaving the hotel', at: ['2026-12-17', '10:50', CH] },
  { label: 'Day 2 · 13:25 Visp transfer', at: ['2026-12-17', '13:25', CH] },
  { label: 'Day 3 · 09:00 free day', at: ['2026-12-18', '09:00', CH] },
  { label: 'Day 4 · 12:20 lockers → train', at: ['2026-12-19', '12:20', CH] },
  { label: 'Day 4 · 19:40 back at Gatwick', at: ['2026-12-19', '19:40', UK] },
];

function seg(path, value, options) {
  return html`<div class="seg" role="radiogroup">${options.map(([v, label]) => html`<button type="button" role="radio" aria-checked="${v === value}" class="${cx(v === value && 'is-on')}" data-action="set" data-path="${path}" data-value="${v}">${label}</button>`)}</div>`;
}

const kb = (n) => (n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

export default {
  id: 'settings',
  render() {
    const s = getState();
    const sim = simInfo();
    const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    const ios = /iP(hone|ad|od)/.test(navigator.userAgent);
    const w = cache.get('weather');
    const fx = cache.get('fx');
    const boards = cache.keys().filter((k) => k.startsWith('board:'));
    const swReady = !!navigator.serviceWorker?.controller;
    const t = now();
    return html`<div class="view-settings">
      ${pageHead('Settings', `Zermatt 2026 · version ${APP_VERSION}`, { back: '#/more' })}

      <section class="section">
        ${sectionHead('Display', { iconName: 'contrast' })}
        <div class="card card-pad form">
          <p class="field-label">Theme</p>
          ${seg('prefs.theme', s.prefs.theme, [['auto', 'Auto'], ['light', 'Light'], ['dark', 'Dark'], ['glare', 'Snow glare']])}
          <p class="muted small">Snow glare = maximum contrast for bright sun on snow.</p>
          <p class="field-label">Text size</p>
          ${seg('prefs.textScale', s.prefs.textScale, [['md', 'Standard'], ['lg', 'Large'], ['xl', 'Extra large']])}
          <button type="button" class="${cx('toggle-row', s.prefs.blurCodes && 'is-on')}" data-action="set" data-path="prefs.blurCodes" data-value="${!s.prefs.blurCodes}" data-type="bool" aria-pressed="${s.prefs.blurCodes}">
            <span class="toggle-box">${icon('check', { size: 16 })}</span><span><strong>Hide booking codes</strong><small>Blur codes until tapped — for showing your screen around</small></span></button>
        </div>
      </section>

      <section class="section">
        ${sectionHead('Rehearse the trip', { iconName: 'now', sub: 'Preview the Now screen at any moment of the trip. Times are local to where you’ll be.' })}
        <div class="card card-pad form">
          <p class="${cx('sim-state', sim && 'is-on')}">${sim ? html`${icon('now', { size: 16 })} Previewing <strong>${fmtDayTime(t, CH)}</strong> (Zermatt time)` : html`${icon('check', { size: 16 })} Using the real time`}</p>
          <div class="chips">${PRESETS.map((p, i) => html`<button type="button" class="chip" data-action="sim-preset" data-i="${i}">${p.label}</button>`)}</div>
          <label class="field"><span>Custom moment (Zermatt time)</span>
            <input type="datetime-local" id="sim-input" value="${isoDateIn(t, CH)}T${fmtTime(t, CH)}" min="2026-12-01T00:00" max="2026-12-31T23:59"></label>
          <div class="btn-row wrap">
            <button type="button" class="btn btn-primary" data-action="sim-apply">${icon('now', { size: 18 })}<span>Preview this time</span></button>
            ${sim ? html`<button type="button" class="btn btn-ghost" data-action="sim-clear">${icon('close', { size: 18 })}<span>Back to real time</span></button>` : ''}
          </div>
        </div>
      </section>

      <section class="section">
        ${sectionHead('Offline readiness', { iconName: 'wifi' })}
        <div class="card card-pad">
          <ul class="ready-list">
            <li class="${cx(swReady && 'is-ok')}">${icon(swReady ? 'check' : 'warn', { size: 18 })}<span>${swReady ? 'App saved for offline use' : 'App not cached yet — reload once while online'}</span></li>
            <li class="is-ok">${icon('check', { size: 18 })}<span>Itinerary, bookings, maps & guides are built in</span></li>
            <li class="${cx(w && 'is-ok')}">${icon(w ? 'check' : 'warn', { size: 18 })}<span>Weather ${w ? `saved ${fmtAgo(w.savedAt)}` : 'not saved yet'}</span></li>
            <li class="${cx(fx && 'is-ok')}">${icon(fx ? 'check' : 'warn', { size: 18 })}<span>Exchange rate ${fx ? `saved ${fmtAgo(fx.savedAt)}` : 'not saved yet (trip rate 0.91 used)'}</span></li>
            <li class="${cx(boards.length && 'is-ok')}">${icon(boards.length ? 'check' : 'warn', { size: 18 })}<span>${boards.length} departure board${boards.length === 1 ? '' : 's'} saved</span></li>
          </ul>
          <button type="button" class="btn btn-primary btn-block" data-action="prefetch" ${isOnline() ? '' : raw('disabled')}>${icon('download', { size: 18 })}<span>${isOnline() ? 'Save everything for offline now' : 'Connect to refresh offline data'}</span></button>
          <p class="muted small" data-storage>This app uses ~${kb(storageBytes())} of storage on this phone.</p>
        </div>
      </section>

      <section class="section">
        ${sectionHead('Install', { iconName: 'download' })}
        <div class="card card-pad">
          ${standalone ? html`<p>${icon('check', { size: 18 })} Installed — you’re running the Home Screen app.</p>`
            : ios ? html`<p>In <strong>Safari</strong>, tap <strong>Share</strong> ${icon('share', { size: 16 })} → <strong>Add to Home Screen</strong>. Then open it once while online.</p>`
            : html`<p>Install from your browser menu (“Install app” / “Add to Home screen”).</p>
              <button type="button" class="btn btn-primary" data-action="install" ${window.__bip ? '' : raw('hidden')}>${icon('download', { size: 18 })}<span>Install now</span></button>`}
        </div>
      </section>

      <section class="section">
        ${sectionHead('Backup & data', { iconName: 'layers' })}
        <div class="btn-grid">
          <button type="button" class="btn btn-ghost" data-action="backup">${icon('download', { size: 18 })}<span>Export backup</span></button>
          <button type="button" class="btn btn-ghost" data-action="restore">${icon('upload', { size: 18 })}<span>Restore backup</span></button>
        </div>
        <p class="muted small">Ticks, notes, journal & expenses live only on this phone. Export a backup to move them to another phone (or to your travel partner). Backups from the previous version of the app can be restored too.</p>
        <button type="button" class="btn btn-danger btn-block" data-action="reset">${icon('trash', { size: 18 })}<span>Erase my data on this phone</span></button>
      </section>

      <section class="section about">
        ${sectionHead('About & credits', { iconName: 'info' })}
        <div class="card card-pad small">
          <p><strong>Live data (free, no accounts):</strong> weather by <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">Open-Meteo.com</a> (CC BY 4.0) · exchange rates by <a href="https://frankfurter.dev/" target="_blank" rel="noopener noreferrer">Frankfurter</a> (ECB reference rates) with <a href="https://www.exchangerate-api.com/" target="_blank" rel="noopener noreferrer">ExchangeRate-API</a> as backup · departures by <a href="https://transport.opendata.ch/" target="_blank" rel="noopener noreferrer">transport.opendata.ch</a> (SBB open data).</p>
          <p><strong>Updated links:</strong> some links in the original trip data have moved; buttons open the new address automatically:</p>
          <ul class="bullets">${Object.entries(LINK_FIXES).map(([from, to]) => html`<li><span class="mono break">${from.replace(/^https:\/\//, '')}</span> → <span class="mono break">${to.replace(/^https:\/\//, '')}</span></li>`)}
            <li>Zomato restaurant searches (Zomato closed in Switzerland & the UK) → Google search for the same restaurant.</li></ul>
          <p><strong>Privacy:</strong> no tracking, no analytics, no cookies. Your personal entries never leave this device.</p>
        </div>
      </section>
    </div>`;
  },

  mount(root) {
    navigator.storage?.estimate?.().then((est) => {
      const el = root.querySelector('[data-storage]');
      if (el && est?.usage) el.textContent = `This app uses ~${kb(storageBytes())} of saved data (${kb(est.usage)} including cached app files and tickets).`;
    }).catch(() => {});
  },

  actions: {
    'sim-preset'(el) {
      const p = PRESETS[Number(el.dataset.i)];
      const target = toDate(p.at).getTime();
      clearUrlSim();
      update((s) => { s.prefs.sim = { target, setAt: Date.now() }; });
      toast(`Previewing ${p.label}`, { actionLabel: 'Open Now', onAction: () => { location.hash = '#/now'; } });
    },
    'sim-apply'() {
      const v = document.getElementById('sim-input')?.value;
      const d = parseLocalInput(v, CH);
      if (!d) { toast('Pick a date and time first', { tone: 'warn' }); return; }
      clearUrlSim();
      update((s) => { s.prefs.sim = { target: d.getTime(), setAt: Date.now() }; });
      toast('Preview time set', { actionLabel: 'Open Now', onAction: () => { location.hash = '#/now'; } });
    },
    'sim-clear'() {
      clearUrlSim();
      update((s) => { s.prefs.sim = null; });
      toast('Back to the real time');
    },
    async prefetch(el, ev, ctx) {
      el.disabled = true;
      el.classList.add('is-busy');
      const jobs = [
        loadWeather({ force: true }), loadRates({ force: true }),
        ...['zermatt', 'visp', 'geneva', 'gva', 'kirchbruecke', 'taesch'].map((k) => loadBoard(k, { force: true })),
      ];
      const res = await Promise.all(jobs.map((j) => j.catch(() => ({ fresh: false }))));
      const ok = res.filter((r) => r.fresh).length;
      // Re-download the app files as one complete set, and check for a newer version.
      const reg = await navigator.serviceWorker?.getRegistration().catch(() => null);
      reg?.active?.postMessage({ type: 'PRECACHE' });
      reg?.update().catch(() => {});
      toast(ok === res.length ? 'Everything saved for offline ✓' : `${ok}/${res.length} sources updated — the rest kept their saved copy`, { tone: ok ? 'ok' : 'warn' });
      ctx.rerender();
    },
    async install(el) {
      const p = window.__bip;
      if (!p) return;
      p.prompt();
      await p.userChoice.catch(() => {});
      window.__bip = null;
      el.hidden = true;
    },
    async backup() {
      const stamp = new Date().toISOString().slice(0, 10);
      const res = await shareOrDownload({ filename: `zermatt-2026-backup-${stamp}.json`, mime: 'application/json', text: JSON.stringify(exportBundle(), null, 2) });
      if (res !== 'cancelled') toast('Backup exported');
    },
    async restore() {
      const file = await pickFile('application/json,.json');
      if (!file) return;
      try {
        const obj = JSON.parse(await file.text());
        if (!(await confirmDialog('Replace the data on this phone with this backup?', { okLabel: 'Restore' }))) return;
        const kind = importBundle(obj);
        toast(kind === 'legacy' ? 'Imported your previous app’s backup' : 'Backup restored');
      } catch (err) {
        toast(err.message || 'That file could not be read', { tone: 'warn' });
      }
    },
    async reset() {
      if (!(await confirmDialog('This erases your ticks, notes, journal, expenses and codes on this phone. Your trip itinerary stays. Export a backup first if unsure.', { okLabel: 'Erase', danger: true, title: 'Erase my data?' }))) return;
      resetState();
      toast('Your data was erased');
    },
  },
};
