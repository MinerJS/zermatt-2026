/**
 * PHOTO SPOTS — Matterhorn & Geneva photo spots with best light,
 * live sunrise/sunset times (from the saved forecast) and a progress tracker.
 */
import { html, cx } from '../core/html.js';
import { icon } from '../core/icons.js';
import { getState } from '../core/store.js';
import { progressBar } from '../core/ui.js';
import { PHOTO_SPOTS } from '../data/guides.js';
import { fmtDay, fmtTime, zoned, CH } from '../core/time.js';
import { peekWeather, daySummary } from '../services/weather.js';
import { pageHead, tag, tickButton, directionsButtons } from './shared.js';

let area = 'all';

function sunInfo(spot) {
  const rec = peekWeather();
  if (!rec?.data) return '';
  const siteId = spot.area === 'geneva' ? 'geneva' : 'zermatt';
  const dates = spot.area === 'geneva' ? ['2026-12-16'] : ['2026-12-17', '2026-12-18', '2026-12-19'];
  const bits = dates.map((d) => {
    const sum = daySummary(rec.data.sites[siteId], d);
    if (!sum) return null;
    const label = fmtDay(zoned(d, '12:00', CH));
    if (spot.sun === 'sunrise') return `${label} sunrise ${sum.sunrise}`;
    if (spot.sun === 'sunset') return `${label} sunset ${sum.sunset}`;
    return null;
  }).filter(Boolean);
  return bits.length ? html`<p class="sun-note">${icon(spot.sun === 'sunset' ? 'moon' : 'sun', { size: 16 })}<span>${bits.join(' · ')}</span></p>` : '';
}

export default {
  id: 'photos',
  render() {
    const s = getState();
    const done = PHOTO_SPOTS.filter((p) => s.photos[p.id]).length;
    const spots = PHOTO_SPOTS.filter((p) => area === 'all' || p.area === area);
    return html`<div class="view-photos">
      ${pageHead('Photo spots', 'Where and when the Matterhorn looks its best', { back: '#/more' })}
      <div class="card card-pad">
        <div class="row-between"><strong>${done} of ${PHOTO_SPOTS.length} captured</strong>${done === PHOTO_SPOTS.length ? tag('Full set! 📸', 'green') : ''}</div>
        ${progressBar(done, PHOTO_SPOTS.length, { label: 'Photo spots captured' })}
      </div>
      <div class="seg" role="tablist" aria-label="Area">
        ${[['all', 'All'], ['zermatt', 'Zermatt'], ['geneva', 'Geneva']].map(([id, label]) => html`<button type="button" role="tab" aria-selected="${area === id}" class="${cx(area === id && 'is-on')}" data-action="area" data-id="${id}">${label}</button>`)}
      </div>
      <div class="stack">${spots.map((p) => {
        const on = !!s.photos[p.id];
        return html`<article class="${cx('card card-pad spot', on && 'is-done')}" id="spot-${p.id}">
          <header class="spot-head">
            ${tickButton(`photos.${p.id}`, on, `Captured ${p.name}`, { record: true })}
            <div><h3 class="step-title">${p.name}</h3>
              <p class="muted small">${p.elevation ? html`<span class="num">${p.elevation.toLocaleString('en-GB')} m</span> · ` : ''}${p.area === 'geneva' ? 'Geneva' : 'Zermatt'}${on ? html` · captured ${fmtDay(new Date(s.photos[p.id].at), CH)} ${fmtTime(new Date(s.photos[p.id].at), CH)}` : ''}</p></div>
          </header>
          <p class="spot-best">${icon('camera', { size: 16 })}<strong>${p.best}</strong></p>
          ${sunInfo(p)}
          <p>${p.light}</p>
          <p class="muted"><strong>Getting there:</strong> ${p.howTo}</p>
          <p class="tip">${icon('sparkle', { size: 16 })}<span>${p.tip}</span></p>
          ${directionsButtons({ pin: p.pin, mode: 'walking' }, { compact: true })}
          <label class="field"><span>Photo note</span><input type="text" maxlength="200" value="${s.photoNotes?.[p.id] || ''}" data-bind="photoNotes.${p.id}" data-live placeholder="Settings, who was there, the moment…"></label>
        </article>`;
      })}</div>
    </div>`;
  },
  actions: {
    area(el, ev, ctx) { area = el.dataset.id; ctx.rerender(); },
  },
};
