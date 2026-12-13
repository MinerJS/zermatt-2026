/**
 * EXTRAS — trip facts that lived inside the original app's components/utils
 * ---------------------------------------------------------------------------
 * Ported verbatim from the previous React app so nothing is lost:
 *   - GvaWalkthrough.tsx  → GVA_STEPS, EES_EXIT_PRESETS, GVA_TICKET_OPTIONS
 *   - utils/transit.ts    → GVA_VERIFIED_TRAINS, SWISS_BUS_LINE_GUIDES
 *   - utils/budget.ts     → ZERMATT_LOCKER_OPTIONS, SWISS_EXPENSE_PRESETS,
 *                           EXPENSE_CATEGORY_META, PASS_PRICING
 *   - utils/bookings.ts   → BOOKING_CHECKLIST_LINKS, BOOKING_QUICK_SLOTS
 *   - TransitRoutePanel   → QUICK_HOPS (per-day one-tap directions)
 *   - SchematicMaps.tsx   → labels re-drawn in views/schematics.js
 */

/** Five-step indoor walk: GVA Terminal 1 arrivals → underground rail station. */
export const GVA_STEPS = [
  {
    pill: '1. Border & Exit',
    svgTitle: 'Border & EES',
    svgLine1: 'Passport scan',
    svgLine2: 'Exit customs',
    title: 'Step 1 · Clear Border Control (Schengen EES) & Exit Baggage Hall',
    body: 'After landing on BA 2552 at Terminal 1, follow Arrivals signs to passport control. UK travellers pass through the Schengen EES biometric check (fingerprints & facial scan). With hand luggage only, walk straight through the Green Customs Channel into the public Arrivals Hall.',
  },
  {
    pill: '2. Arrivals Hall',
    svgTitle: 'Arrivals (Lvl 0)',
    svgLine1: 'Skip old free',
    svgLine2: 'machine (gone)',
    title: 'Step 2 · Arrivals Hall (Level 0) — Skip the Old Ticket Machine Myth',
    body: 'Once through the sliding doors into the main Arrivals hall, do not waste time looking for the old free 80-minute ticket machine in baggage claim — Geneva Airport permanently removed it in 2022.',
  },
  {
    pill: '3. Follow Train Signs',
    svgTitle: 'Train / CFF 🚆',
    svgLine1: 'Walk straight',
    svgLine2: '2–5 min indoors',
    title: 'Step 3 · Follow Overhead "Train / CFF / Gare" Signs (2–5 min Indoors)',
    body: 'Stay completely indoors. Look up for the dark railway pictogram and signs saying "Train / CFF" or "Gare". Walk straight across the central concourse into the adjoining railway station gallery — no streets to cross.',
  },
  {
    pill: '4. Ticket / Free Pass',
    svgTitle: 'Card or CHF 3',
    svgLine1: 'Hotel digital pass',
    svgLine2: 'or Zone 10 ticket',
    title: 'Step 4 · Confirm Your Digital Hotel Pass OR Buy Zone 10 Ticket',
    body: 'Have your free digital Geneva Transport Card (emailed by Auteuil Manotel ~3 days before) open on both phones. If you don’t have it yet, buy 2 × Unireso Zone 10 Single Tickets (2nd Class, CHF 3.00 each) at the station machines or on SBB Mobile before going down to the train.',
  },
  {
    pill: '5. Down to Platform',
    svgTitle: 'Platforms 1–4',
    svgLine1: 'Escalator DOWN',
    svgLine2: 'ANY train → 7m',
    title: 'Step 5 · Take Escalators/Lifts DOWN & Board ANY Train (7 min)',
    body: 'Take the escalators or lifts down to Platforms 1–4. Every single train departing Genève-Aéroport stops first at Genève (Gare Cornavin) in exactly 7 minutes — check the next departure board, board a 2nd Class (2) carriage, and hop off at the very first stop!',
  },
];

export const GVA_DIAGRAM_CAPTION =
  'Every train from Genève-Aéroport stops first at Genève (Cornavin) — 7 min non-stop!';

/** "When might we clear the EES border?" presets used by the train catcher. */
export const EES_EXIT_PRESETS = [
  { time: '13:15', label: '13:15 (Fast EES)' },
  { time: '13:35', label: '13:35 (Typical EES)' },
  { time: '13:50', label: '13:50 (Busy EES)' },
  { time: '14:08', label: '14:08 (Delayed)' },
];

/** Scheduled GVA → Genève (Cornavin) departures on Wed 16 Dec. */
export const GVA_VERIFIED_TRAINS = [
  { dep: '13:25', plat: 'Pl. 4', arr: '13:32', train: 'IC 1', fit: 'Only if passport control is very fast' },
  { dep: '13:45', plat: 'Pl. 1', arr: '13:52', train: 'IR 15', fit: '⭐ Most realistic target (7 min)', highlight: true },
  { dep: '13:55', plat: 'Pl. 2', arr: '14:02', train: 'IR 90', fit: 'Great backup (7 min)' },
  { dep: '14:14', plat: 'Pl. 2', arr: '14:21', train: 'IR 95', fit: 'If flight/border is delayed' },
  { dep: '14:25', plat: 'Pl. 4', arr: '14:32', train: 'IC 1', fit: 'Next departure (7 min)' },
];

/** Airport → city ticket choice (not yet booked). */
export const GVA_TICKET_OPTIONS = {
  heading: 'Ticket Option for GVA → Genève (Not Yet Booked):',
  free: {
    label: '🎁 Free Hotel Card (CHF 0)',
    title: 'Free Option Selected (CHF 0.00):',
    body: 'Activate Auteuil Manotel’s digital Geneva Transport Card (emailed ~Sun 13 Dec) on both phones before landing. Valid on the airport train, Tram 15, and all Geneva Zone 10 transport for your stay.',
    walkAndTicketMins: 4,
  },
  paid: {
    label: '🎟️ Buy Ticket (CHF 6 / 2 Adults)',
    title: 'Paid Option Selected (CHF 6.00 total / ~£5.46):',
    body: 'Buy 2 × Unireso Zone 10 Single Tickets (2nd Class, 60 min) at CHF 3.00 each via the SBB Mobile app or the airport station ticket machines before boarding. Covers the 7-min train + Tram 15 if needed.',
    walkAndTicketMins: 7,
  },
};

/** Zermatt Bahnhof automated lockers (24h). */
export const ZERMATT_LOCKER_OPTIONS = [
  { id: 'none', label: 'No Locker', costLocal: 0, description: 'Keep bags' },
  { id: 'small', label: 'Small', costLocal: 5, description: 'Daypacks' },
  { id: 'medium', label: 'Medium', costLocal: 7, description: '1 cabin bag' },
  { id: 'large', label: 'Large', costLocal: 9, description: '2 cabin bags' },
  { id: 'xl', label: 'XL', costLocal: 13, description: 'Bulky / ski' },
];

/** Local bus / tram / shuttle line guides. */
export const SWISS_BUS_LINE_GUIDES = [
  {
    id: 'zermatt-red',
    region: 'zermatt',
    lineName: 'Zermatt e-Bus · Red Line (Winkelmatten)',
    badgeVariant: 'red',
    hours: '07:00 – ~19:25 daily',
    frequency: 'Every 8–12 min (evenings ~30 min)',
    fare: 'Free (per host / winter ski-bus)',
    stops: [
      'Zermatt Bahnhof',
      'Spiss',
      'Brücke zum Steg',
      'Kirchbrücke',
      'Getwing-Brücke',
      'Kapelle Winkelmatten',
      'Matterhorn Express',
    ],
    tip: 'Closest stop to Haus Olympia is Kirchbrücke (~5 min walk).',
  },
  {
    id: 'zermatt-green',
    region: 'zermatt',
    lineName: 'Zermatt e-Bus · Green Line (Lifts)',
    badgeVariant: 'teal',
    hours: '07:06 – ~18:16 daily',
    frequency: 'Every 8–12 min',
    fare: 'Free (per host / winter ski-bus)',
    stops: [
      'Zermatt Bahnhof',
      'Getwing / Sunnegga Talstation',
      'Kirchbrücke',
      'Matterhorn Express',
    ],
    tip: 'Best line linking Bahnhofplatz, Sunnegga funicular, and Kirchbrücke.',
  },
  {
    id: 'geneva-tram15',
    region: 'geneva',
    lineName: 'Geneva TPG · Tram 15 (Cornavin ↔ Nations)',
    badgeVariant: 'blue',
    hours: '~05:00 – 00:30 daily',
    frequency: 'Every 5–8 min',
    fare: 'Free w/ Geneva Transport Card (or CHF 3.00 pp)',
    stops: [
      'Genève, Gare Cornavin',
      'Genève, Môle (Auteuil Manotel)',
      'Butini',
      'Place des Nations',
    ],
    tip: '1 stop from Gare Cornavin to Môle in rainy weather; 295 m flat walk otherwise.',
  },
  {
    id: 'geneva-oldtown',
    region: 'geneva',
    lineName: 'Geneva TPG · Tram 14/18 & Bus 1/25 (Cornavin ↔ Old Town)',
    badgeVariant: 'teal',
    hours: '~05:15 – 00:15 daily',
    frequency: 'Every 4–7 min',
    fare: 'Free w/ Geneva Transport Card (or CHF 3.00 pp)',
    stops: [
      'Genève, Gare Cornavin',
      'Quai du Mont-Blanc / Alpes',
      'Bel-Air (Old Town)',
      'Place de Neuve / St. Pierre',
    ],
    tip: 'Links Cornavin & Pâquis lakefront across Pont du Mont-Blanc to St. Pierre Cathedral.',
  },
  {
    id: 'lgw-shuttle',
    region: 'gatwick',
    lineName: 'Purple Parking 24/7 Gatwick Shuttle',
    badgeVariant: 'amber',
    hours: '24/7 continuous',
    frequency: 'Every 20 min (:00, :20, :40)',
    fare: 'Included w/ parking (keep check-in ticket)',
    stops: [
      'Purple Parking Reception (Charlwood Rd)',
      'Gatwick South Terminal (Return: Stop 7 or 8)',
    ],
    tip: 'Takes ~10 min each way; show physical check-in ticket to driver.',
  },
];

/** Expense categories (same four as the original budget tracker). */
export const EXPENSE_CATEGORY_META = {
  transport: { label: 'Transport', emoji: '🚆' },
  food: { label: 'Food & Dining', emoji: '🧀' },
  bookings: { label: 'Bookings & Stays', emoji: '🏨' },
  activities: { label: 'Activities', emoji: '🏔️' },
};

/** One-tap spend presets (CHF). */
export const SWISS_EXPENSE_PRESETS = [
  { id: 'preset-coffee', label: '🥐 Bakery & Coffee (CHF 14)', title: 'Bakery pastries & coffee (2)', amountLocal: 14, category: 'food' },
  { id: 'preset-coop', label: '🛒 Coop Train Snacks (CHF 18)', title: 'Coop snacks & drinks', amountLocal: 18, category: 'food' },
  { id: 'preset-fondue', label: '🧀 Fondue / Raclette (CHF 85)', title: 'Swiss cheese fondue dinner (2)', amountLocal: 85, category: 'food' },
  { id: 'preset-museum', label: '🏛️ Matterhorn Museum (CHF 24)', title: 'Matterhorn Museum Zermatlantis (2×)', amountLocal: 24, category: 'activities' },
  { id: 'preset-sunnegga', label: '🚡 Sunnegga Return (CHF 70)', title: 'Sunnegga funicular return (2×)', amountLocal: 70, category: 'activities' },
  { id: 'preset-gornergrat', label: '🏔️ Gornergrat Return (CHF 204)', title: 'Gornergrat cogwheel return (2×)', amountLocal: 204, category: 'activities' },
  { id: 'preset-taxi', label: '🚕 Zermatt e-Taxi (CHF 25)', title: 'Zermatt electric taxi', amountLocal: 25, category: 'transport' },
];

/**
 * Swiss pass comparison inputs (per person, CHF) from the original budget
 * engine. Mountain prices are the midpoints of the ranges in the trip data.
 */
export const PASS_PRICING = {
  halfFareCard: { pricePP: 120, label: 'Swiss Half Fare Card', note: '1 month · 50% off mountain lifts & most public transport' },
  travelPass4Day: { pricePP: 295, label: '4-Day Swiss Travel Pass (2nd Class)', note: 'Covers intercity rail, urban trams/buses & Matterhorn Museum; 50% off mountain lifts' },
  bookedRailCHF: 300.4, // SBB Supersaver orders: CHF 135.20 + CHF 165.20
  items: [
    { id: 'gornergrat', label: 'Gornergrat Cogwheel', fullPP: 102, halfPP: 51, stp: 'half', hint: '~CHF 102 pp full / ~CHF 51 Half Fare' },
    { id: 'sunnegga', label: 'Sunnegga Funicular', fullPP: 35, halfPP: 17.5, stp: 'half', hint: '~CHF 35 pp full / ~CHF 17.50 Half Fare' },
    { id: 'glacier', label: 'Glacier Paradise (3,883 m)', fullPP: 114, halfPP: 57, stp: 'half', hint: '~CHF 114 pp full / ~CHF 57 Half Fare' },
    { id: 'museum', label: 'Matterhorn Museum', fullPP: 12, halfPP: 12, stp: 'free', hint: '~CHF 12 pp · Free w/ Travel Pass' },
  ],
  zone10: { fullPP: 3, halfPP: 2, label: 'Geneva Zone 10 / short bus or tram ride' },
};

/** Which pre-trip checklist item & quick-access slots relate to each booking. */
export const BOOKING_CHECKLIST_LINKS = {
  'purple-parking': { id: 'c1', label: 'Confirmed ~20:00 pickup (01293 842901)' },
  'auteuil-manotel': { id: 'c2', label: 'Hotel digital transit pass activated (~Sun 13 Dec)' },
  'home-zermatt': { id: 'c3', label: 'Lockbox & Wi-Fi details saved (~Tue 15 Dec)' },
  'ba-flights': { id: 'c8', label: 'Passports & mobile boarding passes ready' },
  'sbb-outbound': { id: 'c8', label: 'Passports & Supersaver QR ready for check' },
  'sbb-return': { id: 'c8', label: 'Passports & Supersaver QR ready for check' },
};

export const BOOKING_QUICK_SLOTS = {
  'purple-parking': ['parking_lane'],
  'auteuil-manotel': ['geneva_card'],
  'home-zermatt': ['zermatt_lockbox', 'zermatt_wifi'],
};

/** Per-day one-tap directions (from → to, by pin id). */
export const QUICK_HOPS = {
  day1: [
    { label: 'Hotel → Lake Pier', from: 'pin-geneva-hotel', to: 'pin-bains-paquis', mode: 'walking' },
    { label: 'Hotel → Old Town', from: 'pin-geneva-hotel', to: 'pin-geneva-oldtown', mode: 'transit' },
  ],
  day2: [
    { label: 'Bahnhof → Haus Olympia', from: 'pin-zermatt-bahnhof', to: 'pin-haus-olympia', mode: 'transit' },
    { label: 'Hotel → Cornavin', from: 'pin-geneva-hotel', to: 'pin-cornavin-tram', mode: 'walking' },
  ],
  day3: [
    { label: 'Haus Olympia → Sunnegga', from: 'pin-haus-olympia', to: 'pin-sunnegga-base', mode: 'transit' },
    { label: 'Haus Olympia → Gornergrat', from: 'pin-haus-olympia', to: 'pin-gornergrat-base', mode: 'transit' },
    { label: 'Haus Olympia → Matterhorn Express', from: 'pin-haus-olympia', to: 'pin-matterhorn-express', mode: 'transit' },
    { label: 'Kirchbrücke → Museum', from: 'pin-kirchbrucke-bus', to: 'pin-zermatlantis', mode: 'walking' },
  ],
  day4: [
    { label: 'Haus Olympia → Bahnhof Lockers', from: 'pin-haus-olympia', to: 'pin-zermatt-bahnhof', mode: 'transit' },
  ],
};
