// ── tools/firewall-tlds/config.mjs ───────────────────────────────────────────
// Every setting of the firewall TLD list and its monthly review, in one place.
// Design: Extensions project doc claude/rare-script-tlds-monthly-job-design.md (owner 2026-12-30).
// Dependencies: repo-layout.mjs. State owned: none.
// ─────────────────────────────────────────────────────────────────────────────

import { join } from "node:path";
import { CURATED_DIR, REPO_ROOT, LISTS_DATA } from "../repo-layout.mjs";

export const EXIT = Object.freeze({ OK: 0, FAILED: 1, DID_NOT_RUN: 2 });

// ── Files ────────────────────────────────────────────────────────────────────
export const FILES = Object.freeze({
  CURATED: join(CURATED_DIR, "FirewallTlds.json"),                             // additions, removals, exceptions
  HISTORY: join(REPO_ROOT, "sources", "history", "firewall-tlds.json"),        // the counts per month
  REPORT:  join(REPO_ROOT, "sources", "history", "firewall-tlds-report.md"),   // the last report (pull-request text)
  LIST_REL: `${LISTS_DATA}/firewall-tlds.js`,                                  // the finished list, relative to lists/
});
export const REGISTER_ID = "firewall-tlds";                                    // data-sources.json lists.<id>
export const JSON_INDENT = 2;

// ── Rules (shares are fractions: 0.005 = 0.5%) ───────────────────────────────
export const RULES = Object.freeze({
  ADD_MIN_THREAT:       0.005,    // add: at least this share of the threat list, not blocked by our lists yet
  ADD_MAX_SITES:        0.005,    // add: at most this share of normal sites loads scripts from it
  ADDED_DROP_THREAT:    0.0025,   // take an addition out again below this share of the threat list …
  ADDED_DROP_SITES:     0.01,     // … or above this share of normal sites
  REMOVE_MAX_THREAT:    0.0005,   // remove one of HaGeZi's TLDs: less than this share of the threat list …
  REMOVE_MIN_SITES:     0.0005,   // … and at least this share of normal sites
  REMOVED_BACK_THREAT:  0.001,    // put a removed TLD back above this share of the threat list
  MONTHS_IN_A_ROW:      3,        // a change is proposed only after this many months with the same result
  MAX_ADDED:            12,       // never more additions than this
  HISTORY_MONTHS:       12,       // older months are deleted from the history
});
// Never an addition: country codes (two letters) and internationalised endings ("xn--…"); the safer regions' base TLDs
// (lists/data/tld-constants.js) are left out by the review itself.
export const NEVER_ADD_RE = /^(?:[a-z]{2}|xn--.+)$/;

// ── Sources (downloaded for a review; nothing of them is kept in the repository) ─────────────────────────────────
const HAGEZI = "https://raw.githubusercontent.com/hagezi/dns-blocklists/main/wildcard/";
export const SOURCES = Object.freeze({
  THREATS: Object.freeze({ url: `${HAGEZI}tif-onlydomains.txt`,   tag: "HaGeZi TIF",   minDomains: 400_000 }),   // malicious domains
  LIGHT:   Object.freeze({ url: `${HAGEZI}light-onlydomains.txt`, tag: "HaGeZi Light", minDomains: 40_000 }),    // ads/trackers our ad lists block
  RADAR:   Object.freeze({ repo: "https://github.com/duckduckgo/tracker-radar.git", tag: "Tracker Radar",        // normal sites
                           dir: "domains/US", minDomains: 10_000 }),
});
// Scripts decide (owner 2026-12-30). Domains that only serve frames are shown in the report but do not decide: on
// 2026-12-30 the big ones were cookie-sync frames of ad companies (three .live domains, 1.3% of sites), no loss when blocked.
export const RADAR_TYPES = Object.freeze({ SCRIPT: "Script", FRAME: "Document" });
export const LIMITS = Object.freeze({
  DOWNLOAD_TIMEOUT_MS: 120_000,            // per list
  DOWNLOAD_MAX_BYTES:  64 * 1024 * 1024,   // per list (TIF is about 15 MB)
  GIT_TIMEOUT_MS:      600_000,            // per git command (Tracker Radar)
  GIT_MAX_OUTPUT:      64 * 1024 * 1024,
  MAX_CHANGE:          0.5,                // stop when the threat list grew or shrank by more than this since the last month
  MAX_UNREADABLE:      0.02,               // stop when more than this share of the Tracker Radar files cannot be read
});
export const TEMP_PREFIX = "firewall-tlds-";                                   // temporary folder, always deleted at the end
