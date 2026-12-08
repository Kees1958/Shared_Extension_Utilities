#!/usr/bin/env node
// ── tools/check-known-attack-signs.mjs ───────────────────────────────────────
// Release gate for data/known-attack-signs.js (deep check on suspicion, 2026-12-08). Fails when:
//   1. an entry is malformed — id not [a-z0-9-], a missing name, a bad date, no https source, no signs
//   2. an id is listed twice, or one attack lists the same sign twice
//   3. a sign has an unknown kind, a weight that is not a positive whole number, or a value of the wrong shape:
//      host = lower-case host name; path = lower-case host + "/" + path; endpoint = lower-case, starts with "/";
//      marker = lower case, at least MARKER_MIN_CHARS characters; global = a JavaScript identifier;
//      storage = "<local|session|any>:<key prefix>"; cookie = a cookie name
//   4. an attack can never match (its signs' weights add up to less than KNOWN_ATTACK_MATCH_MIN)
//   5. a host sign is on the built-in whitelist — a trusted host is never an attack sign by its name alone (an attack
//      that abuses a trusted host is listed with a path or a marker instead)
// Usage:  node check-known-attack-signs.mjs
// Exit:   0 = clean · 1 = a rule is broken · 2 = check could not run (C38)
// ─────────────────────────────────────────────────────────────────────────────

import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { LISTS_ROOT, LISTS_DATA } from "./repo-layout.mjs";

// ── Settings (one place) ─────────────────────────────────────────────────────
const TOOL = "check-known-attack-signs";
const EXIT = Object.freeze({ OK: 0, FOUND: 1, DID_NOT_RUN: 2 });
const ID_RE = /^[a-z0-9-]+$/;
const DATE_RE = /^\d{4}-\d{2}(-\d{2})?$/;              // YYYY-MM-DD, or YYYY-MM when a report gives only the month
const SOURCE_RE = /^https:\/\/\S+$/;
const HOST_RE = /^[a-z0-9-]+(\.[a-z0-9-]+)+$/;
const PATH_RE = /^[a-z0-9-]+(\.[a-z0-9-]+)+\/\S*$/;
const ENDPOINT_RE = /^\/\S+$/;
const IDENT_RE = /^[A-Za-z_$][A-Za-z0-9_$]*$/;
const COOKIE_RE = /^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/;   // RFC 6265 token
const STORAGE_SEPARATOR = ":";
const MARKER_MIN_CHARS = 6;                            // shorter text would match ordinary pages
const SIGN_FIELD = Object.freeze({ KIND: 0, VALUE: 1, WEIGHT: 2 });

function didNotRun(msg) { console.error(`${TOOL}: DID NOT RUN — ${msg}`); process.exit(EXIT.DID_NOT_RUN); }

let K, B;
try {
  K = await import(pathToFileURL(join(LISTS_ROOT, LISTS_DATA, "known-attack-signs.js")).href);
  B = await import(pathToFileURL(join(LISTS_ROOT, LISTS_DATA, "builtin-domains.js")).href);
} catch (e) { didNotRun(`cannot import the lists: ${e.message}`); }

const problems = [];
const kinds = new Set(Object.values(K.KNOWN_ATTACK_SIGN_KIND));
const areas = new Set(Object.values(K.KNOWN_ATTACK_STORAGE_AREA));
const trusted = new Set(B.BUILTIN_ALL);
const isTrusted = (host) => { for (let h = host; h.includes("."); h = h.slice(h.indexOf(".") + 1)) if (trusted.has(h)) return true; return false; };

function valueOk(kind, v) {
  if (typeof v !== "string" || !v) return false;
  switch (kind) {
    case "host": return HOST_RE.test(v);
    case "path": return PATH_RE.test(v);
    case "endpoint": return ENDPOINT_RE.test(v) && v === v.toLowerCase();
    case "marker": return v.length >= MARKER_MIN_CHARS && v === v.toLowerCase();
    case "global": return IDENT_RE.test(v);
    case "storage": { const i = v.indexOf(STORAGE_SEPARATOR); return i > 0 && areas.has(v.slice(0, i)) && v.length > i + 1; }
    case "cookie": return COOKIE_RE.test(v);
    default: return false;
  }
}

const ids = new Set();
for (const a of K.KNOWN_ATTACKS) {
  const at = a && a.id ? a.id : "(no id)";
  if (!a || !ID_RE.test(a.id || "")) problems.push(`${at}: id must be [a-z0-9-]`);
  if (ids.has(a.id)) problems.push(`${at}: listed twice`);
  ids.add(a.id);
  if (typeof a.name !== "string" || !a.name.trim()) problems.push(`${at}: no name`);
  if (!DATE_RE.test(a.reported || "")) problems.push(`${at}: reported must be YYYY-MM-DD or YYYY-MM`);
  if (!Array.isArray(a.sources) || !a.sources.length || !a.sources.every((s) => SOURCE_RE.test(s))) problems.push(`${at}: needs https sources`);
  if (!Array.isArray(a.signs) || !a.signs.length) { problems.push(`${at}: no signs`); continue; }
  const seen = new Set();
  let total = 0;
  for (const s of a.signs) {
    const kind = s[SIGN_FIELD.KIND], value = s[SIGN_FIELD.VALUE];
    const weight = s.length > SIGN_FIELD.WEIGHT ? s[SIGN_FIELD.WEIGHT] : K.KNOWN_ATTACK_WEIGHT[kind];
    if (!kinds.has(kind)) { problems.push(`${at}: unknown kind "${kind}"`); continue; }
    if (!Number.isInteger(weight) || weight < 1) problems.push(`${at}: ${kind} ${value}: weight must be a positive whole number`);
    if (!valueOk(kind, value)) problems.push(`${at}: ${kind} "${value}" has the wrong shape`);
    const key = `${kind}\t${value}`;
    if (seen.has(key)) problems.push(`${at}: ${kind} "${value}" listed twice`);
    seen.add(key);
    total += Number.isInteger(weight) ? weight : 0;
    if (kind === "host" && valueOk(kind, value) && isTrusted(value)) problems.push(`${at}: host ${value} is on the built-in whitelist`);
  }
  if (total < K.KNOWN_ATTACK_MATCH_MIN) problems.push(`${at}: can never match (weights ${total} < ${K.KNOWN_ATTACK_MATCH_MIN})`);
}

if (problems.length) {
  for (const p of problems) console.error(`  ✗ ${p}`);
  console.error(`${TOOL}: FAIL — ${problems.length} problem(s)`);
  process.exit(EXIT.FOUND);
}
console.log(`${TOOL}: PASS — ${K.KNOWN_ATTACKS.length} attacks, ${K.KNOWN_ATTACKS.reduce((n, a) => n + a.signs.length, 0)} signs`);
process.exit(EXIT.OK);
