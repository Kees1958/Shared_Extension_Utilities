// ── tools/firewall-tlds/fetch-sources.mjs ────────────────────────────────────
// Downloads the public sources of a review. Everything lives in ONE temporary folder that is always deleted.
//   withSources(work)   → runs work({ threats, light, radarNames, readRadar }) and cleans up afterwards, also after an error
//     threats, light    string[] of domains
//     radarNames        string[]: every third-party domain Tracker Radar saw
//     readRadar(names)  → [{ domain, prevalence, types:Set }] for those names (fetched together, in one git request)
// Throws when a source cannot be read or is implausibly small. State owned: the temporary folder.
// ─────────────────────────────────────────────────────────────────────────────

import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { LIMITS, SOURCES, TEMP_PREFIX } from "./config.mjs";
import { parseDomainList } from "./domains.mjs";

const RADAR_EXT = ".json";

async function downloadList({ url, tag, minDomains }) {
  const res = await fetch(url, { signal: AbortSignal.timeout(LIMITS.DOWNLOAD_TIMEOUT_MS) });
  if (!res.ok || !res.body) throw new Error(`${tag}: download failed (HTTP ${res.status})`);
  const chunks = [];
  let size = 0;
  for await (const chunk of res.body) {                                         // the limit counts while downloading
    size += chunk.length;
    if (size > LIMITS.DOWNLOAD_MAX_BYTES) throw new Error(`${tag}: larger than ${LIMITS.DOWNLOAD_MAX_BYTES} bytes`);
    chunks.push(chunk);
  }
  const domains = parseDomainList(Buffer.concat(chunks).toString("utf8"));
  if (domains.length < minDomains) throw new Error(`${tag}: only ${domains.length} domains, expected at least ${minDomains}`);
  return domains;
}

function openRadar(folder) {
  const { repo, dir, tag, minDomains } = SOURCES.RADAR;
  const clone = join(folder, "radar");
  const git = (...args) => execFileSync("git", args, { encoding: "utf8", timeout: LIMITS.GIT_TIMEOUT_MS,
                                                       maxBuffer: LIMITS.GIT_MAX_OUTPUT, stdio: ["ignore", "pipe", "pipe"] });
  // Only the file names now; the files themselves are fetched when asked for (about 21,000 exist, a few hundred are needed).
  git("clone", "--quiet", "--depth", "1", "--filter=blob:none", "--no-checkout", repo, clone);
  const names = git("-C", clone, "ls-tree", "--name-only", "HEAD", `${dir}/`).split("\n")
    .filter((p) => p.endsWith(RADAR_EXT)).map((p) => p.slice(dir.length + 1, -RADAR_EXT.length));
  if (names.length < minDomains) throw new Error(`${tag}: only ${names.length} domains, expected at least ${minDomains}`);

  function readRadar(wanted) {
    if (!wanted.length) return [];
    const known = new Set(names);
    const list = join(folder, "wanted.txt");
    writeFileSync(list, wanted.filter((d) => known.has(d)).map((d) => `${dir}/${d}${RADAR_EXT}`).join("\n") + "\n");
    git("-C", clone, "checkout", "--quiet", "HEAD", `--pathspec-from-file=${list}`);
    const out = [];
    let unreadable = 0;
    for (const domain of wanted) {
      try {
        const j = JSON.parse(readFileSync(join(clone, dir, domain + RADAR_EXT), "utf8"));
        if (!Number.isFinite(j.prevalence)) throw new Error("no prevalence");
        out.push({ domain, prevalence: j.prevalence, types: new Set((j.resources || []).map((r) => r.type)) });
      } catch { unreadable++; }                                                 // counted; too many = stop, below
    }
    if (unreadable > wanted.length * LIMITS.MAX_UNREADABLE) throw new Error(`${tag}: ${unreadable} of ${wanted.length} files unreadable`);
    return out;
  }
  return { names, readRadar };
}

export async function withSources(work) {
  const folder = mkdtempSync(join(tmpdir(), TEMP_PREFIX));
  try {
    const [threats, light] = await Promise.all([downloadList(SOURCES.THREATS), downloadList(SOURCES.LIGHT)]);
    const radar = openRadar(folder);
    return await work({ threats, light, radarNames: radar.names, readRadar: radar.readRadar });
  } finally {
    rmSync(folder, { recursive: true, force: true });                           // released on every path
  }
}
