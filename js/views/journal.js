/**
 * JOURNAL & EXPENSES — trip diary, expense scratchpad with split-the-bill,
 * your pre-booked costs, a free-form notes pad, and exports (JSON / text / CSV).
 */
import { html, raw, cx } from '../core/html.js';
import { icon } from '../core/icons.js';
import { getState, update, uid, exportBundle, importBundle } from '../core/store.js';
import { toast, confirmDialog, shareOrDownload, pickFile, fmtMoney } from '../core/ui.js';
import { TRIP } from '../data/trip.js';
import { EXPENSE_CATEGORY_META, SWISS_EXPENSE_PRESETS } from '../data/extras.js';
import { fmtDay, fmtTime, dayIdFor, CH } from '../core/time.js';
import { rateInfo } from '../services/fx.js';
import { pageHead, sectionHead, addExpense, removeExpense, dayById, travellerFirstNames } from './shared.js';

const MOODS = ['🤩', '😊', '😌', '🥶', '😴', '🧀'];

/* ───────────────────────── money helpers ───────────────────────── */

function toChf(amount, currency) {
  if (currency === 'CHF') return amount;
  return amount / rateInfo(currency).rate;
}

function totals(s) {
  const home = s.prefs.homeCurrency;
  const r = rateInfo(home).rate;
  const byCat = {};
  const byPerson = {};
  let chf = 0;
  for (const e of s.expenses) {
    const v = toChf(Number(e.amount) || 0, e.currency);
    chf += v;
    byCat[e.category] = (byCat[e.category] || 0) + v;
    const who = e.paidBy || 'Shared';
    byPerson[who] = (byPerson[who] || 0) + v;
  }
  return { chf, home: chf * r, homeCode: home, rate: r, byCat, byPerson };
}

function prebooked(s) {
  const home = s.prefs.homeCurrency;
  const items = TRIP.budgetItems || [];
  let chf = 0;
  for (const b of items) chf += b.amountLocal != null ? b.amountLocal : toChf(b.amountHome, TRIP.currency.homeCode);
  return { items, chf, home: chf * rateInfo(home).rate, homeCode: home };
}

/** Who owes whom, splitting shared spending equally between the travellers. */
function settlement(t) {
  const names = travellerFirstNames();
  if (names.length !== 2) return null;
  const [a, b] = names;
  const paidA = t.byPerson[a] || 0;
  const paidB = t.byPerson[b] || 0;
  const diff = (paidA - paidB) / 2;
  if (Math.abs(diff) < 0.5) return `${a} and ${b} are even.`;
  return diff > 0 ? `${b} owes ${a} ${fmtMoney(diff, 'CHF')}` : `${a} owes ${b} ${fmtMoney(-diff, 'CHF')}`;
}

/* ───────────────────────── tabs ───────────────────────── */

function journalTab(s, ctx) {
  const today = ctx.nowCtx.dayId || 'day1';
  const entries = [...s.journal].sort((x, y) => String(y.at).localeCompare(String(x.at)));
  return html`<form class="card card-pad form" data-form="add-entry">
      <label class="field"><span>Today’s moment</span><textarea name="text" rows="4" required maxlength="4000" placeholder="What did you see, eat, feel?"></textarea></label>
      <div class="row-between wrap">
        <div class="mood-row" role="radiogroup" aria-label="Mood">${MOODS.map((m, i) => html`<label class="mood"><input type="radio" name="mood" value="${m}" ${i === 0 ? raw('checked') : ''}><span>${m}</span></label>`)}</div>
        <select name="dayId" aria-label="Day">${TRIP.days.map((d) => html`<option value="${d.id}" ${d.id === today ? raw('selected') : ''}>${d.tabLabel}</option>`)}</select>
      </div>
      <button type="submit" class="btn btn-primary btn-block">${icon('plus', { size: 18 })}<span>Save entry</span></button>
    </form>
    ${entries.length ? html`<div class="stack">${entries.map((e) => html`<article class="card card-pad entry">
      <header class="row-between"><span class="entry-meta"><span class="entry-mood">${e.mood || '📝'}</span>${dayById(e.dayId)?.tabLabel || ''} · <span class="num">${fmtTime(new Date(e.at), CH)}</span></span>
        <button type="button" class="icon-btn" data-action="del-entry" data-id="${e.id}" aria-label="Delete entry">${icon('trash', { size: 18 })}</button></header>
      <p class="pre-line">${e.text}</p>
    </article>`)}</div>` : html`<p class="muted center">No entries yet — your future self will thank you.</p>`}`;
}

function expensesTab(s) {
  const t = totals(s);
  const pre = prebooked(s);
  const names = travellerFirstNames();
  const max = Math.max(1, ...Object.values(t.byCat));
  const list = [...s.expenses].sort((x, y) => String(y.at).localeCompare(String(x.at)));
  return html`<section class="card card-pad spend">
      <p class="muted small">Spent on the trip</p>
      <p class="spend-total num">${fmtMoney(t.chf, 'CHF')}</p>
      <p class="muted num">≈ ${fmtMoney(t.home, t.homeCode)} · plus ${fmtMoney(pre.home, pre.homeCode)} pre-booked</p>
      <div class="bars">${Object.entries(EXPENSE_CATEGORY_META).map(([k, m]) => html`<div class="bar-row">
        <span class="bar-lbl">${m.emoji} ${m.label}</span>
        <span class="bar"><span style="width:${(((t.byCat[k] || 0) / max) * 100).toFixed(1)}%"></span></span>
        <span class="bar-val num">${fmtMoney(t.byCat[k] || 0, 'CHF', 0)}</span></div>`)}</div>
      ${s.expenses.some((e) => e.paidBy) ? html`<p class="settle">${icon('transfer', { size: 16 })}<span>${settlement(t)}</span></p>` : ''}
    </section>

    <section class="section">
      ${sectionHead('One-tap presets', { iconName: 'sparkle' })}
      <div class="chips">${SWISS_EXPENSE_PRESETS.map((p) => html`<button type="button" class="chip" data-action="log-expense" data-title="${p.title}" data-amount="${p.amountLocal}" data-currency="CHF" data-category="${p.category}">${p.label}</button>`)}</div>
    </section>

    <form class="card card-pad form" data-form="add-expense">
      <label class="field"><span>What</span><input name="title" required maxlength="100" placeholder="e.g. Glühwein at the Christmas market"></label>
      <div class="grid-2">
        <label class="field"><span>Amount</span><input name="amount" type="text" inputmode="decimal" required placeholder="0.00"></label>
        <label class="field"><span>Currency</span><select name="currency"><option value="CHF">CHF</option><option value="${s.prefs.homeCurrency}">${s.prefs.homeCurrency}</option></select></label>
      </div>
      <div class="grid-2">
        <label class="field"><span>Category</span><select name="category">${Object.entries(EXPENSE_CATEGORY_META).map(([k, m]) => html`<option value="${k}">${m.emoji} ${m.label}</option>`)}</select></label>
        <label class="field"><span>Paid by</span><select name="paidBy"><option value="">Shared</option>${names.map((n) => html`<option value="${n}">${n}</option>`)}</select></label>
      </div>
      <button type="submit" class="btn btn-primary btn-block">${icon('plus', { size: 18 })}<span>Add expense</span></button>
    </form>

    ${list.length ? html`<div class="card expense-list">${list.map((e) => html`<div class="expense">
      <span class="exp-ico">${EXPENSE_CATEGORY_META[e.category]?.emoji || '💳'}</span>
      <span class="exp-main"><strong>${e.title}</strong><small class="muted">${dayById(e.dayId)?.tabLabel || ''}${e.paidBy ? ` · ${e.paidBy}` : ''}</small></span>
      <span class="exp-amt num">${fmtMoney(e.amount, e.currency)}</span>
      <button type="button" class="icon-btn" data-action="del-expense" data-id="${e.id}" aria-label="Delete ${e.title}">${icon('trash', { size: 18 })}</button>
    </div>`)}</div>` : ''}

    <section class="section">
      ${sectionHead('Pre-booked & paid', { iconName: 'wallet' })}
      <div class="card expense-list">${pre.items.map((b) => html`<div class="expense">
        <span class="exp-ico">${EXPENSE_CATEGORY_META[b.category]?.emoji || '🏨'}</span>
        <span class="exp-main"><strong>${b.label}</strong><small class="muted">${b.note || ''}</small></span>
        <span class="exp-amt num">${b.amountLocal != null ? fmtMoney(b.amountLocal, 'CHF') : fmtMoney(b.amountHome, TRIP.currency.homeCode)}</span>
      </div>`)}
      <div class="expense expense-total"><span class="exp-main"><strong>Total pre-booked</strong></span><span class="exp-amt num">${fmtMoney(pre.chf, 'CHF')} ≈ ${fmtMoney(pre.home, pre.homeCode)}</span></div></div>
    </section>`;
}

function notesTab(s) {
  return html`<div class="card card-pad">
    <label class="field"><span>Scratchpad</span>
      <textarea class="notes-pad" rows="14" data-bind="notes" data-live placeholder="Anything: lockbox reminders, restaurant tips, gift ideas…">${s.notes}</textarea></label>
    <p class="muted small">Saved automatically on this phone.</p>
  </div>`;
}

/* ───────────────────────── exports ───────────────────────── */

function textExport(s) {
  const t = totals(s);
  const lines = [`${TRIP.title} — ${TRIP.dateRangeLabel}`, `${TRIP.travellers.join(' & ')}`, ''];
  lines.push('JOURNAL', '=======');
  for (const e of [...s.journal].sort((a, b) => String(a.at).localeCompare(String(b.at)))) {
    lines.push(`${dayById(e.dayId)?.tabLabel || ''} · ${fmtDay(new Date(e.at), CH)} ${fmtTime(new Date(e.at), CH)} ${e.mood || ''}`, e.text, '');
  }
  if (s.notes) lines.push('NOTES', '=====', s.notes, '');
  lines.push('EXPENSES', '========');
  for (const e of s.expenses) lines.push(`${dayById(e.dayId)?.tabLabel || ''} · ${e.title} · ${fmtMoney(e.amount, e.currency)}${e.paidBy ? ` (${e.paidBy})` : ''}`);
  lines.push(`Total: ${fmtMoney(t.chf, 'CHF')} ≈ ${fmtMoney(t.home, t.homeCode)}`);
  return lines.join('\n');
}

function csvExport(s) {
  const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = [['date', 'day', 'title', 'category', 'amount', 'currency', 'amount_chf', 'paid_by']];
  for (const e of s.expenses) rows.push([e.at, dayById(e.dayId)?.tabLabel || e.dayId, e.title, e.category, e.amount, e.currency, toChf(Number(e.amount) || 0, e.currency).toFixed(2), e.paidBy || 'Shared']);
  return rows.map((r) => r.map(q).join(',')).join('\n');
}

/* ───────────────────────── view ───────────────────────── */

export default {
  id: 'journal',
  render(ctx) {
    const s = getState();
    const tab = ['expenses', 'notes'].includes(ctx.route.param[0]) ? ctx.route.param[0] : 'journal';
    return html`<div class="view-journal">
      ${pageHead('Journal & expenses', 'Saved on this phone · export any time', { back: '#/more' })}
      <nav class="seg" aria-label="Section">
        <a href="#/more/journal" class="${cx(tab === 'journal' && 'is-on')}">📝 Journal</a>
        <a href="#/more/journal/expenses" class="${cx(tab === 'expenses' && 'is-on')}">💳 Expenses</a>
        <a href="#/more/journal/notes" class="${cx(tab === 'notes' && 'is-on')}">🗒️ Notes</a>
      </nav>
      ${tab === 'journal' ? journalTab(s, ctx) : tab === 'expenses' ? expensesTab(s) : notesTab(s)}
      <section class="section">
        ${sectionHead('Export & backup', { iconName: 'download' })}
        <div class="btn-grid">
          <button type="button" class="btn btn-ghost" data-action="export" data-kind="txt">${icon('doc', { size: 18 })}<span>Journal as text</span></button>
          <button type="button" class="btn btn-ghost" data-action="export" data-kind="csv">${icon('franc', { size: 18 })}<span>Expenses CSV</span></button>
          <button type="button" class="btn btn-ghost" data-action="export" data-kind="json">${icon('download', { size: 18 })}<span>Full backup (JSON)</span></button>
          <button type="button" class="btn btn-ghost" data-action="import">${icon('upload', { size: 18 })}<span>Restore backup</span></button>
        </div>
      </section>
    </div>`;
  },
  actions: {
    async 'del-entry'(el) {
      if (!(await confirmDialog('Delete this journal entry?', { okLabel: 'Delete', danger: true }))) return;
      update((s) => { s.journal = s.journal.filter((e) => e.id !== el.dataset.id); });
    },
    'del-expense'(el) {
      const s = getState();
      const old = s.expenses.find((e) => e.id === el.dataset.id);
      removeExpense(el.dataset.id);
      toast('Expense deleted', { actionLabel: 'Undo', onAction: () => update((st) => { st.expenses.push(old); }) });
    },
    async export(el) {
      const s = getState();
      const kind = el.dataset.kind;
      const stamp = new Date().toISOString().slice(0, 10);
      const files = {
        txt: { filename: `zermatt-2026-journal-${stamp}.txt`, mime: 'text/plain', text: textExport(s) },
        csv: { filename: `zermatt-2026-expenses-${stamp}.csv`, mime: 'text/csv', text: csvExport(s) },
        json: { filename: `zermatt-2026-backup-${stamp}.json`, mime: 'application/json', text: JSON.stringify(exportBundle(), null, 2) },
      };
      const res = await shareOrDownload(files[kind]);
      if (res !== 'cancelled') toast(res === 'shared' ? 'Shared' : 'Downloaded');
    },
    async import() {
      const file = await pickFile('application/json,.json');
      if (!file) return;
      try {
        const obj = JSON.parse(await file.text());
        if (!(await confirmDialog('Replace the data on this phone with this backup? (Theme and text size are kept.)', { okLabel: 'Restore' }))) return;
        const kind = importBundle(obj);
        toast(kind === 'legacy' ? 'Imported your previous app’s backup' : 'Backup restored');
      } catch (err) {
        toast(err.message || 'That file could not be read', { tone: 'warn' });
      }
    },
  },
  forms: {
    'add-entry'(form) {
      const fd = new FormData(form);
      const text = String(fd.get('text') || '').trim();
      if (!text) return;
      update((s) => { s.journal.push({ id: uid('j'), at: new Date().toISOString(), dayId: String(fd.get('dayId') || dayIdFor(new Date()) || 'day1'), mood: String(fd.get('mood') || ''), text }); });
      toast('Journal entry saved');
    },
    'add-expense'(form) {
      const fd = new FormData(form);
      const amount = parseFloat(String(fd.get('amount') || '').replace(',', '.'));
      if (!Number.isFinite(amount) || amount <= 0) { toast('Enter a valid amount', { tone: 'warn' }); return; }
      addExpense({ title: String(fd.get('title') || '').trim() || 'Expense', amount, currency: String(fd.get('currency')), category: String(fd.get('category')), paidBy: String(fd.get('paidBy') || '') });
      toast('Expense added');
    },
  },
};

