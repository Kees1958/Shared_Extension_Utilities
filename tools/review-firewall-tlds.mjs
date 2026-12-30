// ── tools/review-firewall-tlds.mjs ───────────────────────────────────────────
// The monthly review of the firewall TLD list: download → count → judge → history and report; when a wish is the same
// for three months in a row, the curated table is changed and the list rebuilt. Nothing is final: the GitHub job
// (.github/workflows/firewall-tlds.yml) turns the result into a pull request and the OWNER merges or closes it.
//
// Usage:  node review-firewall-tlds.mjs [--dry-run]    --dry-run: print the report, write nothing
// Exit:   0 = done · 2 = did not run, nothing written (C38)
// ─────────────────────────────────────────────────────────────────────────────

import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { LISTS_MANIFEST_FILE } from "./repo-layout.mjs";
import { today } from "./list-modules.mjs";
import { SPAM_TLDS, SPAM_TLD_EXCEPTIONS } from "../lists/data/spam-tlds.js";
import { SCAM_HOST_DOMAINS } from "../lists/data/scam-host-list.js";
import { BASE_TLDS } from "../lists/data/tld-constants.js";
import { EXIT, LIMITS } from "./firewall-tlds/config.mjs";
import { withSources } from "./firewall-tlds/fetch-sources.mjs";
import { countThreats, countSites, radarWanted } from "./firewall-tlds/count.mjs";
import { WISHES, addMonth, applyProposals, candidates, judge, proposals } from "./firewall-tlds/decide.mjs";
import { makeEntry, readHistory, renderReport, writeHistory, writeReport } from "./firewall-tlds/report.mjs";
import { readCurated, writeCurated } from "./firewall-tlds/tables.mjs";

const TOOL = "review-firewall-tlds";
const HERE = dirname(fileURLToPath(import.meta.url));
const MONTH_LENGTH = 7;                                       // "YYYY-MM" of a date
const runTool = (file, ...args) => execFileSync(process.execPath, [join(HERE, file), ...args], { stdio: "inherit" });

// Guard: a threat list that suddenly halves or doubles is a broken source, not news.
function checkSize(total, previous) {
  if (previous && Math.abs(total - previous.threatList) > previous.threatList * LIMITS.MAX_CHANGE) {
    throw new Error(`threat list changed from ${previous.threatList} to ${total} domains — looks like a broken source`);
  }
}

// The lists release is named after its date; a second one on the same day gets -2, -3, …
function nextRelease(date) {
  const base = date.replaceAll("-", ".");
  const [day, n] = JSON.parse(readFileSync(LISTS_MANIFEST_FILE, "utf8")).version.split("-");
  return day === base ? `${base}-${Number(n || 1) + 1}` : base;
}

async function review() {
  const date = today();
  const month = date.slice(0, MONTH_LENGTH);
  const table = readCurated();
  const history = readHistory();
  const previous = history.months[Object.keys(history.months).filter((m) => m < month).sort().at(-1)];
  const lists = { hagezi: new Set(SPAM_TLDS), hageziExceptions: new Set(SPAM_TLD_EXCEPTIONS), suspicious: new Set(SCAM_HOST_DOMAINS),
                  base: new Set(BASE_TLDS), ownExceptions: new Set(Object.keys(table.exceptions)) };
  const entry = await withSources(({ threats: domains, light, radarNames, readRadar }) => {
    checkSize(domains.length, previous);
    lists.light = new Set(light);
    const threats = countThreats(domains, lists);
    const sites = countSites(readRadar(radarWanted(radarNames, candidates(threats, table, lists), lists)));
    const wishes = judge(threats, sites, table, lists);
    const tlds = new Set([...Object.keys(table.add), ...Object.keys(table.remove), ...WISHES.flatMap((w) => wishes[w])]);
    return makeEntry({ date, threats, sites, radarTotal: radarNames.length, wishes, tlds, lists });
  });
  const updated = addMonth(history, month, entry);
  const proposed = proposals(updated, month);
  const applied = applyProposals(table, proposed, date);
  const report = renderReport({ month, entry, previous, table, proposed, skipped: applied.skipped });
  console.log(report);
  if (process.argv.includes("--dry-run")) return;
  writeHistory(updated);
  writeReport(report);
  if (!WISHES.some((w) => proposed[w].length)) return;
  writeCurated(applied.table);
  runTool("build-firewall-tlds.mjs");
  runTool("build-manifest.mjs", "--version", nextRelease(date));
}

try { await review(); process.exitCode = EXIT.OK; }
catch (e) { console.error(`${TOOL}: DID NOT RUN — ${e.message}`); process.exitCode = EXIT.DID_NOT_RUN; }
