// ── tools/test-firewall-tlds.mjs ─────────────────────────────────────────────
// Tests of the firewall TLD list and its monthly review with small fixed examples. Offline; part of check-all.mjs.
// Exit: 0 = all pass · 1 = a test failed
// ─────────────────────────────────────────────────────────────────────────────

import assert from "node:assert/strict";
import { EXIT, NEVER_ADD_RE, RULES } from "./firewall-tlds/config.mjs";
import { coveredBy, parseDomainList, tldOf } from "./firewall-tlds/domains.mjs";
import { countSites, countThreats, radarWanted } from "./firewall-tlds/count.mjs";
import { addMonth, applyProposals, candidates, judge, proposals } from "./firewall-tlds/decide.mjs";
import { combine, readCurated } from "./firewall-tlds/tables.mjs";
import { makeEntry, renderReport } from "./firewall-tlds/report.mjs";
import * as shipped from "../lists/data/firewall-tlds.js";
import { SPAM_TLDS } from "../lists/data/spam-tlds.js";

// ── Example data (invented names) ────────────────────────────────────────────
const TOTAL = 10_000;
const STEP = 1 / TOTAL;                                          // one domain, as a share of the example threat list
const atLeast = (share) => Math.ceil(share / STEP);              // number of domains that reaches a share
const TABLE = Object.freeze({ _about: "", add: { newbad: "x" }, remove: { mild: "x" }, exceptions: { "good.newbad": "x" } });
const LISTS = Object.freeze({ hagezi: new Set(["bad", "mild", "quiet", "cc.cd"]), hageziExceptions: new Set(["fine.bad"]),
  suspicious: new Set(["dyn.example"]), light: new Set(["ads.fresh"]), base: new Set(["com"]), ownExceptions: new Set(["good.newbad"]) });
const threatsOf = (open, all = {}) => ({ total: TOTAL, open: new Map(Object.entries(open)), all: new Map(Object.entries({ ...open, ...all })) });
const sitesOf = (scripts, frames = {}) => ({ scripts: new Map(Object.entries(scripts)), frames: new Map(Object.entries(frames)) });
const KEEP = { newbad: atLeast(RULES.ADDED_DROP_THREAT) };        // enough to keep the existing addition
const EMPTY = { add: [], takeOut: [], remove: [], putBack: [] };
const judged = (open, all, scripts, frames) => judge(threatsOf({ ...KEEP, ...open }, all), sitesOf(scripts, frames), TABLE, LISTS);

const TESTS = {
  "domains: ending, parent domains, list format": () => {
    assert.equal(tldOf("a.b.xyz"), "xyz");
    assert.ok(coveredBy("a.b.xyz", new Set(["b.xyz"])) && coveredBy("a.xyz", new Set(["xyz"])));
    assert.ok(!coveredBy("ab.xyz", new Set(["b.xyz"])) && !coveredBy("a.myxyz", new Set(["xyz"])));
    assert.deepEqual(parseDomainList("# c\nA.xyz\r\n\nnot a domain\nb.info"), ["a.xyz", "b.info"]);
  },
  "counting: what is blocked already is not open": () => {
    const c = countThreats(["a.bad", "x.fine.bad", "b.fresh", "c.ads.fresh", "d.dyn.example", "e.cc.cd"], LISTS);
    assert.deepEqual([c.total, c.open.get("fresh"), c.open.get("bad"), c.all.get("bad"), c.open.get("example"), c.open.get("cd")], [6, 1, undefined, 1, undefined, undefined]);
  },
  "counting: exceptions and ad domains are not looked up; scripts and frames apart": () => {
    assert.deepEqual(radarWanted(["a.newbad", "good.newbad", "x.ads.fresh", "b.com"], new Set(["newbad", "fresh"]), LISTS), ["a.newbad"]);
    const s = countSites([{ domain: "a.x1", prevalence: 0.1, types: new Set(["Script", "Document"]) }, { domain: "b.x1", prevalence: 0.2, types: new Set(["Document"]) },
                          { domain: "c.x1", prevalence: 0.4, types: new Set(["Image"]) }]);
    assert.deepEqual([s.scripts.get("x1"), s.frames.get("x1")], [0.1, 0.2]);
  },
  "add: enough malicious domains and hardly any normal scripts": () => {
    const n = atLeast(RULES.ADD_MIN_THREAT);
    assert.deepEqual(judged({ fresh: n }, {}, {}), { ...EMPTY, add: ["fresh"] });
    assert.deepEqual(judged({ fresh: n - 1 }, {}, {}), EMPTY);
    assert.deepEqual(judged({ fresh: n }, {}, { fresh: RULES.ADD_MAX_SITES * 2 }), EMPTY);
    assert.deepEqual(judged({ fresh: n }, {}, {}, { fresh: 1 }), { ...EMPTY, add: ["fresh"] });     // frames do not decide
  },
  "add: never a country code, xn-- ending or safer-region TLD": () => {
    const n = atLeast(RULES.ADD_MIN_THREAT);
    assert.deepEqual(judged({ ru: n, "xn--abc": n, com: n }, {}, {}), EMPTY);
  },
  "take out: too few malicious domains, too many normal sites, or on HaGeZi's list by now": () => {
    const j = (open, sites, lists = LISTS) => judge(threatsOf(open), sitesOf(sites), TABLE, lists).takeOut;
    assert.deepEqual(j({ newbad: 1 }, {}), ["newbad"]);
    assert.deepEqual(j(KEEP, { newbad: RULES.ADDED_DROP_SITES * 2 }), ["newbad"]);
    assert.deepEqual(j(KEEP, {}, { ...LISTS, hagezi: new Set([...LISTS.hagezi, "newbad"]) }), ["newbad"]);
    assert.deepEqual(j(KEEP, {}), []);
  },
  "remove and put back": () => {
    assert.deepEqual(judged({}, { quiet: 1, bad: TOTAL / 10 }, { quiet: RULES.REMOVE_MIN_SITES, bad: 1 }), { ...EMPTY, remove: ["quiet"] });
    assert.deepEqual(judged({}, { quiet: 1 }, {}), EMPTY);                                            // no normal use: leave it in
    assert.deepEqual(judged({}, { mild: atLeast(RULES.REMOVED_BACK_THREAT) + 1 }, {}), { ...EMPTY, putBack: ["mild"] });
  },
  "candidates: second-level endings are skipped": () => assert.ok(!candidates(threatsOf(KEEP), TABLE, LISTS).has("cc.cd")),
  "history: only after enough months in a row, also over new year": () => {
    const e = (...add) => ({ wishes: { ...EMPTY, add } });
    let h = { months: {} };
    for (const m of ["2026-11", "2026-12"]) h = addMonth(h, m, e("fresh"));
    assert.deepEqual(proposals(h, "2026-12").add, []);
    h = addMonth(h, "2027-01", e("fresh", "other"));
    assert.deepEqual(proposals(h, "2027-01").add, ["fresh"]);
    assert.deepEqual(proposals(addMonth(h, "2027-03", e("fresh")), "2027-03").add, []);               // February is missing
    assert.deepEqual(proposals(addMonth(h, "2027-01", e()), "2027-01").add, []);                      // a second run replaces the month
  },
  "history: old months are deleted": () => {
    let h = { months: {} };
    for (let y = 2020; y < 2020 + RULES.HISTORY_MONTHS + 3; y++) h = addMonth(h, `${y}-01`, { wishes: EMPTY });
    assert.equal(Object.keys(h.months).length, RULES.HISTORY_MONTHS);
    assert.ok(!h.months["2020-01"]);
  },
  "changing the table: copies, drops exceptions with their TLD, keeps the maximum": () => {
    const full = { ...TABLE, add: Object.fromEntries(Array.from({ length: RULES.MAX_ADDED }, (_, i) => [`t${i}`, "x"])), exceptions: {} };
    assert.deepEqual(applyProposals(full, { ...EMPTY, add: ["fresh"] }, "d").skipped, ["fresh"]);
    const { table } = applyProposals(TABLE, { add: ["fresh"], takeOut: ["newbad"], remove: ["quiet"], putBack: ["mild"] }, "d");
    assert.deepEqual([Object.keys(table.add), Object.keys(table.remove), Object.keys(table.exceptions)], [["fresh"], ["quiet"], []]);
    assert.deepEqual(Object.keys(TABLE.add), ["newbad"]);
  },
  "combining: removals out, additions apart, a TLD HaGeZi has by now not twice": () => {
    const c = combine({ add: { x1: "", bad: "" }, remove: { mild: "", gone: "" }, exceptions: { "a.x1": "" } }, { tlds: ["mild", "bad"], exceptions: ["b.bad"] });
    assert.deepEqual(c, { tlds: ["bad"], added: ["x1"], removed: ["mild"], exceptions: ["a.x1", "b.bad"] });
  },
  "report: first month, and a month with a proposal": () => {
    const make = (wishes) => makeEntry({ date: "2027-01-03", threats: threatsOf(KEEP), sites: sitesOf({}), radarTotal: 1, wishes, tlds: new Set(["newbad"]), lists: LISTS });
    const text = (proposed) => renderReport({ month: "2027-01", entry: make({ ...EMPTY, add: ["fresh"] }), previous: undefined, table: TABLE, proposed, skipped: [] });
    assert.match(text(EMPTY), /No change to the list/);
    assert.match(text({ ...EMPTY, add: ["fresh"] }), /changes the list/);
    assert.ok(!/undefined|NaN/.test(text(EMPTY)));
  },
  "the shipped list": () => {
    const table = readCurated();
    const all = [...shipped.FIREWALL_TLDS, ...shipped.FIREWALL_TLDS_ADDED];
    assert.equal(new Set(all).size, all.length);
    assert.equal(all.length, SPAM_TLDS.length - Object.keys(table.remove).filter((t) => SPAM_TLDS.includes(t)).length + Object.keys(table.add).filter((t) => !SPAM_TLDS.includes(t)).length);
    assert.ok(shipped.FIREWALL_TLDS_ADDED.every((t) => !NEVER_ADD_RE.test(t)));
    assert.ok(Object.keys(table.exceptions).every((d) => shipped.FIREWALL_TLD_EXCEPTIONS.includes(d)));
  }
};

let failed = 0;
for (const [name, test] of Object.entries(TESTS)) {
  try { test(); console.log(`  PASS ${name}`); }
  catch (e) { failed++; console.error(`  FAIL ${name}\n       ${e.message}`); }
}
console.log(`test-firewall-tlds: ${failed ? `${failed} FAILED` : `all ${Object.keys(TESTS).length} passed`}`);
process.exitCode = failed ? EXIT.FAILED : EXIT.OK;
