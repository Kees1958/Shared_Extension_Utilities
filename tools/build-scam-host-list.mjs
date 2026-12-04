// ── tools/build-scam-host-list.mjs ───────────────────────────────────────────
// Generates data/scam-host-list.js — the suspicious-domains list behind the "on every site" blocks "Block 3P scripts
// and frames / WebSocket and WebTransport from suspicious domains" and "Block exfiltrating (phishing) data to
// suspicious domains". Copied by 3P Matrix, Safe Surfing Sentinel and 3D Matrix Evolution (not DownloadSentinel).
//
// Made from the three raw sources themselves (tools/host-sources.mjs: HaGeZi DynDNS + HaGeZi Badware Hoster +
// Kees1958 "Suspicious websites"), minus the curated never-block exceptions (sources/curated/NeverBlockHosts.json).
// Next lists release (2026-12-04): before, it was made from HostList's domains — but HostList leaves out every host
// the curated tables already rate, so 31 source hosts (duckdns.org, ddns.net, transfer.sh, …) were rated, never
// blocked. Owner decision (option B): block them, except the big website hosts in NeverBlockHosts.json.
//
// Usage:  node build-scam-host-list.mjs [--extension <folder>] [--check]
//         --check: write nothing; exit 1 when data/scam-host-list.js differs from what the sources generate, OR when
//         a source host (not a never-block exception) is missing from it, OR when an exception is on it.
//         Reads the cached raw files in sources/raw/ — the same snapshot rebuild-host-list.mjs used.
// Exit:   0 = written / in sync · 1 = out of sync / refused · 2 = did not run (C38)
// ─────────────────────────────────────────────────────────────────────────────

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { defaultRoots } from "./repo-layout.mjs";
import { SOURCES, readSourceDomains, readNeverBlockHosts, NEVER_BLOCK_FILE } from "./host-sources.mjs";

// ── Configuration (all switches in one place) ───────────────────────────────
const EXIT        = Object.freeze({ OK: 0, FAILED: 1, DID_NOT_RUN: 2 });
const OUTPUT_FILE = "data/scam-host-list.js";
const EXPORT_NAME = "SCAM_HOST_DOMAINS";
const SHOW_MAX    = 20;                               // hosts named in a failure message

function parseArgs(argv) {
  const out = { extension: null, check: false };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--extension") out.extension = argv[++i];
    else if (argv[i] === "--check") out.check = true;
  }
  return out;
}

function didNotRun(msg) { console.error(`build-scam-host-list: DID NOT RUN — ${msg}`); process.exit(EXIT.DID_NOT_RUN); }
function fail(msg) { console.error(`build-scam-host-list: FAIL — ${msg}`); process.exit(EXIT.FAILED); }
const named = (list) => list.slice(0, SHOW_MAX).join(" ") + (list.length > SHOW_MAX ? ` … (+${list.length - SHOW_MAX})` : "");

function render(domains, exempt) {
  const tags = Object.values(SOURCES).map((s) => s.tag).join(" + ");
  return `// ── data/scam-host-list.js — the suspicious-domains list ─────────────────────
// GENERATED FILE — do not edit. Rebuild: node tools/build-scam-host-list.mjs (Shared_Extension_Utilities).
// Every host of the raw sources (${tags}), sorted, except the
// ${exempt} never-block exceptions in sources/curated/${NEVER_BLOCK_FILE} (big website hosts: rated, never blocked).
// Consumers: core/rule-builder.js (blockSuspiciousDomains, blockSuspiciousDomainsLive, blockExfilSuspiciousDomains)
// and data/exfil-channels.js (the site warning's channel and URL filter).
// Content: ${domains.length} domains.
// ─────────────────────────────────────────────────────────────────────────────
export const ${EXPORT_NAME} = Object.freeze(${JSON.stringify(domains)});
`;
}

const args = parseArgs(process.argv.slice(2));
const ext = resolve(args.extension || defaultRoots().extension);
const outputPath = join(ext, OUTPUT_FILE);

let sources, neverBlock;
try { sources = await readSourceDomains(); neverBlock = readNeverBlockHosts(); }
catch (e) { if (e.refused) fail(e.message); didNotRun(e.message); }

const sourceHosts = new Set(sources.flatMap((s) => s.domains).map((d) => d.trim().toLowerCase()).filter(Boolean));
const unusedExceptions = [...neverBlock.keys()].filter((h) => !sourceHosts.has(h));
if (unusedExceptions.length) fail(`${NEVER_BLOCK_FILE} names hosts no source has (stale exception): ${named(unusedExceptions)}`);
const domains = [...sourceHosts].filter((d) => !neverBlock.has(d)).sort();
const generated = render(domains, neverBlock.size);

if (args.check) {
  const current = existsSync(outputPath) ? readFileSync(outputPath, "utf8") : "";
  if (current !== generated) fail(`${OUTPUT_FILE} differs from what the sources generate (run without --check).`);
  // Coverage check on the shipped list itself (owner 2026-12-04): every source host is blocked, no exception is.
  const shipped = new Set((await import(`${pathToFileURL(outputPath).href}?t=${Date.now()}`))[EXPORT_NAME]);
  const missing = domains.filter((d) => !shipped.has(d));
  if (missing.length) fail(`${missing.length} source hosts are not on the block list: ${named(missing)}`);
  const exemptOnList = [...neverBlock.keys()].filter((h) => shipped.has(h));
  if (exemptOnList.length) fail(`never-block exceptions are on the block list: ${named(exemptOnList)}`);
  console.log(`build-scam-host-list: PASS — ${OUTPUT_FILE}: all ${domains.length} source hosts blocked, ${neverBlock.size} exceptions not`);
  process.exit(EXIT.OK);
}
writeFileSync(outputPath, generated);
console.log(`build-scam-host-list: wrote ${OUTPUT_FILE} (${domains.length} domains, ${neverBlock.size} never-block exceptions left out)`);
