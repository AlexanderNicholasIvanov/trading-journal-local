# Lightspeed-style web blotter CSV (experimental)

This reader has only synthetic tests, not a verified Lightspeed export. Back up before importing and reconcile fills, dates, quantities, commissions and P&L with the broker. It is not a financial or security audit.

TradeTally's [export guide](https://tradetally.io/docs/usage/importing-trades/#web-portal-export) describes downloading a blotter from the Lightspeed website under Reports. If the download is a ZIP, extract the CSV first; this app accepts CSV, not ZIP.

Auto-detection looks for Symbol, Trade Date, Execution Time, Price, Qty (or Quantity), Side and Commission Amount on the first row. Other CSVs with the same headings can also match; the label is therefore Lightspeed-style, not proof of origin. B/Buy and S/Sell are accepted. Trade Number and Sequence Number, when present, participate in reimport keys.

- Dates must be MM/DD/YYYY or YYYY-MM-DD, with a 24-hour execution time (HH:MM, optional seconds and milliseconds). Times are treated as America/New_York, then converted to this computer's local time. Ambiguous or nonexistent DST times and invalid rows are skipped. Verify the export's timezone.
- Ticker-shaped symbols of up to six characters are assumed to be stocks. Recognized option/future/crypto/forex labels and unsupported symbols are skipped, but this is not comprehensive asset detection. Verify every asset type and multiplier.
- Commission Amount is treated as a cost. Other fees and rebates are not imported; a blank commission may use the app's configured fallback. Reconcile net P&L and settings.
- Import one account at a time or use an account override. Without stable trade and sequence numbers, identical fills use occurrence order in the reimport key; overlapping exports require reconciliation.

The timezone assumption is informed by [TradeTally's Lightspeed reader](https://github.com/GeneBO98/tradetally/blob/main/backend/src/utils/csv/parsers/lightspeed.js). Neither source guarantees every export variant. A sanitized header and fictionalized row from an actual export would help verify the mapping.
