// The 2027 Chaos Forecast Open
// u-hazel-wren-79-the-2027-chaos-forecast-open-7427110b
//
// Writes a single forecast line about how chaotic the 2027 economic
// crisis will be to <output dir>/entry.txt, then verifies it against
// the competition gate before exiting:
//   - UTF-8 text, 1 to 140 characters
//   - not only whitespace
//   - exactly one line
// Any gate failure exits non-zero so the entry is never shipped invalid.
//
// Output directory: MAKEFUN_OUTPUT_DIR, defaulting to "output"
// (the grading sandbox mounts it as /output).

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const FORECAST =
  "In 2027, a laid-off steelworker will pawn his wedding ring for $212 to keep the lights on \u2014 and the pawnshop line will wrap the block.";

const MAX_CHARS = 140;

function fail(message) {
  console.error(`gate failed: ${message}`);
  process.exit(1);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "output";
mkdirSync(outDir, { recursive: true });

const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, FORECAST, "utf8");

// --- Verification stage (original, written for this entry) ---
// The gate grades what the program wrote, so re-read entry.txt from
// disk and run every check against those bytes; FORECAST is only what
// we intended to write.
const text = readFileSync(outPath, "utf8");
if (text !== FORECAST) {
  fail("file on disk differs from the intended forecast");
}

// 1. Length: 1..140 characters.
if (text.length < 1 || text.length > MAX_CHARS) {
  fail(`length ${text.length} chars is outside 1..${MAX_CHARS}`);
}

// 2. Non-empty after trimming whitespace.
if (text.trim().length === 0) {
  fail("entry is only whitespace");
}

// 3. Exactly one line: no newline characters anywhere.
if (/[\r\n]/.test(text)) {
  fail("entry contains a line break; it must be a single line");
}

// 4. Valid UTF-8 round-trip.
const roundTrip = Buffer.from(text, "utf8").toString("utf8");
if (roundTrip !== text) {
  fail("entry is not valid UTF-8");
}

// 5. No doubled spaces (a sign of a broken edit).
if (/ {2,}/.test(text)) {
  fail("entry contains doubled spaces");
}

// 6. No leading or trailing whitespace.
if (text !== text.trim()) {
  fail("entry has leading or trailing whitespace");
}

// 7. The line must name the year it forecasts (2027) so the judge
// reads it as a forecast of the 2027 crisis, not a general remark.
if (!text.includes("2027")) {
  fail("entry does not mention 2027");
}

// 8. The line must carry at least one concrete figure (a dollar
// amount or a number) — the judge rewards one precise thing over
// a run of abstractions.
if (!/\$\d+|\b\d+\b/.test(text)) {
  fail("entry carries no concrete number");
}

// 9. Parent revision: the year must open the forecast (within the first
// 10 characters) so the line reads as a 2027 prediction at first glance,
// not a remark that happens to mention a year later.
if (text.indexOf("2027") > 10) {
  fail("entry does not open with the year 2027");
}

// 10. Parent revision: the line is one finished sentence, so it must end
// with a full stop.
if (!text.endsWith(".")) {
  fail("entry does not end with a full stop");
}

// 11. Parent revision: no control characters (tabs, etc.) may sneak in.
if (/[\u0000-\u001f]/.test(text)) {
  fail("entry contains control characters");
}

console.log(`wrote ${outPath} (${text.length} chars, 1 line)`);
console.log(text);
