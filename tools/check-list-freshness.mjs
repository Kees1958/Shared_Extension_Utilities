// ── tools/check-list-freshness.mjs ───────────────────────────────────────────
// Is every list in lists/ registered, complete, consistent and fresh? (C44 — moved from 3P Matrix 5.2.1, 2026-12-04.)
//
//   • completeness: EVERY lists/util/*.default.js and lists/data/*.js file has a sources/data-sources.json entry
//     (builder-only reader modules in lists/util/ are declared in BUILDER_ONLY_READERS and need none)
//   • every registered file exists; a list module's entry count matches the register
//   • lists built from one raw snapshot (sameSnapshotAs) record the same sourceRelease
//   • updateOn "refresh": rebuilt from upstream within MAX_AGE_DAYS (in 3P Matrix this was "once per minor
//     release"; the shared lists have no extension version of their own)
//
// The per-extension review rule (reviewOn "major", owner 2026-12-04) is checked where the extension's version is
// known: in the extension's own tools/sync-shared-lists.mjs --check.
//
// Usage:  node check-list-freshness.mjs [--max-age-days N]
// Exit:   0 = all fresh · 1 = a list needs attention · 2 = check could not run (C38)
// ─────────────────────────────────────────────────────────────────────────────

import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join, basename } from "node:path";
import { LIB_UTIL, readListData, countEntries } from "./list-modules.mjs";
import { LISTS_ROOT, LISTS_DATA, REGISTER_FILE } from "./repo-layout.mjs";

// ── Settings (one place) ─────────────────────────────────────────────────────
const EXIT = Object.freeze({ OK: 0, FOUND: 1, DID_NOT_RUN: 2 });
const UPDATE_ON = Object.freeze({ REFRESH: "refresh" });
const MAX_AGE_DAYS_DEFAULT = 90;                          // a refreshed list older than this must be rebuilt
const MS_PER_DAY = 24 * 60 * 60 * 1000;
const LIST_MODULE_RE = /^([A-Za-z]+)\.default\.js$/;      // list module file name → module name
const DATA_MODULE_RE = /\.js$/;
// Reader modules kept in lists/util/ only so the builders can run (never copied by an extension).
export const BUILDER_ONLY_READERS = Object.freeze(["BloomFilter.js", "UrlUtils.js", "PublicSuffixList.js", "LazyJson.js",
                                                   "SuspiciousDomains.js", "RiskyHostingSites.js"]);

function didNotRun(msg) { console.error(`check-list-freshness: DID NOT RUN — ${msg}`); process.exit(EXIT.DID_NOT_RUN); }
function arg(name) { const i = process.argv.indexOf(`--${name}`); return i === -1 ? null : process.argv[i + 1]; }

const maxAgeDays = arg("max-age-days") === null ? MAX_AGE_DAYS_DEFAULT : Number(arg("max-age-days"));
if (!Number.isFinite(maxAgeDays) || maxAgeDays <= 0) didNotRun("--max-age-days needs a positive number");
let register;
try { register = JSON.parse(readFileSync(REGISTER_FILE, "utf8")); } catch (e) { didNotRun(`cannot read data-sources.json: ${e.message}`); }

const problems = [];
const lists = Object.entries(register.lists || {});
if (!lists.length) didNotRun("data-sources.json lists no data lists");

// Completeness: every list file in lists/ has a register entry.
const registeredFiles = new Set(lists.map(([, l]) => l.file));
const onDisk = [
  ...readdirSync(join(LISTS_ROOT, LIB_UTIL)).filter((f) => LIST_MODULE_RE.test(f)).map((f) => `${LIB_UTIL}/${f}`),
  ...readdirSync(join(LISTS_ROOT, LISTS_DATA)).filter((f) => DATA_MODULE_RE.test(f)).map((f) => `${LISTS_DATA}/${f}`)
];
for (const rel of onDisk) {
  if (!registeredFiles.has(rel)) problems.push(`${rel}: list with no data-sources.json entry — add it (and its tool, if built)`);
}
for (const f of readdirSync(join(LISTS_ROOT, LIB_UTIL))) {
  if (!LIST_MODULE_RE.test(f) && !BUILDER_ONLY_READERS.includes(f)) problems.push(`${LIB_UTIL}/${f}: neither a list module nor a declared builder-only reader`);
}

const now = Date.now();
for (const [id, list] of lists) {
  const file = join(LISTS_ROOT, list.file || "");
  if (!list.file || !existsSync(file)) { problems.push(`${id}: file missing (${list.file})`); continue; }
  const mod = LIST_MODULE_RE.exec(basename(file));
  if (mod) {
    let count = null;
    try { count = countEntries(mod[1], await readListData(LISTS_ROOT, mod[1])); }
    catch (e) { problems.push(`${id}: ${list.file} unreadable (${e.message}) — rebuild with ${list.tool}`); }
    if (count !== null && count !== list.entries) problems.push(`${id}: ${list.file} has ${count} entries, register says ${list.entries} — rebuild with ${list.tool}`);
  }
  if (list.tool && !list.updatedAt) problems.push(`${id}: never rebuilt by ${list.tool} — run it`);
  const twin = list.sameSnapshotAs && register.lists[list.sameSnapshotAs];
  if (list.sameSnapshotAs && (!twin || twin.sourceRelease !== list.sourceRelease)) {
    problems.push(`${id}: built from a different snapshot than ${list.sameSnapshotAs} (${list.sourceRelease} ≠ ${twin ? twin.sourceRelease : "missing"}) — rebuild both`);
  }
  if (list.updateOn === UPDATE_ON.REFRESH) {
    const age = Math.floor((now - Date.parse(list.updatedAt)) / MS_PER_DAY);
    if (!(age <= maxAgeDays)) problems.push(`${id}: last rebuilt ${list.updatedAt} (${age} days ago, limit ${maxAgeDays}) — run ${list.tool} --fetch`);
  }
}

if (problems.length) {
  console.error(`check-list-freshness: FAIL — ${problems.length} problem(s):`);
  for (const p of problems) console.error("  " + p);
  process.exit(EXIT.FOUND);
}
console.log(`check-list-freshness: PASS — ${lists.length} list(s) registered, complete and fresh (refresh limit ${maxAgeDays} days)`);
process.exit(EXIT.OK);
