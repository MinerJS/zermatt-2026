/**
 * TIMELINE — the trip as machine-readable, time-zoned events
 * ---------------------------------------------------------------------------
 * Powers the live "Now & Next" dashboard, countdowns and step status chips.
 * Every time, platform, train number and code below comes from trip.js;
 * each event links back to its itinerary step (`stepId`) and booking.
 *
 * Times are wall-clock in the zone where they happen (as printed on tickets):
 *   UK  = Europe/London  (GMT in December)
 *   CH  = Europe/Zurich  (CET, GMT+1 in December)
 *
 * `live` marks trains we can track on the SBB open-data API on the day
 * (`number` is the operational train number, e.g. IR1817 → '1817').
 */

export const UK = 'Europe/London';
export const CH = 'Europe/Zurich';

export const EVENTS = [
  // ── Day 1 · Wed 16 Dec ────────────────────────────────────────────────
  {
    id: 'e-d1-parking', dayId: 'day1', kind: 'drive',
    start: ['2026-12-16', '08:15', UK], end: ['2026-12-16', '08:40', UK],
    title: 'Purple Parking drop-off',
    detail: 'Arrival lane → keys at Reception → keep the physical ticket',
    stepId: 'd1s1', bookingId: 'purple-parking', place: { place: 'purple-parking', mode: 'driving' },
    codes: [['Car Park Ref', 'LLVHDX'], ['Booking No.', '1435011183']],
  },
  {
    id: 'e-d1-shuttle', dayId: 'day1', kind: 'bus',
    start: ['2026-12-16', '08:40', UK], end: ['2026-12-16', '08:50', UK],
    title: 'Shuttle → Gatwick South Terminal',
    detail: 'Every 20 min (:00, :20, :40) · ~10 min ride',
    stepId: 'd1s1', bookingId: 'purple-parking',
  },
  {
    id: 'e-d1-lgw', dayId: 'day1', kind: 'airport',
    start: ['2026-12-16', '08:50', UK], end: ['2026-12-16', '10:15', UK],
    title: 'Gatwick South Terminal — security & gate',
    detail: 'BA 2552 departs 10:15 · hand baggage included',
    stepId: 'd1s2', bookingId: 'ba-flights', codes: [['BA Outbound Conf', 'ZLQ7BV']],
  },
  {
    id: 'e-d1-flight', dayId: 'day1', kind: 'flight', milestone: true,
    start: ['2026-12-16', '10:15', UK], end: ['2026-12-16', '13:00', CH],
    title: 'BA 2552 · London Gatwick → Geneva',
    detail: '10:15 LGW South → 13:00 GVA Terminal 1 (CET +1h)',
    stepId: 'd1s2', bookingId: 'ba-flights', codes: [['BA Outbound Conf', 'ZLQ7BV']],
  },
  {
    id: 'e-d1-gva', dayId: 'day1', kind: 'walk',
    start: ['2026-12-16', '13:00', CH], end: ['2026-12-16', '13:45', CH],
    title: 'GVA → EES border → train station',
    detail: 'Allow 15–35 min for EES · follow “Train / CFF / Gare” signs indoors',
    stepId: 'd1s3', place: { pin: 'pin-gva-rail', mode: 'walking' },
  },
  {
    id: 'e-d1-train', dayId: 'day1', kind: 'train',
    start: ['2026-12-16', '13:45', CH], end: ['2026-12-16', '13:52', CH],
    title: 'Train GVA → Genève (Cornavin)',
    detail: 'Target 13:45 IR 15 (Pl. 1) · any train, 7 min · backups 13:55 / 14:14',
    stepId: 'd1s3', live: { station: 'gva' },
  },
  {
    id: 'e-d1-walk', dayId: 'day1', kind: 'walk',
    start: ['2026-12-16', '13:55', CH], end: ['2026-12-16', '14:10', CH],
    title: 'Walk to Auteuil Manotel (295 m)',
    detail: 'Place Cornavin / Rue de Lausanne exit · 4–6 min · drop bags at reception',
    stepId: 'd1s4', place: { pin: 'pin-geneva-hotel', mode: 'walking' },
  },
  {
    id: 'e-d1-lake', dayId: 'day1', kind: 'walk',
    start: ['2026-12-16', '14:15', CH], end: ['2026-12-16', '15:15', CH],
    title: 'Lake pier, Jet d’Eau & Mouettes water taxi',
    detail: 'Drop bags at hotel · Bains des Pâquis before 16:00 Jet d’Eau shutoff · free M2/M3 water taxi across harbour',
    stepId: 'd1s5', place: { pin: 'pin-bains-paquis', mode: 'walking' },
    ideas: ['pin-bains-paquis', 'pin-mouettes'],
  },
  {
    id: 'e-d1-checkin', dayId: 'day1', kind: 'stay',
    start: ['2026-12-16', '15:00', CH], end: ['2026-12-16', '15:15', CH],
    title: 'Check-in opens · Auteuil Manotel',
    detail: '33, rue de Lausanne · Booking 5671632078159584274 (check in anytime after 15:00)',
    stepId: 'd1s4', bookingId: 'auteuil-manotel', codes: [['Booking Ref', '5671632078159584274']],
  },
  {
    id: 'e-d1-oldtown', dayId: 'day1', kind: 'walk',
    start: ['2026-12-16', '15:15', CH], end: ['2026-12-16', '17:15', CH],
    title: 'Old Town, Cathedral towers & patisserie / chocolate trail',
    detail: 'Cathedral North Tower last entry 16:30 (CHF 7) · Guillaume Bichet · Auer · Du Rhône · Arn · Escalade marmites',
    stepId: 'd1s6', place: { pin: 'pin-geneva-oldtown', mode: 'walking' },
    ideas: ['pin-geneva-oldtown', 'pin-dine-bichet', 'pin-dine-auer', 'pin-dine-du-rhone', 'pin-dine-bonbonniere', 'pin-dine-arn'],
  },
  {
    id: 'e-d1-market', dayId: 'day1', kind: 'free',
    start: ['2026-12-16', '17:30', CH], end: ['2026-12-16', '21:00', CH],
    title: 'Noël au Quai Christmas Market & Geneva dinner',
    detail: 'Open Wed 12:00–21:00 on Quai du Mont-Blanc (only chance!) · lakeside fondue CHF 27 or budget eats nearby',
    stepId: 'd1s7', place: { pin: 'pin-noel-au-quai', mode: 'walking' },
    ideas: ['pin-noel-au-quai', 'pin-bains-paquis', 'pin-dine-chez-ma-cousine', 'pin-dine-saviese', 'pin-dine-cafe-du-soleil', 'pin-dine-beyrouth'],
  },

  // ── Day 2 · Thu 17 Dec ────────────────────────────────────────────────
  {
    id: 'e-d2-morning', dayId: 'day2', kind: 'walk',
    start: ['2026-12-17', '08:15', CH], end: ['2026-12-17', '10:25', CH],
    title: 'Sawerdō croissants & Perle du Lac walk (or Broken Chair)',
    detail: '7 min walk to Sawerdō bakery · lakeside walk north for Mont-Blanc views · back by 10:30 to check out',
    stepId: 'd2s0', place: { pin: 'pin-dine-sawerdo', mode: 'walking' },
    ideas: ['pin-dine-sawerdo', 'pin-parc-mon-repos', 'pin-broken-chair', 'pin-dine-canonica'],
  },
  {
    id: 'e-d2-checkout', dayId: 'day2', kind: 'walk',
    start: ['2026-12-17', '10:35', CH], end: ['2026-12-17', '10:55', CH],
    title: 'Check out → Genève (Cornavin) Pl. 5',
    detail: 'Grab coffee & snacks at Coop / Migros inside Cornavin',
    stepId: 'd2s1', place: { pin: 'pin-cornavin-tram', mode: 'walking' },
  },
  {
    id: 'e-d2-ir90', dayId: 'day2', kind: 'train', milestone: true,
    start: ['2026-12-17', '11:05', CH], end: ['2026-12-17', '13:23', CH],
    title: 'IR 90 (IR1817) · Genève → Visp',
    detail: 'Pl. 5 → Visp Pl. 5 · 2nd Class · sit right for Lake Geneva',
    stepId: 'd2s2', bookingId: 'sbb-outbound', platform: '5',
    live: { station: 'geneva', number: '1817' },
    codes: [['SBB Order', '151581331860']],
  },
  {
    id: 'e-d2-visp', dayId: 'day2', kind: 'transfer',
    start: ['2026-12-17', '13:23', CH], end: ['2026-12-17', '13:36', CH],
    title: 'Visp transfer · Pl. 5 → Pl. 3',
    detail: '13 min · down into the underpass, up to Pl. 3 (red & white train)',
    stepId: 'd2s3', place: { pin: 'pin-corridor-visp', mode: 'walking' },
  },
  {
    id: 'e-d2-r42', dayId: 'day2', kind: 'train',
    start: ['2026-12-17', '13:36', CH], end: ['2026-12-17', '14:47', CH],
    title: 'R 42 (R339) · Visp → Zermatt',
    detail: 'Pl. 3 → Zermatt Pl. 5 · sit right for the first Matterhorn glimpse',
    stepId: 'd2s4', bookingId: 'sbb-outbound', platform: '3',
    live: { station: 'visp', number: '339' },
    codes: [['SBB Order', '151581331860']],
  },
  {
    id: 'e-d2-final', dayId: 'day2', kind: 'walk',
    start: ['2026-12-17', '14:47', CH], end: ['2026-12-17', '15:00', CH],
    title: 'Final mile → Haus Olympia',
    detail: 'Walk 10–12 min · e-Bus to Kirchbrücke · or electric taxi',
    stepId: 'd2s5', place: { pin: 'pin-haus-olympia', mode: 'walking' },
  },
  {
    id: 'e-d2-checkin', dayId: 'day2', kind: 'stay',
    start: ['2026-12-17', '15:00', CH], end: ['2026-12-17', '15:15', CH],
    title: 'Check-in · Haus Olympia (3rd Fl, Apt 15)',
    detail: 'Luchernstrasse 6 (behind #4) · Key safe 2015 · Night door 19573 ok',
    stepId: 'd2s5', bookingId: 'home-zermatt',
    codes: [['Key Safe (Apt 15)', '2015'], ['Night Door (22–06)', '19573 ok'], ['Airbnb Code', 'HMA98FPP3T']],
    quick: ['zermatt_lockbox', 'zermatt_door', 'zermatt_wifi'],
  },
  {
    id: 'e-d2-free', dayId: 'day2', kind: 'walk',
    start: ['2026-12-17', '15:30', CH], end: ['2026-12-17', '22:00', CH],
    title: 'Dusk at Kirchbrücke, Hinterdorf & first evening in Zermatt',
    detail: 'Matterhorn alpenglow ~16:20–16:50 · Hinterdorf barns · Zermatlantis open until 18:00 · fondue or casual dinner',
    stepId: 'd2s6', place: { pin: 'pin-kirchbrucke-bus', mode: 'walking' },
    ideas: ['pin-kirchbrucke-bus', 'pin-st-mauritius', 'pin-zermatlantis', 'pin-dine-dupont', 'pin-dine-whymper', 'pin-dine-grampis', 'pin-dine-north-wall', 'pin-coop-zermatt'],
  },

  // ── Day 3 · Fri 18 Dec (free day; your picks are added dynamically) ──
  {
    id: 'e-d3-free', dayId: 'day3', kind: 'free', background: true,
    start: ['2026-12-18', '07:30', CH], end: ['2026-12-18', '22:30', CH],
    title: 'Full day in car-free Zermatt (walking & budget options)',
    detail: 'Sunnegga CHF 17 single up + Findeln walk · Furi CHF 12 up · Free Blatten / Zum See / Zmutt trails',
    ideas: ['pin-kirchbrucke-bus', 'pin-sunnegga-base', 'pin-furi', 'pin-blatten-zumsee', 'pin-zmutt', 'pin-dine-whymper', 'pin-dine-grampis', 'pin-dine-takeit-doner'],
  },

  // ── Day 4 · Sat 19 Dec ────────────────────────────────────────────────
  {
    id: 'e-d4-sunrise', dayId: 'day4', kind: 'walk',
    start: ['2026-12-19', '07:45', CH], end: ['2026-12-19', '09:45', CH],
    title: 'Final sunrise at Kirchbrücke & bakery breakfast',
    detail: 'Alpenglow ~08:00–08:25 · Fuchs or Biner pastries before 10:00 checkout',
    stepId: 'd4s0', place: { pin: 'pin-kirchbrucke-bus', mode: 'walking' },
    ideas: ['pin-kirchbrucke-bus', 'pin-dine-fuchs', 'pin-dine-biner'],
  },
  {
    id: 'e-d4-checkout', dayId: 'day4', kind: 'walk',
    start: ['2026-12-19', '10:00', CH], end: ['2026-12-19', '10:15', CH],
    title: 'Check out → Zermatt Bahnhof lockers',
    detail: 'Checkout 10:00 · return key (2015) · CHF 16 tax if cash · free cellar storage or station lockers',
    stepId: 'd4s1', place: { pin: 'pin-zermatt-bahnhof', mode: 'walking' },
  },
  {
    id: 'e-d4-free', dayId: 'day4', kind: 'free',
    start: ['2026-12-19', '10:15', CH], end: ['2026-12-19', '12:15', CH],
    title: 'Hands-free time in Zermatt',
    detail: '~2 hours for brunch, coffee & last views · retrieve bags by 12:15',
    stepId: 'd4s1', ideas: ['pin-dine-petit-royal', 'pin-dine-fuchs', 'pin-dine-biner', 'pin-dine-takeit-doner', 'pin-st-mauritius'],
  },
  {
    id: 'e-d4-bags', dayId: 'day4', kind: 'task',
    start: ['2026-12-19', '12:15', CH], end: ['2026-12-19', '12:33', CH],
    title: 'Collect bags → Platform 5',
    detail: 'Locker QR receipt ready · R 41 departs 12:33',
    stepId: 'd4s1',
  },
  {
    id: 'e-d4-r41', dayId: 'day4', kind: 'train', milestone: true,
    start: ['2026-12-19', '12:33', CH], end: ['2026-12-19', '13:45', CH],
    title: 'R 41 (R242) · Zermatt → Visp',
    detail: 'Pl. 5 → Visp Pl. 3 · 2nd Class · passports + QR codes',
    stepId: 'd4s2', bookingId: 'sbb-return', platform: '5',
    live: { station: 'zermatt', number: '242' },
    codes: [['SBB Return Order', '151581332353']],
  },
  {
    id: 'e-d4-visp', dayId: 'day4', kind: 'transfer',
    start: ['2026-12-19', '13:45', CH], end: ['2026-12-19', '14:09', CH],
    title: 'Visp transfer · Pl. 3 → Pl. 5',
    detail: '24 min · coffee in the underpass · up to Pl. 5 by 14:00',
    stepId: 'd4s3', place: { pin: 'pin-corridor-visp', mode: 'walking' },
  },
  {
    id: 'e-d4-ir95', dayId: 'day4', kind: 'train',
    start: ['2026-12-19', '14:09', CH], end: ['2026-12-19', '16:45', CH],
    title: 'IR 95 (IR1722) · Visp → Genève-Aéroport',
    detail: 'Pl. 5 → GVA Pl. 3 · stay on past Genève (Cornavin)!',
    stepId: 'd4s4', bookingId: 'sbb-return', platform: '5',
    live: { station: 'visp', number: '1722' },
    codes: [['SBB Return Order', '151581332353']],
  },
  {
    id: 'e-d4-airport', dayId: 'day4', kind: 'airport',
    start: ['2026-12-19', '16:45', CH], end: ['2026-12-19', '18:30', CH],
    title: 'GVA Terminal 1 → security & EES',
    detail: 'Main Terminal 1 (Swiss Sector) · Level 1 Departures',
    stepId: 'd4s5', bookingId: 'ba-flights', place: { pin: 'pin-gva-t1', mode: 'walking' },
    codes: [['BA Return Conf', 'ZLMWCL']],
  },
  {
    id: 'e-d4-flight', dayId: 'day4', kind: 'flight', milestone: true,
    start: ['2026-12-19', '18:30', CH], end: ['2026-12-19', '19:10', UK],
    title: 'BA 2559 · Geneva → London Gatwick',
    detail: '18:30 GVA T1 → 19:10 LGW South (GMT)',
    stepId: 'd4s5', bookingId: 'ba-flights', codes: [['BA Return Conf', 'ZLMWCL']],
  },
  {
    id: 'e-d4-parking', dayId: 'day4', kind: 'bus',
    start: ['2026-12-19', '19:35', UK], end: ['2026-12-19', '20:15', UK],
    title: 'Shuttle (Stop 7/8) → Purple Parking → home',
    detail: 'Show your check-in ticket · ~20:00 pickup (booked 22:30)',
    stepId: 'd4s6', bookingId: 'purple-parking', phone: '01293842901',
  },
];

/** Where you're staying — shown as context when nothing else is scheduled. */
export const STAYS = [
  {
    bookingId: 'auteuil-manotel', pin: 'pin-geneva-hotel', label: 'Auteuil Manotel, Geneva',
    start: ['2026-12-16', '14:10', CH], end: ['2026-12-17', '10:35', CH],
  },
  {
    bookingId: 'home-zermatt', pin: 'pin-haus-olympia', label: 'Home in Zermatt (Haus Olympia)',
    start: ['2026-12-17', '15:00', CH], end: ['2026-12-19', '10:00', CH],
  },
];

/** Due dates for the pre-trip checklist, taken from each item's own wording. */
export const CHECKLIST_DUE = {
  c1: { date: '2026-12-15', label: 'Before you fly' },
  c2: { date: '2026-12-13', label: '~Sun 13 Dec · chase by Mon 14 Dec' },
  c3: { date: '2026-12-15', label: '~Tue 15 Dec' },
  c4: { date: '2026-12-15', label: 'Before you fly' },
  c5: { date: '2026-12-15', label: 'Before you fly' },
  c6: { date: '2026-12-15', label: 'Before you fly' },
  c7: { date: '2026-12-15', label: 'Before you fly' },
  c8: { date: '2026-12-16', label: 'Travel day' },
};

/** Parse "07:45 – 09:30" style labels into start/end clock strings. */
export function parseWindow(label) {
  const m = String(label || '').match(/(\d{1,2}:\d{2})\s*[–-]\s*(\d{1,2}:\d{2})/);
  return m ? { start: m[1].padStart(5, '0'), end: m[2].padStart(5, '0') } : null;
}
