# thinkorswim (Schwab)

thinkorswim's Account Statement is one file with several sections in it, so it has its own reader (`analyzeTOS` in the importer).

## How to export

1. Use the **desktop app**; the phone app can't export.
2. Go to **Monitor → Account Statement**.
3. Set the **From** and **To** dates and click **Apply**.
4. Click the menu icon at the top-right of the statement → **Export to File**, and drop that CSV into **Add trades** as it is.

## How it's detected

The file is treated as a thinkorswim statement when one of its first 12 rows starts with `Account Statement for`, and it has a section called `Cash Balance` or `Account Trade History`.

## What's read

### 1. Cash Balance (preferred)

Rows with `TYPE` = `TRD` are fills. The description is read with this pattern:

```
BOT +1 /ESZ26:XCME @6000.25
SOLD -100 AAPL @231.00
```

| Taken from | Used as |
|---|---|
| `BOT` / `SOLD` | Side |
| The signed number | Quantity |
| The symbol | Symbol. `/ESZ26:XCME` becomes `ESZ6` |
| After `@` | Price |
| `DATE` + `TIME` | Fill time |
| `REF #` | Order ID |
| `Misc Fees` + `Commissions & Fees` | Commission for the fill |

### 2. Account Trade History (fallback)

Used only when Cash Balance has no trades. Columns: `Exec Time`, `Side`, `Qty`, `Symbol`, `Type`, `Price`. This section has **no fees**, so commission comes from your rates in **Settings**, and the import says so.

## Quirks

- **Options are skipped.** Any Cash Balance trade that doesn't match the pattern above, and any Trade History row whose type isn't `STOCK`, `FUTURE` or `ETF`, is counted and reported as skipped.
- **Account name** is `thinkorswim …1234`, using the last four digits of the account number in the statement heading.
- **Stocks** use $1 per point, so P&L is (exit − entry) × shares.
