// ── tools/firewall-tlds/count.mjs ────────────────────────────────────────────
// Counts per TLD: the share of the threat list and the share of normal sites that load scripts from it.
// Pure: no network, no files.
//   countThreats(threats, lists)             → { total, open: Map<tld,n>, all: Map<tld,n> }
//        open = not blocked by our lists yet (for additions) · all = everything on the TLD (for HaGeZi's TLDs)
//   radarWanted(names, tlds, lists)          → the Tracker Radar domains to look up for these TLDs
//   countSites(entries)                      → { scripts, frames }: Map<tld, share> each, the sum per domain, so an UPPER limit
//        (sites can overlap) · scripts = domains that serve scripts · frames = domains that serve frames and no scripts
// lists = { hagezi:Set, hageziExceptions:Set, suspicious:Set, light:Set, ownExceptions:Set }
// ─────────────────────────────────────────────────────────────────────────────

import { RADAR_TYPES } from "./config.mjs";
import { coveredBy, tldOf } from "./domains.mjs";

const bump = (map, key, by) => map.set(key, (map.get(key) || 0) + by);

export function countThreats(threats, lists) {
  const open = new Map();
  const all = new Map();
  for (const d of threats) {
    if (coveredBy(d, lists.hageziExceptions)) continue;                         // never blocked, so it says nothing
    const tld = tldOf(d);
    bump(all, tld, 1);
    if (!coveredBy(d, lists.hagezi) && !coveredBy(d, lists.suspicious) && !coveredBy(d, lists.light)) bump(open, tld, 1);
  }
  return { total: threats.length, open, all };
}

export function radarWanted(names, tlds, lists) {
  return names.filter((d) => tlds.has(tldOf(d)) && !coveredBy(d, lists.light) &&
                             !coveredBy(d, lists.hageziExceptions) && !coveredBy(d, lists.ownExceptions));
}

export function countSites(entries) {
  const scripts = new Map();
  const frames = new Map();
  for (const e of entries) {
    if (e.types.has(RADAR_TYPES.SCRIPT)) bump(scripts, tldOf(e.domain), e.prevalence);
    else if (e.types.has(RADAR_TYPES.FRAME)) bump(frames, tldOf(e.domain), e.prevalence);
  }
  return { scripts, frames };
}
