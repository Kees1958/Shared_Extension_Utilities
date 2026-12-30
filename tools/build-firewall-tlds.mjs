// ── tools/build-firewall-tlds.mjs ────────────────────────────────────────────
// Makes lists/data/firewall-tlds.js from HaGeZi's finished list (lists/data/spam-tlds.js) and our own additions,
// removals and exceptions (sources/curated/FirewallTlds.json). Offline. Run it after build-spam-tlds.mjs.
//
// Usage:  node build-firewall-tlds.mjs            write the list and record it in data-sources.json
//         node build-firewall-tlds.mjs --check    write nothing; fail when the list is not current
// Exit:   0 = written / current · 1 = not current · 2 = did not run (C38)
// ─────────────────────────────────────────────────────────────────────────────

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { LISTS_ROOT, REGISTER_FILE } from "./repo-layout.mjs";
import { recordList } from "./list-modules.mjs";
import { SPAM_TLDS, SPAM_TLD_EXCEPTIONS } from "../lists/data/spam-tlds.js";
import { EXIT, FILES, REGISTER_ID } from "./firewall-tlds/config.mjs";
import { readCurated, combine, renderList } from "./firewall-tlds/tables.mjs";

const TOOL = "build-firewall-tlds";
const BASE_ID = "abused-tlds";                               // register entry of HaGeZi's list: its release is ours
const OUT = join(LISTS_ROOT, FILES.LIST_REL);

try {
  const release = JSON.parse(readFileSync(REGISTER_FILE, "utf8")).lists[BASE_ID].sourceRelease;
  const combined = combine(readCurated(), { tlds: SPAM_TLDS, exceptions: SPAM_TLD_EXCEPTIONS });
  const text = renderList(combined, release);
  const count = combined.tlds.length + combined.added.length;
  const current = existsSync(OUT) && readFileSync(OUT, "utf8") === text;
  if (process.argv.includes("--check")) {
    console[current ? "log" : "error"](`${TOOL}: ${current ? "PASS" : "FAIL"} — ${FILES.LIST_REL} ${current ? `matches its sources (${count} TLDs)` : "is not current (run without --check)"}`);
    process.exitCode = current ? EXIT.OK : EXIT.FAILED;
  } else if (current) {
    console.log(`${TOOL}: already current (${count} TLDs), nothing written`);
  } else {
    writeFileSync(OUT, text);
    recordList(REGISTER_ID, LISTS_ROOT, { sourceRelease: release, entries: count });
    console.log(`${TOOL}: wrote ${FILES.LIST_REL} — ${combined.tlds.length} from HaGeZi, ${combined.added.length} added, ${combined.removed.length} left out`);
  }
} catch (e) {
  console.error(`${TOOL}: DID NOT RUN — ${e.message}`);
  process.exitCode = EXIT.DID_NOT_RUN;
}
