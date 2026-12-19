const fs = require("node:fs");
const assert = require("node:assert/strict");
const html = fs.readFileSync("index.html", "utf8");
function closure(name) {
  const start = html.indexOf(`const ${name} = (() => {`);
  assert(start >= 0);
  const end = html.indexOf("})();", start);
  assert(end > start);
  return html.slice(start, end + 5);
}
const {Core, Imp} = new Function(closure("Core") + "\n" + closure("Imp") + "\nreturn {Core, Imp};")();
const header = "Name,Symbol,Side,Status,Filled,Total Qty,Price,Avg Price,Time-in-Force,Placed Time,Filled Time";
const rows = [
  "Example,ABC,Buy,Filled,10,10,@10,10,DAY,10/07/2026 09:30:00 EDT,10/07/2026 09:30:00 EDT",
  "Example,ABC,Sell,Filled,10,10,@11,11,DAY,10/07/2026 10:00:00 EDT,10/07/2026 10:00:00 EDT",
  "Example,ABC,Buy,Cancelled,3,10,@10,10,DAY,10/07/2026 09:00:00 EDT,10/07/2026 09:01:00 EDT",
  "Example,ABC,Buy,Filled,1,1,@10,10,DAY,10/07/2026 09:00:00 EDT,10/07/2026 09:01:00 PST",
  "Example,ABC 202701 C100,Buy,Filled,1,1,@10,10,DAY,10/07/2026 09:00:00 EDT,10/07/2026 09:01:00 EDT"
];
const result = Imp.analyze([header,...rows].join("\n"));
assert.equal(result.source, "Webull");
assert.equal(result.fills.length, 2);
assert.equal(result.skipped, 3);
assert(result.warnings.some(w => w.includes("partial fills")));
assert.equal(result.fills[0].t, Imp.parseTime("2026-10-07T09:30:00-04:00"));
assert.equal(result.fills[0].c, null);
const duplicates = Imp.analyze([header, rows[0], rows[0]].join("\n")).fills;
assert.equal(new Set(duplicates.map(f => f.k)).size, 2);
assert.deepEqual(duplicates.map(f => f.k), Imp.analyze([header, rows[0], rows[0]].join("\n")).fills.map(f => f.k));
const trades = Core.buildTrades(result.fills, {});
console.log("Webull fills:", result.fills.length, "skipped:", result.skipped, "trades:", JSON.stringify(trades));
assert.equal(trades.length, 1);
assert.equal(trades[0].gross, 10);
assert.equal(trades[0].pv, 1);
const es = Imp.analyze([header,rows[0].replace("ABC","ES"),rows[1].replace("ABC","ES")].join("\n"));
const esTrade = Core.buildTrades(es.fills, {})[0];
assert.equal(esTrade.gross, 10);
assert.equal(esTrade.pv, 1);
assert.equal(Core.buildTrades(es.fills.map(({asset,...f}) => f), {})[0].pv, 50);
console.log("Stock and futures multiplier tests passed");
const tzHeader = "Account,T/D,S/D,Currency,Type,Side,Symbol,Qty,Price,Exec Time,Comm,Gross Proceeds,Net Proceeds";
const tzRows = [
  "Demo,10/07/2026,10/09/2026,USD,Stock,SS,ABC,10,10,09:30:00,1,100,99",
  "Demo,10/07/2026,10/09/2026,USD,Stock,BC,ABC,10,9,10:00:00,1,-90,-91",
  "Demo,02/30/2026,03/02/2026,USD,Stock,B,ABC,10,10,09:30:00,0,-100,-100",
  "Demo,10/07/2026,10/09/2026,CAD,Stock,B,ABC,10,10,09:30:00,0,-100,-100"
];
const tzCsv = [tzHeader, ...tzRows].join("\n"), tz = Imp.analyze(tzCsv);
assert.equal(tz.source, "TradeZero-style");
assert.equal(tz.fills.length, 2); assert.equal(tz.skipped, 2);
assert.equal(tz.fills[0].side, "S"); assert.equal(tz.fills[1].side, "B");
assert.equal(tz.fills[0].asset, "stock"); assert.equal(tz.fills[0].c, null);
assert.equal(tz.fills[0].t, "2026-10-07T09:30:00.000");
assert(tz.warnings.some(w => w.includes("local time zone")));
assert(tz.warnings.some(w => w.includes("Fees and rebates")));
const tzTrades = Core.buildTrades(tz.fills, {});
assert.equal(tzTrades.length, 1); assert.equal(tzTrades[0].gross, 10);
const tzDup = Imp.analyze([tzHeader,tzRows[0],tzRows[0]].join("\n")).fills;
assert.equal(new Set(tzDup.map(f => f.k)).size, 2);
assert.deepEqual(tz.fills.map(f => f.k), Imp.analyze(tzCsv).fills.map(f => f.k));
console.log("TradeZero-style tests passed");
const tzOption = Imp.analyze([tzHeader,tzRows[0].replace(",Stock,",",Option,")].join("\n")); assert.equal(tzOption.fills.length,0); assert.equal(tzOption.skipped,1);
assert(result.warnings.some(w => w.includes("assumed to be stocks"))); assert(tz.warnings.some(w => w.includes("assumed to be stocks")));
