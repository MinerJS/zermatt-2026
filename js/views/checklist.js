/**
 * CHECKLISTS — the trip's pre-trip tasks (c1–c8 + your own) and a
 * Zermatt-in-December packing list. Ticks persist on this device.
 */
import { html, raw, cx } from '../core/html.js';
import { icon } from '../core/icons.js';
import { getState, update, uid } from '../core/store.js';
import { toast, progressBar, confirmDialog } from '../core/ui.js';
import { TRIP } from '../data/trip.js';
import { CHECKLIST_DUE } from '../data/timeline.js';
import { PACKING } from '../data/guides.js';
import { isoDateIn, CH } from '../core/time.js';
import { pageHead, tag, tickButton } from './shared.js';

function preTrip(ctx, s) {
  const items = [...TRIP.checklist, ...s.customChecklist];
  const done = items.filter((c) => s.checks[c.id]).length;
  const today = isoDateIn(ctx.t, CH);
  return html`<div class="card card-pad">
    <div class="row-between"><strong>${done} of ${items.length} done</strong>${done === items.length ? tag('All set ✓', 'green') : ''}</div>
    ${progressBar(done, items.length, { label: 'Pre-trip checklist' })}
    <ul class="check-list">${items.map((c) => {
      const on = !!s.checks[c.id];
      const due = CHECKLIST_DUE[c.id];
      let dueTag = '';
      if (due) dueTag = on ? '' : due.date < today ? tag(`Overdue · ${due.label}`, 'red') : due.date === today ? tag('Due today', 'amber') : tag(due.label, 'muted');
      return html`<li class="${cx('check-item', on && 'is-on')}">
        ${tickButton(`checks.${c.id}`, on, c.title)}
        <div class="check-text">
          <p class="check-title">${c.title}</p>
          ${c.desc ? html`<p class="check-desc">${c.desc}</p>` : ''}
          ${dueTag}${c.isCustom ? tag('Mine', 'navy') : ''}
        </div>
        ${c.isCustom ? html`<button type="button" class="icon-btn" data-action="del-check" data-id="${c.id}" aria-label="Delete ${c.title}">${icon('trash', { size: 18 })}</button>` : ''}
      </li>`;
    })}</ul>
    <form class="form form-inline" data-form="add-check">
      <label class="field"><span>Add a task</span><input name="title" required maxlength="120" placeholder="e.g. Print parking ticket"></label>
      <label class="field"><span>Detail (optional)</span><input name="desc" maxlength="200"></label>
      <button type="submit" class="btn btn-primary">${icon('plus', { size: 18 })}<span>Add task</span></button>
    </form>
  </div>`;
}

function packing(s) {
  const all = PACKING.flatMap((c) => c.items.map((i) => i.id)).concat(s.customPacking.map((c) => c.id));
  const done = all.filter((id) => s.packing[id]).length;
  return html`<div class="card card-pad">
    <div class="row-between"><strong>${done} of ${all.length} packed</strong>
      <button type="button" class="btn btn-ghost btn-sm" data-action="pack-reset">${icon('refresh', { size: 16 })}<span>Unpack all</span></button></div>
    ${progressBar(done, all.length, { label: 'Packing' })}
  </div>
  ${PACKING.map((cat) => {
    const custom = s.customPacking.filter((c) => c.cat === cat.id);
    const ids = [...cat.items.map((i) => i.id), ...custom.map((c) => c.id)];
    const n = ids.filter((id) => s.packing[id]).length;
    return html`<details class="card pack-cat" open>
      <summary><span class="pack-ico">${icon(cat.icon, { size: 22 })}</span><span class="pack-title">${cat.title}</span><span class="${cx('pack-count num', n === ids.length && 'is-done')}">${n}/${ids.length}</span>${icon('chevronDown', { size: 18 })}</summary>
      <ul class="check-list">
        ${cat.items.map((it) => {
          const on = !!s.packing[it.id];
          return html`<li class="${cx('check-item', on && 'is-on')}">${tickButton(`packing.${it.id}`, on, it.label)}
            <div class="check-text"><p class="check-title">${it.label}</p>${it.note ? html`<p class="check-desc">${it.note}</p>` : ''}</div></li>`;
        })}
        ${custom.map((it) => {
          const on = !!s.packing[it.id];
          return html`<li class="${cx('check-item', on && 'is-on')}">${tickButton(`packing.${it.id}`, on, it.label)}
            <div class="check-text"><p class="check-title">${it.label}</p>${tag('Mine', 'navy')}</div>
            <button type="button" class="icon-btn" data-action="del-pack" data-id="${it.id}" aria-label="Delete ${it.label}">${icon('trash', { size: 18 })}</button></li>`;
        })}
      </ul>
    </details>`;
  })}
  <form class="card card-pad form" data-form="add-pack">
    <div class="grid-2">
      <label class="field"><span>Add an item</span><input name="label" required maxlength="100" placeholder="e.g. Ski socks"></label>
      <label class="field"><span>Category</span><select name="cat">${PACKING.map((c) => html`<option value="${c.id}">${c.title}</option>`)}</select></label>
    </div>
    <button type="submit" class="btn btn-primary btn-block">${icon('plus', { size: 18 })}<span>Add to packing list</span></button>
  </form>`;
}

export default {
  id: 'checklist',
  render(ctx) {
    const s = getState();
    const tab = ctx.route.param[0] === 'packing' ? 'packing' : 'tasks';
    return html`<div class="view-checklist">
      ${pageHead('Checklists', 'Pre-trip tasks and a Zermatt-in-December packing list', { back: '#/more' })}
      <nav class="seg" aria-label="Checklist type">
        <a href="#/more/checklist" class="${cx(tab === 'tasks' && 'is-on')}" ${tab === 'tasks' ? raw('aria-current="page"') : ''}>${icon('checklist', { size: 18 })} Pre-trip</a>
        <a href="#/more/checklist/packing" class="${cx(tab === 'packing' && 'is-on')}" ${tab === 'packing' ? raw('aria-current="page"') : ''}>${icon('bag', { size: 18 })} Packing</a>
      </nav>
      ${tab === 'tasks' ? preTrip(ctx, s) : packing(s)}
    </div>`;
  },
  actions: {
    async 'del-check'(el) {
      if (!(await confirmDialog('Delete this task?', { okLabel: 'Delete', danger: true }))) return;
      update((s) => { s.customChecklist = s.customChecklist.filter((c) => c.id !== el.dataset.id); delete s.checks[el.dataset.id]; });
    },
    async 'del-pack'(el) {
      update((s) => { s.customPacking = s.customPacking.filter((c) => c.id !== el.dataset.id); delete s.packing[el.dataset.id]; });
    },
    async 'pack-reset'() {
      if (!(await confirmDialog('Untick every packing item?', { okLabel: 'Unpack all' }))) return;
      update((s) => { s.packing = {}; });
      toast('Packing list reset');
    },
  },
  forms: {
    'add-check'(form) {
      const fd = new FormData(form);
      const title = String(fd.get('title') || '').trim();
      if (!title) return;
      update((s) => { s.customChecklist.push({ id: uid('chk'), title, desc: String(fd.get('desc') || '').trim(), isCustom: true }); });
      toast('Task added');
    },
    'add-pack'(form) {
      const fd = new FormData(form);
      const label = String(fd.get('label') || '').trim();
      if (!label) return;
      update((s) => { s.customPacking.push({ id: uid('pk'), cat: String(fd.get('cat')), label }); });
      toast('Added to packing list');
    },
  },
};
