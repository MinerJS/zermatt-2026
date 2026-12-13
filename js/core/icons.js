/**
 * ICONS — a small hand-drawn stroke icon set (24×24, currentColor).
 * icon('train')  →  inline <svg> markup (SafeHTML)
 */
import { raw } from './html.js';

const P = {
  now: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  plan: '<rect x="3.5" y="4.5" width="17" height="16" rx="2.5"/><path d="M3.5 9.5h17M8 2.5v4M16 2.5v4M7.5 13.5h3M7.5 17h6"/>',
  peaks: '<path d="M2.5 20 9.5 7.5l3.2 5.4 2.4-3.4L21.5 20z"/><path d="m7.4 11.3 2.1-1.2 1.6 1.5"/>',
  wallet: '<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5h13A2.5 2.5 0 0 1 21 7.5v2a2.5 2.5 0 0 0 0 5v2a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 16.5v-2a2.5 2.5 0 0 0 0-5z"/><path d="M15 5.5v2M15 11v2M15 16.5v2"/>',
  more: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.8"/>',
  expand: '<path d="M14.5 3.5h6v6M9.5 20.5h-6v-6M20.5 3.5l-7 7M3.5 20.5l7-7"/>',
  copy: '<rect x="8.5" y="8.5" width="12" height="12" rx="2.5"/><path d="M15.5 8.5V6A2.5 2.5 0 0 0 13 3.5H6A2.5 2.5 0 0 0 3.5 6v7A2.5 2.5 0 0 0 6 15.5h2.5"/>',
  check: '<path d="m4.5 12.5 5 5 10-11"/>',
  pin: '<path d="M12 21s-6.5-5.8-6.5-11a6.5 6.5 0 0 1 13 0c0 5.2-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>',
  walk: '<circle cx="13.5" cy="4.2" r="1.9"/><path d="m9 21 2.6-6.2M14.6 21l-1.3-4.7-2-2 1.1-5.2M7.5 12.2 9.2 9l3.4-.8 2 3.3 2.6 1"/>',
  phone: '<path d="M5.2 3.8h3.1l1.8 4.6-2.3 1.4a11.4 11.4 0 0 0 6.4 6.4l1.4-2.3 4.6 1.8v3.1a2 2 0 0 1-2.2 2A16.6 16.6 0 0 1 3.2 6a2 2 0 0 1 2-2.2z"/>',
  external: '<path d="M14 3.5h6.5V10M20.5 3.5 11 13M18.5 14v4.5a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2H10"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/>',
  moon: '<path d="M20 14.6A8.2 8.2 0 1 1 9.4 4a6.6 6.6 0 0 0 10.6 10.6z"/>',
  contrast: '<circle cx="12" cy="12" r="8.8"/><path d="M12 3.2a8.8 8.8 0 0 1 0 17.6z" fill="currentColor" stroke="none"/>',
  auto: '<circle cx="12" cy="12" r="8.8"/><path d="M12 3.2v17.6M12 7.5h6M12 12h8.8M12 16.5h6"/>',
  train: '<rect x="5.5" y="3" width="13" height="13.5" rx="3"/><path d="M5.5 10.5h13M9 13.5h.01M15 13.5h.01M8.5 20.8 10 18M15.5 20.8 14 18M9.5 6h5"/>',
  bus: '<rect x="4" y="3.5" width="16" height="13.5" rx="2.5"/><path d="M4 10.5h16M7.5 20v-3M16.5 20v-3M8 13.8h.01M16 13.8h.01M8 6.5h8"/>',
  tram: '<rect x="5" y="6" width="14" height="11.5" rx="2.5"/><path d="M5 12h14M9 3h6M12 3v3M8.5 21l1.5-3.5M15.5 21 14 17.5M8.5 14.8h.01M15.5 14.8h.01"/>',
  plane: '<path d="M10.5 3.8a1.5 1.5 0 0 1 3 0V9l7.5 4.5V16l-7.5-2.4v4.2l2.2 1.7V21l-3.7-1-3.7 1v-1.5l2.2-1.7v-4.2L3 16v-2.5L10.5 9z"/>',
  lift: '<path d="M2.5 4.5 21.5 8.5M12 6.5v3.2"/><rect x="6.5" y="9.7" width="11" height="9.8" rx="2.4"/><path d="M6.5 14h11M10.5 9.7v4.3"/>',
  transfer: '<path d="M4 8h15M15.5 4.5 19 8l-3.5 3.5M20 16H5M8.5 12.5 5 16l3.5 3.5"/>',
  bed: '<path d="M3 19.5v-12M3 15h18v4.5M21 15v-2.5a3 3 0 0 0-3-3h-7.5V15"/><circle cx="6.8" cy="11.8" r="1.8"/>',
  car: '<path d="M4.5 16.5V12l2.2-5h10.6l2.2 5v4.5zM4.5 12h15"/><circle cx="8" cy="16.5" r="1.8"/><circle cx="16" cy="16.5" r="1.8"/>',
  food: '<path d="M7 3v7.5M5 3v4a2 2 0 0 0 4 0V3M7 11v10M17 21V3c-2.2 0-3.5 2.6-3.5 6s1.3 4.2 3.5 4.2"/>',
  camera: '<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="m8.5 7 1.7-2.8h3.6L15.5 7"/><circle cx="12" cy="13.4" r="3.4"/>',
  journal: '<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H18v15H6.5A1.5 1.5 0 0 0 5 19.5zM5 19.5A1.5 1.5 0 0 0 6.5 21H18v-3"/><path d="M9 7.5h5M9 11h3.5"/>',
  franc: '<circle cx="12" cy="12" r="8.8"/><path d="M10 16.5V7.5h5M10 11.8h4"/>',
  checklist: '<path d="M10 6.5h10M10 12h10M10 17.5h10M3.8 6.4l1.3 1.3 2.3-2.4M3.8 11.9l1.3 1.3 2.3-2.4M3.8 17.4l1.3 1.3 2.3-2.4"/>',
  sos: '<circle cx="12" cy="12" r="8.8"/><circle cx="12" cy="12" r="3.8"/><path d="m5.8 5.8 3.5 3.5M14.7 14.7l3.5 3.5M18.2 5.8l-3.5 3.5M9.3 14.7l-3.5 3.5"/>',
  medical: '<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M12 8v8M8 12h8"/>',
  shield: '<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8 7.5 9.5 4.3-1.5 7.5-4.9 7.5-9.5V6z"/>',
  flame: '<path d="M12 21a6.5 6.5 0 0 0 6.5-6.5c0-4.6-4.2-6.9-4.6-11-2.4 1.6-4 4.2-4.2 6.8-.9-.6-1.5-1.6-1.6-2.6A7.6 7.6 0 0 0 5.5 14.5 6.5 6.5 0 0 0 12 21z"/>',
  heli: '<path d="M3 4.5h18M12 4.5v3"/><path d="M5.5 11.5a4 4 0 0 1 4-4h5a4.5 4.5 0 0 1 0 9h-5a4 4 0 0 1-4-4zM5.5 11.5H2M8.5 20.5h8M10 16.5l-1 4M15 16.5l1 4"/>',
  ambulance: '<path d="M3 16.5V7.5h10.5v9M13.5 10.5h4l3 3.5v2.5h-7.5"/><circle cx="7" cy="17" r="1.8"/><circle cx="17" cy="17" r="1.8"/><path d="M8.2 9.5v4M6.2 11.5h4"/>',
  info: '<circle cx="12" cy="12" r="8.8"/><path d="M12 11v5.5M12 7.8h.01"/>',
  warn: '<path d="M12 3.5 2.5 20h19z"/><path d="M12 10v4.5M12 17.3h.01"/>',
  star: '<path d="m12 3.2 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 17l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z"/>',
  starFill: '<path d="m12 3.2 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 17l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z" fill="currentColor"/>',
  refresh: '<path d="M20 11.5a8 8 0 1 0-2.4 5.8M20 4.5v7h-7"/>',
  chevronRight: '<path d="m9 5 7 7-7 7"/>',
  chevronDown: '<path d="m5 9 7 7 7-7"/>',
  back: '<path d="M15 5 8 12l7 7"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  trash: '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10 11v5.5M14 11v5.5"/>',
  edit: '<path d="M4 20h4l11-11a2.8 2.8 0 0 0-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  download: '<path d="M12 3.5v12M7 10.5l5 5 5-5M4.5 20.5h15"/>',
  upload: '<path d="M12 15.5v-12M7 8.5l5-5 5 5M4.5 20.5h15"/>',
  share: '<path d="M12 3.5v11M8 7.5l4-4 4 4M5.5 11v8a1.5 1.5 0 0 0 1.5 1.5h10a1.5 1.5 0 0 0 1.5-1.5v-8"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff: '<path d="M3 3l18 18M10.6 6A9.6 9.6 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-2.9 3.7M6.6 6.7A16.6 16.6 0 0 0 2.5 12S6 18.5 12 18.5c1.6 0 3-.4 4.3-1.1M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  locate: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
  wind: '<path d="M3 9h11.5a3 3 0 1 0-3-3M3 15h15.5a3 3 0 1 1-3 3M3 12h8"/>',
  drop: '<path d="M12 3.5s-6 6.6-6 11a6 6 0 0 0 12 0c0-4.4-6-11-6-11z"/>',
  thermo: '<path d="M14 14.8V5a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0z"/><path d="M12 9v7"/>',
  cloud: '<path d="M7 18.5a4.5 4.5 0 1 1 .9-8.9 6 6 0 0 1 11.6 2.1A3.5 3.5 0 0 1 18 18.5z"/>',
  webcam: '<rect x="2.5" y="6.5" width="13.5" height="11" rx="2.5"/><path d="m16 10.5 5.5-3v9l-5.5-3"/>',
  sliders: '<path d="M4 6.5h9M17 6.5h3M4 12h3M11 12h9M4 17.5h11M19 17.5h1"/><circle cx="15" cy="6.5" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="17.5" r="2"/>',
  battery: '<rect x="2.5" y="7" width="16.5" height="10" rx="2.5"/><path d="M21.5 10.5v3M6 10.5v3M9.5 10.5v3"/>',
  layers: '<path d="m12 3.5 9 4.5-9 4.5-9-4.5z"/><path d="m3 12.5 9 4.5 9-4.5M3 16.5 12 21l9-4.5"/>',
  boot: '<path d="M7 3.5h6v7.5l5.7 2.3a2.7 2.7 0 0 1 1.8 2.6V18.5H3.5V15c0-1.2.6-2.3 1.6-2.9L7 11z"/><path d="M3.5 18.5v2h17v-2M9.5 7.5H13"/>',
  bag: '<rect x="4" y="7.5" width="16" height="13" rx="2.5"/><path d="M8.5 7.5V6A3.5 3.5 0 0 1 15.5 6v1.5M4 12.5h16"/>',
  passport: '<rect x="5" y="2.5" width="14" height="19" rx="2.5"/><circle cx="12" cy="10" r="3.2"/><path d="M9 16.5h6"/>',
  wifi: '<path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.3a9.6 9.6 0 0 1 13 0M8.6 15.5a5 5 0 0 1 6.8 0"/><circle cx="12" cy="19" r="1" fill="currentColor"/>',
  lock: '<rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
  key: '<circle cx="8" cy="15" r="4.5"/><path d="m11.2 11.8 8.3-8.3M16.5 6.5l2.5 2.5M14 9l2 2"/>',
  map: '<path d="m3 6.5 6-2.5 6 2.5 6-2.5v13.5l-6 2.5-6-2.5-6 2.5z"/><path d="M9 4v13.5M15 6.5V20"/>',
  route: '<circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M8.5 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.5"/>',
  doc: '<path d="M6.5 2.5h7L19 8v12a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 20V4a1.5 1.5 0 0 1 1.5-1.5z"/><path d="M13 2.5V8.5h6M8.5 13h7M8.5 16.5h5"/>',
  paperclip: '<path d="M20 11.5 12.2 19.3a5 5 0 0 1-7-7L13 4.5a3.4 3.4 0 0 1 4.8 4.8l-7.7 7.7a1.7 1.7 0 0 1-2.4-2.4l7-7"/>',
  globe: '<circle cx="12" cy="12" r="8.8"/><path d="M3.2 12h17.6M12 3.2c2.4 2.5 3.5 5.4 3.5 8.8s-1.1 6.3-3.5 8.8c-2.4-2.5-3.5-5.4-3.5-8.8S9.6 5.7 12 3.2z"/>',
  sparkle: '<path d="M12 3.5c.6 4.2 2.3 5.9 6.5 6.5-4.2.6-5.9 2.3-6.5 6.5-.6-4.2-2.3-5.9-6.5-6.5 4.2-.6 5.9-2.3 6.5-6.5zM18.5 15.5c.3 1.9 1 2.6 3 3-2 .3-2.7 1-3 3-.3-2-1-2.7-3-3 2-.4 2.7-1.1 3-3z"/>',
  cart: '<path d="M3 4h2.5l2.2 11.2h10.8L20.5 7.5H6.4"/><circle cx="9" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/>',
  bridge: '<path d="M2.5 15.5h19M4.5 15.5V19M19.5 15.5V19M3 15.5c3-4 6-6 9-6s6 2 9 6"/>',
  translate: '<path d="M4 5.5h9M8.5 3.5v2M6 5.5c.5 3.5 2.6 6.4 6 8M11 5.5c-.6 3.6-3 6.6-7 8.2M13.5 20.5l3.8-9 3.8 9M14.8 17.5h5"/>',
  taxi: '<path d="M4.5 16.5V12l2.2-5h10.6l2.2 5v4.5zM4.5 12h15M9.5 7V4.5h5V7"/><circle cx="8" cy="16.5" r="1.8"/><circle cx="16" cy="16.5" r="1.8"/>',
};

/** Matterhorn brand mark (filled, two-tone). */
export const MARK = raw(`<svg viewBox="0 0 64 64" aria-hidden="true" class="mark"><rect width="64" height="64" rx="14" fill="var(--brand, #EB0000)"/><path d="M9 50 25 27l4 3 7-14-1 17 4 17z" fill="#fff"/><path d="m36 16 3 4 2-1 14 31H39l-4-17z" fill="#fff" opacity=".72"/><path d="M9 50h46" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".55"/></svg>`);

export function icon(name, { size = 22, cls = '', label } = {}) {
  const body = P[name] || P.info;
  const aria = label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"';
  return raw(`<svg class="ico ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" ${aria}>${body}</svg>`);
}

/* ───────────────────────── weather glyphs ───────────────────────── */

const SUN = '<circle cx="12" cy="12" r="4.2" fill="var(--sun)" stroke="var(--sun)"/><path stroke="var(--sun)" d="M12 2.8v2.1M12 19.1v2.1M2.8 12h2.1M19.1 12h2.1M5.5 5.5 7 7M17 17l1.5 1.5M5.5 18.5 7 17M17 7l1.5-1.5"/>';
const MOON = '<path d="M17.5 14.2A6.4 6.4 0 1 1 9.8 6.5a5.2 5.2 0 0 0 7.7 7.7z" fill="var(--moon)" stroke="var(--moon)"/>';
const CLOUD = '<path d="M7.2 19a4.2 4.2 0 1 1 .8-8.3 5.6 5.6 0 0 1 10.8 2A3.2 3.2 0 0 1 17.6 19z" fill="var(--cloud-fill)"/>';
const SMALL_SUN = '<circle cx="8" cy="8" r="3.2" fill="var(--sun)" stroke="var(--sun)"/><path stroke="var(--sun)" d="M8 1.8v1.4M2.2 8h1.4M3.7 3.7l1 1M12.3 3.7l-1 1"/>';
const SMALL_MOON = '<path d="M11.4 9.4A4.3 4.3 0 1 1 6.3 4.3a3.5 3.5 0 0 0 5.1 5.1z" fill="var(--moon)" stroke="var(--moon)"/>';

function wmoGlyph(code, isDay) {
  if (code === 0) return isDay ? SUN : MOON;
  if (code === 1 || code === 2) return (isDay ? SMALL_SUN : SMALL_MOON) + CLOUD;
  if (code === 3) return CLOUD;
  if (code === 45 || code === 48) return '<path d="M4 9h16M3 13h18M5 17h14" />';
  const drops = (n, snow) => Array.from({ length: n }, (_, i) => {
    const x = 8 + i * 4;
    return snow
      ? `<path stroke="var(--snow)" d="M${x} 20.5v.01M${x - 1} 21.5l2-2M${x - 1} 19.5l2 2"/>`
      : `<path stroke="var(--rain)" d="M${x} 19.5l-1 2.5"/>`;
  }).join('');
  const smallCloud = '<path d="M7.2 16a4.2 4.2 0 1 1 .8-8.3 5.6 5.6 0 0 1 10.8 2A3.2 3.2 0 0 1 17.6 16z" fill="var(--cloud-fill)"/>';
  if ([51, 53, 55, 56, 57].includes(code)) return smallCloud + drops(2, false);
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return smallCloud + drops(3, false);
  if ([71, 73, 75, 77, 85, 86].includes(code)) return smallCloud + drops(3, true);
  if ([95, 96, 99].includes(code)) return smallCloud + '<path stroke="var(--sun)" d="m12.5 16-2 3.5h3l-2 3.5"/>';
  return CLOUD;
}

export function weatherIcon(code, isDay = true, size = 36) {
  return raw(`<svg class="wx" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${wmoGlyph(code, isDay)}</svg>`);
}

/** WMO weather interpretation codes → short description. */
export function wmoText(code) {
  const map = {
    0: 'Clear sky', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast', 45: 'Fog', 48: 'Freezing fog',
    51: 'Light drizzle', 53: 'Drizzle', 55: 'Heavy drizzle', 56: 'Freezing drizzle', 57: 'Freezing drizzle',
    61: 'Light rain', 63: 'Rain', 65: 'Heavy rain', 66: 'Freezing rain', 67: 'Freezing rain',
    71: 'Light snow', 73: 'Snow', 75: 'Heavy snow', 77: 'Snow grains', 80: 'Rain showers', 81: 'Rain showers',
    82: 'Violent showers', 85: 'Snow showers', 86: 'Heavy snow showers', 95: 'Thunderstorm', 96: 'Thunderstorm & hail', 99: 'Thunderstorm & hail',
  };
  return map[code] ?? 'Unknown';
}
