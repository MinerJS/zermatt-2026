/**
 * SCHEMATICS — offline, not-to-scale wayfinding diagrams (inline SVG).
 * Labels come from the original app's SchematicMaps; drawings are new and
 * follow the active theme (light / dark / snow-glare).
 */
import { raw, html } from '../core/html.js';
import { icon } from '../core/icons.js';

const wrap = (title, tagText, svg, caption) => html`<figure class="schematic">
  <figcaption class="schematic-head"><span>${title}</span><span class="tag tag-teal">${tagText}</span></figcaption>
  <div class="sch-canvas" data-action="sch-zoom">${raw(svg)}</div>
  <div class="sch-foot">
    ${caption ? html`<p class="schematic-cap">${caption}</p>` : html`<span></span>`}
    <button type="button" class="btn btn-ghost btn-sm sch-zoom" data-action="sch-zoom" aria-label="Enlarge map: ${title}">${icon('expand', { size: 18 })}<span>Enlarge</span></button>
  </div>
</figure>`;

function cornavinHotel() {
  return wrap('🗺️ Cornavin → Auteuil Manotel', '295 m · Flat Walk', `
<svg viewBox="0 0 360 210" role="img" aria-label="Walking map: exit Gare Cornavin onto Rue de Lausanne and walk 295 metres straight to Auteuil Manotel at number 33, on the left.">
  <rect class="sch-bg" width="360" height="210" rx="12"/>
  <rect class="sch-block sch-block-strong" x="14" y="104" width="96" height="62" rx="8"/>
  <text class="sch-label sch-label-strong" x="62" y="132" text-anchor="middle">🚆 Gare Cornavin</text>
  <text class="sch-label sch-small" x="62" y="150" text-anchor="middle">Place Cornavin</text>
  <path class="sch-road" d="M110 96 H346"/>
  <text class="sch-label sch-small" x="228" y="120" text-anchor="middle">Rue de Lausanne (walk ~295 m straight →)</text>
  <path class="sch-route" d="M96 104 L118 96 H300"/>
  <circle class="sch-pin sch-pin-start" cx="104" cy="101" r="6"/>
  <text class="sch-label sch-small" x="118" y="86">Exit: Rue de Lausanne</text>
  <rect class="sch-block" x="232" y="30" width="22" height="18" rx="4"/>
  <text class="sch-label sch-small" x="244" y="24" text-anchor="middle">Tram 15: Môle stop</text>
  <path class="sch-tram" d="M243 48 V88"/>
  <rect class="sch-block sch-block-accent" x="276" y="44" width="70" height="40" rx="8"/>
  <text class="sch-label sch-label-strong" x="311" y="62" text-anchor="middle">🏨 Auteuil</text>
  <text class="sch-label sch-label-strong" x="311" y="77" text-anchor="middle">Manotel</text>
  <circle class="sch-pin sch-pin-end" cx="300" cy="96" r="7"/>
  <text class="sch-label sch-small" x="300" y="182" text-anchor="middle">33, rue de Lausanne (LEFT)</text>
  <path class="sch-pointer" d="M300 172 V106"/>
  <text class="sch-label sch-small sch-muted" x="346" y="200" text-anchor="end">↘ Toward Lake Geneva</text>
</svg>`, 'Hotel is on the LEFT-hand side as you walk away from the station. Take Tram 15 one stop to Môle if it’s raining.');
}

function vispTransfer() {
  return wrap('🔀 Visp station transfer', 'Thu: Pl. 5 → Pl. 3 · Sat: Pl. 3 → Pl. 5', `
<svg viewBox="0 0 360 236" role="img" aria-label="Visp: Platform 5 SBB mainline and Platform 3 MGB to Zermatt are linked by the central underpass, about 2 to 3 minutes on foot.">
  <rect class="sch-bg" width="360" height="236" rx="12"/>
  <rect class="sch-platform" x="16" y="22" width="328" height="34" rx="6"/>
  <text class="sch-label sch-label-strong sch-on-dark" x="28" y="44">PLATFORM 5 (SBB Mainline)</text>
  <text class="sch-label sch-small" x="180" y="74" text-anchor="middle">Thu arr. 13:23 (IR 90) · Sat dep. 14:09 (IR 95)</text>
  <rect class="sch-block sch-block-strong" x="70" y="96" width="220" height="48" rx="8"/>
  <text class="sch-label sch-label-strong" x="180" y="116" text-anchor="middle">CENTRAL STATION UNDERPASS</text>
  <text class="sch-label sch-small" x="180" y="133" text-anchor="middle">(Stairs · Escalators · Lifts · Kiosks)</text>
  <path class="sch-route" d="M120 56 V96"/>
  <path class="sch-route" d="M240 144 V180"/>
  <path class="sch-arrow" d="M114 84 L120 92 L126 84"/>
  <path class="sch-arrow" d="M234 170 L240 178 L246 170"/>
  <rect class="sch-platform sch-platform-red" x="16" y="180" width="328" height="34" rx="6"/>
  <text class="sch-label sch-label-strong sch-on-dark" x="28" y="202">PLATFORM 3 (MGB Zermatt)</text>
  <text class="sch-label sch-small" x="180" y="230" text-anchor="middle">Thu dep. 13:36 (R42) · Sat arr. 13:45 (R41)</text>
  <text class="sch-label sch-small sch-muted" x="300" y="166" text-anchor="middle">~2–3 min walk</text>
  <text class="sch-label sch-small sch-muted" x="300" y="90" text-anchor="middle">via underpass</text>
</svg>`, 'Down into the underpass, follow the platform numbers, up to the other side. Red & white Matterhorn Gotthard trains use Platform 3.');
}

function zermattHome() {
  return wrap('🏡 Zermatt Bahnhof → Haus Olympia', 'Car-Free Village · ~10–12 min', `
<svg viewBox="0 0 360 300" role="img" aria-label="Zermatt: from the station walk down Bahnhofstrasse past St. Mauritius church at Kirchplatz, cross the Kirchbrücke over the Matter Vispa river, then Luchernstrasse 6, Haus Olympia.">
  <rect class="sch-bg" width="360" height="300" rx="12"/>
  <path class="sch-water" d="M268 0 C252 50 284 90 266 140 C250 190 286 230 270 300"/>
  <text class="sch-label sch-small sch-water-label" x="300" y="292" text-anchor="middle">Matter Vispa River</text>
  <rect class="sch-block sch-block-strong" x="14" y="16" width="112" height="46" rx="8"/>
  <text class="sch-label sch-label-strong" x="70" y="36" text-anchor="middle">🚆 Zermatt Bhf</text>
  <text class="sch-label sch-small" x="70" y="52" text-anchor="middle">Lockers · e-Bus · Taxis</text>
  <rect class="sch-block" x="150" y="20" width="84" height="34" rx="8"/>
  <text class="sch-label sch-small" x="192" y="42" text-anchor="middle">🛒 Coop Store</text>
  <path class="sch-road" d="M70 62 V214 H232"/>
  <text class="sch-label sch-small sch-vertical" x="56" y="140" text-anchor="middle" transform="rotate(-90 56 140)">Bahnhofstrasse</text>
  <path class="sch-route" d="M86 64 V206 H250 C262 206 270 200 278 196 L300 182 V150"/>
  <rect class="sch-block" x="96" y="150" width="82" height="40" rx="8"/>
  <text class="sch-label sch-small" x="137" y="168" text-anchor="middle">⛪ St. Mauritius</text>
  <text class="sch-label sch-small sch-muted" x="137" y="183" text-anchor="middle">Kirchplatz</text>
  <path class="sch-bridge" d="M240 214 H292"/>
  <text class="sch-label sch-small" x="210" y="236" text-anchor="middle">Kirchbrücke</text>
  <text class="sch-label sch-small" x="210" y="252" text-anchor="middle">📸 Matterhorn View</text>
  <text class="sch-label sch-small sch-muted" x="210" y="268" text-anchor="middle">+ e-Bus Stop</text>
  <rect class="sch-block sch-block-accent" x="278" y="96" width="70" height="50" rx="8"/>
  <text class="sch-label sch-label-strong" x="313" y="117" text-anchor="middle">🏡 Haus</text>
  <text class="sch-label sch-label-strong" x="313" y="133" text-anchor="middle">Olympia</text>
  <circle class="sch-pin sch-pin-end" cx="300" cy="150" r="7"/>
  <circle class="sch-pin sch-pin-start" cx="86" cy="64" r="6"/>
  <text class="sch-label sch-small" x="313" y="86" text-anchor="middle">Luchernstrasse 6</text>
</svg>`, 'Straight down Bahnhofstrasse, past the church, over the Kirchbrücke, then bear right onto Luchernstrasse.');
}

export const SCHEMATICS = { 'cornavin-hotel': cornavinHotel, 'visp-transfer': vispTransfer, 'zermatt-home': zermattHome };

export function schematic(id) {
  return SCHEMATICS[id] ? SCHEMATICS[id]() : '';
}

/** Five-node GVA walkthrough diagram with the active step called out. */
export function gvaDiagram(steps, active) {
  const n = steps.length;
  const xs = steps.map((_, i) => 24 + (i * (312 / (n - 1))));
  const cur = steps[active];
  const nodes = steps.map((s, i) => `
    <g class="gva-node ${i === active ? 'is-active' : ''} ${i < active ? 'is-done' : ''}">
      <circle cx="${xs[i]}" cy="34" r="${i === active ? 17 : 13}"/>
      <text x="${xs[i]}" y="39" text-anchor="middle">${i + 1}</text>
    </g>`).join('');
  return raw(`<svg class="gva-diagram" viewBox="0 0 360 132" role="img" aria-label="Step ${active + 1} of ${n}: ${cur.svgTitle}. ${cur.svgLine1}. ${cur.svgLine2}.">
    <rect class="sch-bg" width="360" height="132" rx="12"/>
    <path class="gva-track" d="M24 34 H336"/>
    <path class="gva-track-done" d="M24 34 H${xs[active]}"/>
    ${nodes}
    <rect class="gva-callout" x="16" y="62" width="328" height="58" rx="10"/>
    <text class="sch-label sch-label-strong" x="180" y="84" text-anchor="middle">${cur.svgTitle.replace(/&/g, '&amp;')}</text>
    <text class="sch-label sch-small" x="180" y="104" text-anchor="middle">${cur.svgLine1.replace(/&/g, '&amp;')} · ${cur.svgLine2.replace(/&/g, '&amp;')}</text>
  </svg>`);
}
