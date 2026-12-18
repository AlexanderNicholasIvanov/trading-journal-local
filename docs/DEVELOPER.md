# Developer guide

How the code is laid out, how a CSV becomes the numbers on screen, and what's stored where. For what the app does and how to run or deploy it, see the [README](README.md).

Line numbers below are as of commit `1b7a85f` and will drift. Search for the section banners (`/* ===== … ===== */`) and function names, which are stable.

## The shape of it

- **One file.** The whole app is `index.html`, with no build step, no package manager and no framework. Plain JavaScript renders HTML strings into a few container elements.
- **No server.** All data lives in the browser (IndexedDB, plus a few `localStorage` preferences).
- **Bundled libraries.** Chart.js 4.6.1 and html2canvas 1.4.1 are pasted in, minified, as their own `<script>` blocks.
- **External requests:** Google Fonts (Inter) and GoatCounter analytics, both in `<head>`.

## Map of `index.html`

| Lines | Section | What's there |
|---|---|---|
| 1–20 | `<head>` | Meta tags, manifest, icons, fonts |
| 21–366 | `<style>` | All CSS. Theme colours are CSS variables on `:root`, overridden by `[data-theme=dark]` |
| 367 | GoatCounter | Analytics script tag |
| 368–389 | `<body>` markup | The fixed shell: side menu (`.side`, `#nav`, `#add-btn`), `#topbar`, `#content`, and the overlay containers `#drawer`, `#modal`, `#toast`, `#lightbox`, `#drop-overlay` |
| 390–404 | Chart.js | Bundled library (`Chart` global) |
| 405–424 | html2canvas | Bundled library (`html2canvas` global) |
| 426–812 | **Core engine** (`Core`) | CSV parsing, column aliases, time and number parsing, the original Rithmic importer, `buildTrades`, `enrich`, `stats`, `edgeScore`. Has no DOM access; exported with `module.exports` when `module` exists |
| 814–918 | **Storage** (`Store`) | IndexedDB wrapper, in-memory state, image blobs, backup export |
| 920–2197 | **App** | Settings defaults, formatting, `recompute`, filters, charts, layout, every page, the trade drawer, import UI (original version), image folders, page screenshot, boot |
| 2199–2307 | **Public edition overrides** | Credit line, replacement default setups/mistakes/instruments, replacement download/backup/restore, sample data |
| 2309–2654 | **Universal CSV importer** (`Imp`) | Encoding detection, header detection, column matching, the thinkorswim and VEST readers, `Imp.analyze` |
| 2656–2794 | **Import screen** | Per-platform how-to (`PLATFORM_GUIDES`), and the replacement `openImport`, `readFiles`, `mappingUI`, `analyze` |
| 2796–2866 | **Reading List** | Adds the `reading` page; book data and GoatCounter click events |
| 2868–2948 | **Add to Home Screen** | Install prompts and tips; wraps `pageConfig` to add the "Use it like an app" card and credit |
| 2950–3072 | **Autocorrect** | Typo dictionary applied as you type in text fields; Backspace right after a fix undoes it |
| 3074–3082 | Mobile menu | Opens and closes the side menu on small screens |
| 3084–3088 | `pvGuessed` | Flags unrecognised futures roots in Settings |

### Pages

`PAGES` (line 1131) lists the routes; the Reading List section inserts `reading` before `config`. Routing is the URL hash (`#dashboard`, `#journal` …). `render()` → `renderInner()` picks the page function:

| Route | Function | Notes |
|---|---|---|
| `dashboard` | `pageDashboard` | KPI tiles, Edge score radar, cumulative and daily charts, recent trades, `calendar()` |
| `journal` | `pageJournal` | Day cards, `premarketBlock`, plan and review text |
| `trades` | `pageTrades` | Sortable table built from the `COLS` definitions |
| `reports` | `pageReports` | Tabs; most use `groupBy` + `groupCard` |
| `playbook` | `pagePlaybook`, `editSetup` | Setups live in settings |
| `progress` | `pageProgress` | Ignores the date filter (`filtered({ noDate: true })`) |
| `notebook` | `pageNotebook` | |
| `reading` | `pageReading` | |
| `config` | `pageConfig` | Wrapped at line 2937 |
| `wins-trades`, `wins-entries`, `losing-trades`, `losing-entries` | `pageFolder` | From `FOLDERS` |

Every render rebuilds `#content` with `innerHTML` and re-binds handlers. Charts are destroyed and recreated each time (`destroyCharts`, `mkChart`). User text goes through `esc()`.

## Overrides: which copy runs

The file is a base version with a "public edition" layered on top. Later definitions replace earlier ones. Function declarations are hoisted, so **the later copy wins everywhere, including calls made from earlier in the file**. The earlier copies never run.

| Name | Dead copy | Live copy | Difference |
|---|---|---|---|
| `offerDownload` | 1764 | 2218 | Live copy is a plain browser download |
| `exportBackup` | 1775 | 2229 | Live copy uses `Store.exportAll()` (backup version 2, images included) |
| `restoreBackup` | 1779 | 2234 | Live copy also restores images and trade screenshots |
| `openImport` | 1903 | 2697 | Live copy has the multi-platform guide |
| `readFiles` | 1927 | 2725 | Live copy decodes bytes with `Imp.decodeBytes` |
| `analyze` | 1928 | 2755 | Live copy uses `Imp.analyze`; the dead one uses `Core.importFills` |
| `pageConfig` | 1709 | 2937 | Not replaced but **wrapped**: the original runs, then cards are appended |
| `DEFAULT_SETTINGS.setups`, `.mistakes`, `.instruments` | 927–938 | 2203–2209 | Reassigned properties |

So `Core.importFills` (line 568) is no longer reached. Imports always go through `Imp.analyze`.

Other leftovers from the base version:

- `Store.mode === "cloud"` (line 1733) and the `#cfg-ac` autocorrect toggle (line 1750) are checked, but nothing sets `cloud` and no `#cfg-ac` element is rendered. Autocorrect is always on.
- `saveBlob` (line 2113) and the dead `offerDownload` first try a `window.claude.use("downloads")` host hook, which doesn't exist on the public site, then fall back to a normal download.

When you change behaviour in one of these, edit the **live** copy.

## Data flow: CSV to screen

```
file bytes
  │  Imp.decodeBytes              UTF-8 / UTF-16 / Windows-1252
  ▼
text
  │  Imp.analyze                  thinkorswim? → analyzeTOS
  │                               VEST?        → analyzeVEST
  │                               otherwise: header row → column map → rows
  ▼
fills  [{ k, a, s, side, q, p, t, o, c }]       (one-trade-per-row files become an entry fill + an exit fill)
  │  analyze() in the import screen: drop keys already in App.fills, preview
  │  commitFills: group by date, append to day documents
  ▼
Store.saveDay("YYYY-MM-DD", { fills, journal, ann })   →   IndexedDB
  │
  │  recompute()  (after every change)
  ▼
App.fills (all days)  ──Core.buildTrades──▶  trades  ──Core.enrich(settings, annotations)──▶  App.trades
  │
  │  filtered()                   date range, account, symbol, setup from the top bar
  ▼
Core.stats / Core.edgeScore   ──▶   page functions   ──▶   #content HTML + Chart.js charts
```

### Import (`Imp.analyze`, line 2566)

1. `parseCSV` (Core) picks the delimiter (`,`, `;` or tab, whichever is most common outside quotes) and handles quoted fields.
2. **Special readers** for thinkorswim and VEST are tried first unless the user is mapping columns by hand.
3. **Header row**: a remembered layout (`settings.colMaps`, keyed by `Imp.sig(headers)`), otherwise the highest-scoring of the first 60 rows (`headerScore`).
4. **Column map** (`detect`): `byName` matches headers with `RULES`, checks the values with `VALID`, and prefers fill-specific columns with `PREFER`. Trades mode (`tradeOK`) is tried before fills mode (`fillOK`). `sniffFills` fills gaps from the values.
5. If required fields are missing, `needsMap` is set and the UI shows `mappingUI`.
6. **Rows** become fills. Fills mode skips non-filled statuses, and `sideOf` handles savings plans and non-trade rows. Trades mode makes two fills per row and splits commission in half.

Each fill's key `k` is `Core.hash` of account, symbol, side, quantity, price, time and order ID. In trades mode the row index stands in for the order ID, so overlapping exports with different ranges can duplicate trades. See [Other platforms → Duplicates](brokers/Other-platforms.md#duplicates).

Per-platform details are in [`docs/brokers/`](brokers/).

### Building trades (`Core.buildTrades`, line 647)

- Fills are grouped by account + symbol and sorted by time.
- **Flat to flat**: a trade opens when the position leaves zero and closes when it returns to zero. Adds are entries; partial exits are exits.
- **FIFO lots** give gross P&L: `(exit − lot price) × direction × quantity × point value`.
- A fill that **reverses** the position closes the trade and opens a new one with the remainder.
- Anything still open at the end gets `open: true`.
- `t.id = hash(account | symbol | first fill's key)`. It's stable across re-imports, so annotations stay attached.
- `t.date` is the **entry** date.

### Enriching (`Core.enrich`, line 732)

- **Commission**: the fills' imported commission, prorated by quantity, if any fill had one. Otherwise the instrument's round-turn `rt` (or `defaultRT`) × closed quantity.
- `net = gross − commission`.
- **Risk** (points): the trade's own `ann.risk`, else the instrument's `risk`, else `defaultRisk`. `r = points / risk` for closed trades.
- **Point value** (`Core.pointValue`): `settings.instruments[root].pv` if set, else `POINT_VALUES[root]`, else 1. `rootOf` strips a trailing month code and year (`ESZ6` → `ES`).

### Stats (`Core.stats`, line 745)

These count only closed trades. Win rate excludes breakeven. Max drawdown is measured on cumulative net per trade. Day stats group net by `t.date`. `edgeScore` averages six 0–100 parts: win % (60% = 100), profit factor (2.6), average win/loss (2), recovery factor (3), day win % (60%), and discipline.

## Storage

### IndexedDB

Database `trade-journal`, version 1, one object store `kv`. Keys carry a prefix:

| Key | Value |
|---|---|
| `settings` | The settings object (below) |
| `day:YYYY-MM-DD` | A day document |
| `note:<id>` | `{ title, body, updated }`, for the Notebook |
| `gal:<id>` | A gallery image: `{ folder, caption, date, created, blob }` (older or restored items may hold `img` as a data URL instead of `blob`). `folder` is `trades`, `entries`, `losstrades`, `losers` or `premarket` |
| `shot:<tradeId>` | A trade's chart screenshot, a JPEG data URL compressed by `compressImage` to about 240 KB |

`Store.init` loads everything into `Store.state` at startup. Writes update the in-memory state first, then go to IndexedDB in the background (`put`). If IndexedDB can't be opened, `Store.mode` is `memory` and nothing persists. On startup the app asks for persistent storage (`navigator.storage.persist()`).

**Day document**

```js
{
  fills: [ { k, a, s, side, q, p, t, o, c } ],   // fills whose time falls on this date
  journal: { plan, review, mood },                // Daily Journal text
  ann: { "<tradeId>": { … } }                     // annotations for trades entered on this date
}
```

**Fill**: `k` unique key, `a` account, `s` symbol, `side` `"B"`/`"S"`, `q` quantity, `p` price, `t` local time `YYYY-MM-DDTHH:MM:SS.mmm`, `o` order or fill ID, `c` commission for this fill or `null`.

**Annotation** (`ann[tradeId]`): `setup` (setup id), `rules` (ids of rules met), `followed` (`true`/`false`/`null`), `grade` (`A+`…`B-`; older data may have `rating` 1–5 stars, mapped by `LEGACY_STARS`), `mistakes` (strings), `emotion`, `risk` (points), `notes`.

**Settings** (merged over `DEFAULT_SETTINGS` by `settings()`):

```js
{
  defaultRT, defaultRisk, theme: "light" | "dark", currency, currencySym,
  instruments: { ES: { rt, risk, pv }, … },
  setups: [ { id, name, desc, rules: [ { id, text } ] } ],   // older data may have plain-string rules; rulesOf() converts them
  mistakes: [ … ], emotions: [ … ],
  colMaps: { "<header signature>": { mode: "fills" | "trades", map: { field: columnIndex } } }
}
```

### localStorage

Display preferences only, all prefixed `tj.`: `tj.filters`, `tj.reportTab`, `tj.galSort`, `tj.kpiUnit`, `tj.calUnit`, `tj.timeBucket`, `tj.u.<chart>` (money or R per chart), and `tj.inst.seen` / `tj.inst.after` / `tj.inst.done` (Add to Home Screen prompts).

### Backup file

`Store.exportAll()` writes:

```js
{ app: "trading-journal", version: 2, exported, days, settings, notes, gallery, shots }
```

Gallery blobs are turned into data URLs. Restoring (the live `restoreBackup`) **merges**: fills are added by key, journal and annotation fields already in the browser win over the backup's, notes, images and screenshots are only added, and settings are restored only if the browser has none.

## Other moving parts

- **App state** lives in the global `App` object: route, filters, sort, calendar month, the open trade, and caches.
- **Writes are debounced**: journal text and notes save 600 ms after typing stops; annotations wait 600 ms unless the change is immediate (setup, plan, grade, risk).
- **Re-render protection**: while a text area or rule input has focus, storage-change re-renders are put off until focus leaves (`App.fillsDirty`), so typing isn't interrupted.
- **Screenshots of the page** (`snapPage`) use html2canvas on `.main`, without the side menu.
- **Image pickers** use `showOpenFilePicker` with a shared id where available, so Chrome and Edge remember your screenshot folder.
- **Sample data** (`loadSample`) generates 30 weekdays of ES fills under the account `Sample account` with a fixed random seed. `removeSample` deletes exactly those.

## Testing

There are no automated tests. `Core` has no DOM dependencies and exports itself for Node (`if (typeof module !== "undefined") module.exports = Core;`). `Imp` only needs `Core`, `TextDecoder` and `Date`. To try the importer from the command line, copy the `Core` and `Imp` blocks into a file, add `module.exports = { Core, Imp }`, and call `Imp.analyze(text, {})` and `Core.buildTrades(result.fills, {})`.

When you change an importer, check:

- the platform's real export still maps the same columns ("Read as…" in the preview),
- importing the same file twice adds nothing,
- multi-contract fills and partial exits build one trade, and reversals build two,
- commission and point value give the platform's own P&L.

## Cleanup opportunities

Not done yet. Listed so they're easy to pick up:

- Delete the dead copies in the override table, and `Core.importFills` with its `ALIASES`/`mapHeaders`, then merge the public-edition sections into the main code.
- Remove the `cloud` and `#cfg-ac` leftovers.
- Update the NinjaTrader steps in `PLATFORM_GUIDES` to point at the **Executions** export (see [NinjaTrader](brokers/NinjaTrader.md)).
- Give one-trade-per-row imports a duplicate key that doesn't depend on row position.
- Multiply commission columns named as a per-contract rate by quantity (the dead Rithmic importer did; `Imp` doesn't).
- The autocorrect dictionary has a few repeated keys (`taht`, `thier`). Harmless, but untidy.
- Add a `.gitattributes` (`* text=auto eol=lf`) so Windows checkouts stop showing every line as changed.
- Consider moving the CSS, bundled libraries and JavaScript into separate files, and adding Node tests for `Core` and `Imp`.
