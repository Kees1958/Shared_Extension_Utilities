// ── tools/host-sources.mjs ───────────────────────────────────────────────────
// THE declaration of the three suspicious-host sources and how to read them (C21: one place). Used by:
//   rebuild-host-list.mjs     → util/HostList.default.js (the risk-rating table; leaves out hosts the curated tables
//                               already rate — no double counting)
//   build-scam-host-list.mjs  → data/scam-host-list.js (the suspicious-domains BLOCK list; every source host except
//                               the curated "never block" exceptions — owner 2026-12-04, option B)
// Before 2026-12-04 the block list was made from HostList's domains, so every host HostList leaves out (31 hosts,
// e.g. duckdns.org) was rated but never blocked. Reading the sources here, for both builders, closes that gap.
//
// Public interface:
//   SOURCES                         — the three sources: url, cached raw file, tag, base score, size guard
//   readSourceDomains({ fetch })    — Promise<[{ sourceKey, domains[] }]> the parsed domains of every source
//                                     (cached raw files in sources/raw/; fetch=true re-downloads them first)
//   readNeverBlockHosts()           — Map<host, reason> the curated exceptions (sources/curated/NeverBlockHosts.json)
// Dependencies: list-modules.mjs (readRawSource), repo-layout.mjs (CURATED_DIR). State owned: none.
// ─────────────────────────────────────────────────────────────────────────────

import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { readRawSource, HOST_RE } from "./list-modules.mjs";
import { CURATED_DIR } from "./repo-layout.mjs";

// ── Settings (one place) ─────────────────────────────────────────────────────
const MIN_RAW_BYTES = 500;                           // guard: refuse an empty/error-page raw file
export const MIN_PER_LIST = 50;                      // guard: refuse a truncated/format-changed download
export const NEVER_BLOCK_FILE = "NeverBlockHosts.json";   // curated: { host: reason } — rated, never blocked
const COMMENT_HASH = "#";                            // HaGeZi comment line
const COMMENT_BANG = "!";                            // adblock comment line (Kees1958 list)
const SECTION_OPEN = "[";                            // adblock header line ("[Adblock Plus …]")
const KEES_RULE_RE = /^\|\|([a-z0-9.-]+)\^\$script,subdocument,websocket,third-party$/i;

// Per-list source + base score — identical to DownloadSentinel tools/update-lists.mjs's SOURCES.
export const SOURCES = Object.freeze({
  HAGEZI_DYNDNS:   Object.freeze({ url: "https://raw.githubusercontent.com/hagezi/dns-blocklists/main/wildcard/dyndns-onlydomains.txt",
                                   rawFile: "hagezi-dyndns.txt", tag: "HaGeZi-DynDNS", score: 60, minBytes: MIN_RAW_BYTES,
                                   parse: parseHageziOnlyDomains }),
  HAGEZI_HOSTER:   Object.freeze({ url: "https://raw.githubusercontent.com/hagezi/dns-blocklists/main/wildcard/hoster-onlydomains.txt",
                                   rawFile: "hagezi-hoster.txt", tag: "HaGeZi-Hoster", score: 65, minBytes: MIN_RAW_BYTES,
                                   parse: parseHageziOnlyDomains }),
  KEES_SUSPICIOUS: Object.freeze({ url: "https://raw.githubusercontent.com/Kees1958/W3C_annual_most_used_survey_blocklist/refs/heads/master/Suspicious%20websites.txt",
                                   rawFile: "kees-suspicious.txt", tag: "Kees-Suspicious", score: 50, minBytes: MIN_RAW_BYTES,
                                   parse: parseKeesSuspicious }),
});

// HaGeZi "onlydomains" format: one domain per line, "#" comments.
function parseHageziOnlyDomains(text) {
  const domains = [];
  for (const rawLine of text.split("\n")) {
    const line = rawLine.trim();
    if (!line || line.startsWith(COMMENT_HASH)) continue;
    const host = line.toLowerCase();
    if (HOST_RE.test(host)) domains.push(host);              // security review L4: a junk line never ships
  }
  return domains;
}

// Kees1958 adblock format: only "||host^$script,subdocument,websocket,third-party" rules count.
function parseKeesSuspicious(text) {
  const domains = [];
  for (const rawLine of text.split("\n")) {
    const line = rawLine.trim();
    if (!line || line.startsWith(COMMENT_BANG) || line.startsWith(SECTION_OPEN)) continue;
    const m = KEES_RULE_RE.exec(line);
    if (m && HOST_RE.test(m[1].toLowerCase())) domains.push(m[1].toLowerCase());   // L4: same host shape
  }
  return domains;
}

// Every source, parsed; throws (the caller reports DID NOT RUN / REFUSED) on a missing, tiny or truncated source.
export async function readSourceDomains({ fetch = false } = {}) {
  const out = [];
  for (const [sourceKey, source] of Object.entries(SOURCES)) {
    const text = (await readRawSource(source, { fetch })).toString("utf8");
    const domains = source.parse(text);
    if (domains.length < MIN_PER_LIST) {
      const e = new Error(`${source.tag}: parsed only ${domains.length} domains — expected hundreds+ (format may have changed upstream)`);
      e.refused = true;                              // a guard refusal, not a missing file
      throw e;
    }
    out.push({ sourceKey, domains });
  }
  return out;
}

// The curated "never block" exceptions: big website hosts that many normal sites load code from (owner 2026-12-04).
export function readNeverBlockHosts() {
  const path = join(CURATED_DIR, NEVER_BLOCK_FILE);
  if (!existsSync(path)) throw new Error(`no ${NEVER_BLOCK_FILE} in ${CURATED_DIR}`);
  const table = JSON.parse(readFileSync(path, "utf8"));
  const map = new Map();
  for (const [host, reason] of Object.entries(table)) {
    if (host.startsWith("_")) continue;              // "_about" and other notes
    map.set(host.trim().toLowerCase(), String(reason));
  }
  return map;
}
