/**
 * APP — bootstrap, router, global interactions, live ticker, theme,
 * connectivity and service-worker updates.
 *
 * Routes (hash based, so GitHub Pages sub-paths just work):
 *   #/now · #/plan[/overview|/day1…/day4[/stepId]] · #/peaks · #/wallet[/bookingId]
 *   #/more[/transport|places|chf|checklist|photos|food|journal|emergency|settings[/…]]
 *
 * View contract: { render(ctx) → html, mount?(root, ctx) → cleanup, actions?, forms?, live? }
 */
import { initStore, getState, update, setPath, togglePath, subscribe, importLegacyOnce } from './core/store.js';
import { initClock, now, resolveNow, buildEvents, isSimulated, clearUrlSim, fmtTime, fmtDay, fmtCountdown, countdownUnits, isoDateIn, UK, CH } from './core/time.js';
import { html, raw } from './core/html.js';
import { icon, MARK } from './core/icons.js';
import { toast, copyText, haptic, closeSheet, openSheet } from './core/ui.js';
import { isOnline } from './core/net.js';
import { TRIP } from './data/trip.js';

import nowView from './views/now.js';
import planView from './views/plan.js';
import peaksView from './views/peaks.js';
import walletView, { openTaxiCard } from './views/wallet.js';
import moreView from './views/more.js';
import transportView from './views/transport.js';
import placesView from './views/places.js';
import converterView from './views/converter.js';
import checklistView from './views/checklist.js';
import photosView from './views/photos.js';
import foodView from './views/food.js';
import journalView from './views/journal.js';
import emergencyView, { openSosSheet, locate } from './views/emergency.js';
import settingsView from './views/settings.js';
import { addExpense } from './views/shared.js';

const TABS = [
  { id: 'now', label: 'Now', icon: 'now', view: nowView, title: 'Now & Next' },
  { id: 'plan', label: 'Plan', icon: 'plan', view: planView, title: 'Itinerary' },
  { id: 'peaks', label: 'Peaks', icon: 'peaks', view: peaksView, title: 'Peaks & weather' },
  { id: 'wallet', label: 'Wallet', icon: 'wallet', view: walletView, title: 'Wallet' },
  { id: 'more', label: 'More', icon: 'more', view: moreView, title: 'More' },
];
const SUBVIEWS = {
  transport: [transportView, 'Live trains'], places: [placesView, 'Places'], chf: [converterView, 'CHF converter'],
  checklist: [checklistView, 'Checklists'], photos: [photosView, 'Photo spots'], food: [foodView, 'Food & phrases'],
  journal: [journalView, 'Journal'], emergency: [emergencyView, 'Emergency'], settings: [settingsView, 'Settings'],
};
const THEME_COLORS = { light: '#EB0000', dark: '#141519', glare: '#000000' };
const THEME_ORDER = ['light', 'dark', 'glare'];
const THEME_ICON = { light: 'sun', dark: 'moon', glare: 'contrast' };

let current = { view: null, ctx: null, cleanup: null };
let lastSignature = '';
let renderQueued = false;
let pendingPop = null;
let lastRouteKey = null;
let tickCount = 0;

/* ───────────────────────── routing ───────────────────────── */

function parseRoute() {
  const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map((p) => { try { return decodeURIComponent(p); } catch { return p; } });
  const tab = TABS.some((t) => t.id === parts[0]) ? parts[0] : 'now';
  return { tab, sub: parts[1] || '', param: parts.slice(2), key: parts.join('/') };
}

function resolveView(route) {
  if (route.tab === 'more' && SUBVIEWS[route.sub]) {
    const [view, title] = SUBVIEWS[route.sub];
    return { view, title };
  }
  const t = TABS.find((x) => x.id === route.tab);
  return { view: t.view, title: t.title };
}

function makeCtx(route, isRouteChange) {
  const t = now();
  return { route, t, nowCtx: resolveNow(t, buildEvents()), isRouteChange, rerender: () => render(false) };
}

const signature = (ctx) => {
  const n = ctx.nowCtx;
  return [n.phase, n.dayId, n.current.map((e) => e.id).join(','), n.next?.id].join('|');
};

function render(isRouteChange = false) {
  const route = parseRoute();
  const { view, title } = resolveView(route);
  const main = document.getElementById('view');
  const routeChanged = isRouteChange || route.key !== lastRouteKey;
  lastRouteKey = route.key;
  const ctx = makeCtx(route, routeChanged);

  if (current.cleanup) { try { current.cleanup(); } catch (err) { console.warn(err); } }
  const scrollY = window.scrollY;
  const active = document.activeElement;
  const focusId = active && main.contains(active) && active.id ? active.id : null;

  let out;
  try {
    out = view.render(ctx);
  } catch (err) {
    console.error(err);
    out = html`<div class="card card-pad"><p><strong>This screen hit a snag.</strong></p><p class="muted small">${String(err.message || err)}</p><a class="btn btn-primary" href="#/now">Back to Now</a></div>`;
  }
  main.innerHTML = String(out);
  main.dataset.view = view.id || route.tab;
  if (routeChanged) window.scrollTo(0, 0);
  else window.scrollTo(0, scrollY);

  current = { view, ctx, cleanup: null };
  try { current.cleanup = view.mount?.(main, ctx) || null; } catch (err) { console.error(err); }

  if (focusId) {
    const el = document.getElementById(focusId);
    if (el) { el.focus({ preventScroll: true }); if (typeof el.setSelectionRange === 'function' && el.type === 'text') { const n = el.value.length; el.setSelectionRange(n, n); } }
  }
  if (pendingPop) {
    main.querySelector(`[data-path="${CSS.escape(pendingPop)}"]`)?.classList.add('pop');
    pendingPop = null;
  }
  document.title = `${title} · Zermatt 2026`;
  updateChrome(ctx);
  lastSignature = signature(ctx);
}

function queueRender() {
  if (renderQueued) return;
  renderQueued = true;
  requestAnimationFrame(() => { renderQueued = false; render(false); });
}

/* ───────────────────────── chrome (header, nav, preview bar) ───────────────────────── */

function buildChrome() {
  document.getElementById('brand-mark').innerHTML = String(MARK);
  document.getElementById('tabbar').innerHTML = String(html`${TABS.map((t) => html`<a class="tab" href="#/${t.id}" data-tab="${t.id}">
    <span class="tab-ico">${icon(t.icon, { size: 24 })}</span><span class="tab-label">${t.label}</span></a>`)}`);
  document.getElementById('sos-btn').innerHTML = String(html`${icon('sos', { size: 18 })}<span>SOS</span>`);
}

function headerSub(ctx) {
  const { phase, dayId, t } = ctx.nowCtx;
  if (phase === 'pre') {
    const days = Math.round((Date.parse(TRIP.days[0].dateIso) - Date.parse(isoDateIn(t, UK))) / 86400000);
    if (days <= 0) return 'Travel day — have a great trip!';
    return days === 1 ? 'Tomorrow! · Wed 16 Dec' : `${days} days to go · ${TRIP.dateRangeLabel.replace(' 2026', '')}`;
  }
  if (phase === 'post') return 'Trip complete · Dec 2026';
  const day = TRIP.days.find((d) => d.id === dayId);
  return day ? day.tabLabel : 'On the move';
}

function updateChrome(ctx) {
  for (const a of document.querySelectorAll('#tabbar .tab')) {
    const on = a.dataset.tab === ctx.route.tab;
    a.classList.toggle('is-on', on);
    if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  }
  document.getElementById('brand-sub').textContent = headerSub(ctx);
  const bar = document.getElementById('preview-bar');
  const sim = isSimulated();
  bar.hidden = !sim;
  document.body.classList.toggle('has-preview', sim);
  if (sim) bar.querySelector('[data-sim-time]').textContent = `${fmtDay(ctx.t, CH)} · ${fmtTime(ctx.t, CH)} Zermatt`;
  updateNet();
}

function updateNet() {
  const pill = document.getElementById('net-pill');
  const on = isOnline();
  pill.classList.toggle('is-offline', !on);
  pill.querySelector('.net-text').textContent = on ? 'Online' : 'Offline';
  pill.title = on ? 'Live data on' : 'Offline — showing saved data';
}

/* ───────────────────────── theme ───────────────────────── */

const darkMQ = matchMedia('(prefers-color-scheme: dark)');

function resolvedTheme() {
  const p = getState().prefs;
  return p.theme === 'auto' ? (darkMQ.matches ? 'dark' : 'light') : p.theme;
}

function applyTheme() {
  const p = getState().prefs;
  const theme = resolvedTheme();
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.dataset.text = p.textScale || 'md';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[theme]);
  const btn = document.getElementById('theme-btn');
  if (btn) {
    btn.innerHTML = String(icon(THEME_ICON[theme], { size: 22 }));
    btn.setAttribute('aria-label', `Theme: ${theme === 'glare' ? 'snow glare' : theme}${p.theme === 'auto' ? ' (auto)' : ''}. Tap to change.`);
  }
}

/* ───────────────────────── global actions ───────────────────────── */

const parseValue = (v, type) => {
  if (type === 'bool') return v === 'true';
  if (type === 'num') return Number(v);
  if (type === 'json') { try { return JSON.parse(v); } catch { return null; } }
  return v;
};

const GLOBAL = {
  async copy(el) {
    const text = el.dataset.copy;
    const ok = await copyText(text);
    haptic(10);
    if (el.classList.contains('is-masked')) {
      el.classList.add('is-revealed');
      setTimeout(() => el.classList.remove('is-revealed'), 5000);
    }
    el.classList.add('is-copied');
    setTimeout(() => el.classList.remove('is-copied'), 1200);
    toast(ok ? `Copied ${el.dataset.label || ''}: ${text}` : 'Couldn’t copy — long-press the text instead', { tone: ok ? 'ok' : 'warn' });
  },
  toggle(el) {
    pendingPop = el.dataset.path;
    const on = togglePath(el.dataset.path, { record: !!el.dataset.record });
    haptic(on ? [8, 40, 12] : 8);
  },
  set(el) {
    setPath(el.dataset.path, parseValue(el.dataset.value, el.dataset.type));
    haptic(6);
  },
  'theme-cycle'() {
    const cur = resolvedTheme();
    const next = THEME_ORDER[(THEME_ORDER.indexOf(cur) + 1) % THEME_ORDER.length];
    setPath('prefs.theme', next);
    toast(`Theme: ${next === 'glare' ? 'Snow glare (max contrast)' : next === 'dark' ? 'Dark' : 'Light'}`);
  },
  sos() { openSosSheet(); },
  'sch-zoom'(el) {
    const fig = el.closest('.schematic');
    const svg = fig?.querySelector('.sch-canvas > svg');
    if (!svg) return;
    openSheet({
      title: fig.querySelector('.schematic-head > span')?.textContent || 'Map',
      full: true,
      content: html`<div class="zoom-wrap">${raw(svg.outerHTML)}</div>
        ${fig.querySelector('.schematic-cap') ? html`<p class="schematic-cap">${fig.querySelector('.schematic-cap').textContent}</p>` : ''}
        <p class="muted small">Scroll sideways to see the whole map.</p>`,
    });
  },
  taxi(el) { openTaxiCard(el.dataset.stay); },
  locate(el) { locate(el); },
  'log-expense'(el) {
    const id = addExpense({ title: el.dataset.title, amount: Number(el.dataset.amount), currency: el.dataset.currency || 'CHF', category: el.dataset.category || 'food', dayId: el.dataset.day });
    haptic(10);
    toast(`Logged CHF ${el.dataset.amount} · ${el.dataset.title}`, {
      actionLabel: 'Undo',
      onAction: () => update((s) => { s.expenses = s.expenses.filter((e) => e.id !== id); }),
    });
  },
  'sim-exit'() {
    clearUrlSim();
    if (new URLSearchParams(location.search).has('now')) {
      history.replaceState(null, '', location.pathname + location.hash);
    }
    update((s) => { s.prefs.sim = null; });
    toast('Back to the real time');
  },
};

async function onClick(e) {
  const ext = e.target.closest('a[target="_blank"]');
  if (ext && !isOnline()) {
    e.preventDefault();
    toast('You’re offline — this page needs a connection', { tone: 'warn', actionLabel: 'Try anyway', onAction: () => window.open(ext.href, '_blank', 'noopener') });
    return;
  }
  const el = e.target.closest('[data-action]');
  if (!el || el.disabled || el.getAttribute('aria-disabled') === 'true') return;
  const name = el.dataset.action;
  const handler = current.view?.actions?.[name] || GLOBAL[name];
  if (!handler) return;
  if (el.tagName === 'A') e.preventDefault();
  try {
    await handler(el, e, { ...(current.ctx || makeCtx(parseRoute(), false)), rerender: () => render(false) });
  } catch (err) {
    console.error(err);
    toast('Something went wrong — please try again', { tone: 'warn' });
  }
}

/* ───────────────────────── two-way bound inputs ───────────────────────── */

const pendingSaves = new Map();

function readValue(el) {
  if (el.type === 'checkbox') return el.checked;
  if (el.dataset.type === 'num') return el.value === '' ? null : Number(el.value);
  return el.value;
}

function flushSaves() {
  for (const [el, timer] of pendingSaves) {
    clearTimeout(timer);
    setPath(el.dataset.bind, readValue(el), { silent: true });
  }
  pendingSaves.clear();
}

function onInput(e) {
  const el = e.target.closest?.('[data-bind]');
  if (!el || !('live' in el.dataset)) return;
  clearTimeout(pendingSaves.get(el));
  pendingSaves.set(el, setTimeout(() => {
    pendingSaves.delete(el);
    setPath(el.dataset.bind, readValue(el), { silent: true });
  }, 350));
}

function onChange(e) {
  const el = e.target.closest?.('[data-bind]');
  if (!el) return;
  clearTimeout(pendingSaves.get(el));
  pendingSaves.delete(el);
  const v = readValue(el);
  if (el.dataset.type === 'num' && v != null && !Number.isFinite(v)) return;
  setPath(el.dataset.bind, v, { silent: !('rerender' in el.dataset) });
}

async function onSubmit(e) {
  const form = e.target.closest?.('form[data-form]');
  if (!form) return;
  e.preventDefault();
  const handler = current.view?.forms?.[form.dataset.form];
  if (!handler) return;
  try { await handler(form, current.ctx); } catch (err) { console.error(err); toast('Couldn’t save that — please try again', { tone: 'warn' }); }
}

/* ───────────────────────── ticker ───────────────────────── */

function unitsMarkup(ms) {
  const u = countdownUnits(ms);
  const cell = (v, l) => `<span class="cd-unit"><span class="cd-val num">${String(v).padStart(2, '0')}</span><span class="cd-lbl">${l}</span></span>`;
  return (u.d > 0 ? cell(u.d, u.d === 1 ? 'day' : 'days') : '') + cell(u.h, 'hrs') + cell(u.m, 'min') + cell(u.s, 'sec');
}

function tick() {
  const t = now();
  for (const el of document.querySelectorAll('[data-countdown]')) {
    const ms = Number(el.dataset.countdown) - t.getTime();
    if (el.dataset.format === 'units') el.innerHTML = unitsMarkup(ms);
    else el.textContent = fmtCountdown(ms, { seconds: el.dataset.format === 'short-sec' });
  }
  for (const el of document.querySelectorAll('[data-clock]')) el.textContent = fmtTime(el.dataset.real ? new Date() : t, el.dataset.clock);
  tickCount += 1;
  if (tickCount % 15 === 0 && !document.hidden && current.view) {
    const ctx = makeCtx(parseRoute(), false);
    const sig = signature(ctx);
    const typing = document.activeElement?.matches?.('input, textarea, select');
    if (sig !== lastSignature && !typing && !document.body.classList.contains('has-sheet')) {
      if (current.view.live) render(false);
      else { lastSignature = sig; document.getElementById('brand-sub').textContent = headerSub(ctx); }
    }
  }
}

/* ───────────────────────── service worker ───────────────────────── */

function registerSW() {
  if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
  let refreshing = false;
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (refreshing || !hadController) return;
    refreshing = true;
    location.reload();
  });
  navigator.serviceWorker.register('./sw.js').then((reg) => {
    const promptUpdate = (worker) => toast('A new version of the app is ready', {
      timeout: 0, actionLabel: 'Update', onAction: () => worker.postMessage({ type: 'SKIP_WAITING' }),
    });
    if (reg.waiting && navigator.serviceWorker.controller) promptUpdate(reg.waiting);
    reg.addEventListener('updatefound', () => {
      const w = reg.installing;
      w?.addEventListener('statechange', () => {
        if (w.state === 'installed' && navigator.serviceWorker.controller) promptUpdate(w);
        if (w.state === 'activated' && !hadController) toast('Ready to work offline ✓');
      });
    });
    // Look for updates whenever the app comes back to the foreground.
    document.addEventListener('visibilitychange', () => { if (!document.hidden && isOnline()) reg.update().catch(() => {}); });
  }).catch((err) => console.warn('[sw] registration failed', err));
}

/* ───────────────────────── boot ───────────────────────── */

function boot() {
  initStore();
  initClock();
  history.scrollRestoration = 'manual';
  buildChrome();
  applyTheme();
  darkMQ.addEventListener?.('change', applyTheme);

  document.addEventListener('click', onClick);
  document.addEventListener('input', onInput);
  document.addEventListener('change', onChange);
  document.addEventListener('submit', onSubmit);
  window.addEventListener('hashchange', () => { closeSheet(true); render(true); });
  window.addEventListener('pagehide', flushSaves);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) flushSaves();
    else if (current.view?.live) render(false);
  });

  window.addEventListener('online', () => { updateNet(); toast('Back online — live data on'); if (current.view) render(false); });
  window.addEventListener('offline', () => { updateNet(); toast('Offline — everything you need is saved on this phone', { tone: 'warn' }); });

  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); window.__bip = e; });
  window.addEventListener('appinstalled', () => { window.__bip = null; toast('Installed — find Zermatt 2026 on your Home Screen'); });

  subscribe(() => { applyTheme(); queueRender(); });

  render(true);
  document.body.classList.add('is-ready');
  setInterval(tick, 1000);
  registerSW();

  importLegacyOnce().then((imported) => {
    if (imported) toast('Imported your ticks & notes from the previous version of the app');
  }).catch(() => {});

  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) {
    navigator.storage?.persist?.().catch(() => {});
  }
}

boot();
