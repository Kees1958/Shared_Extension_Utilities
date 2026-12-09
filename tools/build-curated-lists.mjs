#!/usr/bin/env node
// ── tools/build-curated-lists.mjs ────────────────────────────────────────────────
// Rebuilds the hand-curated (no upstream feed) list modules in lib/downloadsentinel/util/ from their
// single source of truth in this tools package, sources/curated/<Name>.json:
//   SuspiciousDomains   { host: score }                         — download/site risk scores
//   SuspiciousTlds      { tld: score }                          — abused TLD risk scores
//   RiskyHostingSites   [{ host, score, exact }]                — user-upload / file-sharing platforms
//   UrlShorteners       [host]                                  — informational signal only
//
// 4.5.4: native to this project (DownloadSentinel keeps the same lists in its own data/*.json;
// sources/curated/ was seeded from the 4.5.3 shipped data, so the content is unchanged). To change a list: edit
// its JSON in sources/curated/, run this tool, then run rebuild-host-list.mjs (HostList skips hosts these two
// score already: SuspiciousDomains, RiskyHostingSites).
//
// Every source is validated against its shape before anything is written — a malformed edit never ships.
//
// Usage:  node build-curated-lists.mjs [--extension ../3P-Matrix]
// Exit:   0 = written · 1 = refused (a source failed validation) · 2 = did not run (folder / register)
// ─────────────────────────────────────────────────────────────────────────────

import { readFileSync, existsSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { writeListModule, recordList, HOST_RE } from "./list-modules.mjs";
import { defaultRoots, isListsRoot, CURATED_DIR } from "./repo-layout.mjs";

// ── Settings (one place) ─────────────────────────────────────────────────────
const HERE = dirname(fileURLToPath(import.meta.url));
const EXIT = Object.freeze({ OK: 0, REFUSED: 1, DID_NOT_RUN: 2 });
const DEFAULT_EXTENSION = defaultRoots().extension;   // Shared_Extension_Utilities: lists/ (repo-layout.mjs)
const SOURCE_DIR = CURATED_DIR;   // sources/curated/ (repo-layout.mjs)
const TOOL = "build-curated-lists.mjs";
const CADENCE = "curated — re-run after editing sources/curated";
const SCORE_MIN = -100, SCORE_MAX = 100;                     // risk scores (negative = trust bonus)
const TLD_RE = /^[a-z0-9-]+(\.[a-z0-9-]+)*$/;

const isScore = (v) => Number.isInteger(v) && v >= SCORE_MIN && v <= SCORE_MAX;
const isPlainObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);

// ── 6.2.0 platform rating (owner 2026-12-09, design doc claude/platform-rating-system-design.md §1) ──────────────
// Points per written criterion; the score of a platform whose barrier AND check were both checked is −(B + C).
// Known download sites ("download-site") count a missing scan as CHECK_POINTS_DOWNLOAD_SITE.none (publishers, not
// anonymous uploaders). An entry with only one (or no) criterion checked keeps its old score (rule: unknown is not a value).
const PLATFORM_KIND = Object.freeze(["uploads", "pages", "download-site", "purpose-built"]);
const BARRIER_POINTS = Object.freeze({ none: 40, email: 30, "email-flagged": 15, publisher: 15, verified: 5, closed: 5 });
const CHECK_POINTS = Object.freeze({ none: 40, scanned: 5 });
const CHECK_POINTS_DOWNLOAD_SITE = Object.freeze({ none: 20, scanned: 5 });
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const PATH_SEGMENT_RE = /^[a-z0-9_-]+(\/[a-z0-9_-]+)*$/;
function isPlatformRating(e) {
  if (e.kind !== undefined && !PLATFORM_KIND.includes(e.kind)) return false;
  if (e.barrier !== undefined && !Object.hasOwn(BARRIER_POINTS, e.barrier)) return false;
  if (e.check !== undefined && !Object.hasOwn(CHECK_POINTS, e.check)) return false;
  if ((e.barrier !== undefined || e.check !== undefined) && !DATE_RE.test(e.checked || "")) return false;
  if (e.filePaths !== undefined && (e.kind !== "pages" || !Array.isArray(e.filePaths) || !e.filePaths.every((s) => PATH_SEGMENT_RE.test(s)))) return false;
  if (e.barrier === undefined || e.check === undefined) return true;          // not fully rated: keeps its old score
  const checkPoints = e.kind === "download-site" ? CHECK_POINTS_DOWNLOAD_SITE : CHECK_POINTS;
  return e.score === -(BARRIER_POINTS[e.barrier] + checkPoints[e.check]);
}

// One entry per curated list: register id, module name, shape check (returns a problem or null), header.
const LISTS = Object.freeze([
  { id: "suspicious-domains", name: "SuspiciousDomains",
    check: (d) => !isPlainObject(d) ? "not an object" : Object.entries(d).find(([h, s]) => !HOST_RE.test(h) || !isScore(s))?.[0] ?? null,
    about: ["Risk scores (host → score) for domains frequently used in malware delivery.",
            "Curated: sources/curated/SuspiciousDomains.json."] },
  { id: "suspicious-tlds", name: "SuspiciousTlds",
    check: (d) => !isPlainObject(d) ? "not an object" : Object.entries(d).find(([t, s]) => !TLD_RE.test(t) || !isScore(s))?.[0] ?? null,
    about: ["Risk scores (TLD → score) for TLDs frequently abused in phishing, spam and malware delivery.",
            "Curated: sources/curated/SuspiciousTlds.json."] },
  { id: "risky-hosting-sites", name: "RiskyHostingSites",
    check: (d) => !Array.isArray(d) ? "not an array"
      : d.find((e) => !isPlainObject(e) || !HOST_RE.test(e.host) || !isScore(e.score) || typeof e.exact !== "boolean"
                      || !isPlatformRating(e))?.host ?? null,
    about: ["User-upload / file-sharing platforms: [{ host, score, exact, kind?, barrier?, check?, checked?, filePaths? }]",
            "(exact false = host or any subdomain). 6.2.0 platform rating: score = −(barrier + check) once both are checked.",
            "Curated: sources/curated/RiskyHostingSites.json."] },
  { id: "url-shorteners", name: "UrlShorteners",
    check: (d) => !Array.isArray(d) ? "not an array" : d.find((h) => !HOST_RE.test(h)) ?? null,
    about: ["Well-known URL-shortener registered domains — informational signal, never a block on its own.",
            "Curated: sources/curated/UrlShorteners.json."] }
]);

function didNotRun(msg) { console.error(`build-curated-lists: DID NOT RUN — ${msg}`); process.exit(EXIT.DID_NOT_RUN); }
function refuse(msg) { console.error(`build-curated-lists: REFUSED — ${msg}`); process.exit(EXIT.REFUSED); }
function arg(name) { const i = process.argv.indexOf(`--${name}`); return i === -1 ? null : process.argv[i + 1]; }

const ext = resolve(arg("extension") || DEFAULT_EXTENSION);
if (!isListsRoot(ext)) didNotRun(`not a lists folder (data/ + util/): ${ext}`);

// Guard: read and validate ALL sources first; write only when every one is valid.
const loaded = LISTS.map((list) => {
  const file = join(SOURCE_DIR, `${list.name}.json`);
  let data;
  try { data = JSON.parse(readFileSync(file, "utf8")); } catch (e) { didNotRun(`cannot read ${file}: ${e.message}`); }
  const problem = list.check(data);
  if (problem !== null) refuse(`${list.name}.json: invalid entry "${problem}"`);
  return { list, data };
});

const generatedAt = new Date().toISOString();
for (const { list, data } of loaded) {
  const entries = writeListModule(ext, { name: list.name, tool: TOOL, cadence: CADENCE, about: list.about, data, generatedAt });
  try { recordList(list.id, ext, { sourceRelease: "curated", entries }); } catch (e) { didNotRun(e.message); }
  console.log(`build-curated-lists: ${list.name} — ${entries} entries`);
}
process.exit(EXIT.OK);
