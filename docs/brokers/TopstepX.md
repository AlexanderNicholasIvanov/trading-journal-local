# TopstepX / ProjectX

TopstepX and other ProjectX-based platforms export one row per completed trade. The general importer reads it in **trades** mode.

## How to export

1. Open your **Trades** (trade history) view.
2. Set the date range.
3. Use the **Export** / download CSV button and drop the file into **Add trades**.

## Columns read

| Column | Used as | Notes |
|---|---|---|
| `ContractName` | Symbol | |
| `EnteredAt` | Entry time | See time zones below |
| `ExitedAt` | Exit time | |
| `EntryPrice` | Entry price | |
| `ExitPrice` | Exit price | |
| `Size` | Quantity | |
| `Type` | Long / Short | |
| `Fees` | Commission | Total for the trade. Split half on the entry, half on the exit |
| `PnL` | Backup for direction only | P&L is always recalculated from prices and point value |

Ignored: `Id`, `TradeDay`, `TradeDuration`.

## Quirks

- **Time zones.** Timestamps that carry a zone (`… +00:00`, `…Z`) are converted to **your computer's local time**. Times without a zone are used exactly as written. Time-of-day reports therefore use your local clock for TopstepX imports.
- **Account.** If the export has no account column, trades go into an account called `Default`. Type a name in **Account name** in the import window to keep evaluation and funded accounts apart.
- **Duplicates are detected by row position.** Each row becomes an entry fill and an exit fill whose duplicate-check key includes the row's position in the file. Importing the exact same file again is safe. Importing a different date range that overlaps an earlier one can import the overlapping trades twice, so export non-overlapping ranges.
