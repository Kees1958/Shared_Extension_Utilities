// ── tools/check-all.mjs ──────────────────────────────────────────────────────
// Runs every check of this repository, in order; run it before tagging a lists release.
//   syntax of every tool and list module · each builder's own --check · whitelist gate · freshness · lists.json current
// Usage:  node check-all.mjs
// Exit:   0 = all pass · 1 = a check failed · 2 = a check did not run (C38)
// ─────────────────────────────────────────────────────────────────────────────

import { execFileSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { LISTS_ROOT, LISTS_DATA, LISTS_UTIL } from "./repo-layout.mjs";

// ── Settings (one place) ─────────────────────────────────────────────────────
const HERE = dirname(fileURLToPath(import.meta.url));
const EXIT = Object.freeze({ OK: 0, FAILED: 1, DID_NOT_RUN: 2 });
const JS_RE = /\.(m?js)$/;
const TOOL_FOLDERS = Object.freeze([HERE, join(HERE, "firewall-tlds")]);   // folders with tool code
// Builder checks that run offline (the others rebuild from upstream; their result is covered by freshness).
const STEPS = Object.freeze([
  ["build-spam-tlds.mjs", "--check"],
  ["build-firewall-tlds.mjs", "--check"],                             // 2026-12-30: HaGeZi's TLDs with our changes
  ["test-firewall-tlds.mjs"],
  ["build-scam-host-list.mjs", "--check"],
  ["build-country-geo.mjs", "--check"],
  ["test-dnr-filter.mjs"],
  ["check-whitelist.mjs"],
  ["check-known-attack-signs.mjs"],                                   // 2026-12-08: deep check on suspicion
  ["check-list-freshness.mjs"],
  ["build-manifest.mjs", "--check"]
]);

function run(file, args = []) {
  try { execFileSync(process.execPath, [join(HERE, file), ...args], { stdio: "inherit" }); return EXIT.OK; }
  catch (e) { return e.status === EXIT.FAILED ? EXIT.FAILED : EXIT.DID_NOT_RUN; }
}

let worst = EXIT.OK;
const syntaxFiles = [
  ...TOOL_FOLDERS.flatMap((dir) => readdirSync(dir).filter((f) => JS_RE.test(f)).map((f) => join(dir, f))),
  ...[LISTS_DATA, LISTS_UTIL].flatMap((d) => readdirSync(join(LISTS_ROOT, d)).filter((f) => JS_RE.test(f)).map((f) => join(LISTS_ROOT, d, f)))
];
for (const f of syntaxFiles) {
  try { execFileSync(process.execPath, ["--check", f], { stdio: "pipe" }); }
  catch { console.error(`check-all: syntax error in ${f}`); worst = EXIT.FAILED; }
}
console.log(`check-all: syntax — ${syntaxFiles.length} files`);
for (const [file, ...args] of STEPS) {
  console.log(`── ${file} ${args.join(" ")}`);
  worst = Math.max(worst, run(file, args));
}
console.log(worst === EXIT.OK ? "check-all: PASS" : "check-all: FAILED");
process.exit(worst);
