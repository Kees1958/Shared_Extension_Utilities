// ── tools/firewall-tlds/report.mjs ───────────────────────────────────────────
// The history file and the report (the text of the pull request).
//   readHistory() / writeHistory(history)
//   makeEntry({ date, threats, sites, radarTotal, wishes, tlds }) → the month's record (counts only, no domains)
//   renderReport({ month, entry, previous, table, proposed, skipped }) → Markdown
// ─────────────────────────────────────────────────────────────────────────────

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { FILES, JSON_INDENT, RULES } from "./config.mjs";
import { WISHES } from "./decide.mjs";

const ABOUT = "Monthly counts per TLD for the firewall TLD list (tools/review-firewall-tlds.mjs). Counts only. threat = share of the HaGeZi threat list; sites = share of normal sites that load scripts from the TLD (sum per domain, an upper limit); frames = the same for domains that serve only frames (shown, does not decide), counted from DuckDuckGo Tracker Radar (CC BY-NC-SA 4.0).";
const DIGITS = 6;
const WISH_TEXT = Object.freeze({ add: "Add", takeOut: "Take our addition out", remove: "Leave out of HaGeZi's list", putBack: "Put back" });
const round = (n) => Number(n.toFixed(DIGITS));
const pct = (n) => `${(n * 100).toFixed(2)}%`;
const names = (tlds) => (tlds.length ? tlds.map((t) => `.${t}`).join(", ") : "none");

export function readHistory(file = FILES.HISTORY) {
  return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : { _about: ABOUT, months: {} };
}
export function writeHistory(history, file = FILES.HISTORY) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify({ ...history, _about: ABOUT }, null, JSON_INDENT) + "\n");
}

export function makeEntry({ date, threats, sites, radarTotal, wishes, tlds, lists }) {
  const counts = {};
  for (const t of [...tlds].sort()) {
    const threat = (lists.hagezi.has(t) ? threats.all : threats.open).get(t) || 0;
    counts[t] = { threat: round(threat / threats.total), sites: round(sites.scripts.get(t) || 0), frames: round(sites.frames.get(t) || 0) };
  }
  return { date, threatList: threats.total, normalDomains: radarTotal, wishes, tlds: counts };
}

export function renderReport({ month, entry, previous, table, proposed, skipped }) {
  const changed = WISHES.some((w) => proposed[w].length);
  const row = (t, state) => {
    const now = entry.tlds[t] || { threat: 0, sites: 0, frames: 0 };
    const before = previous?.tlds[t];
    return `| .${t} | ${state} | ${pct(now.threat)} | ${before ? pct(before.threat) : "–"} | ${pct(now.sites)} | ${pct(now.frames)} |`;
  };
  const wished = WISHES.flatMap((w) => entry.wishes[w]);
  const shown = [...Object.keys(table.add).map((t) => [t, "added by us"]), ...Object.keys(table.remove).map((t) => [t, "left out by us"]),
                 ...wished.filter((t) => !table.add[t] && !table.remove[t]).map((t) => [t, "candidate"])];
  return `# Firewall TLDs — ${month}

${changed ? "**This pull request changes the list.** Merge = agree. Close = keep the list as it is." : "**No change to the list.** Merge to keep this month's counts."}

| Proposal (the same ${RULES.MONTHS_IN_A_ROW} months in a row) | TLDs |
|---|---|
${WISHES.map((w) => `| ${WISH_TEXT[w]} | ${names(proposed[w])} |`).join("\n")}
${skipped.length ? `\nNot added, because the maximum of ${RULES.MAX_ADDED} is reached: ${names(skipped)}\n` : ""}
Seen this month, not long enough yet: ${WISHES.map((w) => [w, entry.wishes[w].filter((t) => !proposed[w].includes(t))]).filter(([, l]) => l.length).map(([w, l]) => `${WISH_TEXT[w].toLowerCase()} ${names(l)}`).join(" · ") || "nothing"}

| TLD | Now | Malicious domains | Last month | Normal sites, scripts (at most) | Frames only (for information) |
|---|---|---|---|---|---|
${shown.map(([t, s]) => row(t, s)).join("\n")}

Threat list: ${entry.threatList} domains${previous ? ` (last month ${previous.threatList})` : ""}. Counted on ${entry.date}.
Closing this pull request without merging also drops this month's counts, so the three months start again.
Sources: HaGeZi DNS blocklists (GPLv3); DuckDuckGo Tracker Radar (CC BY-NC-SA 4.0), counts only.
`;
}
export function writeReport(text, file = FILES.REPORT) { mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, text); }
