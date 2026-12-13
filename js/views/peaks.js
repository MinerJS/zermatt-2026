/**
 * PEAKS — multi-elevation weather, Matterhorn visibility, webcams & lift status.
 */
import { html, raw, cx } from '../core/html.js';
import { icon, weatherIcon, wmoText } from '../core/icons.js';
import { toast } from '../core/ui.js';
import { isOnline, whyStale } from '../core/net.js';
import { TRIP } from '../data/trip.js';
import { WEATHER_SITES } from '../data/guides.js';
import { WEBCAM_LINKS, STATUS_LINKS } from '../data/links.js';
import { isoDateIn, fmtAgo, zoned, fmtDay, fmtTime, CH } from '../core/time.js';
import {
  loadWeather, peekWeather, conditionsAt, dayVisibility, visibilityLabel, daySummary,
  freezingLevel, fmtTemp, ATTRIBUTION,
} from '../services/weather.js';
import { pageHead, sectionHead, emptyState } from './shared.js';

let selectedDate = null;
let loading = false;
let failed = false; // last load came back with no data at all (API down): stops an endless "Loading…"
// When the forecast was last fetched. mount() runs again on every redraw, so without
// this a failed load (offline, API down) would redraw → reload → redraw forever.
let lastTry = 0;

const TRIP_DATES = TRIP.days.map((d) => d.dateIso);
const dateLabel = (iso, today) => (iso === today ? 'Today' : fmtDay(zoned(iso, '12:00', CH)));

function dateChoices(today, site) {
  const available = new Set(site?.daily?.time || []);
  const list = [today, ...TRIP_DATES].filter((d, i, arr) => arr.indexOf(d) === i && d >= today && (available.has(d) || d === today));
  return list.slice(0, 6);
}

function scoreRing(score, tone) {
  const C = 2 * Math.PI * 34;
  const v = Math.max(0, Math.min(100, score ?? 0));
  return raw(`<svg class="ring tone-${tone}" viewBox="0 0 80 80" width="84" height="84" aria-hidden="true">
    <circle class="ring-track" cx="40" cy="40" r="34"/>
    <circle class="ring-fill" cx="40" cy="40" r="34" stroke-dasharray="${((v / 100) * C).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 40 40)"/>
    <text x="40" y="46" text-anchor="middle" class="ring-text">${score == null ? '–' : v}</text></svg>`);
}

function visibilityHero(data, date, today, t) {
  const vis = dayVisibility(data.sites.zermatt, date);
  if (!vis) return html`<div class="card card-pad">${emptyState('No daylight forecast for this day yet.', 'cloud')}</div>`;
  const nowHour = date === today ? Number(fmtTime(t, CH).slice(0, 2)) : null;
  const lab = visibilityLabel(vis.avg);
  return html`<section class="card vis-card">
    <div class="vis-top">
      ${scoreRing(vis.avg, lab.tone)}
      <div>
        <p class="hero-kicker">Matterhorn visibility · ${dateLabel(date, today)}</p>
        <p class="vis-label tone-${lab.tone}">${lab.label}</p>
        <p class="vis-best">${icon('camera', { size: 16 })} Best window <strong class="num">${vis.best.start}–${vis.best.end}</strong> <span class="muted">(${visibilityLabel(vis.best.score).label.toLowerCase()})</span></p>
      </div>
    </div>
    <div class="vis-bars" role="img" aria-label="Hourly visibility estimate">
      ${vis.hours.map((h) => {
        const l = visibilityLabel(h.score);
        return html`<div class="${cx('vis-bar', `tone-${l.tone}`, nowHour != null && Number(h.clock.slice(0, 2)) === nowHour && 'is-now')}" title="${h.clock} · ${h.score}">
          <span class="vis-bar-fill" style="height:${Math.max(6, h.score)}%"></span><span class="vis-bar-lbl num">${h.clock.slice(0, 2)}</span></div>`;
      })}
    </div>
    <p class="muted small">Estimate from low/mid/high cloud, precipitation and haze over Zermatt. Always check a webcam before buying lift tickets.</p>
  </section>`;
}

const HOURS = ['08', '10', '12', '14', '16', '18'];

function siteCard(site, data, date, today, t) {
  const sd = data.sites[site.id];
  if (!sd) return '';
  const sum = daySummary(sd, date);
  const live = date === today ? conditionsAt(sd, t) : null;
  return html`<article class="card wx-card">
    <header class="wx-head">
      <div><h3 class="wx-name">${site.name}</h3><p class="muted small"><span class="num">${site.elevation.toLocaleString('en-GB')} m</span> · ${site.note}</p></div>
      ${live ? weatherIcon(live.code, live.isDay, 44) : sum ? weatherIcon(sum.code, true, 44) : ''}
    </header>
    ${live ? html`<div class="wx-now">
        <span class="wx-temp num">${fmtTemp(live.temp)}</span>
        <div class="wx-now-meta"><strong>${wmoText(live.code)}</strong><span>Feels ${fmtTemp(live.feels)} · ${icon('wind', { size: 14 })} ${Math.round(live.wind ?? 0)} km/h${live.gusts ? ` (gusts ${Math.round(live.gusts)})` : ''}</span></div>
      </div>` : sum ? html`<div class="wx-now">
        <span class="wx-temp num">${fmtTemp(sum.max)}</span>
        <div class="wx-now-meta"><strong>${wmoText(sum.code)}</strong><span>Low ${fmtTemp(sum.min)} · ${icon('wind', { size: 14 })} up to ${Math.round(sum.wind ?? 0)} km/h</span></div>
      </div>` : ''}
    ${sum ? html`<div class="wx-facts">
      <span>${icon('thermo', { size: 14 })} <span class="num">${fmtTemp(sum.min)} / ${fmtTemp(sum.max)}</span></span>
      <span>${icon('drop', { size: 14 })} <span class="num">${sum.precipProb ?? 0}%</span></span>
      <span>❄️ <span class="num">${(sum.snow ?? 0).toFixed(1)} cm</span></span>
      <span>${icon('wind', { size: 14 })} gusts <span class="num">${Math.round(sum.gusts ?? 0)}</span></span>
      ${sum.uv != null ? html`<span>${icon('sun', { size: 14 })} UV <span class="num">${Math.round(sum.uv)}</span></span>` : ''}
    </div>` : ''}
    <div class="wx-hours">${HOURS.map((hh) => {
      const i = sd.hourly.time.indexOf(`${date}T${hh}:00`);
      if (i < 0) return '';
      return html`<div class="wx-hour"><span class="muted small num">${hh}:00</span>${weatherIcon(sd.hourly.weather_code[i], sd.hourly.is_day[i] === 1, 26)}<span class="num">${fmtTemp(sd.hourly.temperature_2m[i])}</span></div>`;
    })}</div>
  </article>`;
}

function tripTable(data, today) {
  const rows = TRIP.days.filter((d) => data.sites.zermatt.daily.time.includes(d.dateIso));
  if (!rows.length) return html`<p class="muted small">Trip-day forecasts appear about 10 days ahead.</p>`;
  const cell = (siteId, iso) => {
    const sum = daySummary(data.sites[siteId], iso);
    return sum ? html`<td><span class="num">${fmtTemp(sum.min)}/${fmtTemp(sum.max)}</span></td>` : html`<td>–</td>`;
  };
  return html`<div class="table-wrap"><table class="wx-table">
    <thead><tr><th>Day</th><th></th><th>Village</th><th>Gornergrat</th><th>Glacier P.</th><th>Matterhorn</th></tr></thead>
    <tbody>${rows.map((d) => {
      const z = daySummary(data.sites.zermatt, d.dateIso);
      const vis = dayVisibility(data.sites.zermatt, d.dateIso);
      const lab = visibilityLabel(vis?.avg);
      return html`<tr class="${cx(d.dateIso === today && 'is-today')}">
        <th scope="row">${d.shortIcon} ${dateLabel(d.dateIso, today)}</th>
        <td>${z ? weatherIcon(z.code, true, 24) : ''}</td>
        ${cell('zermatt', d.dateIso)}${cell('gornergrat', d.dateIso)}${cell('mgp', d.dateIso)}
        <td><span class="vis-pill tone-${lab.tone}">${lab.label}</span></td></tr>`;
    })}</tbody></table></div>`;
}

export default {
  id: 'peaks',

  render(ctx) {
    const rec = peekWeather();
    const today = isoDateIn(ctx.t, CH);
    const head = pageHead('Peaks & weather', 'Zermatt · Gornergrat · Glacier Paradise — live from Open-Meteo', {
      actions: html`<button type="button" class="icon-btn" data-action="wx-refresh" aria-label="Refresh weather">${icon('refresh')}</button>`,
    });
    if (!rec?.data) {
      return html`<div class="view-peaks">${head}<div class="card card-pad">${emptyState(!isOnline() ? 'You’re offline and no forecast has been saved yet. Open this tab once with a connection and it will work offline afterwards.' : failed ? 'Open-Meteo isn’t responding right now. Tap ↻ above to try again in a minute. The webcams below still work.' : 'Loading the mountain forecast…', 'cloud')}</div>${links()}</div>`;
    }
    const data = rec.data;
    const choices = dateChoices(today, data.sites.zermatt);
    if (!selectedDate || !choices.includes(selectedDate)) {
      selectedDate = choices.includes(today) ? today : choices[0];
    }
    const date = selectedDate;
    const zsum = daySummary(data.sites.zermatt, date);
    const noon = zoned(date, '12:00', CH);
    const fl = freezingLevel(data.sites.zermatt, noon);
    const showGeneva = date <= '2026-12-16';

    return html`<div class="view-peaks">
      ${head}
      <p class="${cx('data-age', !isOnline() && 'is-offline')}">${icon(isOnline() ? 'refresh' : 'wifi', { size: 14 })}
        ${isOnline() ? 'Updated' : 'Offline — saved'} ${fmtAgo(rec.savedAt)}${loading ? ' · refreshing…' : ''}</p>

      <div class="chips chips-scroll" role="tablist" aria-label="Forecast day">
        ${choices.map((d) => html`<button type="button" role="tab" aria-selected="${d === date}" class="${cx('chip', d === date && 'is-on')}" data-action="wx-date" data-date="${d}">${dateLabel(d, today)}</button>`)}
      </div>

      ${visibilityHero(data, date, today, ctx.t)}

      ${zsum ? html`<div class="sun-row">
        <span class="sun-item">${icon('sun', { size: 18 })} Sunrise <strong class="num">${zsum.sunrise}</strong></span>
        <span class="sun-item">${icon('moon', { size: 18 })} Sunset <strong class="num">${zsum.sunset}</strong></span>
        ${fl != null ? html`<span class="sun-item">${icon('thermo', { size: 18 })} 0 °C at <strong class="num">${Math.round(fl).toLocaleString('en-GB')} m</strong></span>` : ''}
      </div>` : ''}

      <section class="section">
        ${sectionHead('Three elevations', { iconName: 'peaks' })}
        <div class="wx-grid">${WEATHER_SITES.filter((s) => s.id !== 'geneva' || showGeneva).map((s) => siteCard(s, data, date, today, ctx.t))}</div>
      </section>

      <section class="section">
        ${sectionHead('Your trip days', { iconName: 'plan' })}
        ${tripTable(data, today)}
      </section>

      ${links()}
    </div>`;
  },

  mount(root, ctx) {
    const rec = peekWeather();
    const stale = !rec || Date.now() - rec.savedAt > 30 * 60 * 1000;
    if (!stale || Date.now() - lastTry < 60 * 1000) return; // at most one automatic try a minute
    lastTry = Date.now();
    let alive = true;
    loading = true;
    loadWeather().then((res) => {
      loading = false;
      failed = !res.data;
      if (!alive) return;
      if (res.error && isOnline()) toast(`Open-Meteo isn’t responding — ${res.data ? 'showing the saved forecast' : 'try again in a minute'}`, { tone: 'warn' });
      // Redraw for new data, or to swap "Loading…" for the failure message.
      if ((res.fresh && !res.fromCache) || failed) ctx.rerender();
    });
    return () => { alive = false; };
  },

  actions: {
    'wx-date'(el, ev, ctx) { selectedDate = el.dataset.date; ctx.rerender(); },
    async 'wx-refresh'(el, ev, ctx) {
      el.classList.add('is-spinning');
      lastTry = Date.now();
      const res = await loadWeather({ force: true });
      el.classList.remove('is-spinning');
      failed = !res.data;
      if (res.fresh) toast('Forecast updated');
      else toast(`${whyStale('Open-Meteo')} — ${res.data ? 'showing the last saved forecast' : 'no forecast saved yet'}`, { tone: 'warn' });
      ctx.rerender();
    },
  },
};

function links() {
  return html`<section class="section">
    ${sectionHead('Live webcams', { iconName: 'webcam' })}
    <div class="link-list">${WEBCAM_LINKS.map((l) => html`<a class="link-row" href="${l.url}" target="_blank" rel="noopener noreferrer">${icon('webcam', { size: 20 })}<span><strong>${l.label}</strong><small>${l.sub}</small></span>${icon('external', { size: 18 })}</a>`)}</div>
  </section>
  <section class="section">
    ${sectionHead('Lifts, pistes & trails', { iconName: 'lift' })}
    <div class="link-list">${STATUS_LINKS.map((l) => html`<a class="link-row" href="${l.url}" target="_blank" rel="noopener noreferrer">${icon('lift', { size: 20 })}<span><strong>${l.label}</strong><small>${l.sub}</small></span>${icon('external', { size: 18 })}</a>`)}</div>
  </section>
  <p class="attribution"><a href="${ATTRIBUTION.url}" target="_blank" rel="noopener noreferrer">${ATTRIBUTION.label}</a> (${ATTRIBUTION.license}). Visibility score is an app estimate.</p>`;
}
