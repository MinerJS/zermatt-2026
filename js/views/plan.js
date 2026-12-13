/**
 * PLAN — the full itinerary: trip overview + one page per day.
 * Every step, banner, bullet, note, route, leg, action and suggestion from
 * the trip data is shown here, plus your own plan items and Day-3 picks.
 */
import { html, raw, cx } from '../core/html.js';
import { icon } from '../core/icons.js';
import { getState, update, uid } from '../core/store.js';
import { toast, confirmDialog, fmtMoney } from '../core/ui.js';
import { TRIP } from '../data/trip.js';
import {
  GVA_STEPS, GVA_DIAGRAM_CAPTION, EES_EXIT_PRESETS, GVA_VERIFIED_TRAINS, GVA_TICKET_OPTIONS,
  ZERMATT_LOCKER_OPTIONS, QUICK_HOPS,
} from '../data/extras.js';
import { STEP_PLACES, googleDirections, appleDirections, pinNavQuery } from '../data/links.js';
import { stepStatus } from '../core/time.js';
import { rateInfo } from '../services/fx.js';
import { schematic, gvaDiagram } from './schematics.js';
import {
  alertBox, tag, tickButton, directionsButtons, stepActions, legRow, boardBanner, routeCard,
  sectionHead, pinById, linkBtn,
  togglePick,
} from './shared.js';

/* ───────────────────────── helpers ───────────────────────── */

const clockMins = (text) => {
  const m = String(text || '').match(/(\d{1,2}):(\d{2})/);
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};
const fmtClock = (mins) => `${String(Math.floor(mins / 60) % 24).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`;

const CATEGORY_ICON = { activity: 'peaks', dining: 'food', transit: 'train', stay: 'bed', note: 'journal' };

function statusChip(status, done) {
  if (done) return html`<span class="tag tag-green">${icon('check', { size: 14 })} Done</span>`;
  if (status === 'now') return html`<span class="tag tag-live"><span class="live-dot" aria-hidden="true"></span> Now</span>`;
  if (status === 'next') return tag('Next', 'navy');
  if (status === 'past') return tag('Past', 'muted');
  return '';
}

function costLine(step) {
  const extra = [];
  if (step.costLocal != null) extra.push(fmtMoney(step.costLocal, 'CHF'));
  if (step.costHome != null) extra.push(fmtMoney(step.costHome, 'GBP'));
  if (step.costCategory) extra.push(step.costCategory);
  if (!step.costEstimate && !extra.length) return '';
  return html`<p class="cost-line">${icon('franc', { size: 16 })}<span>${step.costEstimate || ''}${extra.length ? html` <span class="muted small">(${extra.join(' · ')})</span>` : ''}</span></p>`;
}

/* ───────────────────────── GVA walkthrough widget ───────────────────────── */

/** Port of the original evaluateGvaAirportCatch(). */
function gvaCatch(exit, mode) {
  const exitM = clockMins(exit) ?? 13 * 60 + 35;
  const walk = GVA_TICKET_OPTIONS[mode]?.walkAndTicketMins ?? 4;
  const ready = exitM + walk;
  const matches = GVA_VERIFIED_TRAINS.filter((t) => clockMins(t.dep) >= ready);
  const caught = matches[0] || null;
  return {
    exit: fmtClock(exitM), ready: fmtClock(ready), walk, caught, backup: matches[1] || null,
    wait: caught ? clockMins(caught.dep) - ready : null,
    hotel: caught ? fmtClock(clockMins(caught.arr) + 6) : null,
    hint: mode === 'paid'
      ? 'Allow ~3 min at SBB machine or buy Zone 10 (CHF 6.00) in SBB Mobile while walking.'
      : 'Hotel Digital Pass already active — walk straight down escalators to platform.',
  };
}

function gvaWidget(s) {
  const step = Math.max(0, Math.min(GVA_STEPS.length - 1, Number(s.gvaStep) || 0));
  const cur = GVA_STEPS[step];
  const mode = s.gvaTicketMode === 'paid' ? 'paid' : 'free';
  const opt = GVA_TICKET_OPTIONS[mode];
  const res = gvaCatch(s.gvaExit, mode);
  return html`<div class="widget gva">
    <div class="widget-head"><span>🧭 Offline Diagram: GVA Terminal 1 → Underground Rail Station</span>${tag('All Indoors · No Crossing Streets', 'teal')}</div>
    <div class="pill-row" role="tablist" aria-label="Geneva Airport steps">
      ${GVA_STEPS.map((g, i) => html`<button type="button" role="tab" class="${cx('pill', i === step && 'is-on')}" aria-selected="${i === step}"
        data-action="set" data-path="gvaStep" data-value="${i}" data-type="num">${g.pill}</button>`)}
    </div>
    ${gvaDiagram(GVA_STEPS, step)}
    <p class="schematic-cap">${GVA_DIAGRAM_CAPTION}</p>
    <div class="gva-step">
      <h4>${cur.title}</h4>
      <p>${cur.body}</p>
      <div class="btn-row">
        <button type="button" class="btn btn-ghost" data-action="set" data-path="gvaStep" data-value="${Math.max(0, step - 1)}" data-type="num" ${step === 0 ? raw('disabled') : ''}>${icon('back', { size: 18 })}<span>Previous</span></button>
        <button type="button" class="btn btn-primary" data-action="set" data-path="gvaStep" data-value="${Math.min(GVA_STEPS.length - 1, step + 1)}" data-type="num" ${step === GVA_STEPS.length - 1 ? raw('disabled') : ''}><span>Next step</span>${icon('chevronRight', { size: 18 })}</button>
      </div>
    </div>

    <div class="widget-block">
      <p class="widget-sub">${GVA_TICKET_OPTIONS.heading}</p>
      <div class="seg" role="radiogroup" aria-label="Ticket option">
        ${['free', 'paid'].map((m) => html`<button type="button" role="radio" aria-checked="${mode === m}" class="${cx(mode === m && 'is-on')}"
          data-action="set" data-path="gvaTicketMode" data-value="${m}">${GVA_TICKET_OPTIONS[m].label}</button>`)}
      </div>
      <div class="note-box"><strong>${opt.title}</strong> ${opt.body}</div>
    </div>

    <div class="widget-block">
      <p class="widget-sub">⏱️ Border exit → which train will we catch?</p>
      <div class="chips" role="group" aria-label="Border exit time">
        ${EES_EXIT_PRESETS.map((p) => html`<button type="button" class="${cx('chip', s.gvaExit === p.time && 'is-on')}" data-action="set" data-path="gvaExit" data-value="${p.time}">${p.label}</button>`)}
      </div>
      <label class="field field-inline"><span>Or your own time</span>
        <input type="time" value="${s.gvaExit}" data-bind="gvaExit" data-rerender aria-label="Airport border exit time"></label>
      <div class="catch-box" aria-live="polite">
        ${res.caught ? html`
          <p class="catch-head">Catch <strong class="num">${res.caught.dep}</strong> (${res.caught.train} · ${res.caught.plat})</p>
          <p>Platform ready ~<strong class="num">${res.ready}</strong> (+${res.walk}m indoor walk${mode === 'paid' ? ' & ticket' : ''}) → <strong>${res.caught.dep} ${res.caught.train}</strong> (${res.wait}m wait) arrives Cornavin <strong class="num">${res.caught.arr}</strong> · Hotel bag-drop ~<strong class="num">${res.hotel}</strong>${res.backup ? ` · Backup: ${res.backup.dep} (${res.backup.train})` : ''}</p>`
        : html`<p class="catch-head">After 14:25 — take the next train on the board</p><p>Every train from Genève-Aéroport stops first at Genève (Cornavin) in 7 min. Check the live board.</p>`}
        <p class="muted small">${res.hint}</p>
      </div>
      <div class="table-wrap"><table class="trains">
        <thead><tr><th>Dep</th><th>Pl.</th><th>Arr</th><th>Train</th><th>Fit</th></tr></thead>
        <tbody>${GVA_VERIFIED_TRAINS.map((t) => html`<tr class="${cx(t.highlight && 'is-hl', res.caught?.dep === t.dep && 'is-caught')}">
          <td class="num">${t.dep}</td><td>${t.plat}</td><td class="num">${t.arr}</td><td>${t.train}</td><td>${t.fit}${res.caught?.dep === t.dep ? html` <span class="tag tag-red">Your train</span>` : ''}</td></tr>`)}</tbody>
      </table></div>
      <div class="btn-row"><a class="btn btn-ghost" href="#/more/transport/gva">${icon('train', { size: 18 })}<span>Live Genève-Aéroport board</span></a></div>
    </div>
  </div>`;
}

/* ───────────────────────── locker widget ───────────────────────── */

function lockerWidget(s) {
  const sel = ZERMATT_LOCKER_OPTIONS.find((o) => o.id === s.lockerSize) || ZERMATT_LOCKER_OPTIONS[0];
  const home = s.prefs.homeCurrency;
  const r = rateInfo(home);
  return html`<div class="widget">
    <div class="widget-head"><span>🧳 Zermatt Bahnhof lockers (24h)</span>${tag('Contactless or CHF coins', 'amber')}</div>
    <div class="locker-grid" role="radiogroup" aria-label="Locker size">
      ${ZERMATT_LOCKER_OPTIONS.map((o) => html`<button type="button" role="radio" aria-checked="${o.id === sel.id}" class="${cx('locker', o.id === sel.id && 'is-on')}"
        data-action="set" data-path="lockerSize" data-value="${o.id}">
        <strong>${o.label}</strong><span class="num">${o.costLocal ? `CHF ${o.costLocal}` : 'CHF 0'}</span><small>${o.description}</small></button>`)}
    </div>
    <div class="note-box">
      <strong>${sel.label}${sel.costLocal ? ` · CHF ${sel.costLocal}` : ''}</strong>
      ${sel.costLocal ? html` ≈ ${fmtMoney(sel.costLocal * r.rate, home)} · keep the QR receipt safe.` : ' — keep your bags with you.'}
      ${sel.costLocal ? html`<div class="btn-row"><button type="button" class="btn btn-sm btn-ghost" data-action="log-expense"
        data-title="Zermatt station locker (${sel.label})" data-amount="${sel.costLocal}" data-currency="CHF" data-category="transport" data-day="day4">${icon('plus', { size: 16 })}<span>Log as expense</span></button></div>` : ''}
    </div>
  </div>`;
}

/* ───────────────────────── final mile ───────────────────────── */

function finalMile(step, s) {
  const opts = step.finalMileOptions;
  const selId = s.finalMile[step.id] || opts[0].id;
  return html`<div class="widget">
    <p class="widget-sub">How do you want to get there?</p>
    <div class="seg seg-stack" role="radiogroup" aria-label="Final mile option">
      ${opts.map((o) => html`<button type="button" role="radio" aria-checked="${o.id === selId}" class="${cx(o.id === selId && 'is-on')}"
        data-action="set" data-path="finalMile.${step.id}" data-value="${o.id}"><strong>${o.label}</strong><small>${o.duration} · ${o.cost}</small></button>`)}
    </div>
    ${opts.map((o) => html`<details class="${cx('fm-opt', o.id === selId && 'is-sel')}" ${o.id === selId ? raw('open') : ''}>
      <summary><span>${o.label}</span><span class="muted small">${o.duration} · ${o.cost}</span></summary>
      <p>${o.summary}</p>
      <ol class="num-list">${o.steps.map((x) => html`<li>${x}</li>`)}</ol>
    </details>`)}
  </div>`;
}

/* ───────────────────────── cards ───────────────────────── */

function stepCard(step, ctx, s) {
  const status = stepStatus(step.id, ctx.nowCtx);
  const done = !!s.doneSteps[step.id];
  return html`<li class="${cx('tl-item', status && `is-${status}`, done && 'is-done')}" id="step-${step.id}">
    <div class="tl-rail">${tickButton(`doneSteps.${step.id}`, done, step.title)}</div>
    <article class="card step-card">
      <header class="step-head">
        <span class="step-time num">${step.timeLabel}</span>
        ${statusChip(status, done)}
      </header>
      <h3 class="step-title">${step.title}</h3>
      <div class="step-tags">
        ${step.badge ? tag(step.badge.text, step.badge.variant) : ''}
        ${step.category ? html`<span class="tag tag-muted">${icon(CATEGORY_ICON[step.category] || 'info', { size: 14 })} ${step.category}</span>` : ''}
      </div>
      ${step.banner ? boardBanner(step.banner) : ''}
      ${step.bullets?.length ? html`<ul class="bullets">${step.bullets.map((b) => html`<li>${b}</li>`)}</ul>` : ''}
      ${step.orderedSteps?.length ? html`<ol class="num-list">${step.orderedSteps.map((b) => html`<li>${b}</li>`)}</ol>` : ''}
      ${step.widget === 'gva-walkthrough' ? gvaWidget(s) : ''}
      ${step.widget === 'locker-selector' ? lockerWidget(s) : ''}
      ${step.mapId ? schematic(step.mapId) : ''}
      ${step.finalMileOptions?.length ? finalMile(step, s) : ''}
      ${step.transitLegs?.length ? html`<div class="legs">${step.transitLegs.map(legRow)}</div>` : ''}
      ${step.notes?.length ? html`<div class="notes">${step.notes.map((n) => html`<p>${icon('info', { size: 16 })}<span>${n}</span></p>`)}</div>` : ''}
      ${costLine(step)}
      ${STEP_PLACES[step.id] ? directionsButtons(STEP_PLACES[step.id]) : ''}
      ${stepActions(step.actions)}
    </article>
  </li>`;
}

function pickCard(sug, day, ctx, s) {
  const ev = ctx.nowCtx.events.find((e) => e.id === `pick-${sug.id}`);
  let status = null;
  if (ev) status = ev.startAt <= ctx.t && ctx.t < ev.endAt ? 'now' : ev.endAt <= ctx.t ? 'past' : ctx.nowCtx.next?.id === ev.id ? 'next' : 'later';
  const done = !!s.doneSteps[sug.id];
  return html`<li class="${cx('tl-item', status && `is-${status}`, done && 'is-done')}" id="step-${sug.id}">
    <div class="tl-rail">${tickButton(`doneSteps.${sug.id}`, done, sug.title)}</div>
    <article class="card step-card step-pick">
      <header class="step-head"><span class="step-time num">${sug.timeLabel}</span>${statusChip(status, done)}</header>
      <h3 class="step-title">${sug.title}</h3>
      <div class="step-tags">${tag('Your pick', 'red')}${tag(sug.duration, 'muted')}</div>
      <p>${sug.summary}</p>
      ${costLine({ costEstimate: sug.costEstimate, costLocal: sug.costLocal, costCategory: sug.costCategory })}
      ${STEP_PLACES[sug.id] ? directionsButtons(STEP_PLACES[sug.id]) : ''}
      <div class="btn-row"><button type="button" class="btn btn-ghost btn-sm" data-action="pick" data-day="${day.id}" data-id="${sug.id}">${icon('close', { size: 16 })}<span>Remove from my day</span></button></div>
    </article>
  </li>`;
}

function customCard(c, day, s) {
  const done = !!s.doneSteps[c.id];
  return html`<li class="${cx('tl-item', done && 'is-done')}" id="step-${c.id}">
    <div class="tl-rail">${tickButton(`doneSteps.${c.id}`, done, c.title)}</div>
    <article class="card step-card step-custom">
      <header class="step-head"><span class="step-time num">${c.time || 'Any time'}${c.end ? ` – ${c.end}` : ''}</span>${statusChip(null, done)}</header>
      <h3 class="step-title">${c.title}</h3>
      <div class="step-tags">${tag(c.legacy ? 'From previous app' : 'My plan', 'navy')}</div>
      ${c.note ? html`<p class="pre-line">${c.note}</p>` : ''}
      <div class="btn-row"><button type="button" class="btn btn-ghost btn-sm" data-action="del-step" data-day="${day.id}" data-id="${c.id}">${icon('trash', { size: 16 })}<span>Delete</span></button></div>
    </article>
  </li>`;
}

function suggestionCard(sug, day, s) {
  const picked = (s.dayPicks[day.id] || []).includes(sug.id);
  return html`<article class="${cx('card card-pad sug-card', picked && 'is-picked')}" id="step-${sug.id}">
    <div class="row-between"><span class="step-time num">${sug.timeLabel}</span>${tag(sug.category, sug.category === 'dining' ? 'amber' : 'teal')}</div>
    <h3 class="step-title">${sug.title}</h3>
    <p class="muted small">${icon('now', { size: 14 })} ${sug.duration} · ${sug.costEstimate}</p>
    <p>${sug.summary}</p>
    ${sug.tips?.length ? html`<ul class="bullets">${sug.tips.map((x) => html`<li>${x}</li>`)}</ul>` : ''}
    ${STEP_PLACES[sug.id] ? directionsButtons(STEP_PLACES[sug.id], { compact: true }) : ''}
    <div class="btn-row">
      <button type="button" class="${cx('btn', picked ? 'btn-ghost' : 'btn-primary')}" data-action="pick" data-day="${day.id}" data-id="${sug.id}" aria-pressed="${picked}">
        ${icon(picked ? 'check' : 'plus', { size: 18 })}<span>${picked ? 'Added to my day' : 'Add to my day'}</span></button>
    </div>
  </article>`;
}

function addStepForm(day) {
  return html`<details class="card add-step">
    <summary>${icon('plus', { size: 20 })}<span>Add your own plan item</span></summary>
    <form class="form" data-form="add-step" data-day="${day.id}">
      <div class="grid-2">
        <label class="field"><span>Start</span><input type="time" name="time" required></label>
        <label class="field"><span>End (optional)</span><input type="time" name="end"></label>
      </div>
      <label class="field"><span>What</span><input type="text" name="title" required maxlength="120" placeholder="e.g. Hot chocolate at Petit Royal"></label>
      <label class="field"><span>Note</span><textarea name="note" rows="2" maxlength="600" placeholder="Booking ref, address, reminder…"></textarea></label>
      <button type="submit" class="btn btn-primary btn-block">${icon('plus', { size: 18 })}<span>Add to ${day.tabLabel.split('·')[1]?.trim() || day.tabLabel}</span></button>
      ${day.id === 'day1' || day.id === 'day4' ? html`<p class="muted small">Times before 13:00 on Day 1 and after 19:10 on Day 4 are UK time; all others Swiss time.</p>` : ''}
    </form>
  </details>`;
}

function quickHops(day) {
  const hops = QUICK_HOPS[day.id] || [];
  if (!hops.length) return '';
  return html`<section class="section">
    ${sectionHead('One-tap directions', { iconName: 'route' })}
    <div class="hop-list">${hops.map((h) => {
      const from = pinById(h.from);
      const to = pinById(h.to);
      if (!from || !to) return '';
      return html`<div class="hop">
        <span class="hop-label">${h.label}</span>
        <div class="btn-row">
          <a class="btn btn-sm btn-primary" href="${googleDirections(pinNavQuery(to), h.mode, pinNavQuery(from))}" target="_blank" rel="noopener noreferrer">${icon(h.mode === 'transit' ? 'bus' : 'walk', { size: 16 })}<span>Google</span></a>
          <a class="btn btn-sm btn-ghost" href="${appleDirections(pinNavQuery(to), h.mode, pinNavQuery(from))}" target="_blank" rel="noopener noreferrer">${icon('map', { size: 16 })}<span>Apple</span></a>
        </div>
      </div>`;
    })}</div>
  </section>`;
}

/* ───────────────────────── pages ───────────────────────── */

function planTabs(active) {
  return html`<nav class="subnav" aria-label="Itinerary days">
    <a href="#/plan/overview" class="${cx(active === 'overview' && 'is-on')}" ${active === 'overview' ? raw('aria-current="page"') : ''}>${icon('plan', { size: 18 })}<span>Overview</span></a>
    ${TRIP.days.map((d) => html`<a href="#/plan/${d.id}" class="${cx(active === d.id && 'is-on')}" ${active === d.id ? raw('aria-current="page"') : ''}>
      <span class="emoji">${d.shortIcon}</span><span>${d.tabLabel.split('·')[1]?.trim() || d.tabLabel}</span></a>`)}
  </nav>`;
}

function overview() {
  const s = getState();
  return html`<div class="plan-overview">
    <section class="hero hero-plan">
      <div class="hero-main">
        <p class="hero-kicker">${TRIP.badgeText}</p>
        <h1 class="hero-title hero-title-xl">${TRIP.title}</h1>
        <p class="hero-sub">${TRIP.subtitle}</p>
        <p class="hero-note">${icon('plan', { size: 16 })} ${TRIP.dateRangeLabel}</p>
        <div class="chips">${TRIP.travellers.map((n) => html`<span class="chip chip-static">${n}</span>`)}</div>
      </div>
    </section>

    <ul class="highlights">${TRIP.highlights.map((h) => html`<li>${h}</li>`)}</ul>

    <section class="section">
      ${sectionHead('Route at a glance', { iconName: 'route' })}
      <div class="board board-list">${TRIP.routeStrip.map((r) => html`<div class="board-row"><span class="board-label">${r.label}</span><span class="board-value num">${r.value}</span></div>`)}</div>
    </section>

    ${TRIP.overviewAlerts.map(alertBox)}

    <section class="section">
      ${sectionHead('Day by day', { iconName: 'plan' })}
      <div class="stack">${TRIP.days.map((d) => {
        const total = d.steps.length;
        const done = d.steps.filter((x) => s.doneSteps[x.id]).length;
        return html`<a class="card card-pad day-card" href="#/plan/${d.id}">
          <span class="day-card-emoji">${d.shortIcon}</span>
          <span class="day-card-main">
            <strong>${d.tabLabel}</strong>
            <span class="muted small">${d.subtitle}</span>
            <span class="day-card-tags">${d.headerBadge ? tag(d.headerBadge.text, d.headerBadge.variant) : ''}${total ? tag(`${done}/${total} steps`, 'muted') : ''}</span>
          </span>
          ${icon('chevronRight', { size: 20 })}
        </a>`;
      })}</div>
    </section>

    <section class="section">
      ${sectionHead('Pinpoint maps', { iconName: 'pin' })}
      <div class="pin-grid">${TRIP.pinpointLinks.map((p) => html`<a class="pin-tile" href="${p.url}" target="_blank" rel="noopener noreferrer"><span class="emoji">${p.icon}</span><span>${p.label}</span></a>`)}</div>
    </section>

    <section class="section">
      ${sectionHead('Essential apps', { iconName: 'sparkle' })}
      <div class="stack">${TRIP.apps.map((a) => html`<div class="card card-pad app-row">
        <div><strong>${a.name}</strong><p class="muted small">${a.purpose}</p></div>
        ${linkBtn(a.url, a.linkLabel.replace(/\s*↗$/, ''), { cls: 'btn-sm' })}
      </div>`)}</div>
    </section>

    <section class="section">
      ${sectionHead('Swiss travel rules', { iconName: 'info' })}
      <div class="stack">${TRIP.travelRules.map((r, i) => html`<details class="card rule" ${i === 0 ? raw('open') : ''}>
        <summary><span>${r.title}</span>${icon('chevronDown', { size: 18 })}</summary><p>${r.body}</p></details>`)}</div>
    </section>

    <section class="section">
      ${sectionHead('Emergency numbers', { iconName: 'sos' })}
      <div class="em-grid">${TRIP.emergencyContacts.map((c) => html`<a class="em-tile" href="tel:${c.number}"><span class="emoji">${c.icon}</span><strong class="num">${c.number}</strong><span>${c.label}</span></a>`)}</div>
      <a class="btn btn-ghost btn-block" href="#/more/emergency">${icon('medical', { size: 18 })}<span>Full emergency & mountain safety card</span></a>
    </section>

    <section class="section">
      <a class="card card-pad link-card" href="#/more/journal/expenses">${icon('franc', { size: 22 })}<span><strong>Budget & pre-booked costs</strong><small class="muted">Flights, stays, SBB orders + your spending</small></span>${icon('chevronRight', { size: 20 })}</a>
    </section>
  </div>`;
}

function dayPage(day, ctx) {
  const s = getState();
  const items = [
    ...day.steps.map((st, i) => ({ type: 'step', mins: clockMins(st.timeLabel), i, st })),
    ...(s.dayPicks[day.id] || []).map((id, i) => ({ type: 'pick', sug: (day.suggestions || []).find((x) => x.id === id), i: 100 + i })).filter((x) => x.sug).map((x) => ({ ...x, mins: clockMins(x.sug.timeLabel) })),
    ...(s.customSteps[day.id] || []).map((c, i) => ({ type: 'custom', c, mins: clockMins(c.time) ?? 24 * 60, i: 200 + i })),
  ].sort((a, b) => (a.mins ?? 0) - (b.mins ?? 0) || a.i - b.i);
  const total = day.steps.length;
  const done = day.steps.filter((x) => s.doneSteps[x.id]).length;

  return html`<div class="day-page">
    <header class="day-head">
      <p class="hero-kicker"><span class="emoji">${day.shortIcon}</span> ${day.tabLabel}</p>
      <h1 class="page-title">${day.dateLabel}</h1>
      <p class="page-sub">${day.subtitle}</p>
      <div class="step-tags">${day.headerBadge ? tag(day.headerBadge.text, day.headerBadge.variant) : ''}${total ? tag(`${done}/${total} steps done`, 'muted') : ''}</div>
    </header>

    ${(day.alerts || []).map(alertBox)}
    ${day.introBullets?.length ? html`<div class="card card-pad intro"><ul class="bullets">${day.introBullets.map((b) => html`<li>${b}</li>`)}</ul></div>` : ''}

    ${items.length ? html`<ol class="timeline">${items.map((it) => {
      if (it.type === 'step') return stepCard(it.st, ctx, s);
      if (it.type === 'pick') return pickCard(it.sug, day, ctx, s);
      return customCard(it.c, day, s);
    })}</ol>` : html`<div class="card card-pad empty-plan">${icon('sparkle', { size: 26 })}<p><strong>Your day is a blank canvas.</strong> Add ideas below — they appear here in time order and on the Now screen.</p></div>`}

    ${addStepForm(day)}

    ${day.suggestions?.length ? html`<section class="section">
      ${sectionHead('Ideas for today', { iconName: 'sparkle', sub: 'Tap “Add to my day” to build your timeline (and get Now & Next reminders).' })}
      <div class="stack">${day.suggestions.map((sug) => suggestionCard(sug, day, s))}</div>
    </section>` : ''}

    ${day.transitRoutes?.length ? html`<section class="section">
      ${sectionHead('Door-to-door routes', { iconName: 'route' })}
      <div class="stack">${day.transitRoutes.map((r) => routeCard(r))}</div>
    </section>` : ''}

    ${quickHops(day)}
  </div>`;
}

/* ───────────────────────── view ───────────────────────── */

export default {
  id: 'plan',

  render(ctx) {
    let sub = ctx.route.sub;
    if (!sub || (sub !== 'overview' && !TRIP.days.some((d) => d.id === sub))) {
      sub = ctx.nowCtx.phase === 'trip' && ctx.nowCtx.dayId ? ctx.nowCtx.dayId : 'overview';
    }
    const day = TRIP.days.find((d) => d.id === sub);
    return html`<div class="view-plan">${planTabs(sub)}${day ? dayPage(day, ctx) : overview()}</div>`;
  },

  mount(root, ctx) {
    root.querySelector('.subnav .is-on')?.scrollIntoView({ block: 'nearest', inline: 'center' });
    const target = ctx.route.param[0];
    if (target && ctx.isRouteChange) {
      const el = root.querySelector(`#step-${CSS.escape(target)}`);
      if (el) {
        requestAnimationFrame(() => el.scrollIntoView({ block: 'start', behavior: 'smooth' }));
        el.classList.add('flash');
      }
    }
  },

  actions: {
    pick(el) {
      const on = togglePick(el.dataset.day, el.dataset.id);
      toast(on ? 'Added to your day — it now shows on Now & Next' : 'Removed from your day');
    },
    async 'del-step'(el) {
      const { day, id } = el.dataset;
      if (!(await confirmDialog('Delete this plan item?', { okLabel: 'Delete', danger: true }))) return;
      update((s) => { s.customSteps[day] = (s.customSteps[day] || []).filter((c) => c.id !== id); });
      toast('Plan item deleted');
    },
  },

  forms: {
    'add-step'(form) {
      const fd = new FormData(form);
      const day = form.dataset.day;
      const item = {
        id: uid('step'), time: String(fd.get('time') || ''), end: String(fd.get('end') || ''),
        title: String(fd.get('title') || '').trim(), note: String(fd.get('note') || '').trim(),
      };
      if (!item.title) return;
      update((s) => { (s.customSteps[day] ||= []).push(item); });
      toast('Added to your plan');
    },
  },
};

