/**
 * TRANSPORT — live SBB departure boards, your booked trains with live status,
 * e-Bus line guides, Täsch shuttle, taxis and transport apps.
 */
import { html, cx } from '../core/html.js';
import { icon } from '../core/icons.js';
import { toast } from '../core/ui.js';
import { isOnline, whyStale } from '../core/net.js';
import { EVENTS } from '../data/timeline.js';
import { SWISS_BUS_LINE_GUIDES } from '../data/extras.js';
import { STATIONS, TRANSPORT_LINKS, sbbUrl } from '../data/links.js';
import { toDate, fmtTime, fmtDay, fmtAgo, CH } from '../core/time.js';
import { loadBoard, peekBoard, trackTrain, occupancyLabel } from '../services/sbb.js';
import { pageHead, sectionHead, tag } from './shared.js';

const BOARD_KEYS = ['zermatt', 'kirchbruecke', 'zermattBusBhf', 'visp', 'geneva', 'gva', 'taesch'];

const BOOKED = [
  { ev: 'e-d2-ir90', from: 'geneva', to: 'visp' },
  { ev: 'e-d2-r42', from: 'visp', to: 'zermatt' },
  { ev: 'e-d4-r41', from: 'zermatt', to: 'visp' },
  { ev: 'e-d4-ir95', from: 'visp', to: 'gva' },
].map((b) => ({ ...b, e: EVENTS.find((x) => x.id === b.ev) }));

let station = null;
const liveStatus = {};

function defaultStation(ctx) {
  const d = ctx.nowCtx.dayId;
  const t = ctx.t;
  if (d === 'day1') return 'gva';
  if (d === 'day2') return t < toDate(['2026-12-17', '11:10', CH]) ? 'geneva' : t < toDate(['2026-12-17', '13:40', CH]) ? 'visp' : 'zermatt';
  if (d === 'day4') return t < toDate(['2026-12-19', '12:40', CH]) ? 'zermatt' : 'visp';
  return 'zermatt';
}

/** Text for a board with no rows: still loading, no signal, SBB failing, or genuinely empty. */
function emptyBoardText(rec, loadingNow) {
  if (loadingNow) return 'Loading departures…';
  if (!isOnline()) return 'Offline — no saved board for this stop yet.';
  if (rec?.error) return 'SBB’s live board isn’t responding right now. Tap Refresh in a minute, or use the SBB Mobile app.';
  return 'No departures returned.';
}

/** "Updated 2 min ago · " or "Saved 3 h ago · "; nothing when no copy was ever saved. */
function boardAge(rec) {
  if (!rec?.savedAt) return '';
  return `${rec.fresh === false || !isOnline() ? 'Saved' : 'Updated'} ${fmtAgo(rec.savedAt)} · `;
}

function boardHTML(key, rec, loadingNow) {
  const st = STATIONS[key];
  const rows = rec?.data || [];
  const bus = key === 'kirchbruecke' || key === 'zermattBusBhf';
  return html`<div class="board" aria-live="polite">
    <div class="board-head">
      <span class="board-title">${icon(bus ? 'bus' : 'train', { size: 20 })} ${st.label}</span>
      <span class="board-clock num" data-clock="${CH}" data-real="1">${fmtTime(new Date(), CH)}</span>
    </div>
    ${rows.length ? html`<div class="board-cols" aria-hidden="true"><span>Dep</span><span>Line</span><span>To</span><span>${bus ? '' : 'Pl.'}</span></div>
      ${rows.map((r) => html`<div class="board-row">
        <span class="board-time num">${fmtTime(new Date(r.ts), CH)}${r.delay > 0 ? html`<em class="board-delay">+${r.delay}′</em>` : ''}</span>
        <span class="board-line"><span class="line-badge">${r.category} ${r.line}</span></span>
        <span class="board-dest">${r.to}${r.occupancy ? html`<small>${occupancyLabel(r.occupancy)}</small>` : ''}</span>
        <span class="${cx('board-plat num', r.newPlatform && 'is-changed')}">${r.newPlatform || r.platform}</span>
      </div>`)}` : html`<div class="board-empty">${emptyBoardText(rec, loadingNow)}</div>`}
    <div class="board-foot">${boardAge(rec)}Data: transport.opendata.ch (SBB)</div>
  </div>`;
}

function bookedRow(b) {
  const e = b.e;
  const start = toDate(e.start);
  const st = liveStatus[e.id];
  const r = st?.row;
  return html`<div class="card card-pad booked">
    <div class="row-between">
      <span class="booked-when num">${fmtDay(start, CH)} · ${fmtTime(start, CH)}</span>
      ${tag(`Pl. ${e.platform}`, 'navy')}
    </div>
    <p class="booked-title">${e.title}</p>
    <p class="muted small">${e.detail}</p>
    <div class="booked-live" data-booked="${e.id}">${r ? html`<span class="${cx('live-dot', r.delay > 0 && 'is-late')}"></span>
      <span>Pl. <strong>${r.newPlatform || r.platform}</strong> · ${r.delay != null ? (r.delay > 0 ? html`<strong class="text-red">+${r.delay} min</strong>` : 'on time') : 'timetable'}${r.occupancy ? ` · ${occupancyLabel(r.occupancy)}` : ''}</span>`
    : st ? html`<span class="muted small">${st.error ? `${whyStale('SBB')} — no live status right now` : 'Not on the board yet'}</span>` : ''}</div>
    <div class="btn-row wrap">
      <button type="button" class="btn btn-ghost btn-sm" data-action="track" data-ev="${e.id}">${icon('refresh', { size: 16 })}<span>Check status</span></button>
      <a class="btn btn-ghost btn-sm" href="${sbbUrl(b.from, b.to, e.start[0], e.start[1])}" target="_blank" rel="noopener noreferrer">${icon('train', { size: 16 })}<span>SBB timetable</span></a>
      <a class="btn btn-ghost btn-sm" href="#/wallet/${e.bookingId}">${icon('wallet', { size: 16 })}<span>Ticket</span></a>
    </div>
  </div>`;
}

function lineGuide(g) {
  return html`<details class="card line-guide">
    <summary><span class="${cx('line-chip', `tone-${g.badgeVariant}`)}"></span><span class="line-name">${g.lineName}</span>${icon('chevronDown', { size: 18 })}</summary>
    <div class="line-body">
      <dl class="facts">
        <div><dt>Hours</dt><dd>${g.hours}</dd></div>
        <div><dt>Frequency</dt><dd>${g.frequency}</dd></div>
        <div><dt>Fare</dt><dd>${g.fare}</dd></div>
      </dl>
      <ol class="stops">${g.stops.map((s) => html`<li>${s}</li>`)}</ol>
      <p class="tip">${icon('info', { size: 16 })}<span>${g.tip}</span></p>
    </div>
  </details>`;
}

const linkRow = (url, label, sub, iconName = 'external') => html`<a class="link-row" href="${url}" target="_blank" rel="noopener noreferrer">${icon(iconName, { size: 20 })}<span><strong>${label}</strong><small>${sub}</small></span>${icon('external', { size: 18 })}</a>`;

export default {
  id: 'transport',

  render(ctx) {
    if (ctx.route.param[0] && STATIONS[ctx.route.param[0]] && ctx.isRouteChange) station = ctx.route.param[0];
    if (!station) station = defaultStation(ctx);
    const rec = peekBoard(station);
    const groups = { zermatt: 'Zermatt', geneva: 'Geneva', gatwick: 'Gatwick' };
    return html`<div class="view-transport">
      ${pageHead('Live trains & buses', 'Real-time SBB departures — last board saved for offline', { back: '#/more' })}

      <div class="chips chips-scroll" role="tablist" aria-label="Station">
        ${BOARD_KEYS.map((k) => html`<button type="button" role="tab" aria-selected="${k === station}" class="${cx('chip', k === station && 'is-on')}" data-action="station" data-key="${k}">${STATIONS[k].label}</button>`)}
      </div>
      <div data-board>${boardHTML(station, rec, true)}</div>
      <div class="btn-row"><button type="button" class="btn btn-ghost" data-action="board-refresh">${icon('refresh', { size: 18 })}<span>Refresh</span></button>
        <a class="btn btn-ghost" href="${TRANSPORT_LINKS.sbbApp}" target="_blank" rel="noopener noreferrer">${icon('external', { size: 18 })}<span>SBB Mobile app</span></a></div>

      <section class="section">
        ${sectionHead('Your booked trains', { iconName: 'wallet', sub: 'Supersaver tickets are only valid on these trains.' })}
        <div class="stack">${BOOKED.map(bookedRow)}</div>
      </section>

      ${Object.entries(groups).map(([region, label]) => html`<section class="section">
        ${sectionHead(`${label} lines`, { iconName: region === 'zermatt' ? 'bus' : region === 'geneva' ? 'tram' : 'bus' })}
        <div class="stack">${SWISS_BUS_LINE_GUIDES.filter((g) => g.region === region).map(lineGuide)}</div>
      </section>`)}

      <section class="section">
        ${sectionHead('Täsch ↔ Zermatt shuttle', { iconName: 'transfer' })}
        <div class="card card-pad">
          <p>Zermatt is car-free: drivers park at the Matterhorn Terminal Täsch and ride the shuttle train into the village. <strong>Your booked trains run straight through from Visp, so you won’t need it</strong> — handy only if plans change. See the live Täsch board above.</p>
          <div class="link-list">
            ${linkRow(TRANSPORT_LINKS.taeschShuttle, 'Matterhorn Terminal Täsch shuttle', 'Matterhorn Gotthard Bahn')}
            ${linkRow(TRANSPORT_LINKS.taeschParking, 'Car parks in Täsch', 'Zermatt Tourism')}
          </div>
        </div>
      </section>

      <section class="section">
        ${sectionHead('Zermatt e-Bus, taxis & apps', { iconName: 'bus' })}
        <div class="link-list">
          ${linkRow(TRANSPORT_LINKS.ebus, 'Zermatt e-Bus timetable', 'Municipality of Zermatt (Red & Green lines)', 'bus')}
          ${linkRow(TRANSPORT_LINKS.taxis, 'Zermatt electric taxis', 'Taxi companies & numbers', 'taxi')}
          ${linkRow(TRANSPORT_LINKS.matterhornAppIos, 'Matterhorn App (iPhone)', 'Live e-Bus tracking & lifts', 'sparkle')}
          ${linkRow(TRANSPORT_LINKS.matterhornAppAndroid, 'Matterhorn App (Android)', 'Live e-Bus tracking & lifts', 'sparkle')}
          ${linkRow(TRANSPORT_LINKS.genevaCard, 'Geneva Transport Card', 'Free with your hotel stay', 'tram')}
          ${linkRow(TRANSPORT_LINKS.gatwickDriving, 'Gatwick: driving & roadworks', 'London Gatwick', 'car')}
          ${linkRow(TRANSPORT_LINKS.sbbHome, 'SBB timetable', 'sbb.ch', 'train')}
        </div>
      </section>
    </div>`;
  },

  mount(root) {
    const key = station;
    loadBoard(key).then((rec) => {
      const slot = root.querySelector('[data-board]');
      if (slot && key === station) slot.innerHTML = String(boardHTML(key, rec, false));
    });
  },

  actions: {
    station(el, ev, ctx) { station = el.dataset.key; ctx.rerender(); },
    async 'board-refresh'(el, ev, ctx) {
      const rec = await loadBoard(station, { force: true });
      if (!rec.fresh) toast(`${whyStale('SBB')} — ${rec.data ? 'showing the last saved board' : isOnline() ? 'try again in a minute' : 'no saved board for this stop yet'}`, { tone: 'warn' });
      const slot = document.querySelector('[data-board]');
      if (slot) slot.innerHTML = String(boardHTML(station, rec, false));
    },
    async track(el, ev, ctx) {
      const b = BOOKED.find((x) => x.e.id === el.dataset.ev);
      if (!b) return;
      el.classList.add('is-spinning');
      const res = await trackTrain(b.e.live, toDate(b.e.start), { force: true });
      el.classList.remove('is-spinning');
      liveStatus[b.e.id] = { row: res.row, error: res.error && !res.data };
      ctx.rerender();
    },
  },
};

