# Tradovate

Tradovate has two useful exports. Both import with the general importer, and both are detected automatically.

## How to export

1. Open **Reports** (Account Reports).
2. Choose **Performance**, or **Orders** / **Fills**.
3. Set the date range and download the report as CSV.

## Performance report: one trade per row

Each row is a matched buy and sell. The importer reads it in **trades** mode using the buy/sell columns.

| Column | Used as | Notes |
|---|---|---|
| `symbol` | Symbol | |
| `qty` | Quantity | |
| `buyPrice` | Buy price | |
| `sellPrice` | Sell price | |
| `boughtTimestamp` | Buy time | |
| `soldTimestamp` | Sell time | |
| `pnl` | Not used for P&L | Matched, but P&L is always recalculated from prices and point value |

**Long or short** is worked out from the timestamps: if the buy came first it's a long, if the sell came first it's a short.

Quirks:

- **No commissions.** The Performance report has no fee column, so commission comes from your round-turn rates in **Settings**.
- **Account.** If the report has no account column, trades go into an account called `Default`. Type a name in **Account name** in the import window to file them under a real account.
- **Duplicates are detected by row position.** Re-exporting an overlapping date range can import trades twice. The Orders/Fills export doesn't have this problem.

## Orders / Fills report: one fill per row

Read in **fills** mode, like [Rithmic](Rithmic.md). The importer prefers the column that names the actual fill:

| Looks for | Used as |
|---|---|
| `B/S` | Side |
| `filledQty` / `Filled Qty` | Quantity |
| `Avg Fill Price` / `avgPrice` | Price |
| `Contract` | Symbol |
| `Fill Time` | Time |
| `Account` | Account |
| `Status` | Cancelled and other unfilled orders are skipped |
| order ID column | Duplicate check |

This is the better choice if you import overlapping date ranges, since each order has its own ID.

## Checking

If something looks off, open **Adjust columns** in the import preview to see and change which column was used for what.
