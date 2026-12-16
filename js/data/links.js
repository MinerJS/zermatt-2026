/**
 * LINKS — external deep links + navigation URL builders
 * ---------------------------------------------------------------------------
 * Every URL below was checked (HTTP 200) on 12 Dec 2026.
 *
 * LINK_FIXES rewrites links inside trip.js that have since moved, so the
 * original data stays verbatim while every button in the UI still works.
 */

/** Exact-match replacements for outdated URLs found in the original data. */
export const LINK_FIXES = {
  // Gatwick reorganised its site — roadworks now live on the driving page.
  'https://www.gatwickairport.com/to-and-from/driving/roadworks/':
    'https://www.gatwickairport.com/transport-options/driving.html',
  // Geneva Tourism moved the free Geneva Transport Card page.
  'https://www.geneve.com/en/plan-a-trip/getting-around/geneva-transport-card':
    'https://www.geneve.com/en/plan-stay/getting-around/free-geneva-transport-card',
  // The Matterhorn App page moved to Zermatt Tourism.
  'https://www.matterhornparadise.ch/en/information/matterhorn-app':
    'https://zermatt.swiss/en/matterhorn-app',
};

/**
 * Return a working URL for any link from the trip data.
 * Zomato closed outside India/UAE (its links now land on a "goodbye" page),
 * so restaurant review links fall back to a Google search for the same query.
 */
export function fixUrl(url) {
  if (!url) return url;
  if (LINK_FIXES[url]) return LINK_FIXES[url];
  const zomato = url.match(/^https:\/\/www\.zomato\.com\/search\?q=(.+)$/);
  if (zomato) return `https://www.google.com/search?q=${zomato[1]}`;
  return url;
}

/** Official station IDs (SBB / transport.opendata.ch). */
export const STATIONS = {
  geneva: { id: '8501008', name: 'Genève', label: 'Genève (Cornavin)' },
  gva: { id: '8501026', name: 'Genève-Aéroport', label: 'Genève-Aéroport' },
  visp: { id: '8501605', name: 'Visp', label: 'Visp' },
  zermatt: { id: '8501689', name: 'Zermatt', label: 'Zermatt' },
  taesch: { id: '8501688', name: 'Täsch', label: 'Täsch (shuttle)' },
  kirchbruecke: { id: '8594559', name: 'Zermatt, Kirchbrücke', label: 'Kirchbrücke e-Bus' },
  zermattBusBhf: { id: '8594556', name: 'Zermatt, Bahnhof', label: 'Bahnhof e-Bus' },
};

/**
 * SBB timetable deep link, pre-filled with from/to and (optionally) date/time.
 * Format checked against sbb.ch in December 2026: stops=<name>_I<id>~<name>_I<id>&day=YYYY-MM-DD&time=HH_MM
 * (sbb.ch also still redirects the old ?von=…&nach=… links in the trip data to this format).
 */
export function sbbUrl(fromKey, toKey, date, time) {
  const stop = (s) => `${encodeURIComponent(s.name)}_I${s.id}`;
  let url = `https://www.sbb.ch/en?stops=${stop(STATIONS[fromKey])}~${stop(STATIONS[toKey])}`;
  if (date) url += `&day=${date}`;
  if (time) url += `&time=${time.replace(':', '_')}&moment=dep`;
  return url;
}

const MODE_APPLE = { walking: 'w', transit: 'r', driving: 'd' };

/** Google Maps directions from the user's current location (or `origin`). */
export function googleDirections(destination, mode = 'walking', origin) {
  let url = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}&travelmode=${mode}`;
  if (origin) url += `&origin=${encodeURIComponent(origin)}`;
  return url;
}

/** Apple Maps directions from the user's current location (or `origin`). */
export function appleDirections(destination, mode = 'walking', origin) {
  let url = `https://maps.apple.com/?daddr=${encodeURIComponent(destination)}&dirflg=${MODE_APPLE[mode] || 'w'}`;
  if (origin) url += `&saddr=${encodeURIComponent(origin)}`;
  return url;
}

/** Best navigation query for a map pin: stays use the bare address. */
export function pinNavQuery(pin) {
  if (!pin) return '';
  const addr = (pin.address || '').replace(/\s*\(.*?\)\s*/g, ' ').split('→')[0].trim();
  if (pin.kind === 'booking') return addr || pin.title;
  const name = pin.title.split('(')[0].trim();
  return addr ? `${name}, ${addr}` : name;
}

/** Places that steps point at but that are not map pins in trip.js. */
export const EXTRA_PLACES = {
  'purple-parking': {
    title: 'Purple Parking Gatwick',
    nav: 'Purple Parking Gatwick, Charlwood Road, Lowfield Heath, Crawley, West Sussex, RH11 0QB',
    mode: 'driving',
  },
};

/** Which place each itinerary step / suggestion navigates to. */
export const STEP_PLACES = {
  d1s1: { place: 'purple-parking', mode: 'driving' },
  d1s3: { pin: 'pin-gva-rail', mode: 'walking' },
  d1s4: { pin: 'pin-geneva-hotel', mode: 'walking' },
  d1s5: { pin: 'pin-bains-paquis', mode: 'walking' },
  d1s6: { pin: 'pin-geneva-oldtown', mode: 'walking' },
  d1s7: { pin: 'pin-noel-au-quai', mode: 'walking' },
  d2s0: { pin: 'pin-dine-sawerdo', mode: 'walking' },
  d2s1: { pin: 'pin-cornavin-tram', mode: 'walking' },
  d2s3: { pin: 'pin-corridor-visp', mode: 'walking' },
  d2s5: { pin: 'pin-haus-olympia', mode: 'walking' },
  d2s6: { pin: 'pin-kirchbrucke-bus', mode: 'walking' },
  d4s0: { pin: 'pin-kirchbrucke-bus', mode: 'walking' },
  d4s1: { pin: 'pin-zermatt-bahnhof', mode: 'walking' },
  d4s3: { pin: 'pin-corridor-visp', mode: 'walking' },
  d4s5: { pin: 'pin-gva-t1', mode: 'walking' },
  // Day 1 Geneva dinner picks
  'sug-gva-bains-fondue': { pin: 'pin-bains-paquis', mode: 'walking' },
  'sug-gva-ma-cousine': { pin: 'pin-dine-chez-ma-cousine', mode: 'walking' },
  'sug-gva-saviese': { pin: 'pin-dine-saviese', mode: 'walking' },
  'sug-gva-soleil': { pin: 'pin-dine-cafe-du-soleil', mode: 'transit' },
  'sug-gva-beyrouth': { pin: 'pin-dine-beyrouth', mode: 'walking' },
  // Day 2 Zermatt dinner picks
  'sug-d2-whymper': { pin: 'pin-dine-whymper', mode: 'walking' },
  'sug-d2-casual': { pin: 'pin-dine-grampis', mode: 'walking' },
  'sug-d2-coop': { pin: 'pin-coop-zermatt', mode: 'walking' },
  // Day 3 Zermatt budget walking & food picks
  'sug-sunrise': { pin: 'pin-kirchbrucke-bus', mode: 'walking' },
  'sug-sunnegga': { pin: 'pin-sunnegga-base', mode: 'walking' },
  'sug-furi-forest': { pin: 'pin-matterhorn-express', mode: 'walking' },
  'sug-blatten-zumsee': { pin: 'pin-blatten-zumsee', mode: 'walking' },
  'sug-zmutt': { pin: 'pin-zmutt', mode: 'walking' },
  'sug-hinterdorf': { pin: 'pin-st-mauritius', mode: 'walking' },
  'sug-lunch-cheap': { pin: 'pin-dine-takeit-doner', mode: 'walking' },
  'sug-fondue': { pin: 'pin-dine-whymper', mode: 'walking' },
  'sug-casual-dinner': { pin: 'pin-dine-grampis', mode: 'walking' },
};

/** Live webcams for checking cloud before going up. */
export const WEBCAM_LINKS = [
  { label: 'Zermatt webcams', sub: 'Official Zermatt Tourism — village & peaks', url: 'https://zermatt.swiss/en/info/webcams' },
  { label: 'Matterhorn Paradise webcams', sub: 'Glacier Paradise, Trockener Steg & more', url: 'https://www.matterhornparadise.ch/en/information/webcams' },
  { label: 'Gornergrat 360° live panorama', sub: 'Roundshot camera at 3,089 m', url: 'https://gornergrat.roundshot.com/' },
  { label: 'Gornergrat webcams', sub: 'Gornergrat Bahn', url: 'https://www.gornergrat.ch/en/stories/webcam' },
];

/** Official lift / piste / trail / conditions pages. */
export const STATUS_LINKS = [
  { label: 'Lifts & pistes — live status', sub: 'Matterhorn ski paradise (Zermatt Bergbahnen)', url: 'https://www.matterhornparadise.ch/en/information/lifts-and-pistes' },
  { label: 'Lifts, pistes & trails', sub: 'Zermatt Tourism overview', url: 'https://zermatt.swiss/en/info/lifts-pistes' },
  { label: 'Snow report', sub: 'Snow depth & conditions', url: 'https://www.matterhornparadise.ch/en/information/snow-report' },
  { label: 'Weather & wind on the mountain', sub: 'Lift operator forecast', url: 'https://www.matterhornparadise.ch/en/information/weather-and-wind' },
  { label: 'Gornergrat Bahn timetable', sub: 'Cogwheel departures', url: 'https://www.gornergrat.ch/en/pages/timetable-gornergrat-bahn' },
  { label: 'Gornergrat Bahn prices', sub: 'Current fares', url: 'https://www.gornergrat.ch/en/pages/prices-gornergrat-bahn' },
  { label: 'Piste map', sub: 'Matterhorn ski paradise', url: 'https://www.matterhornparadise.ch/en/experience/skiing/piste-map' },
  { label: 'Avalanche bulletin', sub: 'SLF — before any winter walk', url: 'https://www.slf.ch/en/avalanche-bulletin-and-snow-situation/' },
  { label: 'MeteoSwiss', sub: 'National weather service & warnings', url: 'https://www.meteoswiss.admin.ch/' },
];

/** Transport deep links. */
export const TRANSPORT_LINKS = {
  sbbHome: 'https://www.sbb.ch/en',
  sbbApp: 'https://www.sbb.ch/en/travel-information/apps/sbb-mobile.html',
  ebus: 'https://gemeinde.zermatt.ch/mobilitaet-und-verkehr/e-bus',
  matterhornApp: 'https://zermatt.swiss/en/matterhorn-app',
  matterhornAppIos: 'https://apps.apple.com/app/matterhorn-app/id1440571628',
  matterhornAppAndroid: 'https://play.google.com/store/apps/details?id=com.bonfire.matterhorn',
  taeschShuttle: 'https://www.matterhorngotthardbahn.ch/en/stories/parking-matterhorn-terminal-taesch',
  taeschParking: 'https://zermatt.swiss/en/plan-book/arrival/car-parks-taesch',
  taxis: 'https://zermatt.swiss/en/plan-book/arrival/taxis',
  genevaCard: 'https://www.geneve.com/en/plan-stay/getting-around/free-geneva-transport-card',
  gatwickDriving: 'https://www.gatwickairport.com/transport-options/driving.html',
};

/** Booking management / ticket apps. */
export const MANAGE_LINKS = [
  { label: 'SBB Mobile — your e-tickets', sub: 'Both Supersaver orders & QR codes', url: 'https://www.sbb.ch/en/travel-information/apps/sbb-mobile.html' },
  { label: 'British Airways — Manage booking', sub: 'BA 2552 · BA 2559 boarding passes', url: 'https://www.britishairways.com/travel/managebooking/public/en_gb' },
  { label: 'Airbnb — Trips', sub: 'Haus Olympia · message Sabi & Esther', url: 'https://www.airbnb.com/trips' },
  { label: 'Booking.com — My reservations', sub: 'Auteuil Manotel', url: 'https://secure.booking.com/myreservations.html' },
  { label: 'Expedia — Trips', sub: 'Flight booking 73578020775295', url: 'https://www.expedia.co.uk/trips' },
  { label: 'Purple Parking', sub: 'Gatwick car park', url: 'https://www.purpleparking.com/' },
];

/**
 * Explicit international formats for every phone number in the trip data, so
 * calls connect from a UK SIM roaming in Switzerland (and vice-versa).
 * Swiss short codes (112, 117, 118, 144, 145, 1414…) pass through unchanged.
 */
export const INTL_PHONES = {
  '01293842901': '+441293842901', // Purple Parking Gatwick (UK)
  '02036840237': '+442036840237', // Expedia support (UK)
  '+41225442222': '+41225442222', // Auteuil Manotel (CH)
};

export function intlTel(number) {
  const digits = String(number).replace(/[^\d+]/g, '');
  return `tel:${INTL_PHONES[digits] || digits}`;
}
