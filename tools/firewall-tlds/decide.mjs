// ── tools/firewall-tlds/decide.mjs ───────────────────────────────────────────
// Applies the rules (config.mjs RULES) to one month, and then to the months in a row. Pure.
//   candidates(threats, table, lists)        → Set of TLDs whose use by normal sites must be looked up
//   judge(threats, sites, table, lists)      → (scripts decide, frames do not) this month's wishes { add, takeOut, remove, putBack } (sorted TLD arrays)
//   addMonth(history, month, entry)          → new history: same month replaced, oldest months deleted
//   proposals(history, month)                → the wishes that are the same for MONTHS_IN_A_ROW consecutive months
//   applyProposals(table, proposals, date)   → { table, skipped }: a changed copy of the curated table
// table = the curated table; lists.hagezi / lists.base are Sets.
// ─────────────────────────────────────────────────────────────────────────────

import { NEVER_ADD_RE, RULES } from "./config.mjs";
import { tldOf } from "./domains.mjs";

export const WISHES = Object.freeze(["add", "takeOut", "remove", "putBack"]);
const share = (map, tld, total) => (map.get(tld) || 0) / total;
const mayBeAdded = (tld, lists) => !NEVER_ADD_RE.test(tld) && !lists.hagezi.has(tld) && !lists.base.has(tld);

export function candidates(threats, table, lists) {
  const out = new Set([...Object.keys(table.add), ...Object.keys(table.remove)]);
  for (const tld of threats.open.keys()) if (mayBeAdded(tld, lists) && share(threats.open, tld, threats.total) >= RULES.ADD_MIN_THREAT) out.add(tld);
  for (const tld of lists.hagezi) if (!tld.includes(".") && share(threats.all, tld, threats.total) < RULES.REMOVE_MAX_THREAT) out.add(tld);
  return out;
}

export function judge(threats, sites, table, lists) {
  const wishes = { add: [], takeOut: [], remove: [], putBack: [] };
  for (const tld of [...candidates(threats, table, lists)].sort()) {
    const open = share(threats.open, tld, threats.total);
    const all = share(threats.all, tld, threats.total);
    const used = sites.scripts.get(tld) || 0;
    if (table.add[tld]) {
      if (lists.hagezi.has(tld) || open < RULES.ADDED_DROP_THREAT || used > RULES.ADDED_DROP_SITES) wishes.takeOut.push(tld);
    } else if (table.remove[tld]) {
      if (!lists.hagezi.has(tld) || all > RULES.REMOVED_BACK_THREAT) wishes.putBack.push(tld);
    } else if (lists.hagezi.has(tld)) {
      if (all < RULES.REMOVE_MAX_THREAT && used >= RULES.REMOVE_MIN_SITES) wishes.remove.push(tld);
    } else if (open >= RULES.ADD_MIN_THREAT && used <= RULES.ADD_MAX_SITES) wishes.add.push(tld);
  }
  return wishes;
}

// "2026-12" → the month before: "2026-11"
function monthBefore(month) {
  const [y, m] = month.split("-").map(Number);
  return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, "0")}`;
}

export function addMonth(history, month, entry) {
  const months = { ...history.months, [month]: entry };
  const keep = Object.keys(months).sort().slice(-RULES.HISTORY_MONTHS);
  return { ...history, months: Object.fromEntries(keep.map((k) => [k, months[k]])) };
}

export function proposals(history, month) {
  const row = [];
  for (let m = month; row.length < RULES.MONTHS_IN_A_ROW; m = monthBefore(m)) row.push(history.months[m]);
  return Object.fromEntries(WISHES.map((w) => [w, (row[0]?.wishes[w] || []).filter((tld) => row.every((e) => e && e.wishes[w].includes(tld)))]));
}

export function applyProposals(table, p, date) {
  const out = { ...table, add: { ...table.add }, remove: { ...table.remove }, exceptions: { ...table.exceptions } };
  const skipped = [];
  for (const t of p.takeOut) {
    delete out.add[t];
    for (const d of Object.keys(out.exceptions)) if (tldOf(d) === t) delete out.exceptions[d];   // an exception needs its TLD
  }
  for (const t of p.putBack) delete out.remove[t];
  for (const t of p.remove) out.remove[t] = `${date}: used by more normal sites than its few malicious domains justify`;
  for (const t of p.add) {
    if (Object.keys(out.add).length >= RULES.MAX_ADDED) skipped.push(t);
    else out.add[t] = `${date}: many malicious domains, hardly any normal scripts`;
  }
  return { table: out, skipped };
}
