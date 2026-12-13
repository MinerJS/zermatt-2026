/**
 * SHARED VIEW HELPERS — small render functions used across screens.
 */
import { html, raw, cx } from '../core/html.js';
import { icon } from '../core/icons.js';
import { getState, update, uid } from '../core/store.js';
import { now, dayIdFor } from '../core/time.js';
import { TRIP } from '../data/trip.js';
import { fixUrl, googleDirections, appleDirections, pinNavQuery, EXTRA_PLACES, intlTel } from '../data/links.js';

/* ───────────────────────── lookups ───────────────────────── */

const PIN_MAP = new Map((TRIP.mapPins || []).map((p) => [p.id, p]));
export const pinById = (id) => PIN_MAP.get(id) || null;

export function allBookings() {
  return [...TRIP.bookings, ...(getState().customBookings || [])];
}
export const bookingById = (id) => allBookings().find((b) => b.id === id) || null;
export const dayById = (id) => TRIP.days.find((d) => d.id === id) || null;

/** Add or remove one of a day's ideas from "my day" (it then shows on Now & Next). Returns true if now added. */
export function togglePick(day, id) {
  update((s) => {
    const list = s.dayPicks[day] || (s.dayPicks[day] = []);
    const i = list.indexOf(id);
    if (i >= 0) list.splice(i, 1);
    else list.push(id);
  });
  return (getState().dayPicks[day] || []).includes(id);
}

/** Resolve a place spec ({pin} | {place}) to { title, query, mode }. */
export function resolvePlace(spec) {
  if (!spec) return null;
  if (spec.pin) {
    const pin = pinById(spec.pin);
    return pin ? { title: pin.title, query: pinNavQuery(pin), mode: spec.mode || 'walking', pin } : null;
  }
  if (spec.place && EXTRA_PLACES[spec.place]) {
    const p = EXTRA_PLACES[spec.place];
    return { title: p.title, query: p.nav, mode: spec.mode || p.mode };
  }
  return null;
}

/* ───────────────────────── atoms ───────────────────────── */

export function tag(text, variant = 'muted', extra = '') {
  if (!text) return '';
  return html`<span class="${cx('tag', `tag-${variant}`, extra)}">${text}</span>`;
}

export function sectionHead(title, { sub, action, id, iconName } = {}) {
  return html`<div class="section-head" ${id ? raw(`id="${id}"`) : ''}>
    <h2 class="section-title">${iconName ? icon(iconName, { size: 20 }) : ''}${title}</h2>
    ${action || ''}
  </div>${sub ? html`<p class="section-sub">${sub}</p>` : ''}`;
}

export function pageHead(title, sub, { back, actions } = {}) {
  return html`<header class="page-head">
    ${back ? html`<a class="back-link" href="${back}" aria-label="Back">${icon('back', { size: 22 })}<span>Back</span></a>` : ''}
    <div class="page-head-row">
      <h1 class="page-title">${title}</h1>
      ${actions || ''}
    </div>
    ${sub ? html`<p class="page-sub">${sub}</p>` : ''}
  </header>`;
}

/** Big round tick button bound to a boolean path in state. */
export function tickButton(path, on, label, { record = false } = {}) {
  return html`<button type="button" class="${cx('tick', on && 'is-on')}" data-action="toggle" data-path="${path}" ${record ? raw('data-record="1"') : ''}
    aria-pressed="${on ? 'true' : 'false'}" aria-label="${on ? 'Untick' : 'Tick'}: ${label}">${icon('check', { size: 22 })}</button>`;
}

export function emptyState(text, iconName = 'info') {
  return html`<div class="empty">${icon(iconName, { size: 28 })}<p>${text}</p></div>`;
}

/** External link (trip-data URLs go through fixUrl). */
export function linkBtn(url, label, { primary = false, iconName = 'external', cls = '' } = {}) {
  return html`<a class="${cx('btn', primary ? 'btn-primary' : 'btn-ghost', cls)}" href="${fixUrl(url)}" target="_blank" rel="noopener noreferrer">
    ${icon(iconName, { size: 18 })}<span>${label}</span></a>`;
}

export function telBtn(number, label, { cls = 'btn btn-ghost' } = {}) {
  return html`<a class="${cls}" href="${intlTel(number)}">${icon('phone', { size: 18 })}<span>${label}</span></a>`;
}

export function copyBtn(value, label, buttonText) {
  return html`<button type="button" class="btn btn-ghost" data-action="copy" data-copy="${value}" data-label="${label}">
    ${icon('copy', { size: 18 })}<span>${buttonText || `Copy ${label}`}</span></button>`;
}

/** Google + Apple walking/transit/driving directions buttons. */
export function directionsButtons(spec, { compact = false } = {}) {
  const p = resolvePlace(spec);
  if (!p) return '';
  const word = { walking: 'Walk', transit: 'Transit', driving: 'Drive' }[p.mode] || 'Go';
  return html`<div class="${cx('dir-row', compact && 'dir-row-compact')}">
    <a class="btn btn-primary btn-dir" href="${googleDirections(p.query, p.mode)}" target="_blank" rel="noopener noreferrer" aria-label="${word} to ${p.title} in Google Maps">
      ${icon(p.mode === 'driving' ? 'car' : p.mode === 'transit' ? 'bus' : 'walk', { size: 20 })}<span>${word} · Google</span></a>
    <a class="btn btn-ghost btn-dir" href="${appleDirections(p.query, p.mode)}" target="_blank" rel="noopener noreferrer" aria-label="${word} to ${p.title} in Apple Maps">
      ${icon('map', { size: 20 })}<span>Apple Maps</span></a>
  </div>`;
}

/* ───────────────────────── trip-data blocks ───────────────────────── */

const ALERT_ICON = { warn: 'warn', danger: 'warn', info: 'info', good: 'check' };

/** TripAlert → alert box (phone links dial internationally). */
export function alertBox(a) {
  const phone = a.phoneLink ? a.phoneLink.replace(/^tel:/, '') : null;
  return html`<div class="${cx('alert', `alert-${a.variant || 'info'}`)}" role="note">
    <div class="alert-icon" aria-hidden="true">${a.icon ? html`<span class="emoji">${a.icon}</span>` : icon(ALERT_ICON[a.variant] || 'info')}</div>
    <div class="alert-main">
      <p class="alert-title">${a.title}</p>
      ${a.body ? html`<p class="alert-body">${a.body}</p>` : ''}
      ${phone ? html`<div class="btn-row">${telBtn(phone, a.phoneLabel || `Call ${phone}`, { cls: 'btn btn-sm btn-strong' })}</div>` : ''}
    </div>
  </div>`;
}

/** Step actions from the trip data (copy / link / tel / vault). */
export function stepActions(actions = []) {
  if (!actions.length) return '';
  return html`<div class="btn-row wrap">${actions.map((a) => {
    if (a.type === 'copy') return copyBtn(a.value, a.label, a.buttonText);
    if (a.type === 'link') return linkBtn(a.url, a.buttonText, { primary: a.primary });
    if (a.type === 'tel') return telBtn(a.phone, a.buttonText);
    if (a.type === 'vault') return html`<a class="btn btn-ghost" href="#/wallet/${a.bookingId}">${icon('wallet', { size: 18 })}<span>${a.buttonText}</span></a>`;
    return '';
  })}</div>`;
}

const MODE_ICON = { walk: 'walk', bus: 'bus', tram: 'tram', train: 'train', flight: 'plane', funicular: 'lift', transfer: 'transfer' };

/** One TransitLeg. */
export function legRow(leg) {
  return html`<div class="leg">
    <div class="${cx('leg-mode', `mode-${leg.mode}`)}" aria-hidden="true">${icon(MODE_ICON[leg.mode] || 'route', { size: 20 })}</div>
    <div class="leg-body">
      <p class="leg-line">${leg.lineLabel}</p>
      <div class="leg-stops">
        <p><span class="leg-dot"></span><span><strong>${leg.fromStop}</strong>${leg.fromTime ? html` · <span class="num">${leg.fromTime}</span>` : ''}${leg.fromPlatform ? html` · ${leg.fromPlatform}` : ''}</span></p>
        <p><span class="leg-dot leg-dot-end"></span><span><strong>${leg.toStop}</strong>${leg.toTime ? html` · <span class="num">${leg.toTime}</span>` : ''}${leg.toPlatform ? html` · ${leg.toPlatform}` : ''}</span></p>
      </div>
      <p class="leg-meta">${icon('now', { size: 14 })} ${leg.duration}${leg.stopsCount ? html` · ${leg.stopsCount}` : ''}${leg.costTag ? html` · <span class="tag tag-muted">${leg.costTag}</span>` : ''}</p>
      ${leg.notes ? html`<p class="leg-notes">${leg.notes}</p>` : ''}
      ${leg.directionsUrl || leg.appleMapsUrl ? html`<div class="btn-row wrap">
        ${leg.directionsUrl ? linkBtn(leg.directionsUrl, 'Google Maps', { iconName: 'map', cls: 'btn-sm' }) : ''}
        ${leg.appleMapsUrl ? linkBtn(leg.appleMapsUrl, 'Apple Maps', { iconName: 'map', cls: 'btn-sm' }) : ''}
      </div>` : ''}
    </div>
  </div>`;
}

/** TransitLegBanner → station-board style strip. */
export function boardBanner(b) {
  return html`<div class="banner" role="group" aria-label="${b.badge}: ${b.fromStation} ${b.fromTime} to ${b.toStation} ${b.toTime}">
    <div class="banner-end">
      <span class="banner-time num">${b.fromTime}</span>
      <span class="banner-station">${b.fromStation}</span>
      <span class="banner-plat">${b.fromPlatform}</span>
    </div>
    <div class="banner-mid">
      <span class="${cx('banner-badge', b.badgeVariant && `tone-${b.badgeVariant}`)}">${b.badge}</span>
      <span class="banner-line" aria-hidden="true"></span>
      <span class="banner-dur">${b.durationLabel}</span>
    </div>
    <div class="banner-end banner-end-right">
      <span class="banner-time num">${b.toTime}</span>
      <span class="banner-station">${b.toStation}</span>
      <span class="banner-plat">${b.toPlatform}</span>
    </div>
  </div>`;
}

/** PointToPointRoute card. */
export function routeCard(r, { open = false } = {}) {
  return html`<details class="card route-card" ${open ? raw('open') : ''}>
    <summary class="route-sum">
      <span class="route-title">${r.title}</span>
      <span class="route-meta">${r.badge ? tag(r.badge.text, r.badge.variant) : ''}<span class="muted small">${icon('now', { size: 14 })} ${r.totalDuration}</span></span>
      <span class="chev" aria-hidden="true">${icon('chevronDown', { size: 20 })}</span>
    </summary>
    <div class="route-body">
      <p class="route-od"><strong>${r.origin}</strong> → <strong>${r.destination}</strong></p>
      <p class="muted">${r.summary}</p>
      <div class="legs">${r.legs.map(legRow)}</div>
      <div class="btn-row wrap">
        ${r.googleMapsUrl ? linkBtn(r.googleMapsUrl, 'Google Maps', { iconName: 'map' }) : ''}
        ${r.appleMapsUrl ? linkBtn(r.appleMapsUrl, 'Apple Maps', { iconName: 'map' }) : ''}
        ${r.sbbUrl ? linkBtn(r.sbbUrl, 'SBB timetable', { iconName: 'train' }) : ''}
      </div>
    </div>
  </details>`;
}

export const EVENT_ICON = {
  drive: 'car', bus: 'bus', airport: 'plane', flight: 'plane', walk: 'walk', train: 'train', transfer: 'transfer',
  stay: 'bed', free: 'sparkle', task: 'checklist', meal: 'food', activity: 'peaks', custom: 'edit',
};

/** Two-traveller display ("Jermin & Deirdre"). */
export const travellerFirstNames = () => TRIP.travellers.map((n) => n.split(' ')[0]);

/* ───────────────────────── expenses ───────────────────────── */

/** Add an expense to the journal (used by presets, converter, lockers…). */
export function addExpense({ title, amount, currency = 'CHF', category = 'food', dayId, paidBy = '' }) {
  const id = uid('exp');
  update((s) => {
    s.expenses.push({ id, at: new Date().toISOString(), dayId: dayId || dayIdFor(now()) || 'day1', title, amount: Number(amount) || 0, currency, category, paidBy });
  });
  return id;
}

export function removeExpense(id) {
  update((s) => { s.expenses = s.expenses.filter((e) => e.id !== id); });
}
