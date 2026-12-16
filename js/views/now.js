/**
 * NOW — the live dashboard.
 * Before the trip: countdown to wheels-up + pre-trip tasks.
 * During the trip: what's happening now, what's next (with live SBB status),
 * where you sleep tonight, weather at three elevations.
 * After the trip: a little summary.
 */
import { html, raw, cx } from '../core/html.js';
import { icon, weatherIcon } from '../core/icons.js';
import { getState } from '../core/store.js';
import { copyChip, progressBar, toast } from '../core/ui.js';
import { TRIP } from '../data/trip.js';
import { CHECKLIST_DUE, STAYS, UK, CH, parseWindow } from '../data/timeline.js';
import { WEATHER_SITES, PHOTO_SPOTS, FOODS } from '../data/guides.js';
import {
  fmtTime, fmtDay, fmtLongDay, fmtCountdown, countdownUnits, fmtAgo, isoDateIn,
  FIRST_FLIGHT, toDate,
} from '../core/time.js';
import { peekWeather, loadWeather, conditionsAt, dayVisibility, visibilityLabel, fmtTemp } from '../services/weather.js';
import { trackTrain, loadBoard, occupancyLabel } from '../services/sbb.js';
import { whyStale } from '../core/net.js';
import { clockSVG, startClocks } from './clock.js';
import { intlTel } from '../data/links.js';
import { alertBox, tag, tickButton, directionsButtons, pinById, EVENT_ICON, sectionHead, travellerFirstNames, togglePick } from './shared.js';

const zoneTag = (tz) => (tz === UK ? 'UK' : 'CH');

function timeRange(e) {
  const a = fmtTime(e.startAt, e.start[2]);
  const b = fmtTime(e.endAt, e.end[2]);
  if (e.start[2] !== e.end[2]) return `${a} ${zoneTag(e.start[2])} → ${b} ${zoneTag(e.end[2])}`;
  return `${a}–${b}${e.start[2] === UK ? ' UK time' : ''}`;
}

/* ───────────────────────── hero ───────────────────────── */

function unitsHTML(ms) {
  const u = countdownUnits(ms);
  const cell = (v, l) => html`<span class="cd-unit"><span class="cd-val num">${String(v).padStart(2, '0')}</span><span class="cd-lbl">${l}</span></span>`;
  return html`${u.d > 0 ? cell(u.d, u.d === 1 ? 'day' : 'days') : ''}${cell(u.h, 'hrs')}${cell(u.m, 'min')}${cell(u.s, 'sec')}`;
}

function preHero(ctx) {
  const ms = FIRST_FLIGHT - ctx.t;
  const firstEvent = ctx.nowCtx.events[0];
  return html`<section class="hero hero-pre">
    <div class="hero-main">
      <p class="hero-kicker">Wheels up in</p>
      <div class="cd" data-countdown="${FIRST_FLIGHT.getTime()}" data-format="units" aria-live="off">${unitsHTML(ms)}</div>
      <p class="hero-title">BA 2552 · London Gatwick → Geneva</p>
      <p class="hero-sub">${fmtLongDay(FIRST_FLIGHT, UK)} · ${fmtTime(FIRST_FLIGHT, UK)} UK → 13:00 CH</p>
      <p class="hero-note">${icon('car', { size: 16 })}<span>Purple Parking drop-off ${fmtTime(firstEvent.startAt, UK)} · in <span data-countdown="${firstEvent.startAt.getTime()}">${fmtCountdown(firstEvent.startAt - ctx.t)}</span></span></p>
    </div>
    <div class="hero-clock">
      ${clockSVG({ size: 112 })}
      <p class="clock-cap-label">Zermatt <span class="num" data-clock="${CH}">${fmtTime(ctx.t, CH)}</span></p>
      <p class="clock-cap-label muted">London <span class="num" data-clock="${UK}">${fmtTime(ctx.t, UK)}</span></p>
    </div>
  </section>`;
}

/** Nothing on now and nothing booked for 3+ hours → treat it as free time. */
const FREE_GAP = 3 * 3600e3;
const isFreeTime = ({ current, next, t }) => !current.length && (!next || next.startAt - t > FREE_GAP);

function freeHero(ctx) {
  const { next, background, t, dayId } = ctx.nowCtx;
  const day = TRIP.days.find((d) => d.id === dayId);
  const hour = Number(fmtTime(t, CH).slice(0, 2));
  const title = background?.title || (hour >= 22 || hour < 6 ? 'Rest up' : hour >= 17 ? 'Free evening' : 'Free time');
  const sub = background && day?.subtitle ? day.subtitle
    : next ? `Nothing booked until ${fmtDay(next.startAt, next.start[2])} · ${fmtTime(next.startAt, next.start[2])}.` : '';
  return html`<p class="hero-kicker">${icon('peaks', { size: 16 })} ${background ? 'Free day' : 'Free time'}</p>
    <p class="hero-title hero-title-xl">${title}</p>
    ${sub ? html`<p class="hero-sub">${sub}</p>` : ''}
    ${next ? html`<p class="hero-note">${icon('now', { size: 16 })}<span>Next booked: ${next.title} · in <strong data-countdown="${next.startAt.getTime()}">${fmtCountdown(next.startAt - t)}</strong></span></p>` : ''}`;
}

function tripHero(ctx) {
  const { current, next, t } = ctx.nowCtx;
  const focus = current[0] || null;
  let main;
  if (focus) {
    const pct = Math.min(100, Math.max(0, ((t - focus.startAt) / (focus.endAt - focus.startAt)) * 100));
    main = html`<p class="hero-kicker">${icon(EVENT_ICON[focus.kind] || 'now', { size: 16 })} Now</p>
      <p class="hero-title hero-title-xl">${focus.title}</p>
      <p class="hero-sub num">${timeRange(focus)}</p>
      <div class="hero-progress" aria-hidden="true"><span style="width:${pct.toFixed(1)}%"></span></div>
      <p class="hero-note">Ends in <strong data-countdown="${focus.endAt.getTime()}" data-format="short-sec">${fmtCountdown(focus.endAt - t, { seconds: true })}</strong></p>`;
  } else if (next && !isFreeTime(ctx.nowCtx)) {
    main = html`<p class="hero-kicker">${icon('now', { size: 16 })} Next up in</p>
      <p class="hero-count num" data-countdown="${next.startAt.getTime()}" data-format="short-sec">${fmtCountdown(next.startAt - t, { seconds: true })}</p>
      <p class="hero-title">${next.title}</p>
      <p class="hero-sub num">${fmtDay(next.startAt, next.start[2])} · ${timeRange(next)}</p>`;
  } else {
    main = freeHero(ctx);
  }
  return html`<section class="hero hero-trip">
    <div class="hero-main">${main}</div>
    <div class="hero-clock">
      ${clockSVG({ size: 104 })}
      <p class="clock-cap-label">${ctx.nowCtx.dayId === 'day1' && t < toDate(['2026-12-16', '13:00', CH]) ? 'Zermatt' : 'Local'} <span class="num" data-clock="${CH}">${fmtTime(t, CH)}</span></p>
      <p class="clock-cap-label muted">UK <span class="num" data-clock="${UK}">${fmtTime(t, UK)}</span></p>
    </div>
  </section>`;
}

function postHero() {
  const s = getState();
  const spots = Object.keys(s.photos || {}).length;
  const foods = Object.keys(s.foods || {}).length;
  return html`<section class="hero hero-post">
    <div class="hero-main">
      <p class="hero-kicker">Trip complete</p>
      <p class="hero-title hero-title-xl">Welcome home, ${travellerFirstNames().join(' & ')}</p>
      <p class="hero-sub">${TRIP.dateRangeLabel}</p>
      <div class="stat-row">
        <span class="stat"><strong class="num">${spots}/${PHOTO_SPOTS.length}</strong> photo spots</span>
        <span class="stat"><strong class="num">${foods}/${FOODS.length}</strong> Swiss foods</span>
        <span class="stat"><strong class="num">${(s.journal || []).length}</strong> journal entries</span>
      </div>
      <div class="btn-row"><a class="btn btn-primary" href="#/more/journal">${icon('download', { size: 18 })}<span>Export journal & expenses</span></a></div>
    </div>
  </section>`;
}

/* ───────────────────────── event cards ───────────────────────── */

function quickValues(ids = []) {
  const s = getState();
  return ids.map((id) => {
    const slot = TRIP.quickAccessSlots.find((q) => q.id === id);
    const v = s.quick?.[id];
    if (!slot) return '';
    return v
      ? copyChip(v, slot.label, { big: true, mask: s.prefs.blurCodes })
      : html`<a class="copy-chip copy-chip-empty" href="#/wallet/quick">${icon('plus', { size: 18 })}<span><strong>${slot.label}</strong><small>${slot.placeholder} — add it in Wallet</small></span></a>`;
  });
}

/** Today's ideas from the plan (Day 3) — one tap adds them to Now & Next. */
function dayIdeas(day, ctx) {
  if (!day?.suggestions?.length) return '';
  const picks = getState().dayPicks?.[day.id] || [];
  const isToday = isoDateIn(ctx.t, CH) === day.dateIso;
  const clock = fmtTime(ctx.t, CH);
  return html`<section class="section">
    ${sectionHead('Ideas for today', { iconName: 'sparkle', action: html`<a class="link-more" href="#/plan/${day.id}">Details ${icon('chevronRight', { size: 16 })}</a>` })}
    <p class="section-sub">Tap Add and an idea joins your Now & Next timeline.</p>
    <div class="idea-list">${day.suggestions.map((sug) => {
      const picked = picks.includes(sug.id);
      const w = parseWindow(sug.timeLabel);
      const past = isToday && w && w.end <= clock;
      return html`<article class="${cx('card idea-card', picked && 'is-picked', past && 'is-past')}">
        <div class="idea-main">
          <p class="idea-time num">${sug.timeLabel}${past ? ' · earlier' : ''}</p>
          <a class="idea-title" href="#/plan/${day.id}/${sug.id}">${sug.title}</a>
          <p class="muted small">${sug.duration} · ${sug.costEstimate}</p>
        </div>
        <button type="button" class="${cx('btn btn-sm', picked ? 'btn-ghost' : 'btn-primary')}" data-action="pick" data-day="${day.id}" data-id="${sug.id}" aria-pressed="${picked}" aria-label="${picked ? 'Remove from my day' : 'Add to my day'}: ${sug.title}">
          ${icon(picked ? 'check' : 'plus', { size: 16 })}<span>${picked ? 'Added' : 'Add'}</span></button>
      </article>`;
    })}</div>
  </section>`;
}

function ideaChips(ids = []) {
  if (!ids.length) return '';
  return html`<div class="idea-row"><span class="muted small">Ideas nearby</span><div class="chips">${ids.map((id) => {
    const p = pinById(id);
    return p ? html`<a class="chip" href="#/more/places/${p.id}">${p.kind === 'dining' ? '🍽️' : '📍'} ${p.title.split('(')[0].trim()}</a>` : '';
  })}</div></div>`;
}

function eventCard(e, ctx, mode) {
  const s = getState();
  const t = ctx.t;
  return html`<article class="${cx('card', 'ev-card', `ev-${mode}`)}">
    <div class="ev-head">
      <span class="${cx('ev-kicker', mode === 'now' && 'is-live')}">${mode === 'now' ? 'Happening now' : 'Next'}</span>
      <span class="ev-time num">${fmtDay(e.startAt, e.start[2])} · ${timeRange(e)}</span>
    </div>
    <div class="ev-title-row">
      <span class="${cx('ev-ico', `kind-${e.kind}`)}">${icon(EVENT_ICON[e.kind] || 'now', { size: 22 })}</span>
      <h3 class="ev-title">${e.title}</h3>
    </div>
    ${mode === 'next' ? html`<p class="ev-count">Starts in <strong class="num" data-countdown="${e.startAt.getTime()}" data-format="short-sec">${fmtCountdown(e.startAt - t, { seconds: true })}</strong></p>` : ''}
    ${e.detail ? html`<p class="ev-detail">${e.detail}</p>` : ''}
    ${e.platform ? html`<p class="ev-plat"><span class="plat-badge" aria-label="Platform ${e.platform}">${e.platform}</span> Booked platform (check the board)</p>` : ''}
    ${e.live ? html`<div class="live-slot" data-live="${e.id}"><span class="muted small">${icon('refresh', { size: 14 })} Checking SBB live data…</span></div>` : ''}
    ${e.codes?.length ? html`<div class="code-grid">${e.codes.map(([label, value]) => copyChip(value, label, { mask: s.prefs.blurCodes }))}</div>` : ''}
    ${e.quick?.length ? html`<div class="code-grid">${quickValues(e.quick)}</div>` : ''}
    ${e.place ? directionsButtons(e.place) : ''}
    ${ideaChips(e.ideas)}
    <div class="btn-row wrap">
      ${e.phone ? html`<a class="btn btn-ghost" href="${intlTel(e.phone)}">${icon('phone', { size: 18 })}<span>Call ${e.phone.replace(/^(\d{5})(\d{6})$/, '$1 $2')}</span></a>` : ''}
      ${e.bookingId ? html`<a class="btn btn-ghost" href="#/wallet/${e.bookingId}">${icon('wallet', { size: 18 })}<span>Booking & codes</span></a>` : ''}
      ${e.dayId ? html`<a class="btn btn-ghost" href="#/plan/${e.dayId}${e.stepId ? `/${e.stepId}` : ''}">${icon('plan', { size: 18 })}<span>Full step</span></a>` : ''}
    </div>
  </article>`;
}

function liveTrainHTML(res, ev) {
  const near = Math.abs(ev.startAt.getTime() - Date.now()) < 3 * 3600 * 1000;
  const r = res.row;
  if (!r) {
    return res.error && !res.data
      ? html`<span class="muted small">${icon('wifi', { size: 14 })} ${whyStale('SBB')} — using the times in your plan.</span>`
      : html`<span class="muted small">Train not on the board yet — check again closer to departure.</span>`;
  }
  const plat = r.newPlatform || r.platform;
  const late = r.delay > 0;
  const changed = ev.platform && plat && plat !== ev.platform;
  return html`<div class="live-train">
    <span class="${cx('live-dot', late && 'is-late', !near && 'is-sched')}" aria-hidden="true"></span>
    <div>
      <p class="live-line"><strong>${r.category} ${r.line}</strong> → ${r.to} · <span class="num">${fmtTime(new Date(r.ts), CH)}</span>
        · <span class="plat-badge plat-sm">${plat || '–'}</span>
        ${r.delay != null ? (late ? html`<span class="tag tag-red">+${r.delay} min</span>` : html`<span class="tag tag-green">On time</span>`) : html`<span class="tag tag-muted">Timetable</span>`}</p>
      ${changed ? html`<p class="live-warn">${icon('warn', { size: 14 })} Platform ${plat} — differs from your booked Pl. ${ev.platform}</p>` : ''}
      <p class="muted small">${occupancyLabel(r.occupancy)}${r.occupancy ? ' · ' : ''}${near ? 'Live' : 'Timetable check'} · ${res.fresh ? 'updated' : 'saved'} ${fmtAgo(res.savedAt)}</p>
    </div>
  </div>`;
}

function miniBoardHTML(res) {
  const rows = (res.data || []).slice(0, 4);
  if (!rows.length) return html`<span class="muted small">${res.error ? `${whyStale('SBB')} — any train from Genève-Aéroport reaches Genève (Cornavin) in 7 min.` : 'No departures listed.'}</span>`;
  return html`<div class="mini-board">${rows.map((r) => html`<div class="mb-row">
      <span class="num">${fmtTime(new Date(r.ts), CH)}</span><span>${r.category} ${r.line}</span><span class="mb-to">${r.to}</span>
      <span class="plat-badge plat-sm">${r.newPlatform || r.platform || '–'}</span>${r.delay > 0 ? html`<span class="tag tag-red">+${r.delay}</span>` : ''}
    </div>`)}<p class="muted small">Every train from here stops at Genève (Cornavin) first · ${fmtAgo(res.savedAt)}</p></div>`;
}

/* ───────────────────────── blocks ───────────────────────── */

function dayStrip(ctx) {
  const s = getState();
  return html`<nav class="day-strip" aria-label="Trip days">${TRIP.days.map((d) => {
    const total = d.steps.length;
    const done = d.steps.filter((st) => s.doneSteps[st.id]).length;
    const isToday = ctx.nowCtx.dayId === d.id;
    const isPast = isoDateIn(ctx.t, CH) > d.dateIso;
    return html`<a class="${cx('day-pill', isToday && 'is-today', isPast && 'is-past')}" href="#/plan/${d.id}" ${isToday ? raw('aria-current="date"') : ''}>
      <span class="day-emoji">${d.shortIcon}</span>
      <span class="day-name">${(d.tabLabel.split('·')[1]?.trim() || d.tabLabel).replace(/\s+Dec$/, '')}</span>
      <span class="day-prog num">${total ? `${done}/${total}` : 'Free'}</span>
    </a>`;
  })}</nav>`;
}

function upcomingList(events, ctx, title) {
  if (!events.length) return '';
  const s = getState();
  return html`<section class="section">
    ${sectionHead(title, { iconName: 'plan' })}
    <ol class="mini-tl">${events.map((e) => html`<li class="${cx('mini-tl-item', e.stepId && s.doneSteps[e.stepId] && 'is-done')}">
      <span class="mini-tl-time num">${fmtTime(e.startAt, e.start[2])}${e.start[2] === UK ? html`<small>UK</small>` : ''}</span>
      <span class="mini-tl-ico">${icon(EVENT_ICON[e.kind] || 'now', { size: 18 })}</span>
      <a class="mini-tl-title" href="#/plan/${e.dayId}${e.stepId ? `/${e.stepId}` : ''}">${e.title}</a>
    </li>`)}</ol>
  </section>`;
}

function preTripTasks(ctx) {
  const s = getState();
  const today = isoDateIn(ctx.t, CH);
  const items = [...TRIP.checklist, ...s.customChecklist].map((c) => ({ ...c, due: CHECKLIST_DUE[c.id] }));
  items.sort((a, b) => (s.checks[a.id] ? 1 : 0) - (s.checks[b.id] ? 1 : 0) || String(a.due?.date || '9').localeCompare(String(b.due?.date || '9')));
  const done = items.filter((c) => s.checks[c.id]).length;
  return html`<section class="section">
    ${sectionHead('Before you go', { iconName: 'checklist', action: html`<a class="link-more" href="#/more/checklist">All lists ${icon('chevronRight', { size: 16 })}</a>` })}
    <div class="card card-pad">
      <div class="row-between"><span class="muted small">${done} of ${items.length} done</span></div>
      ${progressBar(done, items.length, { label: 'Pre-trip checklist' })}
      <ul class="check-list">${items.map((c) => {
        const on = !!s.checks[c.id];
        let dueTag = '';
        if (c.due && !on) {
          if (c.due.date < today) dueTag = tag('Overdue', 'red');
          else if (c.due.date === today) dueTag = tag('Due today', 'amber');
          else dueTag = tag(c.due.label, 'muted');
        }
        return html`<li class="${cx('check-item', on && 'is-on')}">
          ${tickButton(`checks.${c.id}`, on, c.title)}
          <div class="check-text"><p class="check-title">${c.title}</p><p class="check-desc">${c.desc}</p>${dueTag}</div>
        </li>`;
      })}</ul>
    </div>
  </section>`;
}

function weatherGlance(ctx) {
  const rec = peekWeather();
  const sites = WEATHER_SITES.filter((x) => x.id !== 'geneva');
  const date = isoDateIn(ctx.t, CH);
  if (!rec?.data) {
    return html`<a class="card card-pad wx-glance-empty" href="#/peaks">${icon('cloud')}<span>Mountain weather appears here once you've been online.</span></a>`;
  }
  const vis = dayVisibility(rec.data.sites.zermatt, date);
  const lab = visibilityLabel(vis?.avg);
  return html`<a class="card wx-glance" href="#/peaks" aria-label="Open mountain weather">
    <div class="wx-glance-head">
      <span class="vis-pill tone-${lab.tone}">${icon('peaks', { size: 16 })} Matterhorn ${vis ? html`<strong>${lab.label}</strong>` : 'forecast n/a'}</span>
      ${vis ? html`<span class="muted small">Best ${vis.best.start}–${vis.best.end}</span>` : ''}
    </div>
    <div class="wx-glance-row">${sites.map((site) => {
      const c = conditionsAt(rec.data.sites[site.id], ctx.t);
      return html`<div class="wx-mini">
        ${c ? weatherIcon(c.code, c.isDay, 30) : ''}
        <span class="wx-mini-temp num">${c ? fmtTemp(c.temp) : '–'}</span>
        <span class="wx-mini-name">${site.short}</span>
        <span class="wx-mini-elev num">${site.elevation.toLocaleString('en-GB')} m</span>
      </div>`;
    })}</div>
    <p class="muted small wx-glance-foot">Updated ${fmtAgo(rec.savedAt)} · Open-Meteo</p>
  </a>`;
}

function stayCard(ctx) {
  const st = ctx.nowCtx.stay || (ctx.nowCtx.phase === 'trip' ? STAYS.find((x) => toDate(x.start) > ctx.t && toDate(x.start) - ctx.t < 10 * 3600e3) : null);
  if (!st) return '';
  const b = TRIP.bookings.find((x) => x.id === st.bookingId);
  const quick = st.bookingId === 'home-zermatt' ? ['zermatt_lockbox', 'zermatt_door', 'zermatt_wifi'] : ['geneva_card'];
  return html`<section class="section">
    ${sectionHead(ctx.nowCtx.stay ? 'Your stay' : 'Tonight', { iconName: 'bed' })}
    <div class="card card-pad stay-card">
      <p class="stay-name">${b.title}</p>
      <p class="stay-addr">${b.address}</p>
      <div class="code-grid">${quickValues(quick)}</div>
      <div class="btn-row wrap">
        <button type="button" class="btn btn-primary" data-action="taxi" data-stay="${b.id}">${icon('taxi', { size: 18 })}<span>Show taxi card</span></button>
        <a class="btn btn-ghost" href="#/wallet/${b.id}">${icon('wallet', { size: 18 })}<span>Booking</span></a>
      </div>
      ${directionsButtons({ pin: st.pin, mode: 'walking' })}
    </div>
  </section>`;
}

function quickActions() {
  const tile = (href, iconName, label, attrs = '') => html`<a class="qa-tile" href="${href}" ${raw(attrs)}>${icon(iconName, { size: 26 })}<span>${label}</span></a>`;
  return html`<section class="section">
    ${sectionHead('Quick actions', { iconName: 'sparkle' })}
    <div class="qa-grid">
      ${tile('#/wallet', 'wallet', 'Tickets & codes')}
      <button type="button" class="qa-tile" data-action="taxi">${icon('taxi', { size: 26 })}<span>Taxi card</span></button>
      ${tile('#/more/transport', 'train', 'Live trains')}
      ${tile('#/more/chf', 'franc', 'CHF converter')}
      ${tile('#/peaks', 'peaks', 'Peaks weather')}
      ${tile('#/more/places', 'map', 'Places')}
      ${tile('#/more/journal', 'journal', 'Journal')}
      <button type="button" class="qa-tile qa-sos" data-action="sos">${icon('sos', { size: 26 })}<span>Emergency</span></button>
    </div>
  </section>`;
}

function installHint() {
  const s = getState();
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (standalone || s.prefs.installHintDismissed) return '';
  const ios = /iP(hone|ad|od)/.test(navigator.userAgent);
  return html`<div class="install-hint card card-pad">
    <div>${icon('download', { size: 22 })}</div>
    <div class="install-text">
      <p><strong>Install for offline use</strong></p>
      <p class="small muted">${ios ? 'In Safari tap Share → “Add to Home Screen”. Open it once online so tickets, plan and weather are saved.' : 'Use your browser menu → “Install app” / “Add to Home screen”.'}</p>
    </div>
    <button type="button" class="icon-btn" data-action="set" data-path="prefs.installHintDismissed" data-value="true" data-type="bool" aria-label="Dismiss">${icon('close', { size: 18 })}</button>
  </div>`;
}

/* ───────────────────────── view ───────────────────────── */

export default {
  id: 'now',
  live: true,

  render(ctx) {
    const { phase, current, next, upcoming, dayId } = ctx.nowCtx;
    const day = TRIP.days.find((d) => d.id === dayId);

    if (phase === 'pre') {
      const day1 = ctx.nowCtx.events.filter((e) => e.dayId === 'day1' && !e.background);
      return html`<div class="view-now">
        ${preHero(ctx)}
        ${installHint()}
        ${dayStrip(ctx)}
        ${TRIP.overviewAlerts.map(alertBox)}
        ${preTripTasks(ctx)}
        <section class="section">${sectionHead('Mountain weather now', { iconName: 'peaks' })}${weatherGlance(ctx)}</section>
        ${quickActions()}
        ${upcomingList(day1, ctx, 'Wednesday run-sheet')}
      </div>`;
    }

    if (phase === 'post') {
      return html`<div class="view-now">${postHero()}${dayStrip(ctx)}${quickActions()}</div>`;
    }

    const focus = current[0];
    const showNext = next && (!focus || next.id !== focus.id);
    const todayLeft = upcoming.filter((e) => e.dayId === dayId && (!next || e.id !== next.id));
    const free = isFreeTime(ctx.nowCtx);
    return html`<div class="view-now">
      ${tripHero(ctx)}
      ${dayStrip(ctx)}
      ${day?.alerts?.map(alertBox) || ''}
      ${dayId === 'day4' ? TRIP.overviewAlerts.map(alertBox) : ''}
      ${current.map((e) => eventCard(e, ctx, 'now'))}
      ${free ? dayIdeas(day, ctx) : ''}
      ${showNext ? eventCard(next, ctx, 'next') : ''}
      ${stayCard(ctx)}
      <section class="section">${sectionHead('Mountain weather', { iconName: 'peaks' })}${weatherGlance(ctx)}</section>
      ${upcomingList(todayLeft, ctx, 'Later today')}
      ${free ? '' : dayIdeas(day, ctx)}
      ${quickActions()}
      ${installHint()}
    </div>`;
  },

  actions: {
    pick(el) {
      const on = togglePick(el.dataset.day, el.dataset.id);
      toast(on ? 'Added — it now shows in your timeline' : 'Removed from your day');
    },
  },

  mount(root, ctx) {
    const stop = startClocks(root);
    let alive = true;

    // Refresh weather in the background (cached copy already rendered).
    loadWeather().then((res) => {
      if (!alive || !res.data) return;
      const slot = root.querySelector('.wx-glance, .wx-glance-empty');
      if (slot) slot.outerHTML = String(weatherGlance(ctx));
    });

    // Live SBB status for train events on screen.
    for (const slot of root.querySelectorAll('[data-live]')) {
      const ev = ctx.nowCtx.events.find((e) => e.id === slot.dataset.live);
      if (!ev?.live) continue;
      if (ev.startAt.getTime() - Date.now() > 7 * 86400e3) {
        slot.innerHTML = String(html`<span class="muted small">Live platform & delay info appears closer to the day.</span>`);
        continue;
      }
      const job = ev.live.number
        ? trackTrain(ev.live, ev.startAt).then((res) => liveTrainHTML(res, ev))
        : loadBoard(ev.live.station, { limit: 6, at: Math.abs(ev.startAt - Date.now()) > 2 * 3600e3 ? new Date(ev.startAt.getTime() - 20 * 60e3) : null }).then(miniBoardHTML);
      job.then((out) => { if (alive) slot.innerHTML = String(out); });
    }
    return () => { alive = false; stop(); };
  },
};
