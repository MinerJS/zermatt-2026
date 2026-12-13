# Zermatt 2026 · Alpine Companion (PWA)

An offline-first, mobile-first Progressive Web App for **Geneva & Zermatt, 16–19 December 2026**.
It's plain HTML, CSS and JavaScript modules: no build step, no frameworks, no API keys. It runs on
GitHub Pages under any sub-path and keeps working in tunnels, cable cars and dead zones.

> **⚠️ Privacy: read this before you publish.** A GitHub Pages site is **public on the internet**,
> even when the repository is private (unless you're on GitHub Enterprise Cloud with access control).
> `js/data/trip.js` contains your names, addresses, booking references and phone numbers, so anyone
> with the URL can read them. The app adds `noindex` and a `robots.txt` that blocks search engines,
> but neither one stops access. Keep the URL to yourselves, or host behind a login (for example
> Cloudflare Access or a password-protected Netlify site). Anything you type into the app (lockbox
> codes, Wi-Fi, notes, journal, expenses, ticket PDFs) is saved **only on your phone** and is never
> uploaded.

---

## What's inside

| Tab | What it does |
| --- | --- |
| **Now** | A live dashboard. Before the trip it counts down to wheels-up and shows your pre-trip tasks. During the trip it shows what's happening now and what's next (with countdowns), live SBB platform and delay info for your booked trains, tonight's stay with a taxi card, weather at three elevations, and a railway-style station clock. |
| **Plan** | The full itinerary: overview, route at a glance, and one page per day with every step, banner, leg, note, route, map and action from your original plan. Also an interactive GVA airport walkthrough and train catcher, a locker picker, final-mile options, "Ideas for today" you can add to your day, your own plan items, and one-tap Google/Apple directions. |
| **Peaks** | Open-Meteo forecasts for Zermatt (1,620 m), Gornergrat (3,089 m) and Matterhorn Glacier Paradise (3,883 m), plus Geneva on Day 1. Includes an hourly Matterhorn visibility estimate with the best photo window, sunrise and sunset, the freezing level, a trip-day table, and links to webcams and lift/piste/trail status. |
| **Wallet** | A tap-to-copy booking vault (codes can be hidden), a full-screen taxi card in German/French with the address in huge type, quick-access codes (lockbox, Wi-Fi, passes), ticket PDFs and photos stored on the device, notes per booking, and space to add more bookings. |
| **More** | Live SBB and e-bus departure boards (your 4 booked trains with live status, Täsch shuttle, Zermatt e-bus line guides) · places and an offline schematic map with favourites · a CHF converter with live rates, quick prices, tipping guide and a Swiss pass calculator · checklists and packing · Matterhorn photo spots · a Swiss food tracker and phrasebook (with phonetics and speech) · a journal, expenses with split-the-bill, and exports · an emergency and mountain safety card · settings. |

Other features:

- **Themes:** Auto, Light, Swiss Dark, and **Snow Glare** (maximum contrast for bright sun on snow).
- **Text size:** Standard, Large or Extra large.
- **Glove-friendly:** every button is at least 48 px.
- **SOS button:** on every screen. It opens 144, 1414 (Rega), 117, 118, 112 and 145 and shows your GPS position.
- **Rehearse the trip:** under Settings, set a preview time and the Now screen behaves as if it's that moment. You can also add `?now=2026-12-17T10:50` (Zermatt time) to the URL.
- **Offline test:** add `?offline` to the URL to simulate having no connection.

## Live data (free, no keys)

| Data | Source | When offline |
| --- | --- | --- |
| Weather & visibility | [Open-Meteo](https://open-meteo.com/) (CC BY 4.0) | Uses the last saved forecast and shows its age |
| CHF exchange rate | [Frankfurter](https://frankfurter.dev/) (ECB), with [ExchangeRate-API](https://www.exchangerate-api.com/) as backup | Saved rate → trip planning rate (0.91 GBP) → built-in reference rates |
| Departures, platforms, delays | [transport.opendata.ch](https://transport.opendata.ch/) (SBB open data) | Shows the last saved board, and your plan's booked times and platforms |

Everything else (itinerary, bookings, maps, guides, emergency info) is built into the app.

---

## Deploy to GitHub Pages (step by step)

1. **Create a repository** on GitHub, for example `zermatt-2026`. Public works on the free plan; read the privacy note above first.
2. **Upload these files** to the repository root, so that `index.html` sits at the top level. Either:
   - **Web:** on the repo page click **Add file → Upload files**, drag in everything in this folder (including the `css`, `js` and `icons` folders and the `.nojekyll` file), then click **Commit changes**; or
   - **Terminal:**
     ```bash
     cd zermatt-pwa
     git init -b main
     git add .
     git commit -m "Zermatt 2026 PWA"
     git remote add origin https://github.com/<you>/zermatt-2026.git
     git push -u origin main
     ```
3. **Turn on Pages:** in the repo go to **Settings → Pages**. Under **Build and deployment**, set **Source** to **Deploy from a branch**, pick **Branch: `main`** and folder **`/ (root)`**, then click **Save**.
4. **Wait about a minute.** Your app will be live at `https://<you>.github.io/zermatt-2026/`. All paths are relative, so the sub-path just works.
5. **Open it once while online** on each phone. The service worker then saves the whole app for offline use, and Settings → *Offline readiness* shows a tick.

### Install on your phone

- **iPhone (Safari):** open the URL, tap **Share → Add to Home Screen**, then launch it from the Home Screen once while online.
- **Android (Chrome):** open the URL, then tap **Install app** (or ⋮ → **Add to Home screen**).
- Before you leave: open **Peaks**, **More → Live trains** and **More → CHF converter** once, or use **Settings → Save everything for offline now**.

### Updating the app later

1. Edit the files. Trip data lives in `js/data/` (see the table below).
2. In `sw.js`, change `VERSION` (for example `z26-v2.0.1`). Also bump `APP_VERSION` in `js/core/store.js` if you like.
3. Commit and push. Phones download the new version in the background and show an **Update**
   button. Tap it to switch over. Updates always arrive as a complete set, so a half-downloaded
   update can never break the app.
4. Forgot to bump `VERSION`? On the phone, **Settings → Save everything for offline now** downloads
   all the app files again. Close and reopen the app afterwards.

### Test locally

Service workers need `http://localhost` or HTTPS, so opening `index.html` as a file won't work:

```bash
cd zermatt-pwa
python3 -m http.server 8080
```

Then open <http://localhost:8080>. To check offline behaviour, use DevTools → Network → *Offline*, or add `?offline` to the URL.

---

## Project structure

```
zermatt-pwa/
├── index.html            App shell (header, tab bar, iOS meta tags, no-flash theme)
├── manifest.json         Install metadata: relative start_url/scope, icons, shortcuts
├── sw.js                 Service worker: versioned precache, offline navigation
├── .nojekyll             Tells GitHub Pages to serve files as-is
├── robots.txt            Asks search engines not to crawl (not access control!)
├── icons/                App icons (any + maskable), Apple touch icon, favicon
├── css/
│   ├── tokens.css        Design tokens: colours for light / dark / snow-glare, type, spacing
│   ├── base.css          Reset, app shell, header, tab bar / desktop rail, utilities, motion
│   ├── components.css    Buttons, cards, tags, chips, codes, forms, sheets, toasts, boards
│   └── views.css         Screen-specific layout
└── js/
    ├── app.js            Router, global tap actions, live ticker, theme, offline, SW updates
    ├── core/             html (safe templates) · store (localStorage state) · time (time zones,
    │                     Now & Next engine) · net (fetch + offline cache) · ui · icons
    ├── services/         weather (Open-Meteo) · fx (Frankfurter) · sbb (live boards) · docs (IndexedDB)
    ├── data/
    │   ├── trip.js       ← your original trip data, ported verbatim (every booking and step)
    │   ├── timeline.js   Timed events behind Now & Next (UK/Swiss time zones)
    │   ├── extras.js     GVA walkthrough, lockers, bus lines, pass pricing (from the original app)
    │   ├── links.js      Station IDs, map/SBB link builders, updated links
    │   └── guides.js     Weather sites, packing, photo spots, food, phrases, tipping, emergency
    └── views/            One module per screen (now, plan, peaks, wallet, more, transport, places,
                          converter, checklist, photos, food, journal, emergency, settings)
```

### Your data

- **Trip data** (`js/data/trip.js`) is an exact copy of the original app's itinerary: all 4 days, 6 bookings, 33 map pins, 8 routes and 8 checklist items. It was checked field by field, 2,091 values in all.
- **Your entries** (ticks, notes, codes, journal, expenses, settings) are saved in `localStorage` under `zermatt26:state:v1`. Ticket files are saved in IndexedDB.
- **Coming from the previous app?** On first launch the app imports ticks, notes and plan items it finds from the old version, and **Settings → Restore backup** accepts the old app's export files too.
- **Moving to another phone:** use **Settings → Export backup** (JSON), then restore it on the other phone.

### Updated links

A few links in the original trip data have moved, so the app opens the new address automatically:
SBB journey links use the current timetable URL format, Zermatt Tourism pages use their new paths,
and Zomato restaurant links (Zomato has closed in Switzerland and the UK) open a Google search for
the same restaurant. Settings → *About* lists every fix.

## Credits

Weather data by Open-Meteo.com (CC BY 4.0) · exchange rates by Frankfurter / European Central Bank
· departures by transport.opendata.ch. The station clock and Matterhorn mark are original drawings
inspired by Swiss railway design, not copies of any trademark. There's no tracking, no analytics
and no cookies.
