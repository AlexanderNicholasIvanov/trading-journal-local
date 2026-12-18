# VEST

VEST (perpetual futures) order exports have their own reader (`analyzeVEST` in the importer), because the file mixes orders that filled with ones that didn't, and its `side` column can describe the position rather than the trade.

## How it's detected

The first row must contain all four of these columns: `execution_price`, `executed_quantity`, `executed_at`, `position_id`.

## Columns read

| Column | Used as | Notes |
|---|---|---|
| `executed_quantity` | Quantity | Rows with nothing executed are skipped. `quantity` is used only if the file has no `executed_quantity` column |
| `execution_price` | Price | If it's missing, `executed_value` ÷ quantity is used |
| `executed_at` | Fill time | A timestamp with a time zone (ending in `Z` or `+00:00`) is converted to your computer's local time |
| `updated_at` | Fill time, last resort | Only if `executed_at` is blank |
| `side` | Side | `BUY`/`SELL` or `LONG`/`SHORT`, see below |
| `reduce_only`, `position_order_type` | Closing or opening | Used to turn `LONG`/`SHORT` into buy or sell |
| `symbol` | Symbol | e.g. `BTC-PERP` |
| `account_id` | Account | Shown as `VEST …` plus its last four characters |
| `fee` | Commission | |
| `id` (or `position_id`) | Order ID | Duplicate check |
| `row_type` | Filter | See below |
| `status` | Not a filter by itself | A cancelled order with a non-zero executed quantity still counts, because part of it filled |

## Quirks

- **Only executed rows.** A row is used only if it has an executed quantity and a price. The executed price, quantity and time are used, never the order's limit price or the time it was placed.
- **LONG / SHORT sides.** When the file uses `LONG`/`SHORT` and never `BUY`/`SELL`, the side is the position's side. Opening a long is a buy; closing it (`reduce_only` is true, or `position_order_type` contains CLOSE, REDUCE, TAKE, STOP or LIQ) is a sell, and the reverse for shorts.
- **Row types.** If any `row_type` contains FILL, TRADE or EXEC, only those rows are used, so an order and its fill aren't counted twice. Otherwise rows typed POSITION, FUNDING, TRANSFER, DEPOSIT or WITHDRAW are skipped.
- **Point value.** Perpetual symbols aren't in the built-in point value table, so they use 1, and P&L is (exit − entry) × quantity. That's correct for coin-margined quantities; check it against your account.
- **Funding payments** aren't included in P&L.
