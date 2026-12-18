# NinjaTrader 8

**Import the Executions export.** It has one row per fill, with times to the second and a unique ID for every fill, which is what the journal is built around.

## How to export

1. In the Control Center, open the **Executions** tab.
2. Show the account and days you want.
3. Right-click the grid → **Export** and save it as CSV. NinjaTrader names the file like `NinjaTrader Grid 2026-12-17 05-20 PM.csv`.
4. Drop it into **Add trades**.

> The in-app import guide currently says to use **Trade Performance → Trades** instead. That's out of date; follow the steps above.

## Format

One row per fill, read in **fills** mode by the general importer (there's no NinjaTrader-specific reader). The header looks like:

```
Instrument,Action,Quantity,Price,Time,ID,E/X,Position,Order ID,Name,Commission,Rate,Account,Connection,
```

## Columns read

| Column | Used as | Notes |
|---|---|---|
| `Instrument` | Symbol | `ES 12-26` becomes `ESZ6`, `ES 03-27` becomes `ESH7` (month number → futures month code, last digit of the year) |
| `Action` | Buy / Sell | `Buy` or `Sell` |
| `Quantity` | Quantity | |
| `Price` | Fill price | |
| `Time` | Fill time | e.g. `12/17/2026 9:27:37 AM`. Read as month/day/year, in the platform's time |
| `ID` | Fill ID | Unique per fill, so re-importing the same fills is skipped as a duplicate |
| `Commission` | Commission for that fill | e.g. `$2.17`. Taken as the total for that row |
| `Account` | Account | e.g. `66739!AMP!ac66739` |

Ignored: `E/X`, `Position`, `Order ID`, `Name`, `Rate`, `Connection`. The journal works out entries, exits and position size itself from the order of the fills.

## Quirks

- **Several fills at the same moment.** A 3-contract order often fills as three 1-contract rows with the same time. They're combined into one trade, as long as the account and instrument match.
- **Dates are month/day/year.** NinjaTrader's US-format dates read correctly. If your Windows region writes dates day/month (`17/12/2026`), dates with a day of 12 or less will be read the wrong way round. Switch NinjaTrader to US date format before exporting.
- **Point values.** ES, MES, NQ, MNQ, YM, MYM, RTY, M2K, CL, MCL, GC, MGC, SI, SIL, NG, ZB, ZN, ZF, ZT, 6E, 6J and HG are built in. For any other instrument, set the money value per point in **Settings**, or its P&L will be wrong.
- **Overlapping exports are fine.** Because every fill has its own `ID`, exporting a wider date range later only adds the new fills.

## The Trade Performance "Trades" export

The **Trade Performance → Trades** export (`Trade number, Instrument, Account, Strategy, Market pos., Qty, Entry price, …`) still imports, as one trade per row, but don't use it:

- Its times are only to the minute, so trade durations and time-of-day reports lose precision.
- Rows have no unique ID, so duplicates are detected by row position. Re-exporting a different date range that overlaps an earlier import can **import the same trades twice**.
- Importing it and the Executions export for the same days **counts every trade twice**, because the two files don't share any IDs.

If you have already imported Trades exports, delete those days' trades (or restore from a backup) before importing Executions for the same days.
