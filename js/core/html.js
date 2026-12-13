/**
 * Tiny, safe HTML templating.
 *
 *   html`<p>${userText}</p>`   → interpolations are HTML-escaped by default
 *   html`<ul>${items.map(i => html`<li>${i}</li>`)}</ul>`  → arrays are joined
 *   raw(trustedMarkup)         → opt out of escaping (icons / SVG we author)
 *
 * Views return a SafeHTML value; the router assigns String(value) to innerHTML.
 */

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '`': '&#96;' };

export function esc(value) {
  return String(value ?? '').replace(/[&<>"'`]/g, (c) => ESCAPES[c]);
}

class SafeHTML {
  constructor(value) { this.value = value; }
  toString() { return this.value; }
}

export const raw = (value) => new SafeHTML(String(value ?? ''));

function serialize(value) {
  if (value == null || value === false || value === true) return '';
  if (value instanceof SafeHTML) return value.value;
  if (Array.isArray(value)) return value.map(serialize).join('');
  return esc(value);
}

export function html(strings, ...values) {
  let out = strings[0];
  for (let i = 0; i < values.length; i += 1) out += serialize(values[i]) + strings[i + 1];
  return new SafeHTML(out);
}

/** Join class names, skipping falsy values: cx('a', cond && 'b'). */
export const cx = (...names) => names.filter(Boolean).join(' ');

/** Encode an object into a data attribute safely. */
export const dataJSON = (obj) => esc(JSON.stringify(obj));
