# Other platforms

Any platform that can export trade history as CSV should work. Everything that isn't [thinkorswim](thinkorswim.md) or [VEST](VEST.md) goes through the general importer (`Imp.analyze` in `index.html`), which this page describes.

## How to export

Look for a report called **trade history**, **fills**, **executions**, **orders** or **performance**, and export it as **CSV**. If you only get an Excel file, open it in Excel and use **File → Save As → CSV**.

## What the importer accepts

Two layouts:

- **One fill per row:** side (buy/sell), quantity, price, symbol and time. Each order or execution is a row.
- **One trade per row:** symbol, quantity, entry and exit prices, and entry and/or exit time. Either *entry/exit* columns or *buy/sell* price and time columns.

It reads files as UTF-8, UTF-16 or Windows-1252, and separated by commas, semicolons or tabs.

## How it reads a file

1. **Find the header row.** Of the first 60 rows, the one with the most cells that look like known column names. Title rows and summaries above the table are skipped.
2. **Remembered layouts first.** If you've matched columns for a file with exactly the same headers before, that mapping is reused.
3. **Match columns by name**, in English and German (`Kauf`/`Verkauf`, `Stück`, `Kurs`, `Gebühr`, `Datum` …). A column is used only if at least 60% of its first 40 values fit (prices are positive numbers, times parse as times, and so on).
4. **Try one-trade-per-row first.** It's chosen if there's a symbol, entry and exit price (or buy and sell price), and some time or date.
5. **Otherwise one-fill-per-row**, filling gaps by looking at the values: futures-style symbols, buy/sell words, date-and-time values, decimal prices, small whole-number quantities.
6. **If something required is still missing**, you get the column matcher with its best guesses filled in. Your choice is saved under **Settings** for files with the same headers.

## Values it understands

- **Sides:** `B`, `S`, `Buy`, `Sell`, `Bot`, `Sld`, `Bought`, `Sold`, `Long`, `Short`, `Buy to open`, `Sell to close` and similar, `Kauf`, `Verkauf`. With no side column, a negative quantity means sell.
- **Numbers:** `$1,234.50`, `(12.50)` and `12.50-` as negatives, European `1.234,50` and `12,5`, currency codes before or after.
- **Dates:**
  - `2026-12-17 09:31:05`, ISO with `T`, with or without milliseconds
  - `12/17/2026 9:31:05 AM`. **Slash dates are always read month/day/year**
  - `17.12.2026 09:31`. Dot dates are day.month.year
  - `20261217`, and IBKR's formats
  - Excel serial numbers (`46373.39`)
  - A timestamp with a time zone (`Z`, `+01:00`) is converted to your computer's local time. Anything else is used as written
  - Times with no date: you're asked for the trade date
- **Symbols:** `ESZ6`, `ESZ2026`, `ES DEC 26`, `ES 12-26` and `/ESZ26` all become `ESZ6`. Exchange suffixes like `.CME` or `:XCME` are removed.

## Statements that mix trades with other activity

Some brokers (common with European apps) put trades, deposits, transfers, fees and dividends in one file, with a single **type** column. That column is still used as buy/sell when at least one value is a trade and 80% of values are either trades or recognised non-trades.

- Rows typed as **deposit, withdrawal, transfer, cash transfer, fee, interest, dividend, tax, bonus, reward, saveback, round up, card** (and German equivalents such as `Einzahlung`, `Auszahlung`, `Zinsen`, `Dividende`, `Steuer`, `Gebühr`, `Überweisung`) are skipped.
- **Savings plan** executions (`Savings plan`, `Sparplan`, `Sparplanausführung`) count as **buys**.

The type value has to *start with* a recognised word. Combined values like `BUY - MARKET` aren't recognised; use **Adjust columns** to pick a different column if one exists.

## Rows that are skipped

- Status contains cancel, reject, expire, working, pending, parked or inactive (unless it also says *fill*)
- No usable symbol, side, quantity, price or time
- A repeat of the header row
- Rows under a section title containing *working*, *open*, *pending* or *parked*

## Duplicates

Every imported fill gets a key built from its account, symbol, side, quantity, price, time and order ID. Fills whose key already exists are skipped, so importing the same day twice is safe.

For **one-trade-per-row** files there's no order ID, so the key is built from the trade itself (account, symbol, side, quantity, entry and exit prices and times), with a counter for identical rows in the same file. Re-importing the same file or an overlapping date range is safe. Trades imported before this change are matched the same way.

## After import

- **Commission:** from the file if it has a commission column (for one-trade-per-row files, split half to the entry, half to the exit). A column named as a rate (e.g. `Commission Fill Rate`) is per contract and multiplied by quantity. Otherwise the round-turn rate per instrument from **Settings** × contracts.
- **Point value:** built in for common CME futures. Unknown symbols use 1 (right for stocks), and the preview warns you. Set the real value in **Settings**.
- **No long/short column** in a one-trade-per-row file: if there's a P&L column, the direction is worked out from it. Otherwise the trade is imported as long, with a warning.
