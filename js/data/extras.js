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
    id: 'geneva-mouettes',
    region: 'geneva',
    lineName: 'Mouettes Genevoises · Yellow Water Taxis (M2 / M3)',
    badgeVariant: 'amber',
    hours: 'Daily daytime harbour service',
    frequency: 'Every ~10–15 min',
    fare: 'Free w/ Geneva Transport Card (Zone 10)',
    stops: [
      'Pâquis Pier (Quai du Mont-Blanc)',
      'Molard (M2 · Old Town & Patisseries)',
      'Port-Noir / Eaux-Vives (M3)',
    ],
    tip: 'Scenic 5-minute harbour crossing from Bains des Pâquis straight toward Old Town & Rue du Rhône.',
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
  { id: 'preset-coffee', label: '🥐 Bakery & Coffee (CHF 16)', title: 'Bakery pastries & coffee (2)', amountLocal: 16, category: 'food' },
  { id: 'preset-coop', label: '🛒 Coop Snacks / Picnic (CHF 18)', title: 'Coop snacks & groceries', amountLocal: 18, category: 'food' },
  { id: 'preset-cheap-eats', label: '🌯 Budget Meal / Pizza (CHF 40)', title: 'Budget meal / pizza for 2', amountLocal: 40, category: 'food' },
  { id: 'preset-bains-fondue', label: '🫕 Bains des Pâquis Fondue (CHF 54)', title: 'Bains des Pâquis fondue (2)', amountLocal: 54, category: 'food' },
  { id: 'preset-fondue', label: '🧀 Zermatt Fondue Dinner (CHF 78)', title: 'Swiss cheese fondue dinner (2)', amountLocal: 78, category: 'food' },
  { id: 'preset-sunnegga-single', label: '🚡 Sunnegga Single Up (CHF 34)', title: 'Sunnegga funicular single up (2×)', amountLocal: 34, category: 'activities' },
  { id: 'preset-sunnegga', label: '🚡 Sunnegga Return (CHF 52)', title: 'Sunnegga funicular return (2×)', amountLocal: 52, category: 'activities' },
  { id: 'preset-furi-single', label: '🚠 Furi Single Up (CHF 24)', title: 'Furi gondola single up (2×)', amountLocal: 24, category: 'activities' },
  { id: 'preset-museum', label: '🏛️ Matterhorn Museum (CHF 24)', title: 'Matterhorn Museum Zermatlantis (2×)', amountLocal: 24, category: 'activities' },
];

/**
 * Swiss pass comparison inputs (per person, CHF) from the original budget
 * engine. Mountain prices reflect verified winter full/half-fare pricing.
 */
export const PASS_PRICING = {
  halfFareCard: { pricePP: 120, label: 'Swiss Half Fare Card', note: '1 month · 50% off mountain lifts & most public transport' },
  travelPass4Day: { pricePP: 295, label: '4-Day Swiss Travel Pass (2nd Class)', note: 'Covers intercity rail, urban trams/buses & Matterhorn Museum; 50% off mountain lifts' },
  bookedRailCHF: 300.4, // SBB Supersaver orders: CHF 135.20 + CHF 165.20
  items: [
    { id: 'sunnegga', label: 'Sunnegga Funicular (Return)', fullPP: 26, halfPP: 13, stp: 'half', hint: 'CHF 17 single / CHF 26 return pp (50% off Half Fare)' },
    { id: 'furi', label: 'Furi Gondola (Return)', fullPP: 18, halfPP: 9, stp: 'half', hint: 'CHF 12 single / CHF 18 return pp (50% off Half Fare)' },
    { id: 'museum', label: 'Matterhorn Museum', fullPP: 12, halfPP: 12, stp: 'free', hint: 'CHF 12 pp · Free w/ Travel Pass' },
    { id: 'gornergrat', label: 'Gornergrat Cogwheel (Skipped)', fullPP: 102, halfPP: 51, stp: 'half', hint: '~CHF 102 pp full / ~CHF 51 Half Fare' },
    { id: 'glacier', label: 'Glacier Paradise (Skipped)', fullPP: 104, halfPP: 52, stp: 'half', hint: '~CHF 104+ pp full / ~CHF 52 Half Fare' },
  ],
  zone10: { fullPP: 3, halfPP: 2, label: 'Geneva Zone 10 / short bus or tram ride' },
};

/** Which pre-trip checklist item & quick-access slots relate to each booking. */
export const BOOKING_CHECKLIST_LINKS = {
  'purple-parking': { id: 'c1', label: 'Confirmed ~20:00 pickup (01293 842901)' },
  'auteuil-manotel': { id: 'c2', label: 'Hotel digital transit pass activated (~Sun 13 Dec)' },
  'home-zermatt': { id: 'c3', label: 'Tourist tax (CHF 16) paid & Airbnb Wi-Fi noted' },
  'ba-flights': { id: 'c8', label: 'Passports & mobile boarding passes ready' },
  'sbb-outbound': { id: 'c8', label: 'Passports & Supersaver QR ready for check' },
  'sbb-return': { id: 'c8', label: 'Passports & Supersaver QR ready for check' },
};

export const BOOKING_QUICK_SLOTS = {
  'purple-parking': ['parking_lane'],
  'auteuil-manotel': ['geneva_card'],
  'home-zermatt': ['zermatt_lockbox', 'zermatt_door', 'zermatt_wifi'],
};

/** Per-day one-tap directions (from → to, by pin id). */
export const QUICK_HOPS = {
  day1: [
    { label: 'Hotel → Lake Pier & Jet d’Eau', from: 'pin-geneva-hotel', to: 'pin-bains-paquis', mode: 'walking' },
    { label: 'Hotel → Noël au Quai Market', from: 'pin-geneva-hotel', to: 'pin-noel-au-quai', mode: 'walking' },
    { label: 'Hotel → Old Town & Cathedral', from: 'pin-geneva-hotel', to: 'pin-geneva-oldtown', mode: 'transit' },
    { label: 'Hotel → Auer Chocolatier', from: 'pin-geneva-hotel', to: 'pin-dine-auer', mode: 'walking' },
  ],
  day2: [
    { label: 'Hotel → Sawerdō Bakery', from: 'pin-geneva-hotel', to: 'pin-dine-sawerdo', mode: 'walking' },
    { label: 'Hotel → Perle du Lac Park', from: 'pin-geneva-hotel', to: 'pin-parc-mon-repos', mode: 'walking' },
    { label: 'Hotel → Cornavin (11:05 Train)', from: 'pin-geneva-hotel', to: 'pin-cornavin-tram', mode: 'walking' },
    { label: 'Bahnhof → Haus Olympia', from: 'pin-zermatt-bahnhof', to: 'pin-haus-olympia', mode: 'transit' },
  ],
  day3: [
    { label: 'Haus Olympia → Sunnegga (CHF 17 Up)', from: 'pin-haus-olympia', to: 'pin-sunnegga-base', mode: 'walking' },
    { label: 'Haus Olympia → Matterhorn Express (Furi CHF 12)', from: 'pin-haus-olympia', to: 'pin-matterhorn-express', mode: 'walking' },
    { label: 'Haus Olympia → Blatten & Zum See (Free)', from: 'pin-haus-olympia', to: 'pin-blatten-zumsee', mode: 'walking' },
    { label: 'Haus Olympia → Zmutt Hamlet (Free)', from: 'pin-haus-olympia', to: 'pin-zmutt', mode: 'walking' },
    { label: 'Kirchbrücke → Museum / Hinterdorf', from: 'pin-kirchbrucke-bus', to: 'pin-zermatlantis', mode: 'walking' },
  ],
  day4: [
    { label: 'Haus Olympia → Kirchbrücke Sunrise', from: 'pin-haus-olympia', to: 'pin-kirchbrucke-bus', mode: 'walking' },
    { label: 'Haus Olympia → Bahnhof Lockers', from: 'pin-haus-olympia', to: 'pin-zermatt-bahnhof', mode: 'transit' },
  ],
};
