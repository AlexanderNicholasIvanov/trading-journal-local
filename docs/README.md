# Trading Journal

A free, private trading journal that runs entirely in your web browser. You import the trade history your platform exports as a CSV, and the journal builds your dashboard, calendar, reports and daily journal from it. You can tag setups, mistakes and grades, attach chart screenshots, and track whether you followed your plan.

It is built for intraday futures traders (ES, NQ and their micros especially), but stocks and crypto perpetuals import too.

- **Live site:** <https://d-rozier.github.io/>
- **New here?** Read the [Quick start](QUICKSTART.md).
- **Working on the code?** Read the [Developer guide](DEVELOPER.md).

## Privacy

Your journal stays on your device.

- Trades, journal notes, tags, settings and screenshots are saved in your browser's **IndexedDB** storage. A few display preferences (filters, chart units) are kept in `localStorage`. None of it is sent to a server, because there is no server: the site is static files.
- Because the data lives in one browser on one device, **clearing your browser data deletes your journal**. Use **Settings → Export backup (JSON)** regularly. The backup includes your screenshots, and you can restore it on another computer.
- On phones, add the journal to your Home Screen. Some in-app browsers (Reddit, Instagram and others) can wipe site data, and the journal warns you about this.

What the page does load from elsewhere:

| What | Why | What it sees |
|---|---|---|
| [GoatCounter](https://www.goatcounter.com/) (`drozier.goatcounter.com`) | Privacy-friendly visit counts | Page views, plus three kinds of events with no trade data in them: "trades imported" (that an import happened, not what), Reading List link clicks, and book review link clicks |
| Google Fonts | The Inter typeface | A normal font request from your browser |

Chart.js and html2canvas are bundled inside `index.html`, so they make no network requests.

## Supported platforms

Any CSV with either **one row per fill** (buy/sell, quantity, price, symbol, time) or **one row per completed trade** (entry and exit price and time) should import. If the columns aren't recognised, you match them once and the journal remembers that layout.

These have been tested or have special handling:

| Platform | Export | Notes |
|---|---|---|
| [Rithmic R Trader Pro](brokers/Rithmic.md) | Orders History, Completed Orders | One row per order |
| [NinjaTrader 8](brokers/NinjaTrader.md) | Trade Performance → Executions | One row per fill. The Trades export also works, with times only to the minute |
| [Tradovate](brokers/Tradovate.md) | Performance report, or Orders/Fills | Performance report has no commissions |
| [TopstepX / ProjectX](brokers/TopstepX.md) | Trades export | Timestamps with time zones are converted to your local time |
| [thinkorswim (Schwab)](brokers/thinkorswim.md) | Monitor → Account Statement | Has its own reader. Stocks and futures only; options are skipped |
| [VEST](brokers/VEST.md) | Order export | Has its own reader. Only executed rows are used |
| [Interactive Brokers](brokers/IBKR.md) | Trades / Flex query CSV | IBKR date formats handled |
| [Anything else](brokers/Other-platforms.md) | Any trade history, fills or performance CSV | Includes broker statements that mix trades with deposits, fees and dividends |

## Running it locally

There is no build step and nothing to install. The whole app is the single file `index.html`.

Serve the repository root with any static web server, for example:

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000/>.

Use a server instead of double-clicking `index.html`: the page links its manifest and icons with root-relative paths (`/manifest.webmanifest`, `/icon-192.png`), which don't resolve from a `file://` URL, and some browsers restrict storage for local files.

Your local copy has its own storage, separate from the live site's (storage is per website address), so you can experiment without touching your real journal.

## Deploying

The site is published with **GitHub Pages** from the root of the `main` branch. Pushing to `main` publishes it.

- It must be served from the **root of a domain** (like `https://<user>.github.io/`). Hosting it under a sub-path such as `/<repo>/` breaks the root-relative manifest and icon links.
- `404.html` redirects old links under `/trade-journal/` to the root, where the journal now lives.
- `manifest.webmanifest` and the icon files let people install the journal as an app (Add to Home Screen, or Install in Chrome/Edge).
- To use your own GoatCounter account, or none, change the `<script data-goatcounter=…>` tag in the `<head>` of `index.html`.

## Files

| File | What it is |
|---|---|
| `index.html` | The entire app: styles, bundled libraries and all the app's code |
| `404.html` | Not-found page and redirect for old `/trade-journal/` links |
| `manifest.webmanifest` | Install-as-app settings |
| `*.png`, `favicon.ico` | App icons |
| `docs/` | This documentation |

## License

MIT. See [`LICENSE`](../LICENSE).
