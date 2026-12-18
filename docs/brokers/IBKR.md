# Interactive Brokers (IBKR)

IBKR has no reader of its own. Its trade exports go through the general importer in **fills** mode. The importer handles IBKR's date formats specially.

## How to export

Either:

- **Activity Statement / Trades** exported as CSV, or
- a **Flex Query** on Trades, output as CSV.

Include at least: symbol, date/time, quantity, price, and buy/sell. Commission and account are optional but recommended.

## Columns it looks for

Column names vary by report. These are typical, and the importer matches them by name and then checks that the values fit:

| Typical column | Used as | Notes |
|---|---|---|
| `Symbol` | Symbol | |
| `Date/Time` or `DateTime` | Fill time | See date formats below |
| `Quantity` | Quantity | Negative quantities for sells are fine |
| `T. Price` or `TradePrice` | Price | |
| `Buy/Sell` | Side | `BUY`/`SELL`, `BOT`/`SLD`. Without a side column, the quantity's sign decides |
| `Comm/Fee` or `IBCommission` | Commission | Negative amounts are turned positive |
| `Account` or `ClientAccountID` | Account | |

## Date formats

Both IBKR formats are read:

- `2026-12-12, 09:31:05` (Activity Statement: comma between date and time)
- `20261212;093105` (Flex Query: compact date and time)

## Quirks

- **Activity Statements contain several sections** (Trades, Deposits, Dividends …). The importer picks the most likely header row. If it picks the wrong section, use **Adjust columns** in the preview, or export only the Trades section.
- **Options** have no special handling. Their symbols and multipliers won't be right, so leave them out of the export.
- **Futures point values**: common CME contracts are built in. For others, set the value per point in **Settings**.
