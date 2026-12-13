/**
 * MORE — hub for tools, guides and settings.
 */
import { html, cx } from '../core/html.js';
import { icon } from '../core/icons.js';
import { getState } from '../core/store.js';
import { TRIP } from '../data/trip.js';
import { PACKING, PHOTO_SPOTS, FOODS } from '../data/guides.js';
import { pageHead } from './shared.js';

function counts() {
  const s = getState();
  const packTotal = PACKING.reduce((n, c) => n + c.items.length, 0) + s.customPacking.length;
  const packDone = Object.keys(s.packing).length;
  const checkTotal = TRIP.checklist.length + s.customChecklist.length;
  const checkDone = [...TRIP.checklist, ...s.customChecklist].filter((c) => s.checks[c.id]).length;
  return {
    checklist: `${checkDone}/${checkTotal} tasks · ${packDone}/${packTotal} packed`,
    photos: `${Object.keys(s.photos).length}/${PHOTO_SPOTS.length} captured`,
    food: `${Object.keys(s.foods).length}/${FOODS.length} tried`,
    journal: `${s.journal.length} entries · ${s.expenses.length} expenses`,
  };
}

export default {
  id: 'more',
  render() {
    const c = counts();
    const items = [
      { id: 'transport', icon: 'train', title: 'Live trains & buses', sub: 'SBB boards · your 4 booked trains · e-Bus' },
      { id: 'places', icon: 'map', title: 'Places & offline map', sub: `${TRIP.mapPins.length} places · restaurants · stops` },
      { id: 'chf', icon: 'franc', title: 'CHF converter', sub: 'Live rate · quick prices · tipping · passes' },
      { id: 'checklist', icon: 'checklist', title: 'Checklists & packing', sub: c.checklist },
      { id: 'photos', icon: 'camera', title: 'Matterhorn photo spots', sub: c.photos },
      { id: 'food', icon: 'food', title: 'Food & phrases', sub: c.food },
      { id: 'journal', icon: 'journal', title: 'Journal & expenses', sub: c.journal },
      { id: 'emergency', icon: 'sos', title: 'Emergency & safety', sub: '144 · 1414 Rega · 117 · doctors', tone: 'sos' },
      { id: 'settings', icon: 'sliders', title: 'Settings & offline', sub: 'Theme · text size · preview time · backup' },
    ];
    return html`<div class="view-more">
      ${pageHead('More', 'Tools, guides and settings')}
      <div class="hub-grid">${items.map((it) => html`<a class="${cx('hub-tile', it.tone && `hub-${it.tone}`)}" href="#/more/${it.id}">
        <span class="hub-ico">${icon(it.icon, { size: 26 })}</span>
        <span class="hub-text"><strong>${it.title}</strong><small>${it.sub}</small></span>
        ${icon('chevronRight', { size: 18 })}
      </a>`)}</div>
    </div>`;
  },
};
