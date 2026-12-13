/**
 * PLACES — every map pin & route from the trip, an offline schematic map,
 * favourites, walking directions and "add to my day".
 */
import { html, raw, cx, esc } from '../core/html.js';
import { icon } from '../core/icons.js';
import { getState, update, uid } from '../core/store.js';
import { toast, fmtMoney } from '../core/ui.js';
import { TRIP } from '../data/trip.js';
import { fixUrl } from '../data/links.js';
import { pageHead, sectionHead, tag, directionsButtons, dayById, linkBtn } from './shared.js';

const REGIONS = [
  { id: 'zermatt', label: 'Zermatt' },
  { id: 'geneva', label: 'Geneva' },
  { id: 'corridor', label: 'Journey' },
];
const KINDS = [
  { id: 'all', label: 'All' },
  { id: 'booking', label: 'Bookings' },
  { id: 'bus-stop', label: 'Stops & stations' },
  { id: 'destination', label: 'Sights' },
  { id: 'dining', label: 'Food & drink' },
];
const KIND_TAG = { booking: ['Booking', 'red'], 'bus-stop': ['Transit', 'blue'], destination: ['Sight', 'teal'], dining: ['Dining', 'amber'] };

let region = 'zermatt';
let kind = 'all';
let favOnly = false;

/* ───────────────────────── schematic map ───────────────────────── */

function mapSVG(pins, routes, focusId) {
  const W = 360;
  const H = 270;
  const pad = 22;
  const pts = [...pins.map((p) => ({ lat: p.lat, lng: p.lng })), ...routes.flatMap((r) => r.waypoints)];
  if (!pts.length) return '';
  const lats = pts.map((p) => p.lat);
  const lngs = pts.map((p) => p.lng);
  const minLat = Math.min(...lats); const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs); const maxLng = Math.max(...lngs);
  const k = Math.cos((((minLat + maxLat) / 2) * Math.PI) / 180);
  const w = Math.max((maxLng - minLng) * k, 1e-4);
  const h = Math.max(maxLat - minLat, 1e-4);
  const scale = Math.min((W - 2 * pad) / w, (H - 2 * pad) / h);
  const ox = (W - w * scale) / 2;
  const oy = (H - h * scale) / 2;
  const proj = (lat, lng) => [ox + (lng - minLng) * k * scale, oy + (maxLat - lat) * scale];

  const lines = routes.map((r) => {
    const d = r.waypoints.map((p, i) => { const [x, y] = proj(p.lat, p.lng); return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`; }).join(' ');
    return `<path d="${d}" fill="none" stroke="${esc(r.color)}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" ${r.dashed ? 'stroke-dasharray="7 6"' : ''} opacity=".85"/>`;
  }).join('');

  // Place numbered markers, nudging overlaps apart with a leader line.
  const placed = [];
  const markers = pins.map((p, i) => {
    const [tx, ty] = proj(p.lat, p.lng);
    let x = tx; let y = ty; let tries = 0;
    while (placed.some((q) => Math.hypot(q[0] - x, q[1] - y) < 19) && tries < 18) {
      const ang = (tries * 57 * Math.PI) / 180;
      const dist = 19 + Math.floor(tries / 6) * 10;
      x = tx + Math.cos(ang) * dist; y = ty + Math.sin(ang) * dist; tries += 1;
    }
    x = Math.min(W - 11, Math.max(11, x)); y = Math.min(H - 11, Math.max(11, y));
    placed.push([x, y]);
    const focus = p.id === focusId;
    return `${tries ? `<line x1="${tx.toFixed(1)}" y1="${ty.toFixed(1)}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" class="map-leader"/>` : ''}
      <g class="map-pin kind-${p.kind} ${focus ? 'is-focus' : ''}" data-action="pin-focus" data-id="${esc(p.id)}" role="button" tabindex="0" aria-label="${esc(p.title)}">
        <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${focus ? 12 : 10}"/>
        <text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="middle">${i + 1}</text>
      </g>`;
  }).join('');

  return raw(`<svg class="map-svg" viewBox="0 0 ${W} ${H}" role="group" aria-label="Schematic map of ${pins.length} places">
    <rect class="sch-bg" width="${W}" height="${H}" rx="14"/>
    ${lines}${markers}
    <text class="sch-label sch-small sch-muted" x="${W - 10}" y="${H - 8}" text-anchor="end">N ↑ · schematic, not to scale</text>
  </svg>`);
}

/* ───────────────────────── cards ───────────────────────── */

function pinCard(p, n, s) {
  const fav = s.favorites.includes(p.id);
  const [kLabel, kTone] = KIND_TAG[p.kind] || ['Place', 'muted'];
  const days = [...new Set([...(p.relevantDayIds || []), ...(p.dayId ? [p.dayId] : [])])];
  const cost = p.costLabel || (p.costLocal != null ? fmtMoney(p.costLocal, 'CHF') : p.costHome != null ? fmtMoney(p.costHome, 'GBP') : '');
  return html`<article class="card card-pad pin-card" id="pin-${p.id}">
    <header class="pin-head">
      <span class="${cx('pin-num', `kind-${p.kind}`)}">${n}</span>
      <div class="pin-title-wrap">
        <h3 class="pin-title">${p.title}</h3>
        ${p.subtitle ? html`<p class="muted small">${p.subtitle}</p>` : ''}
      </div>
      <button type="button" class="${cx('icon-btn fav-btn', fav && 'is-on')}" data-action="fav" data-id="${p.id}" aria-pressed="${fav}" aria-label="${fav ? 'Remove from' : 'Add to'} favourites">${icon(fav ? 'starFill' : 'star')}</button>
    </header>
    <div class="step-tags">
      ${tag(kLabel, kTone)}
      ${p.statusLabel ? tag(p.statusLabel, p.statusVariant || 'muted') : ''}
      ${p.cuisine ? tag(p.cuisine, 'muted') : ''}
      ${p.bestTimeTag ? tag(p.bestTimeTag, 'navy') : ''}
    </div>
    <dl class="facts">
      ${p.address ? html`<div><dt>Address</dt><dd><button type="button" class="linklike" data-action="copy" data-copy="${p.address}" data-label="address">${p.address} ${icon('copy', { size: 14 })}</button></dd></div>` : ''}
      ${p.bookingTime ? html`<div><dt>Booked</dt><dd>${p.bookingTime}</dd></div>` : ''}
      ${p.nextDeparture ? html`<div><dt>Next</dt><dd>${p.nextDeparture}</dd></div>` : ''}
      ${p.openingHours ? html`<div><dt>Hours</dt><dd>${p.openingHours}</dd></div>` : ''}
      ${cost ? html`<div><dt>Cost</dt><dd>${cost}</dd></div>` : ''}
      ${p.distanceHint ? html`<div><dt>Distance</dt><dd>${p.distanceHint}</dd></div>` : ''}
      ${p.nearestTransit ? html`<div><dt>Transit</dt><dd>${p.nearestTransit}</dd></div>` : ''}
    </dl>
    ${p.highlights?.length ? html`<ul class="bullets">${p.highlights.map((x) => html`<li>${x}</li>`)}</ul>` : ''}
    ${p.localTip ? html`<p class="tip">${icon('sparkle', { size: 16 })}<span>${p.localTip}</span></p>` : ''}
    ${directionsButtons({ pin: p.id, mode: p.region === 'corridor' ? 'transit' : 'walking' })}
    <div class="btn-row wrap">
      ${p.mapsUrl ? linkBtn(p.mapsUrl, 'Google Maps', { iconName: 'map', cls: 'btn-sm' }) : ''}
      ${p.appleMapsUrl ? linkBtn(p.appleMapsUrl, 'Apple Maps', { iconName: 'map', cls: 'btn-sm' }) : ''}
      ${p.zomatoUrl ? html`<a class="btn btn-ghost btn-sm" href="${fixUrl(p.zomatoUrl)}" target="_blank" rel="noopener noreferrer">${icon('star', { size: 16 })}<span>Reviews</span></a>` : ''}
      ${p.bookingId ? html`<a class="btn btn-ghost btn-sm" href="#/wallet/${p.bookingId}">${icon('wallet', { size: 16 })}<span>Booking</span></a>` : ''}
      ${p.canAddToDay ? html`<button type="button" class="btn btn-ghost btn-sm" data-action="pin-add" data-id="${p.id}">${icon('plus', { size: 16 })}<span>Add to ${dayById(days[0] || 'day3')?.tabLabel.split('·')[1]?.trim() || 'my day'}</span></button>` : ''}
    </div>
    ${days.length ? html`<div class="chips">${days.map((d) => { const day = dayById(d); return day ? html`<a class="chip" href="#/plan/${d}">${day.shortIcon} ${day.tabLabel}</a>` : ''; })}</div>` : ''}
  </article>`;
}

function routeRow(r) {
  return html`<div class="card card-pad map-route">
    <div class="row-between"><span class="route-swatch" style="--c:${r.color}" data-dashed="${!!r.dashed}"></span>${tag(r.modeTag, r.badgeVariant)}</div>
    <p class="step-title">${r.label}</p>
    <p class="muted small">${r.subtitle}</p>
    <div class="btn-row wrap">
      ${r.googleMapsUrl ? linkBtn(r.googleMapsUrl, 'Google Maps', { iconName: 'map', cls: 'btn-sm' }) : ''}
      ${r.appleMapsUrl ? linkBtn(r.appleMapsUrl, 'Apple Maps', { iconName: 'map', cls: 'btn-sm' }) : ''}
      ${r.dayId ? html`<a class="btn btn-ghost btn-sm" href="#/plan/${r.dayId}">${icon('plan', { size: 16 })}<span>Day plan</span></a>` : ''}
    </div>
  </div>`;
}

/* ───────────────────────── view ───────────────────────── */

export default {
  id: 'places',

  render(ctx) {
    const s = getState();
    const focusId = ctx.route.param[0];
    if (focusId && ctx.isRouteChange) {
      const p = TRIP.mapPins.find((x) => x.id === focusId);
      if (p) { region = p.region; kind = 'all'; favOnly = false; }
    }
    const regionPins = TRIP.mapPins.filter((p) => p.region === region);
    const pins = regionPins.filter((p) => (kind === 'all' || p.kind === kind) && (!favOnly || s.favorites.includes(p.id)));
    const routes = (TRIP.mapRoutes || []).filter((r) => r.region === region);
    return html`<div class="view-places">
      ${pageHead('Places & map', `${TRIP.mapPins.length} places from your plan — directions work from wherever you are`, { back: '#/more' })}
      <div class="seg" role="tablist" aria-label="Region">
        ${REGIONS.map((r) => html`<button type="button" role="tab" aria-selected="${r.id === region}" class="${cx(r.id === region && 'is-on')}" data-action="region" data-id="${r.id}">${r.label}</button>`)}
      </div>
      <div class="chips chips-scroll" role="group" aria-label="Filter">
        ${KINDS.map((k) => html`<button type="button" class="${cx('chip', k.id === kind && 'is-on')}" data-action="kind" data-id="${k.id}">${k.label}</button>`)}
        <button type="button" class="${cx('chip', favOnly && 'is-on')}" data-action="fav-only" aria-pressed="${favOnly}">${icon('starFill', { size: 14 })} Favourites</button>
      </div>
      <div class="map-wrap">${pins.length ? mapSVG(pins, routes, focusId) : ''}</div>
      <div class="map-legend small">
        <span><i class="kind-booking"></i>Booking</span><span><i class="kind-bus-stop"></i>Transit</span><span><i class="kind-destination"></i>Sight</span><span><i class="kind-dining"></i>Dining</span>
      </div>
      ${pins.length ? html`<div class="stack">${pins.map((p, i) => pinCard(p, i + 1, s))}</div>`
        : html`<div class="card card-pad"><p class="muted">${favOnly ? 'No favourites here yet — tap ☆ on any place.' : 'Nothing matches this filter.'}</p></div>`}
      ${routes.length ? html`<section class="section">${sectionHead('Routes on this map', { iconName: 'route' })}<div class="stack">${routes.map(routeRow)}</div></section>` : ''}
    </div>`;
  },

  mount(root, ctx) {
    const id = ctx.route.param[0];
    if (id && ctx.isRouteChange) {
      const el = root.querySelector(`#pin-${CSS.escape(id)}`);
      if (el) { el.classList.add('flash'); requestAnimationFrame(() => el.scrollIntoView({ block: 'start', behavior: 'smooth' })); }
    }
    // Keyboard support for SVG map markers.
    const onKey = (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('.map-pin')) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); } };
    root.addEventListener('keydown', onKey);
    return () => root.removeEventListener('keydown', onKey);
  },

  actions: {
    region(el, ev, ctx) { region = el.dataset.id; ctx.rerender(); },
    kind(el, ev, ctx) { kind = el.dataset.id; ctx.rerender(); },
    'fav-only'(el, ev, ctx) { favOnly = !favOnly; ctx.rerender(); },
    fav(el) {
      const id = el.dataset.id;
      update((s) => { s.favorites = s.favorites.includes(id) ? s.favorites.filter((x) => x !== id) : [...s.favorites, id]; });
    },
    'pin-focus'(el) {
      const card = document.getElementById(`pin-${el.dataset.id}`);
      if (card) { card.classList.remove('flash'); void card.offsetWidth; card.classList.add('flash'); card.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
    },
    'pin-add'(el) {
      const p = TRIP.mapPins.find((x) => x.id === el.dataset.id);
      if (!p) return;
      const dayId = p.relevantDayIds?.[0] || p.dayId || 'day3';
      update((s) => {
        (s.customSteps[dayId] ||= []).push({ id: uid('step'), time: '', end: '', title: p.title, note: [p.subtitle, p.address, p.openingHours].filter(Boolean).join('\n') });
      });
      toast(`Added to ${dayById(dayId)?.tabLabel || 'your plan'} — set a time in Plan`, { actionLabel: 'Open', onAction: () => { location.hash = `#/plan/${dayId}`; } });
    },
  },
};
