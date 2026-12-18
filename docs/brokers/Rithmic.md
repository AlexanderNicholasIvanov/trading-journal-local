# Rithmic R Trader Pro

Rithmic is the format the journal was first built for. Any account you trade through R Trader Pro exports the same way.

## How to export

1. Open **Orders History** (or **Recent Orders** for today) and pick your account and date.
2. In **Completed Orders**, right-click the column headers → **Add/Remove columns**. Make sure these are shown: **Account**, **Status**, **Buy/Sell**, **Symbol**, **Qty Filled**, **Avg Fill Price**, **Order Number**, **Update Time**, and **Commission** if you have it.
3. Export the list as CSV and drop it into **Add trades**. You can drop several days at once; anything already imported is skipped.

## Format

One row per order, read in **fills** mode by the general importer. The file can contain section titles such as `Completed Orders` and `Working Orders`, each followed by its own header row.

## Columns read

| Column | Used as | Notes |
|---|---|---|
| `Buy/Sell` | Side | `B`/`S` or `Buy`/`Sell` |
| `Qty Filled` | Quantity | Preferred over `Qty To Fill`, which is the order size, not what filled |
| `Avg Fill Price` | Price | Preferred over a plain `Price` (limit price) column |
| `Symbol` | Symbol | e.g. `ESZ6` |
| `Update Time` | Fill time | Needs a date in it. If it's only a time, the import asks you for the trade date |
| `Account` | Account | |
| `Status` | Filter | Rows that are cancelled, rejected, expired, working, pending, parked or inactive are skipped |
| `Order Number` | Order ID | Part of the duplicate check |
| `Commission` | Commission | Total for the row |

## Quirks

- **Sections.** A row with at most two filled cells, containing "orders", "fills", "trades" or "executions" and no digits, starts a new section. Rows in sections whose title contains *working*, *open*, *pending* or *parked* are ignored, so open orders never become fills.
- **Times without dates.** Recent Orders can export times only (`09:31:05`). When that happens a **Trade date** box appears in the import window. Pick the date before importing.
- **Per-contract commission rates aren't multiplied.** A column such as `Commission Fill Rate` is taken as the total commission for the row, not a rate per contract. For multi-contract orders, leave that column out of the export and set a round-turn commission per instrument in **Settings** instead.
- **Partially filled orders** import with the quantity that filled.
