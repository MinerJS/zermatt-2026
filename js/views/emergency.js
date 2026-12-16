/**
 * EMERGENCY & MOUNTAIN SAFETY — always available offline.
 * Big call buttons, "show my location" (GPS works without data),
 * doctors & pharmacies in Zermatt, your stays, insurance details, safety tips.
 */
import { html, cx } from '../core/html.js';
import { icon } from '../core/icons.js';
import { getState } from '../core/store.js';
import { openSheet } from '../core/ui.js';
import { TRIP } from '../data/trip.js';
import {
  EMERGENCY_NUMBERS, MOUNTAIN_CONTACTS, MEDICAL, EMERGENCY_SOURCE, EMERGENCY_STEPS, SAFETY_TIPS,
} from '../data/guides.js';
import { intlTel, googleDirections } from '../data/links.js';
import { pageHead, sectionHead } from './shared.js';

function callGrid() {
  return html`<div class="call-grid">${EMERGENCY_NUMBERS.map((n) => html`<a class="${cx('call-btn', `tone-${n.tone}`)}" href="tel:${n.number}" aria-label="Call ${n.number}: ${n.label}">
    <span class="call-ico">${icon(n.icon, { size: 26 })}</span>
    <span class="call-num num">${n.number}</span>
    <span class="call-label">${n.label}</span>
    ${n.sub ? html`<span class="call-sub">${n.sub}</span>` : ''}
  </a>`)}</div>
  <p class="muted small center">Rega from a UK phone: <a href="${intlTel('+41333333333')}" class="num">+41 333 333 333</a></p>`;
}

function locationBlock() {
  return html`<div class="card card-pad loc-card">
    <button type="button" class="btn btn-primary btn-block btn-lg" data-action="locate">${icon('locate', { size: 22 })}<span>Show my location</span></button>
    <div data-loc class="loc-out" aria-live="polite"><p class="muted small">Uses your phone’s GPS — works without mobile data. Read the coordinates to the emergency operator.</p></div>
  </div>`;
}

/** Compact SOS sheet shown from the header button on every screen. */
export function openSosSheet() {
  openSheet({
    title: 'Emergency',
    content: html`${callGrid()}${locationBlock()}
      <a class="btn btn-ghost btn-block" href="#/more/emergency" data-sheet-close>${icon('medical', { size: 18 })}<span>Doctors, pharmacies & safety card</span></a>`,
    className: 'sheet-sos',
  });
}

export function locate(btn) {
  const out = btn.closest('.loc-card')?.querySelector('[data-loc]');
  if (!out) return;
  if (!navigator.geolocation) { out.innerHTML = String(html`<p class="text-red">Location isn’t available on this device.</p>`); return; }
  out.innerHTML = String(html`<p class="muted small">Finding you… (stand in the open for a better fix)</p>`);
  navigator.geolocation.getCurrentPosition((pos) => {
    const { latitude: lat, longitude: lon, accuracy, altitude } = pos.coords;
    const text = `${lat.toFixed(5)}, ${lon.toFixed(5)}`;
    out.innerHTML = String(html`<p class="loc-coords num">${text}</p>
      <p class="muted small">± ${Math.round(accuracy)} m${altitude != null ? ` · altitude ~${Math.round(altitude)} m` : ''} · ${new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</p>
      <div class="btn-row wrap">
        <button type="button" class="btn btn-ghost btn-sm" data-action="copy" data-copy="${text}" data-label="coordinates">${icon('copy', { size: 16 })}<span>Copy</span></button>
        <a class="btn btn-ghost btn-sm" href="https://maps.google.com/?q=${lat},${lon}" target="_blank" rel="noopener noreferrer">${icon('map', { size: 16 })}<span>Open map</span></a>
      </div>`);
  }, (err) => {
    out.innerHTML = String(html`<p class="text-red">${err.code === 1 ? 'Location permission is off — enable it in Settings for this app.' : 'Couldn’t get a GPS fix. Try again outside.'}</p>`);
  }, { enableHighAccuracy: true, timeout: 20000, maximumAge: 30000 });
}

export default {
  id: 'emergency',
  render() {
    const s = getState();
    const doctors = MEDICAL.filter((m) => m.type === 'doctor');
    const pharmacies = MEDICAL.filter((m) => m.type === 'pharmacy');
    const place = (m) => html`<div class="card card-pad contact">
      <div class="grow"><strong>${m.name}</strong><p class="muted small">${m.address}${m.note ? ` · ${m.note}` : ''}</p></div>
      <div class="btn-row">
        <a class="btn btn-primary btn-sm" href="${intlTel(m.phone)}">${icon('phone', { size: 16 })}<span class="num">${m.display}</span></a>
        <a class="btn btn-ghost btn-sm" href="${googleDirections(`${m.name}, ${m.address}`, 'walking')}" target="_blank" rel="noopener noreferrer" aria-label="Directions to ${m.name}">${icon('walk', { size: 16 })}</a>
      </div></div>`;
    return html`<div class="view-emergency">
      ${pageHead('Emergency & safety', 'Works offline · calls work from any phone', { back: '#/more' })}
      ${callGrid()}
      ${locationBlock()}

      <section class="section">
        ${sectionHead('What to do', { iconName: 'medical' })}
        <ol class="card card-pad num-list steps-big">${EMERGENCY_STEPS.map((x) => html`<li>${x}</li>`)}</ol>
      </section>

      <section class="section">
        ${sectionHead('Mountain & local', { iconName: 'peaks' })}
        <div class="stack">${MOUNTAIN_CONTACTS.map((c) => html`<div class="card card-pad contact">
          <div class="grow"><strong>${c.label}</strong><p class="muted small num">${c.display}</p></div>
          <div class="btn-row">
            <a class="btn btn-primary btn-sm" href="tel:${c.phone}">${icon('phone', { size: 16 })}<span>Call</span></a>
            ${c.alt ? html`<a class="btn btn-ghost btn-sm" href="${intlTel(c.alt)}">${icon('phone', { size: 16 })}<span>From mobile</span></a>` : ''}
          </div></div>`)}</div>
      </section>

      <section class="section">
        ${sectionHead('Doctors in Zermatt', { iconName: 'medical' })}
        <div class="stack">${doctors.map(place)}</div>
      </section>
      <section class="section">
        ${sectionHead('Pharmacies (Bahnhofstrasse)', { iconName: 'medical' })}
        <div class="stack">${pharmacies.map(place)}</div>
      </section>

      <section class="section">
        ${sectionHead('Your stays & bookings', { iconName: 'bed' })}
        <div class="stack">
          <div class="card card-pad contact"><div class="grow"><strong>Auteuil Manotel (Geneva)</strong><p class="muted small">33, rue de Lausanne, 1201 Geneva · 24h reception</p></div>
            <a class="btn btn-primary btn-sm" href="${intlTel('+41225442222')}">${icon('phone', { size: 16 })}<span class="num">+41 22 544 22 22</span></a></div>
          <div class="card card-pad contact"><div class="grow"><strong>Home in Zermatt (Haus Olympia · 3rd Fl, Apt 15)</strong><p class="muted small">Luchernstrasse 6 (behind #4), 3920 Zermatt · Hosts Sabi & Esther (co-host Reka) — message via Airbnb</p></div>
            <a class="btn btn-ghost btn-sm" href="https://www.airbnb.com/trips" target="_blank" rel="noopener noreferrer">${icon('external', { size: 16 })}<span>Airbnb</span></a></div>
          <div class="card card-pad contact"><div class="grow"><strong>Purple Parking Gatwick</strong><p class="muted small">Car park ref LLVHDX</p></div>
            <a class="btn btn-ghost btn-sm" href="${intlTel('01293842901')}">${icon('phone', { size: 16 })}<span class="num">01293 842901</span></a></div>
          <div class="card card-pad contact"><div class="grow"><strong>Expedia support (BA flights)</strong><p class="muted small">Booking 73578020775295</p></div>
            <a class="btn btn-ghost btn-sm" href="${intlTel('02036840237')}">${icon('phone', { size: 16 })}<span class="num">020 3684 0237</span></a></div>
        </div>
        <div class="em-grid">${TRIP.emergencyContacts.map((c) => html`<a class="em-tile" href="tel:${c.number}"><span class="emoji">${c.icon}</span><strong class="num">${c.number}</strong><span>${c.label}</span></a>`)}</div>
      </section>

      <section class="section">
        ${sectionHead('Insurance & medical info', { iconName: 'shield', sub: 'Stored only on this phone — handy for rescuers and doctors.' })}
        <div class="card card-pad form">
          <label class="field"><span>Travel insurance (insurer, policy no., 24h assistance number)</span>
            <textarea rows="3" data-bind="emergency.insurance" data-live placeholder="e.g. Insurer · Policy 123456 · +44 …">${s.emergency.insurance}</textarea></label>
          <label class="field"><span>Medical notes (allergies, medication, blood group)</span>
            <textarea rows="3" data-bind="emergency.medical" data-live placeholder="Anything a doctor should know">${s.emergency.medical}</textarea></label>
        </div>
      </section>

      <section class="section">
        ${sectionHead('Mountain safety', { iconName: 'peaks' })}
        <div class="stack">${SAFETY_TIPS.map((t) => html`<div class="card card-pad tip-card"><strong>${t.title}</strong><p>${t.body}</p></div>`)}</div>
      </section>

      <p class="attribution">Source: <a href="${EMERGENCY_SOURCE.url}" target="_blank" rel="noopener noreferrer">${EMERGENCY_SOURCE.label}</a> · checked ${EMERGENCY_SOURCE.checked}. In doubt, call 144 or 112.</p>
    </div>`;
  },
  actions: {
    locate(el) { locate(el); },
  },
};

