// ── tools/firewall-tlds/domains.mjs ──────────────────────────────────────────
// Small helpers for domain names. Pure.
//   tldOf(domain)              → "xyz" for "a.b.xyz"
//   coveredBy(domain, set)     → true when the domain itself or a parent domain is in the set
//   parseDomainList(text)      → domains of a "one per line, # comments" list; lines that are no domain are skipped
// ─────────────────────────────────────────────────────────────────────────────

import { HOST_RE } from "../list-modules.mjs";

const COMMENT = "#";

export function tldOf(domain) { return domain.slice(domain.lastIndexOf(".") + 1); }

export function coveredBy(domain, set) {
  for (let at = 0; ; at++) {
    if (set.has(domain.slice(at))) return true;
    at = domain.indexOf(".", at);
    if (at === -1) return false;
  }
}

export function parseDomainList(text) {
  const out = [];
  for (const raw of text.split("\n")) {
    const line = raw.trim().toLowerCase();
    if (line && !line.startsWith(COMMENT) && HOST_RE.test(line)) out.push(line);
  }
  return out;
}
