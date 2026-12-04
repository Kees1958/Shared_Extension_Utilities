// ── tools/build-country-geo.mjs ──────────────────────────────────────────────
// Generates data/country-geo.js — the location data behind the safer-region country rules (owner 2026-12-04,
// claude/3pm-ui-from-3dm-design.md "Safer-region country codes"), used by core/tld-engine.js in 3P Matrix, 3D Matrix
// Evolution and Safe Surfing Sentinel:
//   COUNTRY_NEIGHBOURS  ccTLD → ccTLDs sharing a land border       (rule 2)  GeoNames countryInfo.txt "neighbours"
//   TIMEZONE_COUNTRY    IANA time-zone name → ccTLD                 (rule 6)  tzdata zone.tab + link aliases
//   EU_MEMBER_TLDS      ccTLDs of the EU member states              (rule 5)  sources/curated/EuMembers.json
// Country codes become TLDs the way the engine does it (data/country-data.js REGION_TLD_EXCEPTIONS: gb → uk).
//
// Sources (cached in sources/raw/; refresh by hand — this machine cannot download them):
//   geonames-countryInfo.txt  https://download.geonames.org/export/dump/countryInfo.txt — CC-BY 4.0 (GeoNames)
//   tz-zone.tab, tz-links.txt the IANA tz database (zone.tab; "L target alias" lines of tzdata.zi) — public domain
//
// Usage:  node build-country-geo.mjs [--check]
//         --check: write nothing; exit 1 when data/country-geo.js differs from what the sources generate.
// Exit:   0 = written / in sync · 1 = out of sync / refused · 2 = did not run (C38)
// ─────────────────────────────────────────────────────────────────────────────

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { LISTS_ROOT, RAW_DIR, CURATED_DIR } from "./repo-layout.mjs";

// ── Settings (one place) ─────────────────────────────────────────────────────
const EXIT = Object.freeze({ OK: 0, FAILED: 1, DID_NOT_RUN: 2 });
const OUTPUT_FILE = "data/country-geo.js";
const COUNTRY_DATA_FILE = "data/country-data.js";      // REGION_TLD_EXCEPTIONS (gb → uk)
const GEONAMES_FILE = "geonames-countryInfo.txt";
const ZONE_TAB_FILE = "tz-zone.tab";
const TZ_LINKS_FILE = "tz-links.txt";
const EU_FILE = "EuMembers.json";
const GEONAMES_COLS = Object.freeze({ ISO: 0, NEIGHBOURS: 17 });   // tab-separated columns of countryInfo.txt
const ZONE_TAB_COLS = Object.freeze({ CC: 0, ZONE: 2 });
const LINK_RE = /^L\s+(\S+)\s+(\S+)\s*$/;              // "L target alias"
const COMMENT = "#";
const NO_TLD_ISO = Object.freeze(["xk", "cs", "an"]);  // Kosovo (no ccTLD), Serbia-and-Montenegro and the Netherlands
                                                       // Antilles (both dissolved) — never a TLD
const MIN_COUNTRIES = 200;                             // guard: a truncated/changed GeoNames file
const MIN_ZONES = 300;                                 // guard: a truncated zone.tab
const EU_SIZE = 27;                                    // guard: the curated EU list is complete

function didNotRun(msg) { console.error(`build-country-geo: DID NOT RUN — ${msg}`); process.exit(EXIT.DID_NOT_RUN); }
function fail(msg) { console.error(`build-country-geo: FAIL — ${msg}`); process.exit(EXIT.FAILED); }
function readRaw(name) {
  const p = join(RAW_DIR, name);
  if (!existsSync(p)) didNotRun(`no ${name} in sources/raw/`);
  return readFileSync(p, "utf8");
}
const dataLines = (text) => text.split("\n").filter((l) => l.trim() && !l.startsWith(COMMENT));

const { REGION_TLD_EXCEPTIONS } = await import(pathToFileURL(join(LISTS_ROOT, COUNTRY_DATA_FILE)).href);
const NO_TLD = new Set(NO_TLD_ISO);
function tldOf(iso) {
  const cc = String(iso || "").trim().toLowerCase();
  if (!cc || NO_TLD.has(cc)) return null;
  return REGION_TLD_EXCEPTIONS[cc] || cc;
}

// Rule 2 — land neighbours.
const neighbours = {};
for (const line of dataLines(readRaw(GEONAMES_FILE))) {
  const cols = line.split("\t");
  const tld = tldOf(cols[GEONAMES_COLS.ISO]);
  if (!tld) continue;
  const list = String(cols[GEONAMES_COLS.NEIGHBOURS] || "").split(",").map(tldOf).filter(Boolean);
  neighbours[tld] = [...new Set(list)].sort();
}
if (Object.keys(neighbours).length < MIN_COUNTRIES) fail(`${GEONAMES_FILE}: only ${Object.keys(neighbours).length} countries`);
for (const [a, list] of Object.entries(neighbours)) {             // borders are mutual — a one-sided entry is a data error
  for (const b of list) if (neighbours[b] && !neighbours[b].includes(a)) fail(`${GEONAMES_FILE}: ${a} lists ${b}, ${b} does not list ${a}`);
}

// Rule 6 — time-zone name → country. zone.tab first (each country's own zone names, e.g. Europe/Amsterdam → nl,
// even where the zone is now a link); then a link alias takes its target's country unless zone.tab names it already.
const tzCountry = {};
for (const line of dataLines(readRaw(ZONE_TAB_FILE))) {
  const cols = line.split("\t");
  const tld = tldOf(cols[ZONE_TAB_COLS.CC]);
  if (tld && cols[ZONE_TAB_COLS.ZONE]) tzCountry[cols[ZONE_TAB_COLS.ZONE].trim()] = tld;
}
if (Object.keys(tzCountry).length < MIN_ZONES) fail(`${ZONE_TAB_FILE}: only ${Object.keys(tzCountry).length} zones`);
for (const line of dataLines(readRaw(TZ_LINKS_FILE))) {
  const m = LINK_RE.exec(line.trim());
  if (!m) continue;
  const [, target, alias] = m;
  if (!(alias in tzCountry) && tzCountry[target]) tzCountry[alias] = tzCountry[target];
}

// Rule 5 — EU members.
const euPath = join(CURATED_DIR, EU_FILE);
if (!existsSync(euPath)) didNotRun(`no ${EU_FILE} in sources/curated/`);
const eu = [...new Set(JSON.parse(readFileSync(euPath, "utf8")).members.map((t) => String(t).toLowerCase()))].sort();
if (eu.length !== EU_SIZE) fail(`${EU_FILE}: ${eu.length} members, expected ${EU_SIZE}`);
const unknownEu = eu.filter((t) => !(t in neighbours));
if (unknownEu.length) fail(`${EU_FILE}: not a GeoNames country: ${unknownEu.join(" ")}`);

const sortObj = (o) => Object.fromEntries(Object.keys(o).sort().map((k) => [k, o[k]]));
const generated = `// ── data/country-geo.js — location data for the safer-region country rules ───
// GENERATED FILE — do not edit. Rebuild: node tools/build-country-geo.mjs (Shared_Extension_Utilities).
// COUNTRY_NEIGHBOURS: ccTLD → ccTLDs with a land border (GeoNames countryInfo.txt, CC-BY 4.0 — www.geonames.org).
// TIMEZONE_COUNTRY: IANA time-zone name → ccTLD (tz database zone.tab + link aliases, public domain).
// EU_MEMBER_TLDS: the EU member states (sources/curated/${EU_FILE}).
// Consumer: core/tld-engine.js (rules 2, 5 and 6). Content: ${Object.keys(neighbours).length} countries,
// ${Object.keys(tzCountry).length} time-zone names, ${eu.length} EU members.
// ─────────────────────────────────────────────────────────────────────────────
export const COUNTRY_NEIGHBOURS = Object.freeze(${JSON.stringify(sortObj(neighbours))});
export const TIMEZONE_COUNTRY = Object.freeze(${JSON.stringify(sortObj(tzCountry))});
export const EU_MEMBER_TLDS = Object.freeze(${JSON.stringify(eu)});
`;

const outPath = join(LISTS_ROOT, OUTPUT_FILE);
if (process.argv.includes("--check")) {
  const current = existsSync(outPath) ? readFileSync(outPath, "utf8") : "";
  if (current !== generated) fail(`${OUTPUT_FILE} differs from what the sources generate (run without --check).`);
  console.log(`build-country-geo: PASS — ${OUTPUT_FILE} matches its sources`);
  process.exit(EXIT.OK);
}
writeFileSync(outPath, generated);
console.log(`build-country-geo: wrote ${OUTPUT_FILE} — ${Object.keys(neighbours).length} countries, ${Object.keys(tzCountry).length} time-zone names, ${eu.length} EU members`);
