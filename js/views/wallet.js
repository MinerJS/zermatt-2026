/**
 * WALLET — tap-to-copy booking vault, taxi/driver address card,
 * quick-access codes, ticket attachments (stored only on this device).
 */
import { html, raw, cx } from '../core/html.js';
import { icon } from '../core/icons.js';
import { getState, update, uid } from '../core/store.js';
import { toast, openSheet, copyChip, confirmDialog, pickFile } from '../core/ui.js';
import { TRIP } from '../data/trip.js';
import { BOOKING_CHECKLIST_LINKS, BOOKING_QUICK_SLOTS } from '../data/extras.js';
import { MANAGE_LINKS, intlTel, googleDirections, appleDirections } from '../data/links.js';
import { currentStayId, now } from '../core/time.js';
import { listDocs, saveDoc, deleteDoc, getDoc, fmtBytes } from '../services/docs.js';
import { pageHead, sectionHead, tag, tickButton, allBookings, dayById } from './shared.js';

/* ───────────────────────── taxi card ───────────────────────── */

const TAXI = {
  'home-zermatt': {
    name: 'Haus Olympia', line1: 'Luchernstrasse 6', line2: '3920 Zermatt',
    landmark: 'House #6 is behind #4 · Just south of Kirchbrücke (Steinmatten) · CERVINO voucher: CHF 30–35',
    phrase: 'Bitte bringen Sie uns zu dieser Adresse.', phraseEn: 'Please take us to this address.',
    query: 'Luchernstrasse 6, 3920 Zermatt, Switzerland',
  },
  'auteuil-manotel': {
    name: 'Hôtel Auteuil Manotel', line1: '33, rue de Lausanne', line2: '1201 Genève',
    landmark: '295 m from Gare Cornavin', phone: '+41225442222', phoneDisplay: '+41 22 544 22 22',
    phrase: 'Pouvez-vous nous emmener à cette adresse, s’il vous plaît ?', phraseEn: 'Please take us to this address.',
    query: 'Auteuil Manotel, 33 Rue de Lausanne, 1201 Geneva',
  },
};

export function openTaxiCard(stayId = currentStayId(now())) {
  const id = TAXI[stayId] ? stayId : 'home-zermatt';
  const render = (sid) => {
    const c = TAXI[sid];
    return html`<div class="taxi-full" data-stay="${sid}">
      <div class="seg seg-taxi" role="radiogroup" aria-label="Which address">
        ${Object.keys(TAXI).map((k) => html`<button type="button" role="radio" aria-checked="${k === sid}" class="${cx(k === sid && 'is-on')}" data-taxi="${k}">${k === 'home-zermatt' ? 'Zermatt' : 'Geneva'}</button>`)}
      </div>
      <p class="taxi-phrase">${c.phrase}</p>
      <p class="taxi-phrase-en">${c.phraseEn}</p>
      <p class="taxi-name">${c.name}</p>
      <p class="taxi-addr">${c.line1}</p>
      <p class="taxi-addr">${c.line2}</p>
      <p class="taxi-land">${c.landmark}</p>
      <div class="btn-row wrap">
        <button type="button" class="btn btn-ghost" data-action="copy" data-copy="${c.line1}, ${c.line2}" data-label="address">${icon('copy', { size: 18 })}<span>Copy address</span></button>
        <a class="btn btn-ghost" href="${googleDirections(c.query, 'walking')}" target="_blank" rel="noopener noreferrer">${icon('walk', { size: 18 })}<span>Directions</span></a>
        ${c.phone ? html`<a class="btn btn-ghost" href="${intlTel(c.phone)}">${icon('phone', { size: 18 })}<span>${c.phoneDisplay}</span></a>` : ''}
      </div>
    </div>`;
  };
  openSheet({
    title: 'Show this to your driver',
    full: true,
    className: 'sheet-taxi',
    content: render(id),
    onMount(el) {
      const body = el.querySelector('.sheet-body');
      const onClick = (e) => {
        const b = e.target.closest('[data-taxi]');
        if (b) body.innerHTML = String(render(b.dataset.taxi));
      };
      body.addEventListener('click', onClick);
      // Keep the screen awake while the driver reads it (where supported).
      let lock = null;
      navigator.wakeLock?.request('screen').then((l) => { lock = l; }).catch(() => {});
      return () => { body.removeEventListener('click', onClick); lock?.release?.(); };
    },
  });
}

/* ───────────────────────── documents ───────────────────────── */

let docCache = {};

function docsHTML(bookingId) {
  const list = docCache[bookingId] || [];
  return html`${list.length ? html`<ul class="doc-list">${list.map((d) => html`<li class="doc">
      ${icon(d.mimeType?.startsWith('image/') ? 'camera' : 'doc', { size: 20 })}
      <button type="button" class="doc-name" data-action="doc-open" data-id="${d.id}">${d.fileName}<small>${fmtBytes(d.size)}</small></button>
      <button type="button" class="icon-btn" data-action="doc-del" data-id="${d.id}" data-booking="${bookingId}" aria-label="Delete ${d.fileName}">${icon('trash', { size: 18 })}</button>
    </li>`)}</ul>` : html`<p class="muted small">No file attached yet.</p>`}
    <button type="button" class="btn btn-ghost btn-sm" data-action="doc-add" data-booking="${bookingId}">${icon('paperclip', { size: 16 })}<span>Attach PDF or photo</span></button>`;
}

async function refreshDocs(root) {
  try {
    docCache = await listDocs();
  } catch {
    docCache = {};
  }
  root.querySelectorAll('[data-docs]').forEach((el) => { el.innerHTML = String(docsHTML(el.dataset.docs)); });
}

async function openDoc(id) {
  const d = await getDoc(id);
  if (!d) { toast('File not found', { tone: 'warn' }); return; }
  const url = URL.createObjectURL(d.blob);
  const isImg = d.mimeType?.startsWith('image/');
  const canPreviewPdf = !isImg && matchMedia('(pointer: fine)').matches;
  openSheet({
    title: d.fileName,
    full: true,
    content: html`<div class="doc-view">
      ${isImg ? html`<img src="${url}" alt="${d.fileName}">` : canPreviewPdf ? html`<iframe src="${url}" title="${d.fileName}"></iframe>` : html`<div class="doc-placeholder">${icon('doc', { size: 48 })}<p>${d.fileName}</p><p class="muted small">${fmtBytes(d.size)} · saved on this device</p></div>`}
      <div class="btn-row wrap">
        <a class="btn btn-primary" href="${url}" target="_blank" rel="noopener">${icon('external', { size: 18 })}<span>Open</span></a>
        <button type="button" class="btn btn-ghost" data-doc-share>${icon('share', { size: 18 })}<span>Share / Save</span></button>
      </div>
    </div>`,
    onMount(el) {
      el.querySelector('[data-doc-share]')?.addEventListener('click', async () => {
        const file = new File([d.blob], d.fileName, { type: d.mimeType });
        try {
          if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], title: d.fileName });
          else { const a = document.createElement('a'); a.href = url; a.download = d.fileName; a.click(); }
        } catch { /* cancelled */ }
      });
      return () => setTimeout(() => URL.revokeObjectURL(url), 1000);
    },
  });
}

/* ───────────────────────── booking card ───────────────────────── */

function bookingCard(b, open, s) {
  const mask = s.prefs.blurCodes;
  const check = BOOKING_CHECKLIST_LINKS[b.id];
  const checkItem = check && TRIP.checklist.find((c) => c.id === check.id);
  const slots = (BOOKING_QUICK_SLOTS[b.id] || []).map((id) => TRIP.quickAccessSlots.find((q) => q.id === id)).filter(Boolean);
  const mode = b.id === 'purple-parking' ? 'driving' : 'walking';
  return html`<details class="${cx('card booking', `cat-${b.categoryVariant || 'navy'}`)}" id="bk-${b.id}" ${open ? raw('open') : ''}>
    <summary class="bk-sum">
      <span class="bk-sum-top">${tag(b.categoryLabel || 'Booking', b.categoryVariant || 'navy')}${b.statusText ? tag(b.statusText, b.statusVariant || 'muted') : ''}</span>
      <span class="bk-title">${b.title}</span>
      <span class="bk-code"><span class="muted small">${b.primaryCodeLabel}</span> <span class="${cx('mono', mask && 'blur')}">${b.primaryCode}</span></span>
      <span class="chev" aria-hidden="true">${icon('chevronDown', { size: 20 })}</span>
    </summary>
    <div class="bk-body">
      ${b.provider ? html`<p class="muted small">${b.provider}</p>` : ''}
      ${b.checkInLabel || b.checkOutLabel ? html`<div class="bk-times">
        ${b.checkInLabel ? html`<div><span class="muted small">From</span><strong>${b.checkInLabel}</strong></div>` : ''}
        ${b.checkOutLabel ? html`<div><span class="muted small">Until</span><strong>${b.checkOutLabel}</strong></div>` : ''}
      </div>` : ''}
      <div class="code-grid">
        ${copyChip(b.primaryCode, b.primaryCodeLabel, { big: true, mask })}
        ${(b.secondaryCodes || []).map((c) => copyChip(c.value, c.label, { mask }))}
      </div>
      ${b.details?.length ? html`<ul class="bullets">${b.details.map((d) => html`<li>${d}</li>`)}</ul>` : ''}
      ${b.address ? html`<div class="bk-addr">
        <p>${icon('pin', { size: 18 })}<span>${b.address}</span></p>
        <div class="btn-row wrap">
          <button type="button" class="btn btn-ghost btn-sm" data-action="copy" data-copy="${b.address}" data-label="address">${icon('copy', { size: 16 })}<span>Copy</span></button>
          <a class="btn btn-ghost btn-sm" href="${googleDirections(b.address, mode)}" target="_blank" rel="noopener noreferrer">${icon(mode === 'driving' ? 'car' : 'walk', { size: 16 })}<span>Google</span></a>
          <a class="btn btn-ghost btn-sm" href="${appleDirections(b.address, mode)}" target="_blank" rel="noopener noreferrer">${icon('map', { size: 16 })}<span>Apple</span></a>
          ${TAXI[b.id] ? html`<button type="button" class="btn btn-primary btn-sm" data-action="taxi" data-stay="${b.id}">${icon('taxi', { size: 16 })}<span>Taxi card</span></button>` : ''}
        </div>
      </div>` : ''}
      ${b.phone || b.secondaryPhone ? html`<div class="btn-row wrap">
        ${b.phone ? html`<a class="btn btn-ghost" href="${intlTel(b.phone)}">${icon('phone', { size: 18 })}<span>Call ${b.phone}</span></a>` : ''}
        ${b.secondaryPhone ? html`<a class="btn btn-ghost" href="${intlTel(b.secondaryPhone.phone)}">${icon('phone', { size: 18 })}<span>${b.secondaryPhone.label} · ${b.secondaryPhone.phone}</span></a>` : ''}
      </div>` : ''}
      ${slots.length ? html`<div class="code-grid">${slots.map((q) => (s.quick[q.id]
        ? copyChip(s.quick[q.id], q.label, { mask })
        : html`<a class="copy-chip copy-chip-empty" href="#/wallet/quick">${icon('plus', { size: 18 })}<span><strong>${q.label}</strong><small>${q.placeholder}</small></span></a>`))}</div>` : ''}
      ${checkItem ? html`<div class="bk-check">${tickButton(`checks.${check.id}`, !!s.checks[check.id], checkItem.title)}<span>${check.label}</span></div>` : ''}
      ${b.rulesSummary?.length ? html`<details class="sub-details"><summary>${icon('info', { size: 16 })} Rules & small print (${b.rulesSummary.length})</summary>
        <ul class="bullets">${b.rulesSummary.map((r) => html`<li>${r}</li>`)}</ul></details>` : ''}
      <div class="bk-docs">
        <p class="small"><strong>Tickets & documents</strong>${b.expectedPdfName ? html` <span class="muted">· original: ${b.expectedPdfName}</span>` : ''}</p>
        <div data-docs="${b.id}">${docsHTML(b.id)}</div>
      </div>
      <label class="field"><span>My notes</span>
        <textarea rows="2" data-bind="bookingNotes.${b.id}" data-live placeholder="Seat numbers, gate, anything to remember…">${s.bookingNotes[b.id] || ''}</textarea></label>
      ${b.dayIds?.length ? html`<div class="chips">${b.dayIds.map((d) => { const day = dayById(d); return day ? html`<a class="chip" href="#/plan/${d}">${day.shortIcon} ${day.tabLabel}</a>` : ''; })}</div>` : ''}
      ${b.isCustom ? html`<button type="button" class="btn btn-danger btn-sm" data-action="bk-del" data-id="${b.id}">${icon('trash', { size: 16 })}<span>Delete this booking</span></button>` : ''}
    </div>
  </details>`;
}

/* ───────────────────────── view ───────────────────────── */

export default {
  id: 'wallet',

  render(ctx) {
    const s = getState();
    const stayId = currentStayId(ctx.t);
    const stay = TAXI[stayId];
    const openId = ctx.route.sub;
    const bookings = allBookings();
    return html`<div class="view-wallet">
      ${pageHead('Wallet', 'Tickets, codes & addresses — all available offline', {
        actions: html`<button type="button" class="icon-btn" data-action="set" data-path="prefs.blurCodes" data-value="${!s.prefs.blurCodes}" data-type="bool"
          aria-label="${s.prefs.blurCodes ? 'Show codes' : 'Hide codes'}" aria-pressed="${s.prefs.blurCodes}">${icon(s.prefs.blurCodes ? 'eyeOff' : 'eye')}</button>`,
      })}

      <section class="taxi-preview card" aria-label="Taxi and driver card">
        <div class="taxi-preview-main">
          <p class="hero-kicker">${icon('taxi', { size: 16 })} Show the driver</p>
          <p class="taxi-preview-name">${stay.name}</p>
          <p class="taxi-preview-addr">${stay.line1}, ${stay.line2}</p>
        </div>
        <button type="button" class="btn btn-primary btn-lg" data-action="taxi" data-stay="${stayId}">${icon('external', { size: 18 })}<span>Full screen</span></button>
      </section>

      <section class="section">
        ${sectionHead('Booking codes', { iconName: 'copy', sub: 'Tap any code to copy it.' })}
        <div class="code-grid code-grid-tiles">${bookings.map((b) => html`<button type="button" class="${cx('code-tile', `cat-${b.categoryVariant || 'navy'}`, s.prefs.blurCodes && 'is-masked')}" data-action="copy" data-copy="${b.primaryCode}" data-label="${b.primaryCodeLabel}">
          <span class="code-tile-cat">${b.categoryLabel}</span>
          <span class="code-tile-val mono">${b.primaryCode}</span>
          <span class="code-tile-lbl">${b.primaryCodeLabel}</span>
        </button>`)}</div>
      </section>

      <section class="section" id="wallet-quick">
        ${sectionHead('Quick-access codes', { iconName: 'key', sub: 'Lockbox, Wi-Fi & passes — saved on this phone only.' })}
        <div class="stack">${TRIP.quickAccessSlots.map((q) => html`<div class="card card-pad quick-slot">
          <label class="field"><span>${q.label}</span>
            <input type="text" value="${s.quick[q.id] || ''}" placeholder="${q.placeholder}" data-bind="quick.${q.id}" data-live autocomplete="off" autocapitalize="off" spellcheck="false"></label>
          <div class="row-between"><span class="muted small">${q.hint}</span>
            <button type="button" class="btn btn-ghost btn-sm" data-action="copy-input" data-label="${q.label}">${icon('copy', { size: 16 })}<span>Copy</span></button></div>
        </div>`)}</div>
      </section>

      <section class="section">
        ${sectionHead('Bookings', { iconName: 'wallet' })}
        <div class="stack">${bookings.map((b) => bookingCard(b, openId === b.id, s))}</div>
      </section>

      <details class="card add-step">
        <summary>${icon('plus', { size: 20 })}<span>Add another booking</span></summary>
        <form class="form" data-form="add-booking">
          <label class="field"><span>Title</span><input name="title" required maxlength="100" placeholder="e.g. Gornergrat tickets"></label>
          <div class="grid-2">
            <label class="field"><span>Category</span><input name="categoryLabel" maxlength="40" placeholder="Activity"></label>
            <label class="field"><span>Code label</span><input name="primaryCodeLabel" maxlength="40" placeholder="Booking ref"></label>
          </div>
          <label class="field"><span>Code</span><input name="primaryCode" maxlength="80" autocapitalize="characters" spellcheck="false"></label>
          <div class="grid-2">
            <label class="field"><span>From</span><input name="checkInLabel" maxlength="60" placeholder="Fri 18 Dec · 10:00"></label>
            <label class="field"><span>Until</span><input name="checkOutLabel" maxlength="60"></label>
          </div>
          <label class="field"><span>Address</span><input name="address" maxlength="160"></label>
          <label class="field"><span>Phone</span><input name="phone" type="tel" maxlength="30"></label>
          <label class="field"><span>Details (one per line)</span><textarea name="details" rows="3" maxlength="1200"></textarea></label>
          <button type="submit" class="btn btn-primary btn-block">${icon('plus', { size: 18 })}<span>Save booking</span></button>
        </form>
      </details>

      <section class="section">
        ${sectionHead('Manage bookings & apps', { iconName: 'external' })}
        <div class="link-list">${MANAGE_LINKS.map((l) => html`<a class="link-row" href="${l.url}" target="_blank" rel="noopener noreferrer">${icon('external', { size: 20 })}<span><strong>${l.label}</strong><small>${l.sub}</small></span>${icon('chevronRight', { size: 18 })}</a>`)}</div>
      </section>
    </div>`;
  },

  mount(root, ctx) {
    refreshDocs(root);
    const id = ctx.route.sub;
    if (id && ctx.isRouteChange) {
      const el = id === 'quick' ? root.querySelector('#wallet-quick') : root.querySelector(`#bk-${CSS.escape(id)}`);
      if (el) requestAnimationFrame(() => el.scrollIntoView({ block: 'start', behavior: 'smooth' }));
    }
  },

  actions: {
    taxi(el) { openTaxiCard(el.dataset.stay); },
    'copy-input'(el) {
      const input = el.closest('.quick-slot')?.querySelector('input');
      if (!input?.value) { toast('Nothing saved yet', { tone: 'warn' }); return; }
      navigator.clipboard?.writeText(input.value).then(() => toast(`Copied ${el.dataset.label}`), () => toast('Copy failed', { tone: 'warn' }));
    },
    async 'doc-add'(el, ev, ctx) {
      const file = await pickFile('application/pdf,image/*');
      if (!file) return;
      try {
        await saveDoc(el.dataset.booking, file);
        toast(`Saved ${file.name} on this device`);
        refreshDocs(document.getElementById('view'));
      } catch (err) {
        toast(err.message || 'Could not save the file', { tone: 'warn' });
      }
    },
    'doc-open'(el) { openDoc(el.dataset.id); },
    async 'doc-del'(el) {
      if (!(await confirmDialog('Delete this file from your phone?', { okLabel: 'Delete', danger: true }))) return;
      await deleteDoc(el.dataset.id);
      toast('File deleted');
      refreshDocs(document.getElementById('view'));
    },
    async 'bk-del'(el) {
      if (!(await confirmDialog('Delete this booking you added?', { okLabel: 'Delete', danger: true }))) return;
      update((s) => { s.customBookings = s.customBookings.filter((b) => b.id !== el.dataset.id); });
      toast('Booking deleted');
    },
  },

  forms: {
    'add-booking'(form) {
      const fd = new FormData(form);
      const get = (k) => String(fd.get(k) || '').trim();
      const b = {
        id: uid('bk'), isCustom: true, categoryVariant: 'navy',
        title: get('title'), categoryLabel: get('categoryLabel') || 'Booking',
        primaryCodeLabel: get('primaryCodeLabel') || 'Reference', primaryCode: get('primaryCode') || '—',
        checkInLabel: get('checkInLabel') || undefined, checkOutLabel: get('checkOutLabel') || undefined,
        address: get('address') || undefined, phone: get('phone') || undefined,
        details: get('details').split('\n').map((x) => x.trim()).filter(Boolean),
      };
      if (!b.title) return;
      update((s) => { s.customBookings.push(b); });
      toast('Booking saved');
      location.hash = `#/wallet/${b.id}`;
    },
  },
};

