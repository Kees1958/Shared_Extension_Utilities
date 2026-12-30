// ── tools/repo-layout.mjs ─────────────────────────────────────────────────────
// THE declaration of where things are in Shared_Extension_Utilities (C21: one declaration; every tool takes its
// folders from here):
//
//   lists/data/       finished data modules (plain JS) the extensions copy: spam-tlds.js, scam-host-list.js, …
//   lists/util/       finished list modules (<Name>.default.js, one JSON string each) the extensions copy, plus the
//                     few reader modules the builders need to run (BloomFilter.js, UrlUtils.js, …) — builder-only,
//                     never copied by an extension (lists.json marks what is copyable).
//   sources/curated/  the hand-made tables (owner-maintained) — the single source of truth of the curated lists
//   sources/raw/      cached upstream downloads (HaGeZi, Public Suffix List, IANA RDAP) — refreshed with --fetch
//   sources/history/  the monthly counts and report of the firewall TLD review (tools/review-firewall-tlds.mjs)
//   sources/data-sources.json   the register: every list, its source, licence, tool, snapshot, review state
//   lists.json        the release record: version (tag), and per copyable file its sha256 (tools/build-manifest.mjs)
//
// The builders came from 3P Matrix 5.2.1's tools/ (2026-12-04). They take "--extension <folder>" for the folder they
// write into; here that is always lists/ (defaultRoots(), kept under the old name so the builders stay unchanged).
//
// Public interface:
//   REPO_ROOT, LISTS_ROOT, CURATED_DIR, RAW_DIR, REGISTER_FILE, LISTS_MANIFEST_FILE, LISTS_DATA, LISTS_UTIL
//   defaultRoots()        → { extension: LISTS_ROOT }
//   isListsRoot(dir)      → true when dir has the lists layout (data/ and util/)
// Dependencies: none (node:fs, node:path). State owned: none.
// ─────────────────────────────────────────────────────────────────────────────

import { existsSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

// ── Settings (one place) ─────────────────────────────────────────────────────
const HERE = dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT           = resolve(HERE, "..");
export const LISTS_ROOT          = join(REPO_ROOT, "lists");
export const LISTS_DATA          = "data";                                   // relative to LISTS_ROOT
export const LISTS_UTIL          = "util";                                   // relative to LISTS_ROOT
export const CURATED_DIR         = join(REPO_ROOT, "sources", "curated");
export const RAW_DIR             = join(REPO_ROOT, "sources", "raw");
export const REGISTER_FILE       = join(REPO_ROOT, "sources", "data-sources.json");
export const LISTS_MANIFEST_FILE = join(REPO_ROOT, "lists.json");

export function defaultRoots() { return { extension: LISTS_ROOT }; }

export function isListsRoot(dir) {
  return !!dir && existsSync(join(dir, LISTS_DATA)) && existsSync(join(dir, LISTS_UTIL));
}
