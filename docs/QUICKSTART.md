# Quick start

This guide takes you from an empty journal to a reviewed trading day. You need a browser and a CSV export of your trades. Nothing to install, no account.

## 1. Open the journal and keep it safe

Open <https://d-rozier.github.io/>. The journal saves everything **in this browser on this device**, and nothing goes to a server.

- **On a phone**, add it to your Home Screen first (the journal offers to show you how). Some in-app browsers, like Reddit's or Instagram's, can wipe saved data.
- **On a computer**, Chrome and Edge show an **Install** button in the address bar.
- Whichever you use, **export a backup** now and then (step 8).

Want to look around first? On the empty dashboard, click **Explore with sample data**. You'll get 30 days of made-up ES trades, already tagged. Remove them later with **Remove sample data** in the banner.

## 2. Export your trades

Every platform calls it something different: trade history, fills, executions, orders or performance. Export it as **CSV**.

The import window has step-by-step instructions for Rithmic, NinjaTrader, Tradovate, TopstepX, thinkorswim and "any other platform". For details on each, see the [platform guides](README.md#supported-platforms).

> **NinjaTrader:** export **Trade Performance → Executions** (the Trades tab works too, but only to the minute). See [NinjaTrader](brokers/NinjaTrader.md).

## 3. Import

1. Click **Add trades** at the top of the side menu.
2. Drop one or more CSV files on the box (or click it to choose them, or paste the CSV text).
3. Check the preview:
   - **Executions found / New / Already imported.** Anything you've imported before is skipped automatically, so dropping a whole week again is safe.
   - **Trades** and **Net P&L** for what's about to be added.
   - **Read as…** shows which column was used for what. If something's wrong, click **Adjust columns**.
4. Click **Import**.

Things the preview may ask of you:

- **"This file has times but no dates."** Pick the **Trade date**, then import.
- **"I couldn't fully recognize the columns."** Choose whether each row is *one fill / order* or *one complete trade*, check the guesses, and click **Use these columns**. Files with the same columns will import automatically from then on.
- **"New instrument … uses $1 per point."** Fine for stocks. For a futures contract the journal doesn't know, set its value per point in Settings (next step).
- **"Position(s) are still open."** The trade closes when you import the day that has the exit.
- **Account name (optional)** files everything in this import under one account, which is useful when the export has no account column.

No CSV? Use the **Add trade manually** tab.

## 4. Set commissions, risk and currency

Open **Settings**.

- **Commissions & risk by instrument.** Every symbol you've imported gets a row:
  - **Commission**: round-turn, per contract (or per share). Only used when your export has no commission column. Without either, P&L is gross and the dashboard tells you so.
  - **Default risk**: your usual stop, in points (or price per share). It turns P&L into **R-multiples**.
  - **Money per point**: what a 1-point move is worth for one contract. Common futures are filled in. A **⚠ Set $ per point** flag means the journal guessed.
- **Fallback commission / default risk** apply to any instrument you haven't set.
- **Currency** changes the symbol shown on amounts. It doesn't convert anything.
- **Mistake tags** and **Emotion tags**: edit the lists, one per line.

## 5. Build your playbook

Open **Playbook**. A **setup** is a pattern you trade, with rules a trade must meet. Click **Add example setups** to start from three examples, or **+ New setup** to write your own. Each setup card shows its own win rate, profit factor and R stats over time.

## 6. Review each trade

Click any trade (on the dashboard, in the journal or in the Trade Log) to open its panel:

- **Setup**, and tick the **rules** it met
- **Followed my plan?** Yes / No
- **Grade**: A+ to B-
- **Mistakes**: click the tags that apply
- **Emotion at entry**
- **Initial risk (points)**, if this trade's stop differed from your default
- **Notes**
- **Chart screenshot**: paste (Ctrl/Cmd+V), drop, or click to upload
- **Executions**: the fills that make up the trade

Everything saves as you go. Use the **‹ ›** arrows (or the arrow keys) to step through trades.

The **Trade Log** has a **Needs review** filter showing trades without a setup or a plan mark.

## 7. Journal the day

Open **Daily Journal**. Each trading day has:

- the day's stats and an intraday P&L curve, and its trades
- **Pre-market screenshots**: drop images, click to browse, click **Paste screenshot**, or press Ctrl/Cmd+V while hovering over the box or right after clicking it
- a **Pre-market plan** and a **Post-session review**
- a **Mood** for the day

To write a plan before you've traded, pick a date and click **+ Journal entry**.

## 8. Back up

**Settings → Your data**:

- **Export backup (JSON)**: everything, screenshots included. Keep it somewhere safe.
- **Restore backup**: merges a backup into this journal. Trades already here aren't duplicated, and your existing notes and tags win over the backup's.
- **Export trades (CSV)**: a spreadsheet of your closed trades with all their tags.

Restoring a backup is also how you move your journal to another computer or browser.

## Find your way around

| Page | What it's for |
|---|---|
| **Dashboard** | Net P&L, win %, profit factor, day win %, average win/loss, Edge score, cumulative and daily P&L charts, recent trades, and a month calendar (click a day to open it in the journal) |
| **Daily Journal** | One card per day: stats, trades, screenshots, plan and review |
| **Trade Log** | Every trade in a sortable table, with filters and CSV export |
| **Reports** | Overview stats and drawdown, then breakdowns by setup, mistake, day and time, hold time, long vs short, symbol and account, R-multiple, and emotion |
| **Playbook** | Your setups and their rules, with stats per setup |
| **Progress Tracker** | How often you followed your plan, your clean-day streak, a 26-week discipline heatmap, and P&L with and without plan-breaking trades |
| **Notebook** | Free-form notes: lessons, rule changes, weekly reviews |
| **Reading List** | Recommended trading books |
| **Settings** | Commissions, risk, point values, currency, tags, backups |
| **Folders** | Winning Trades, Winning Entries, Losing Trades, Losing Entries: screenshot galleries. Drop images onto a folder in the side menu, or paste on its page |

The bar at the top filters most pages by **date range** (it starts on *This month* every visit), **account**, **symbol** and **setup**. Many charts and the calendar can switch between money and **R**. The camera button saves a picture of the current page, and the moon/sun button switches dark mode.

## How the numbers are worked out

- **Trades are built from fills**, per account and symbol: a trade starts when you go from flat to a position and ends when you're flat again. Adding to a position is part of the same trade, and a reversal closes one trade and opens another. Exit P&L is matched first-in, first-out.
- **Gross P&L** = points × contracts × value per point. **Net** subtracts commission.
- **R** = points gained ÷ initial risk in points.
- **Win %** ignores breakeven trades. **Day win %** is the share of winning days among days that won or lost.
- **Edge score** (0–100) averages six parts: win %, profit factor, average win/loss, recovery factor, day win %, and discipline (how often you followed your plan).
