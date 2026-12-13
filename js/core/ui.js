/**
 * UI — toasts, bottom sheets, clipboard, haptics, confirm, share/download.
 */
import { html, raw, esc } from './html.js';
import { icon } from './icons.js';

/* ───────────────────────── haptics ───────────────────────── */

export function haptic(pattern = 12) {
  try { navigator.vibrate?.(pattern); } catch { /* unsupported (iOS) */ }
}

/* ───────────────────────── toast ───────────────────────── */

let toastTimer = null;

export function toast(message, { tone = 'ok', actionLabel, onAction, timeout = 2600 } = {}) {
  const host = document.getElementById('toast');
  if (!host) return;
  clearTimeout(toastTimer);
  host.className = `toast toast-${tone}`;
  host.innerHTML = String(html`
    <span class="toast-msg">${message}</span>
    ${actionLabel ? html`<button type="button" class="toast-btn">${actionLabel}</button>` : ''}
  `);
  if (actionLabel && onAction) host.querySelector('.toast-btn').addEventListener('click', () => { hideToast(); onAction(); }, { once: true });
  requestAnimationFrame(() => host.classList.add('is-on'));
  if (timeout) toastTimer = setTimeout(hideToast, timeout);
}

export function hideToast() {
  document.getElementById('toast')?.classList.remove('is-on');
}

/* ───────────────────────── clipboard ───────────────────────── */

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:-1000px;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    ta.remove();
    return ok;
  }
}

/* ───────────────────────── bottom sheet ───────────────────────── */

let sheetCleanup = null;
let lastFocus = null;

/**
 * Open a bottom sheet (or full-screen overlay with { full: true }).
 * `content` is SafeHTML; `onMount(el, close)` wires up interactions.
 */
export function openSheet({ title, content, onMount, full = false, className = '' }) {
  closeSheet(true);
  const host = document.getElementById('sheet-host');
  lastFocus = document.activeElement;
  host.innerHTML = String(html`
    <div class="sheet-backdrop" data-sheet-close></div>
    <section class="sheet ${full ? 'sheet-full' : ''} ${className}" role="dialog" aria-modal="true" aria-label="${title || 'Details'}">
      ${full ? '' : html`<div class="sheet-grip" aria-hidden="true"></div>`}
      <header class="sheet-head">
        <h2 class="sheet-title">${title || ''}</h2>
        <button type="button" class="icon-btn" data-sheet-close aria-label="Close">${icon('close')}</button>
      </header>
      <div class="sheet-body">${content}</div>
    </section>
  `);
  host.hidden = false;
  document.body.classList.add('has-sheet');
  const sheet = host.querySelector('.sheet');
  const close = () => closeSheet();
  const onClick = (e) => { if (e.target.closest('[data-sheet-close]')) close(); };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  host.addEventListener('click', onClick);
  document.addEventListener('keydown', onKey);
  let extraCleanup = null;
  sheetCleanup = () => {
    host.removeEventListener('click', onClick);
    document.removeEventListener('keydown', onKey);
    if (typeof extraCleanup === 'function') extraCleanup();
  };
  requestAnimationFrame(() => {
    host.classList.add('is-open');
    sheet.querySelector('.sheet-head .icon-btn')?.focus({ preventScroll: true });
  });
  if (onMount) extraCleanup = onMount(sheet, close);
  return close;
}

export function closeSheet(immediate = false) {
  const host = document.getElementById('sheet-host');
  if (!host || host.hidden) return;
  if (sheetCleanup) { sheetCleanup(); sheetCleanup = null; }
  host.classList.remove('is-open');
  document.body.classList.remove('has-sheet');
  const finish = () => { host.hidden = true; host.innerHTML = ''; };
  if (immediate || matchMedia('(prefers-reduced-motion: reduce)').matches) finish();
  else setTimeout(finish, 220);
  if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
}

/** Promise-based confirm using the sheet. */
export function confirmDialog(message, { okLabel = 'Confirm', danger = false, title = 'Are you sure?' } = {}) {
  return new Promise((resolve) => {
    let settled = false;
    const done = (v) => { if (!settled) { settled = true; resolve(v); } };
    openSheet({
      title,
      content: html`
        <p class="lead">${message}</p>
        <div class="btn-row">
          <button type="button" class="btn btn-ghost" data-answer="no">Cancel</button>
          <button type="button" class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-answer="yes">${okLabel}</button>
        </div>`,
      onMount(el, close) {
        el.addEventListener('click', (e) => {
          const b = e.target.closest('[data-answer]');
          if (!b) return;
          done(b.dataset.answer === 'yes');
          close();
        });
        return () => done(false);
      },
    });
  });
}

/* ───────────────────────── files: share or download ───────────────────────── */

export async function shareOrDownload({ filename, mime, text }) {
  const blob = new Blob([text], { type: mime });
  try {
    const file = new File([blob], filename, { type: mime });
    if (navigator.canShare && navigator.canShare({ files: [file] }) && /iP(hone|ad|od)|Android/i.test(navigator.userAgent)) {
      await navigator.share({ files: [file], title: filename });
      return 'shared';
    }
  } catch (err) {
    if (err && err.name === 'AbortError') return 'cancelled';
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return 'downloaded';
}

/** Pick a file from the device; resolves with File or null. */
export function pickFile(accept) {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = accept;
    input.addEventListener('change', () => resolve(input.files?.[0] || null), { once: true });
    input.click();
  });
}

/* ───────────────────────── small render helpers ───────────────────────── */

/** External link button (opens in a new tab/browser). */
export function extLink(url, label, { cls = 'btn btn-ghost', iconName = 'external', sub } = {}) {
  return html`<a class="${cls}" href="${url}" target="_blank" rel="noopener noreferrer" data-ext>
    ${icon(iconName, { size: 20 })}<span class="btn-text">${label}${sub ? html`<small>${sub}</small>` : ''}</span></a>`;
}

/** Tap-to-copy chip. */
export function copyChip(value, label, { big = false, mask = false } = {}) {
  return html`<button type="button" class="copy-chip ${big ? 'copy-chip-big' : ''} ${mask ? 'is-masked' : ''}" data-action="copy" data-copy="${value}" data-label="${label}" aria-label="Copy ${label}: ${value}">
    <span class="copy-chip-label">${label}</span>
    <span class="copy-chip-value mono">${value}</span>
    <span class="copy-chip-icon">${icon('copy', { size: 18 })}</span>
  </button>`;
}

/** Progress bar with accessible label. */
export function progressBar(done, total, { label = '' } = {}) {
  const pct = total ? Math.round((done / total) * 100) : 0;
  return html`<div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${done}" aria-label="${label}">
    <div class="progress-fill" style="width:${pct}%"></div></div>`;
}

export const fmtMoney = (n, cur = 'CHF', digits = 2) => {
  const v = Number(n) || 0;
  const sym = { GBP: '£', EUR: '€', USD: '$' }[cur];
  const s = v.toLocaleString('en-GB', { minimumFractionDigits: digits, maximumFractionDigits: digits });
  return sym ? `${sym}${s}` : `${cur} ${s}`;
};

export { raw, esc };
