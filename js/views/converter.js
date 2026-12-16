/**
 * CHF CONVERTER — live rate (Frankfurter/ECB) with offline fallback,
 * quick-tap prices, log-as-expense, tipping & etiquette, Swiss pass calculator.
 */
import { html, cx } from '../core/html.js';
import { icon } from '../core/icons.js';
import { getState } from '../core/store.js';
import { toast, fmtMoney } from '../core/ui.js';
import { TRIP } from '../data/trip.js';
import { PRICE_PRESETS, TIPPING } from '../data/guides.js';
import { PASS_PRICING, EXPENSE_CATEGORY_META } from '../data/extras.js';
import { fmtAgo } from '../core/time.js';
import { loadRates, rateInfo, SYMBOLS } from '../services/fx.js';
import { isOnline, whyStale } from '../core/net.js';
import { pageHead, sectionHead, addExpense, alertBox } from './shared.js';

let amount = '';
let fromChf = true;

const parseAmount = (str) => {
  const n = parseFloat(String(str || '').replace(',', '.').replace(/[^\d.]/g, ''));
  return Number.isFinite(n) ? n : 0;
};

function convert(home) {
  const r = rateInfo(home).rate;
  const a = parseAmount(amount);
  return fromChf ? { chf: a, other: a * r } : { chf: a / r, other: a };
}

function resultText(home) {
  const c = convert(home);
  return fromChf ? fmtMoney(c.other, home) : fmtMoney(c.chf, 'CHF');
}

function rateLine(home) {
  const info = rateInfo(home);
  const r = info.rate;
  const src = {
    custom: 'Your manual rate',
    live: `${info.source}${info.date ? ` · ${info.date}` : ''} · fetched ${fmtAgo(info.savedAt)}`,
    trip: `${isOnline() ? 'Live rate not loaded' : 'Offline'} — trip planning rate`,
    builtin: `${isOnline() ? 'Live rate not loaded' : 'Offline'} — built-in reference rate`,
  }[info.kind];
  return html`<p class="${cx('rate-line', info.kind !== 'live' && info.kind !== 'custom' && 'is-fallback')}">
    <strong class="num">1 CHF = ${r.toFixed(4)} ${home}</strong> <span class="num">· 1 ${home} = ${(1 / r).toFixed(4)} CHF</span><br><span class="muted small">${src}</span></p>
    <p class="muted small">Trip budget: ${TRIP.currency.localLabel} → ${TRIP.currency.homeLabel} at the planning rate of <span class="num">${TRIP.currency.rateToHome}</span>.</p>`;
}

/* ───────────────────────── Swiss pass comparison (port of the original engine) ───────────────────────── */

function comparePasses(pc, gvaMode, n) {
  const P = PASS_PRICING;
  const price = (id) => P.items.find((i) => i.id === id);
  const extra = Math.max(0, Math.round(pc.extraRides || 0));
  const gF = pc.gornergrat ? price('gornergrat').fullPP * n : 0;
  const sF = pc.sunnegga ? price('sunnegga').fullPP * n : 0;
  const fF = pc.furi ? price('furi').fullPP * n : 0;
  const glF = pc.glacier ? price('glacier').fullPP * n : 0;
  const mF = pc.museum ? price('museum').fullPP * n : 0;
  const zF = gvaMode === 'paid' ? P.zone10.fullPP * n : 0;
  const eF = extra * P.zone10.fullPP * n;
  const payg = gF + sF + fF + glF + mF + zF + eF;

  const hfCard = P.halfFareCard.pricePP * n;
  const gH = gF * 0.5; const sH = sF * 0.5; const fH = fF * 0.5; const glH = glF * 0.5;
  const zH = gvaMode === 'paid' ? P.zone10.halfPP * n : 0;
  const eH = extra * P.zone10.halfPP * n;
  const hf = hfCard + gH + sH + fH + glH + mF + zH + eH;

  const stpCard = P.travelPass4Day.pricePP * n;
  const stp = stpCard + gH + sH + fH + glH;
  const booked = P.bookedRailCHF;

  const lines = [
    ['Rail / discount card purchase', 0, hfCard, stpCard],
    ['SBB intercity rail (Genève ↔ Zermatt)', booked, booked, 0],
    ['Geneva Zone 10 & extra bus/tram rides', zF + eF, zH + eH, 0],
    ['Zermatt local e-Bus (Red & Green)', 0, 0, 0],
    ...(pc.sunnegga ? [['Sunnegga underground funicular', sF, sH, sH]] : []),
    ...(pc.furi ? [['Furi gondola (Matterhorn Express)', fF, fH, fH]] : []),
    ...(pc.gornergrat ? [['Gornergrat cogwheel return', gF, gH, gH]] : []),
    ...(pc.glacier ? [['Matterhorn Glacier Paradise (3,883 m)', glF, glH, glH]] : []),
    ...(pc.museum ? [['Matterhorn Museum (Zermatlantis)', mF, mF, 0]] : []),
  ];
  const paygB = booked + payg;
  const hfB = booked + hf;
  return {
    lines, payg, hf, stp, paygB, hfB, stpB: booked + stp, stpScratch: stp,
    best: hfB < paygB ? 'half-fare' : 'payg', saving: Math.abs(paygB - hfB),
    hfDiscount: (gF - gH) + (sF - sH) + (fF - fH) + (glF - glH) + (zF - zH) + (eF - eH), hfCard,
  };
}

function passCalc(s) {
  const pc = s.passCalc;
  const n = TRIP.travellers.length;
  const r = comparePasses(pc, s.gvaTicketMode, n);
  const toggle = (key, label, hint) => html`<button type="button" class="${cx('toggle-row', pc[key] && 'is-on')}" data-action="set" data-path="passCalc.${key}" data-value="${!pc[key]}" data-type="bool" aria-pressed="${!!pc[key]}">
    <span class="toggle-box">${icon('check', { size: 16 })}</span><span><strong>${label}</strong><small>${hint}</small></span></button>`;
  const money = (v) => fmtMoney(v, 'CHF', 0);
  return html`<div class="card card-pad pass-calc">
    <p class="muted small">For ${n} adults. Mountain prices are midpoints from your plan — check current fares before buying.</p>
    <div class="stack-sm">
      ${PASS_PRICING.items.map((i) => toggle(i.id, i.label, i.hint))}
      <div class="stepper-row"><span><strong>Extra Zone 10 / bus rides</strong><small>${PASS_PRICING.zone10.label} · CHF ${PASS_PRICING.zone10.fullPP} pp</small></span>
        <div class="stepper">
          <button type="button" class="icon-btn" data-action="set" data-path="passCalc.extraRides" data-value="${Math.max(0, (pc.extraRides || 0) - 1)}" data-type="num" aria-label="Fewer rides">−</button>
          <span class="num">${pc.extraRides || 0}</span>
          <button type="button" class="icon-btn" data-action="set" data-path="passCalc.extraRides" data-value="${(pc.extraRides || 0) + 1}" data-type="num" aria-label="More rides">+</button>
        </div></div>
    </div>
    <div class="table-wrap"><table class="pass-table">
      <thead><tr><th></th><th>Pay as you go</th><th>Half Fare</th><th>Travel Pass</th></tr></thead>
      <tbody>${r.lines.map(([label, a, b, c]) => html`<tr><th scope="row">${label}</th><td class="num">${money(a)}</td><td class="num">${money(b)}</td><td class="num">${money(c)}</td></tr>`)}</tbody>
      <tfoot><tr><th scope="row">Total incl. booked rail</th>
        <td class="${cx('num', r.best === 'payg' && 'is-best')}">${money(r.paygB)}</td>
        <td class="${cx('num', r.best === 'half-fare' && 'is-best')}">${money(r.hfB)}</td>
        <td class="num">${money(r.stpScratch)}<small>from scratch</small></td></tr></tfoot>
    </table></div>
    <div class="note-box">
      <strong>${r.best === 'half-fare' ? `Half Fare Card saves ~${money(r.saving)}` : `Pay as you go is cheaper by ~${money(r.saving)}`}</strong>
      with your current picks. Half Fare (${money(r.hfCard)} for ${n}) gives ${money(r.hfDiscount)} in discounts here.
      Your Supersaver trains (${fmtMoney(PASS_PRICING.bookedRailCHF, 'CHF')}) are already paid and non-refundable, so a Swiss Travel Pass would now be extra — “from scratch” shows what it would have cost instead.
    </div>
  </div>`;
}

/* ───────────────────────── view ───────────────────────── */

export default {
  id: 'chf',

  render() {
    const s = getState();
    const home = s.prefs.homeCurrency;
    const sym = SYMBOLS[home];
    const r = rateInfo(home).rate;
    return html`<div class="view-chf">
      ${pageHead('CHF converter', 'Swiss francs ⇄ your money — works offline', {
        back: '#/more',
        actions: html`<button type="button" class="icon-btn" data-action="fx-refresh" aria-label="Refresh rate">${icon('refresh')}</button>`,
      })}

      <div class="seg" role="radiogroup" aria-label="Home currency">
        ${['GBP', 'EUR', 'USD'].map((c) => html`<button type="button" role="radio" aria-checked="${c === home}" class="${cx(c === home && 'is-on')}" data-action="set" data-path="prefs.homeCurrency" data-value="${c}">${SYMBOLS[c]} ${c}</button>`)}
      </div>

      <section class="card conv">
        <label class="conv-in">
          <span class="conv-cur">${fromChf ? 'CHF' : `${sym} ${home}`}</span>
          <input id="fx-amount" type="text" inputmode="decimal" autocomplete="off" placeholder="0" value="${amount}" aria-label="Amount in ${fromChf ? 'Swiss francs' : home}">
        </label>
        <button type="button" class="swap-btn" data-action="fx-swap" aria-label="Swap direction">${icon('transfer', { size: 22 })}</button>
        <div class="conv-out" aria-live="polite">
          <span class="conv-cur">${fromChf ? `${sym} ${home}` : 'CHF'}</span>
          <output id="fx-result" class="num">${resultText(home)}</output>
        </div>
        <div data-rate>${rateLine(home)}</div>
      </section>

      <div class="chips chips-scroll" aria-label="Amounts from your trip">
        ${TRIP.currency.presets.map((p) => html`<button type="button" class="chip" data-action="fx-preset" data-chf="${p.amount}">${p.label}</button>`)}
      </div>

      <section class="section">
        ${sectionHead('Quick prices', { iconName: 'franc', sub: '“From your plan” prices come from your itinerary; others are typical Zermatt prices.' })}
        <div class="price-grid">${PRICE_PRESETS.map((p) => html`<button type="button" class="price-tile" data-action="fx-preset" data-chf="${p.chf}">
          <span class="price-emoji">${p.emoji}</span>
          <span class="price-label">${p.label}</span>
          <span class="price-chf num">CHF ${p.chf % 1 ? p.chf.toFixed(2) : p.chf}</span>
          <span class="price-home num">≈ ${fmtMoney(p.chf * r, home)}</span>
          <span class="price-src">${p.src === 'trip' ? 'from your plan' : 'typical'}</span>
        </button>`)}</div>
      </section>

      <details class="card add-step">
        <summary>${icon('plus', { size: 20 })}<span>Log this amount as an expense</span></summary>
        <form class="form" data-form="fx-log">
          <label class="field"><span>What</span><input name="title" required maxlength="80" placeholder="e.g. Coffee at Fuchs"></label>
          <label class="field"><span>Category</span><select name="category">${Object.entries(EXPENSE_CATEGORY_META).map(([k, m]) => html`<option value="${k}">${m.emoji} ${m.label}</option>`)}</select></label>
          <button type="submit" class="btn btn-primary btn-block">${icon('plus', { size: 18 })}<span>Add to expenses</span></button>
        </form>
      </details>

      <details class="card add-step">
        <summary>${icon('sliders', { size: 20 })}<span>Use my own exchange rate</span></summary>
        <div class="form">
          <label class="field"><span>1 CHF = ? ${home}</span><input type="number" step="0.0001" min="0" inputmode="decimal" value="${s.fxCustomRate ?? ''}" data-bind="fxCustomRate" data-type="num" data-rerender placeholder="${r.toFixed(4)}"></label>
          ${s.fxCustomRate ? html`<button type="button" class="btn btn-ghost" data-action="set" data-path="fxCustomRate" data-value="null" data-type="json">${icon('close', { size: 18 })}<span>Clear — use the live rate</span></button>` : ''}
          <p class="muted small">Handy if your card adds fees: e.g. enter the rate from your banking app.</p>
        </div>
      </details>

      <section class="section">
        ${sectionHead('Tipping & etiquette', { iconName: 'info' })}
        ${alertBox({ variant: 'info', icon: '💳', title: 'Card machines', body: TRIP.currency.tip })}
        <div class="stack">${TIPPING.map((t) => html`<div class="card card-pad tip-card"><strong>${t.title}</strong><p>${t.body}</p></div>`)}</div>
      </section>

      <section class="section">
        ${sectionHead('Swiss pass calculator', { iconName: 'wallet' })}
        ${passCalc(s)}
      </section>
    </div>`;
  },

  mount(root, ctx) {
    const input = root.querySelector('#fx-amount');
    const out = root.querySelector('#fx-result');
    const home = getState().prefs.homeCurrency;
    const onInput = () => { amount = input.value; out.textContent = resultText(home); };
    input.addEventListener('input', onInput);
    loadRates().then((res) => {
      // Only redraw for a new rate. A failed load returns the saved copy, and
      // redrawing for that would re-run mount() → loadRates() → … forever.
      if (!res.fresh || res.fromCache) return;
      if (document.activeElement === input) {
        const slot = root.querySelector('[data-rate]');
        if (slot) slot.innerHTML = String(rateLine(home));
        out.textContent = resultText(home);
      } else ctx.rerender();
    });
    return () => input.removeEventListener('input', onInput);
  },

  actions: {
    'fx-swap'(el, ev, ctx) {
      const home = getState().prefs.homeCurrency;
      const c = convert(home);
      const next = fromChf ? c.other : c.chf;
      fromChf = !fromChf;
      amount = parseAmount(amount) ? String(Math.round(next * 100) / 100) : '';
      ctx.rerender();
    },
    'fx-preset'(el, ev, ctx) {
      const chf = Number(el.dataset.chf);
      const home = getState().prefs.homeCurrency;
      amount = fromChf ? String(chf) : String(Math.round(chf * rateInfo(home).rate * 100) / 100);
      ctx.rerender();
      document.getElementById('fx-amount')?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    },
    async 'fx-refresh'(el, ev, ctx) {
      el.classList.add('is-spinning');
      const res = await loadRates({ force: true });
      el.classList.remove('is-spinning');
      toast(res.fresh ? 'Exchange rate updated' : `${whyStale('The rate service')} — using the saved rate`, { tone: res.fresh ? 'ok' : 'warn' });
      ctx.rerender();
    },
  },

  forms: {
    'fx-log'(form) {
      const fd = new FormData(form);
      const c = convert(getState().prefs.homeCurrency);
      if (!c.chf) { toast('Enter an amount first', { tone: 'warn' }); return; }
      addExpense({ title: String(fd.get('title') || 'Purchase'), amount: Math.round(c.chf * 100) / 100, currency: 'CHF', category: String(fd.get('category') || 'food') });
      toast(`Logged ${fmtMoney(c.chf, 'CHF')}`, { actionLabel: 'View', onAction: () => { location.hash = '#/more/journal/expenses'; } });
      form.reset();
    },
  },
};

