/**
 * GUIDES — pocket-guide content added for the new app
 * ---------------------------------------------------------------------------
 * Packing list, photo spots, food, phrases, tipping, emergency & safety.
 * Emergency/medical contacts were checked against the official Zermatt
 * Tourism "Emergency numbers" page and rega.ch on 12 Dec 2026.
 * Prices marked "trip" come from your own trip data; "typical" ones are
 * clearly labelled estimates.
 */

/* ───────────────────────── Weather sites ───────────────────────── */

export const WEATHER_SITES = [
  { id: 'zermatt', name: 'Zermatt Village', short: 'Village', elevation: 1620, lat: 46.0207, lon: 7.7491, note: 'Haus Olympia & Bahnhofstrasse' },
  { id: 'gornergrat', name: 'Gornergrat', short: 'Gornergrat', elevation: 3089, lat: 45.9834, lon: 7.7848, note: 'Cogwheel summit · 29 four-thousanders' },
  { id: 'mgp', name: 'Matterhorn Glacier Paradise', short: 'Glacier Paradise', elevation: 3883, lat: 45.9386, lon: 7.7299, note: 'Highest cable-car station in Europe' },
  { id: 'geneva', name: 'Geneva', short: 'Geneva', elevation: 375, lat: 46.2044, lon: 6.1432, note: 'Day 1 · Auteuil Manotel' },
];

/* ───────────────────────── Packing & pre-trip ───────────────────────── */

export const PACKING = [
  {
    id: 'docs', title: 'Documents & money', icon: 'passport',
    items: [
      { id: 'p-passports', label: 'Both passports', note: 'EES biometric scan at GVA + SBB conductors check ID with Supersaver QR codes' },
      { id: 'p-boarding', label: 'BA mobile boarding passes (BA 2552 / BA 2559)', note: 'Hand baggage included' },
      { id: 'p-sbb', label: 'SBB Supersaver e-tickets saved offline', note: 'Orders 151581331860 & 151581332353 — attach them in Wallet' },
      { id: 'p-parking-ticket', label: 'Purple Parking physical check-in ticket', note: 'Needed for the shuttle driver on the way back too' },
      { id: 'p-pass-decision', label: 'Swiss Travel Pass / Half Fare Card — decided?', note: 'Not needed for your booked Supersaver trains. Half Fare (CHF 120 pp) halves Gornergrat, Sunnegga & Glacier Paradise — run the pass calculator in Tools → CHF' },
      { id: 'p-card', label: 'Contactless card / Apple Pay set up', note: 'Always pay in CHF when the terminal asks CHF or GBP' },
      { id: 'p-coins', label: 'A few CHF coins', note: 'Station lockers (CHF 5–13), station toilets, tips' },
      { id: 'p-insurance', label: 'Travel insurance details (+ GHIC/EHIC if you have one)', note: 'Mountain rescue & helicopter costs need travel insurance — save the policy number in Emergency' },
    ],
  },
  {
    id: 'layers', title: 'Warm layers (−10 °C on the peaks)', icon: 'layers',
    items: [
      { id: 'p-base', label: 'Thermal base layers (top & bottom)' },
      { id: 'p-mid', label: 'Insulating mid-layer (fleece or light down)' },
      { id: 'p-shell', label: 'Waterproof, insulated jacket' },
      { id: 'p-trousers', label: 'Warm trousers or waterproof over-trousers' },
      { id: 'p-hat', label: 'Warm hat that covers the ears' },
      { id: 'p-buff', label: 'Neck gaiter / buff (wind at 3,883 m)' },
      { id: 'p-gloves', label: 'Insulated gloves + touchscreen liners', note: 'Liners let you use the app without freezing fingers' },
      { id: 'p-socks', label: 'Merino / wool socks (several pairs)' },
      { id: 'p-evening', label: 'Something cosy for fondue evenings' },
    ],
  },
  {
    id: 'feet', title: 'Footwear', icon: 'boot',
    items: [
      { id: 'p-boots', label: 'Grippy, waterproof winter boots', note: 'Zermatt lanes are often snow-packed or icy in December' },
      { id: 'p-grips', label: 'Slip-on ice grips (optional)', note: 'Handy for icy Luchernstrasse & the Kirchbrücke at sunrise' },
      { id: 'p-dry-socks', label: 'Spare dry socks in the daypack' },
    ],
  },
  {
    id: 'tech', title: 'Tech & power', icon: 'battery',
    items: [
      { id: 'p-adapter', label: 'Swiss Type J adapter (or slim 2-pin Europlug)', note: 'Grounded 3-pin EU plugs do not fit Swiss sockets' },
      { id: 'p-powerbank', label: 'Power bank — cold drains batteries fast', note: 'Keep phone & power bank in an inside pocket on the mountain' },
      { id: 'p-cables', label: 'Charging cables (phones, watch)' },
      { id: 'p-esim', label: 'Roaming add-on or Swiss eSIM', note: 'Switzerland is outside the EU — check your UK tariff' },
      { id: 'p-offline', label: 'Offline maps: Geneva & Valais / Zermatt' },
      { id: 'p-app-install', label: 'This app installed on both phones', note: 'Open it once online so everything is cached' },
    ],
  },
  {
    id: 'sun', title: 'Sun, cold & health', icon: 'sun',
    items: [
      { id: 'p-spf', label: 'Sunscreen SPF 50', note: 'Snow + altitude = strong UV even in December' },
      { id: 'p-sunglasses', label: 'Sunglasses (category 3–4)' },
      { id: 'p-lip', label: 'Lip balm with SPF' },
      { id: 'p-moist', label: 'Moisturiser — alpine air is very dry' },
      { id: 'p-meds', label: 'Personal medication & painkillers', note: 'Mild altitude headaches are common at 3,000 m+' },
      { id: 'p-plasters', label: 'Blister plasters' },
      { id: 'p-warmers', label: 'Hand warmers (optional)' },
    ],
  },
  {
    id: 'bags', title: 'Bags & day kit', icon: 'bag',
    items: [
      { id: 'p-daypack', label: 'Small daypack for mountain days' },
      { id: 'p-bottle', label: 'Refillable water bottle', note: 'Swiss tap water is excellent and free' },
      { id: 'p-thermos', label: 'Small thermos for tea (optional)' },
      { id: 'p-liquids', label: 'Liquids packed for hand baggage', note: 'Check the current LGW & GVA liquid rules before you fly' },
    ],
  },
];

/* ───────────────────────── Photo spots ───────────────────────── */

export const PHOTO_SPOTS = [
  {
    id: 'ph-kirchbruecke', area: 'zermatt', name: 'Kirchbrücke bridge',
    best: 'Sunrise · ~08:00–08:25', light: 'Alpenglow turns the Matterhorn’s summit pink-gold while the village is still blue.',
    howTo: '5 min walk (~350 m) from Haus Olympia — it is also your nearest e-Bus stop.',
    tip: 'Pack gloves — the bridge deck can be frosty at 08:00.', pin: 'pin-kirchbrucke-bus', sun: 'sunrise',
  },
  {
    id: 'ph-hinterdorf', area: 'zermatt', name: 'Hinterdorf old village',
    best: 'Daytime · soft winter light', light: 'Larch-wood Valais barns on stone “mouse discs”, snow on the roofs.',
    howTo: 'Off Kirchplatz, between Bahnhofstrasse and Kirchbrücke — 6 min from home.',
    tip: 'Quiet lanes — look up for the dark timber against white snow.', pin: 'pin-st-mauritius', sun: 'day',
  },
  {
    id: 'ph-gornergrat', area: 'zermatt', name: 'Gornergrat summit terrace', elevation: 3089,
    best: 'Morning to midday on a clear day', light: 'Morning sun lights the Matterhorn’s east face; the Gorner Glacier and 29 four-thousanders surround you.',
    howTo: 'Gornergrat Bahn from opposite Zermatt Bahnhof · ~33 min each way.',
    tip: 'Sit on the right-hand side heading uphill for continuous Matterhorn views.', pin: 'pin-gornergrat-base', sun: 'morning',
  },
  {
    id: 'ph-riffelsee', area: 'zermatt', name: 'Riffelsee viewpoint (Rotenboden stop)',
    best: 'Morning · still air', light: 'The famous mirror shot is a summer view — in December the lake is frozen and snowy, but Rotenboden still frames the Matterhorn beautifully.',
    howTo: 'Gornergrat Bahn → Rotenboden (one stop below the summit).',
    tip: 'Only use marked winter paths and never walk on ski pistes.', pin: 'pin-gornergrat-base', sun: 'morning',
  },
  {
    id: 'ph-sunnegga', area: 'zermatt', name: 'Sunnegga terrace & Findeln trail', elevation: 2288,
    best: 'Late morning to early afternoon · ~10:00–13:30', light: 'The sunniest balcony in Zermatt, with the classic straight-on Matterhorn view.',
    howTo: '4.5-min underground funicular (CHF 17 single up / CHF 26 return), then walk down via Findeln & Winkelmatten.',
    tip: 'Best-value high Matterhorn viewpoint — walk downhill all the way back to Haus Olympia!', pin: 'pin-sunnegga-base', sun: 'midday',
  },
  {
    id: 'ph-blatten', area: 'zermatt', name: 'Blatten & Zum See snow hamlets',
    best: 'Midday or soft cloudy afternoon', light: 'Centuries-old blackened-larch Valais chalets and snowy pine woods.',
    howTo: 'Free 1.5–2h loop straight from Haus Olympia / Winkelmatten (or downhill from Furi CHF 12 gondola).',
    tip: 'Magical even when high peaks are in cloud.', pin: 'pin-blatten-zumsee', sun: 'day',
  },
  {
    id: 'ph-zmutt', area: 'zermatt', name: 'Zmutt hamlet & Matterhorn North Face', elevation: 1936,
    best: 'Early afternoon · ~13:30–15:30', light: 'Dramatic North Face angle above a 500-year-old car-free wooden hamlet.',
    howTo: 'Free 2–2.5h round-trip hike on Winter Trail #10 from Zermatt.',
    tip: 'Look for frozen waterfalls & icicles along the Zmuttbach torrent.', pin: 'pin-zmutt', sun: 'day',
  },
  {
    id: 'ph-mgp', area: 'zermatt', name: 'Matterhorn Glacier Paradise deck', elevation: 3883,
    best: 'Clear mornings · ~09:30–13:00', light: 'Highest cable-car station in Europe — panorama deck above the glacier.',
    howTo: 'Matterhorn Express (8 min walk or 3 min e-Bus from Haus Olympia).',
    tip: 'Check the summit webcams and wind before buying tickets.', pin: 'pin-matterhorn-express', sun: 'morning',
  },
  {
    id: 'ph-bahnhofstrasse', area: 'zermatt', name: 'Bahnhofstrasse at blue hour',
    best: 'Just after sunset', light: 'Warm shop windows and snowy rooftops under a deep-blue sky.',
    howTo: 'The main car-free street — on your way to dinner.', tip: 'Brace your elbows on a railing for sharp low-light shots.', pin: 'pin-dine-stadel', sun: 'sunset',
  },
  {
    id: 'ph-train-glimpse', area: 'zermatt', name: 'First Matterhorn glimpse from the train',
    best: 'Thu 17 Dec · ~14:30–14:47', light: 'The R 42 climbs the Matter Valley gorge toward Zermatt.',
    howTo: 'Sit on the right-hand side facing forward from Visp.', tip: 'Have the camera ready for the last 15 minutes.', pin: 'pin-zermatt-bahnhof', sun: 'day',
  },
  {
    id: 'ph-jetdeau', area: 'geneva', name: 'Jet d’Eau from Bains des Pâquis',
    best: 'Wed 16 Dec · 14:30–16:00', light: 'The fountain runs 10:00–16:00 in December (weather permitting).',
    howTo: '7 min walk east from Auteuil Manotel.', tip: 'Buvette des Bains does lakeside fondue for a warm-up.', pin: 'pin-bains-paquis', sun: 'day',
  },
  {
    id: 'ph-cathedral', area: 'geneva', name: 'St. Pierre Cathedral North Tower',
    best: 'Wed 16 Dec · before 16:30 (last entry)', light: '360° golden-hour views over Lake Geneva, Old Town rooftops & surrounding mountains.',
    howTo: 'Walk from Molard water-taxi landing or ~10 min free tram (CHF 7 tower entry).', tip: 'Towers close at 17:00 — last entry is 16:30.', pin: 'pin-geneva-oldtown', sun: 'day',
  },
  {
    id: 'ph-noel', area: 'geneva', name: 'Noël au Quai Christmas Market at dusk',
    best: 'Wed 16 Dec · 17:30–21:00', light: 'Festive lakeside chalets, fairy lights and reflections on Lake Geneva.',
    howTo: '6–8 min walk southeast from Auteuil Manotel along Quai du Mont-Blanc.', tip: 'Open Wed 12:00–21:00 only (opens 12:00 Thu after your train).', pin: 'pin-noel-au-quai', sun: 'sunset',
  },
  {
    id: 'ph-perle', area: 'geneva', name: 'Parc Mon Repos & Perle du Lac (Mont-Blanc view)',
    best: 'Thu 17 Dec · ~08:45–10:00', light: 'Crisp winter morning light across Lake Geneva toward snow-capped Mont-Blanc.',
    howTo: '10 min flat walk north from Auteuil Manotel after Sawerdō croissants.', tip: 'Quiet local park — back to hotel by 10:30 for checkout.', pin: 'pin-parc-mon-repos', sun: 'morning',
  },
];

/* ───────────────────────── Food ───────────────────────── */

export const FOODS = [
  {
    id: 'f-fondue', name: 'Cheese fondue', emoji: '🫕',
    what: 'Bubbling cheese with white wine, eaten with bread cubes on long forks.',
    tip: 'Best-value spots: Buvette des Bains (~CHF 27) & Café du Soleil (~CHF 25.90) in Geneva; Whymper-Stube, Schäferstube & Du Pont (serves fondue for 1!) in Zermatt.',
    where: ['pin-bains-paquis', 'pin-dine-cafe-du-soleil', 'pin-dine-saviese', 'pin-dine-antiquaires', 'pin-dine-whymper', 'pin-dine-dupont', 'pin-dine-schaeferstube', 'pin-dine-stadel'],
  },
  {
    id: 'f-raclette', name: 'Raclette du Valais', emoji: '🧀',
    what: 'The Valais’ own cheese, melted and scraped onto potatoes with pickles and onions.',
    tip: 'Served portion by portion — keep going until you wave it away.',
    where: ['pin-dine-theodors', 'pin-dine-cheese-factory', 'pin-dine-dupont'],
  },
  {
    id: 'f-roesti', name: 'Rösti', emoji: '🥔',
    what: 'A crisp golden cake of grated potato, often topped with cheese, ham or a fried egg.',
    tip: 'A hearty mountain lunch — Chez Vrony’s homemade rösti is famous.',
    where: ['pin-dine-stadel', 'pin-dine-whymper', 'pin-dine-chez-vrony'],
  },
  {
    id: 'f-cholera', name: 'Cholera pie', emoji: '🥧',
    what: 'Upper-Valais pastry pie of potatoes, leeks, apple and cheese.',
    tip: 'The odd name is said to date from a 19th-century cholera outbreak, when families baked whatever was in the cellar. Look for it on Valais menus and in bakeries.',
    where: [],
  },
  {
    id: 'f-kaeseschnitte', name: 'Käseschnitte', emoji: '🍞',
    what: 'Valais cheese toast — bread soaked in white wine under a blanket of melted cheese.',
    tip: 'Restaurant Du Pont is renowned for a crisp one.',
    where: ['pin-dine-dupont'],
  },
  {
    id: 'f-platter', name: 'Walliser Teller (Valais platter)', emoji: '🥩',
    what: 'Air-dried beef, raw ham, bacon, mountain cheese, rye bread and pickles.',
    tip: 'Perfect shared starter before fondue.',
    where: ['pin-dine-stadel', 'pin-dine-dupont'],
  },
  {
    id: 'f-rye', name: 'Valais rye bread', emoji: '🥖',
    what: 'Dense, dark, crusty rye — the region’s traditional loaf.',
    tip: 'Fuchs Bakery near Kirchplatz bakes warm Valais rye bread.',
    where: ['pin-dine-fuchs'],
  },
  {
    id: 'f-apricot', name: 'Apricot tart', emoji: '🍑',
    what: 'The Valais is Switzerland’s apricot country — tarts, jams and apricot brandy.',
    tip: 'Grab one with your sunrise coffee at Fuchs.',
    where: ['pin-dine-fuchs'],
  },
  {
    id: 'f-wine', name: 'Valais white wine', emoji: '🍷',
    what: 'Crisp local whites such as Fendant (Chasselas) or Heida.',
    tip: 'Ask for “a glass of something local” — Stadel pours regional Valais wines.',
    where: ['pin-dine-stadel', 'pin-dine-whymper'],
  },
  {
    id: 'f-hotchoc', name: 'Swiss hot chocolate', emoji: '☕',
    what: 'Thick, rich and very welcome in December.',
    tip: 'Try La Bonbonnière, Guillaume Bichet or Du Rhône in Geneva, and Petit Royal or Bäckerei Biner in Zermatt.',
    where: ['pin-dine-bonbonniere', 'pin-dine-bichet', 'pin-dine-du-rhone', 'pin-dine-petit-royal', 'pin-dine-biner'],
  },
  {
    id: 'f-gluehwein', name: 'Glühwein / vin chaud', emoji: '🍵',
    what: 'Hot spiced wine — a winter-evening staple.',
    tip: 'Grab a mug at Noël au Quai in Geneva on Wednesday evening (“un vin chaud, s’il vous plaît”) or in Zermatt (“ein Glühwein, bitte”).',
    where: ['pin-noel-au-quai'],
  },
  {
    id: 'f-marmite', name: 'Escalade chocolate marmite & Amandes Princesses', emoji: '🍫',
    what: 'Geneva’s iconic mid-December chocolate cauldrons (filled with marzipan vegetables) and cocoa-dusted caramelized almonds.',
    tip: 'You arrive just days after Geneva’s Escalade festival — Auer (Rue de Rive), Du Rhône & Canonica (Pavés de Genève) are legendary stops.',
    where: ['pin-dine-auer', 'pin-dine-du-rhone', 'pin-dine-canonica', 'pin-dine-arn'],
  },
  {
    id: 'f-patisserie', name: 'Geneva patisserie & sourdough croissants', emoji: '🥐',
    what: 'World-class Swiss-French croissants, caramel-chocolate éclairs, hazelnut cakes and tarts.',
    tip: 'Hit Sawerdō for Thursday morning sourdough croissants, and Guillaume Bichet or Arn on your Wednesday Old Town walk.',
    where: ['pin-dine-sawerdo', 'pin-dine-bichet', 'pin-dine-arn', 'pin-dine-fuchs', 'pin-dine-biner'],
  },
  {
    id: 'f-malakoff', name: 'Malakoffs (fried cheese pucks)', emoji: '🧀',
    what: 'Crispy golden deep-fried cheese pastries native to the Lake Geneva region.',
    tip: 'Cheaper and lighter than a full pot of fondue — CHF 7.50 each at Café du Soleil.',
    where: ['pin-dine-cafe-du-soleil'],
  },
  {
    id: 'f-ma-cousine', name: 'Spit-roasted half chicken (Chez Ma Cousine)', emoji: '🍗',
    what: 'Geneva’s beloved budget classic: 1/2 Swiss roast chicken with Provençal potatoes & salad (~CHF 19.90).',
    tip: 'Right on Place du Bourg-de-Four in the Old Town — ideal early dinner after St. Pierre Cathedral.',
    where: ['pin-dine-chez-ma-cousine'],
  },
];

/* ───────────────────────── Phrases ───────────────────────── */

export const PHRASE_GROUPS = [
  {
    id: 'swiss-german', title: 'Swiss German · Zermatt',
    intro: 'Zermatt speaks Walliser German (Valais dialect). Standard German and English are widely understood — a few local words go a long way.',
    phrases: [
      { phrase: 'Grüezi', say: 'GREW-tsee', meaning: 'Hello (polite, to anyone)' },
      { phrase: 'Hoi / Sali', say: 'hoy / SAH-lee', meaning: 'Hi (casual)' },
      { phrase: 'Merci vilmal', say: 'MAIR-see FEEL-mahl', meaning: 'Thank you very much' },
      { phrase: 'Bitte', say: 'BIT-teh', meaning: 'Please / you’re welcome' },
      { phrase: 'Äxgüsi', say: 'EX-gew-see', meaning: 'Excuse me / sorry' },
      { phrase: 'Ja / Nei', say: 'yah / nye', meaning: 'Yes / No' },
      { phrase: 'Uf Widerluege', say: 'oof VEE-der-lweh-geh', meaning: 'Goodbye' },
      { phrase: 'En Guete!', say: 'en GWEH-teh', meaning: 'Enjoy your meal!' },
      { phrase: 'Proscht!', say: 'prohsht', meaning: 'Cheers!' },
      { phrase: 'Zahle, bitte', say: 'TSAH-leh, BIT-teh', meaning: 'The bill, please' },
      { phrase: 'Wo isch de Bahnhof?', say: 'voh ish deh BAHN-hohf', meaning: 'Where is the station?' },
      { phrase: 'Sprechet Sie Änglisch?', say: 'SHPREH-khet zee ENG-lish', meaning: 'Do you speak English?' },
      { phrase: 'Ich verstah nöd', say: 'ikh fer-SHTAH nurd', meaning: 'I don’t understand' },
      { phrase: 'Hilfe!', say: 'HIL-feh', meaning: 'Help!' },
    ],
  },
  {
    id: 'french', title: 'French · Geneva',
    intro: 'Geneva is French-speaking. Always greet before asking anything.',
    phrases: [
      { phrase: 'Bonjour / Bonsoir', say: 'bon-ZHOOR / bon-SWAHR', meaning: 'Hello / Good evening' },
      { phrase: 'Merci beaucoup', say: 'mair-SEE boh-KOO', meaning: 'Thank you very much' },
      { phrase: 'S’il vous plaît', say: 'seel voo PLAY', meaning: 'Please' },
      { phrase: 'L’addition, s’il vous plaît', say: 'lah-dee-SYOHN, seel voo PLAY', meaning: 'The bill, please' },
      { phrase: 'Où est la gare ?', say: 'oo eh lah GAHR', meaning: 'Where is the station?' },
      { phrase: 'Une carafe d’eau', say: 'oon kah-RAHF doh', meaning: 'A jug of tap water' },
    ],
  },
];

/* ───────────────────────── Money: tipping & presets ───────────────────────── */

export const TIPPING = [
  { title: 'Service is already included', body: 'Swiss menu prices include service and VAT. Tipping is a thank-you, never an obligation.' },
  { title: 'Restaurants', body: 'Round up, or add about 5–10% for great service. Tell the server the total you want to pay when they bring the card machine (“Make it 90, please”).' },
  { title: 'Cafés & bars', body: 'Round up to the next franc or two.' },
  { title: 'Taxis', body: 'Round up; a little more if the driver helps with bags.' },
  { title: 'Always choose CHF', body: 'If a card terminal asks “CHF or GBP?”, choose CHF to avoid a poor conversion markup.' },
  { title: 'Greet first', body: 'Say “Grüezi” (Zermatt) or “Bonjour” (Geneva) when entering a shop or café — it matters here.' },
  { title: 'Tap water is free', body: 'Ask for “Hahnenwasser” (DE) or “une carafe d’eau” (FR).' },
  { title: 'Keep a few coins', body: 'Station lockers and some public toilets take CHF coins (lockers also accept contactless).' },
];

/**
 * Converter quick-tap prices (CHF). `src` says where each figure comes from.
 */
export const PRICE_PRESETS = [
  { id: 'coffee', emoji: '☕', label: 'Coffee', chf: 5.5, src: 'typical' },
  { id: 'bakery', emoji: '🥐', label: 'Bakery for 2', chf: 16, src: 'trip' },
  { id: 'ma-cousine', emoji: '🍗', label: 'Chez Ma Cousine pp', chf: 20, src: 'trip' },
  { id: 'bains-fondue', emoji: '🫕', label: 'Bains des Pâquis fondue pp', chf: 27, src: 'trip' },
  { id: 'pizza', emoji: '🍕', label: 'Zermatt pizza / pasta pp', chf: 24, src: 'typical' },
  { id: 'fondue', emoji: '🧀', label: 'Zermatt fondue for 2', chf: 78, src: 'trip' },
  { id: 'sunnegga-single', emoji: '🚡', label: 'Sunnegga single up pp', chf: 17, src: 'trip' },
  { id: 'sunnegga', emoji: '🚡', label: 'Sunnegga return pp', chf: 26, src: 'trip' },
  { id: 'furi-single', emoji: '🚠', label: 'Furi single up pp', chf: 12, src: 'trip' },
  { id: 'furi-ret', emoji: '🚠', label: 'Furi return pp', chf: 18, src: 'trip' },
  { id: 'locker', emoji: '🧳', label: 'Station locker (L)', chf: 9, src: 'trip' },
  { id: 'tourist-tax', emoji: '🏔️', label: 'Zermatt tourist tax (2×2)', chf: 16, src: 'trip' },
  { id: 'gva', emoji: '🚆', label: 'GVA → Cornavin ticket', chf: 3, src: 'trip' },
];

/* ───────────────────────── Emergency & safety ───────────────────────── */

export const EMERGENCY_NUMBERS = [
  { number: '144', label: 'Ambulance & medical emergency', sub: 'Valais emergency centre — also dispatches Air Zermatt', tone: 'red', icon: 'ambulance' },
  { number: '1414', label: 'Rega air rescue', sub: 'From a foreign phone: +41 333 333 333', tone: 'red', icon: 'heli', alt: '+41333333333' },
  { number: '117', label: 'Police', sub: '', tone: 'blue', icon: 'shield' },
  { number: '118', label: 'Fire service', sub: '', tone: 'amber', icon: 'flame' },
  { number: '112', label: 'International emergency', sub: 'Works from any phone or SIM', tone: 'ink', icon: 'sos' },
  { number: '145', label: 'Tox Info Suisse (poisoning)', sub: '24/7 advice', tone: 'ink', icon: 'info' },
];

export const MOUNTAIN_CONTACTS = [
  { label: 'Zermatt slopes & rescue service', phone: '+41279660144', display: '+41 27 966 01 44' },
  { label: 'Weather report', phone: '162', display: '162 · from a mobile/abroad +41 848 800 162', alt: '+41848800162' },
  { label: 'Avalanche bulletin', phone: '187', display: '187 · from a mobile/abroad +41 848 800 187', alt: '+41848800187' },
  { label: 'Zermatt Tourism (Bahnhofplatz 5)', phone: '+41279668100', display: '+41 27 966 81 00' },
];

export const MEDICAL = [
  { type: 'doctor', name: 'Medical Center Zermatt', address: 'Matterstrasse 15, 3920 Zermatt', phone: '+41279671188', display: '+41 27 967 11 88', note: 'Emergency consultations' },
  { type: 'doctor', name: 'Dr. med. Dieter Stoessel', address: 'Bahnhofstrasse 50, 3920 Zermatt', phone: '+41279677979', display: '+41 27 967 79 79', note: 'General & accident practice' },
  { type: 'doctor', name: 'Dr. J. Bieler-Hischier & Dr. M. Cristiano', address: 'Getwingstrasse 30, 3920 Zermatt', phone: '+41279674477', display: '+41 27 967 44 77', note: 'General medicine, accident & emergency' },
  { type: 'pharmacy', name: 'Apotheke Amavita', address: 'Bahnhofstrasse 17, 3920 Zermatt', phone: '+41588783100', display: '058 878 31 00' },
  { type: 'pharmacy', name: 'Apotheke Testa Grigia', address: 'Bahnhofstrasse 21, 3920 Zermatt', phone: '+41279664949', display: '027 966 49 49' },
  { type: 'pharmacy', name: 'Vital Apotheke', address: 'Bahnhofstrasse 5, 3920 Zermatt', phone: '+41279676777', display: '027 967 67 77' },
];

export const EMERGENCY_SOURCE = {
  label: 'Zermatt Tourism — emergency numbers & out-of-hours doctor rota (Winter 2026/27)',
  url: 'https://zermatt.swiss/en/info/emergency-numbers',
  checked: '12 Dec 2026',
};

/** What to do — from the official Zermatt emergency guidance. */
export const EMERGENCY_STEPS = [
  'Assess the situation and the person’s condition.',
  'Make the area safe and give first aid.',
  'Call 144 (or 112 from any phone).',
  'Say what happened, your exact location (use “Show my location” below) and the symptoms.',
  'Stay with the casualty until help arrives and update the emergency services.',
];

export const SAFETY_TIPS = [
  { title: 'Altitude', body: 'Gornergrat (3,089 m) and Glacier Paradise (3,883 m) are high. Move slowly, drink water; if a headache, dizziness or nausea gets worse, go back down.' },
  { title: 'Cold & wind chill', body: 'Wind at the top can make −10 °C feel like −20 °C. Cover ears, face and fingers. Numb, white skin = warm it gradually and head indoors.' },
  { title: 'Snow glare', body: 'UV is intense at altitude on snow — sunglasses and SPF 50 even when it feels cold.' },
  { title: 'Ice in the village', body: 'Lanes are often snow-packed or icy in December — grippy boots, short steps, hands out of pockets.' },
  { title: 'Stay on open, marked paths', body: 'Use marked winter walking trails only; never walk on ski pistes. Check the avalanche bulletin (187) before any walk.' },
  { title: 'Phone battery', body: 'Cold kills batteries — keep your phone in an inside pocket and carry the power bank.' },
  { title: 'Tell someone', body: 'Share your plan for mountain days and agree a meeting point (e.g. Kirchbrücke) in case you get separated.' },
];
