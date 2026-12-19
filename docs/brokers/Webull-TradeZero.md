# Webull and TradeZero-style CSVs

These readers have synthetic tests, not validation against real exports. Preview the import and reconcile quantities, dates and P&L with the broker before relying on it.

## Webull order history
Request and save the order-history CSV using [Webull's export instructions](https://www.webull.com/help/faq/992-How-do-I-get-a-copy-of-my-transaction-history). Drop it into Add trades.

The recognized header includes Symbol, Side, Status, Filled, Total Qty, Avg Price, Placed Time and Filled Time. Only fully Filled ticker-shaped rows with EST or EDT filled timestamps are included and assumed to be stocks. Other assets with ticker-shaped symbols may be misclassified. Each order becomes one fill at its average price and filled time, not its individual executions. Common option-symbol formats and other unsupported rows are skipped; non-Filled orders with executed quantity produce a partial-fill warning. Fees are not read from this layout.

## TradeZero-style T/D CSV (experimental)
The recognized execution layout requires Account, T/D, S/D, Currency, Type, Side, Symbol, Qty, Price, Exec Time, Comm, Gross Proceeds and Net Proceeds. This is based on a T/D-style template and has not been verified against a real TradeZero export; other versions may need mapping. Ticker-shaped USD rows with B, S, SS and BC sides are assumed to be stocks. Explicit option, crypto, futures and forex types are skipped, but asset classification is not definitive. T/D must be MM/DD/YYYY and Exec Time HH:MM:SS. They are interpreted in the computer's local time zone. Fees and rebates are not imported.

For both readers, imported stock fills use $1 per share per price point even if a ticker resembles a futures root. Review warnings and configure commissions as appropriate. Duplicate detection uses the execution attributes and an ordinal for identical rows; overlapping exports with indistinguishable executions can be ambiguous. Reconcile after import. No credentials or brokerage connection are needed.

Run the synthetic checks from the repository root: `node tests/test_broker_imports.js`.
