// ── tools/build-manifest.mjs ─────────────────────────────────────────────────
// Writes lists.json — the release record the extensions' sync tool reads:
//   { version, files: { "<path in lists/>": sha256 }, review: { "<path in lists/>": { reviewOn, reviewedForMajor } } }
// files = every list registered in sources/data-sources.json (the copyable files); review = the lists the owner
// reviews at every major release of any extension (reviewOn "major", owner 2026-12-04).
//
// Usage:  node build-manifest.mjs --version <YYYY.MM.DD[-n]>   write (run last, before tagging lists-<version>)
//         node build-manifest.mjs --check                       fail when lists.json is not current
// Exit:   0 = written / current · 1 = not current · 2 = did not run (C38)
// ─────────────────────────────────────────────────────────────────────────────

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { LISTS_ROOT, REGISTER_FILE, LISTS_MANIFEST_FILE } from "./repo-layout.mjs";

// ── Settings (one place) ─────────────────────────────────────────────────────
const TOOL = "build-manifest";
const EXIT = Object.freeze({ OK: 0, FAILED: 1, DID_NOT_RUN: 2 });
const HASH = "sha256";
const JSON_INDENT = 2;
const VERSION_RE = /^\d{4}\.\d{2}\.\d{2}(-\d+)?$/;                   // date of the lists release, -n for a 2nd that day

function didNotRun(msg) { console.error(`${TOOL}: DID NOT RUN — ${msg}`); process.exit(EXIT.DID_NOT_RUN); }
function argOf(name) { const i = process.argv.indexOf(`--${name}`); return i === -1 ? null : process.argv[i + 1]; }

let register;
try { register = JSON.parse(readFileSync(REGISTER_FILE, "utf8")); } catch (e) { didNotRun(`cannot read data-sources.json: ${e.message}`); }
const lists = Object.values(register.lists || {});
if (!lists.length) didNotRun("data-sources.json lists no data lists");

const files = {};
const review = {};
for (const l of [...lists].sort((a, b) => a.file.localeCompare(b.file))) {
  const path = join(LISTS_ROOT, l.file);
  if (!existsSync(path)) didNotRun(`registered file missing: lists/${l.file}`);
  files[l.file] = createHash(HASH).update(readFileSync(path)).digest("hex");
  if (l.reviewOn) review[l.file] = { reviewOn: l.reviewOn, reviewedForMajor: l.reviewedForMajor || {} };
}

if (process.argv.includes("--check")) {
  let current;
  try { current = JSON.parse(readFileSync(LISTS_MANIFEST_FILE, "utf8")); } catch (e) { didNotRun(`cannot read lists.json: ${e.message}`); }
  const same = JSON.stringify(current.files) === JSON.stringify(files) && JSON.stringify(current.review) === JSON.stringify(review);
  if (!same) { console.error(`${TOOL}: FAIL — lists.json is not current (run with --version <YYYY.MM.DD>)`); process.exit(EXIT.FAILED); }
  console.log(`${TOOL}: PASS — lists.json ${current.version} matches ${Object.keys(files).length} files`);
  process.exit(EXIT.OK);
}

const version = argOf("version");
if (!version || !VERSION_RE.test(version)) didNotRun("--version <YYYY.MM.DD[-n]> is required");
writeFileSync(LISTS_MANIFEST_FILE, JSON.stringify({ version, files, review }, null, JSON_INDENT) + "\n");
console.log(`${TOOL}: wrote lists.json — version ${version}, ${Object.keys(files).length} files, ${Object.keys(review).length} under review`);
process.exit(EXIT.OK);
