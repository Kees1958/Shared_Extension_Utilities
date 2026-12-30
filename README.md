# Shared_Extension_Utilities

What Kees1958's browser extensions have in common, kept in one place:

- **Data lists**: made here once, and copied by 3P Matrix, Safe Surfing Sentinel, DownloadSentinel and 3D Matrix
  Evolution.
- **Programming principles**: the family rules and the one full manual ([`principles/`](principles/)).

Started on 2026-12-04. The lists and their tools came from 3P Matrix 5.2.1, the principles from 3P Matrix and
uBlock Dynamic.

## Layout

| Folder / file | What it holds |
|---|---|
| `lists/data/` | Finished data modules the extensions copy (abused TLDs, suspicious domains, built-in whitelist, local network, active-threat hosts, known-attack signs, safer regions incl. borders/time zones/EU members, messaging bots) |
| `lists/util/` | Finished list modules (`<Name>.default.js`) the extensions copy. Also six reader modules the builders need to run (`BloomFilter.js`, `UrlUtils.js`, `PublicSuffixList.js`, `LazyJson.js`, `SuspiciousDomains.js`, `RiskyHostingSites.js`); extensions never copy these from here |
| `lists.json` | The lists release: version, a sha256 per list, and the review state. The extensions' sync tool reads it |
| `sources/curated/` | The hand-scored tables and the never-block exceptions (owner-maintained) |
| `sources/raw/` | Cached upstream downloads (HaGeZi, Public Suffix List, IANA RDAP) |
| `sources/history/` | Monthly counts and the last report of the firewall TLD review |
| `sources/data-sources.json` | The register: every list, what it is, source, licence, tool, snapshot, date, review |
| `exports/builtin-whitelist.json` | The built-in whitelist as JSON, for uBlock Dynamic and DownloadSentinel reviews |
| `tools/` | The builders, the checks, `sync-shared-lists.mjs` (the master copy of the extensions' sync tool), `protect-repos.sh` |
| `principles/` | `FAMILY_RULES.md` (every extension; wins where the manual differs) and `PROGRAMMING_PRINCIPLES.md` (the one full manual) |

## How an extension uses the lists

Each extension has `tools/sync-shared-lists.mjs` (the same file everywhere) and its own `tools/shared-lists.json`.
The JSON maps "path in the extension" to "path in `lists/`".

```
node tools/sync-shared-lists.mjs --github <commit or tag>      # copy a lists release (pin a commit or a tag)
node tools/sync-shared-lists.mjs --check                       # release check (no network needed)
node tools/sync-shared-lists.mjs --check --github main         # … and: is there anything newer?
```

The check fails when:
- a copied list was edited by hand;
- a copied list is not used by the extension;
- a list is due for the owner's review;
- (with a source) a newer list exists.

## Making a new lists release

Node 20+ is needed, and network access for `--fetch` and the top-sites list.

1. Refresh from upstream:
   - `node tools/build-spam-tlds.mjs` (after downloading HaGeZi's `spam-tlds-ublock.txt` into `sources/raw/`)
   - `node tools/build-firewall-tlds.mjs` (always after `build-spam-tlds.mjs`)
   - `node tools/rebuild-host-list.mjs --fetch`
   - `node tools/update-psl.mjs --fetch`
   - `node tools/update-domain-age-lists.mjs --fetch`
   - `node tools/update-top-sites.mjs`
   - `node tools/build-scam-host-list.mjs`
   - Safer-region country data (by hand — this machine can't download it): save GeoNames'
     `countryInfo.txt` as `sources/raw/geonames-countryInfo.txt`, copy `zone.tab` and the `L` lines of `tzdata.zi`
     from a current tzdata into `sources/raw/tz-zone.tab` / `tz-links.txt`, then `node tools/build-country-geo.mjs`
2. If you edited a table in `sources/curated/`: run `node tools/build-curated-lists.mjs`, then
   `rebuild-host-list.mjs` and `build-scam-host-list.mjs`. HostList (the rating) leaves out every host in those
   tables; the suspicious-domains block list does not — it blocks every source host except the big website hosts in
   `sources/curated/NeverBlockHosts.json` (rated, never blocked).
3. If you edited the brand tables: run `node tools/gen-brands-data.mjs`, then `update-top-sites.mjs`.
4. Run `node tools/build-manifest.mjs --version YYYY.MM.DD`, then `node tools/check-all.mjs`. It must pass.
5. Commit and push. Optionally tag the commit `lists-YYYY.MM.DD`. Claude's sessions can't push tags, so the owner adds
   the tag (on GitHub: Releases → Draft a new release → new tag).
6. In each extension: run `sync-shared-lists.mjs --github <commit or tag>`, then the extension's own checks. The sync
   records the lists version and the commit.

Every refreshed list must be rebuilt at least every 90 days (`check-list-freshness.mjs`), and before an extension
release copies it.

## Firewall TLDs: our own version of HaGeZi's list (owner decision 2026-12-30)

`lists/data/firewall-tlds.js` = HaGeZi's abused TLDs, minus the TLDs we leave out, plus the TLDs we add. It is for
third-party blocks in the firewall only. Site warnings, safer regions and phishing blocks keep HaGeZi's own list
(`spam-tlds.js`). Our changes are in `sources/curated/FirewallTlds.json`; after an edit, run
`node tools/build-firewall-tlds.mjs` and make a lists release.

**Monthly review.** On the 3rd of every month a GitHub Action (`.github/workflows/firewall-tlds.yml`) counts per TLD how
many malicious domains are not blocked yet, and how many normal sites load scripts from it. It opens one pull request
with a report. The list changes only when the result is the same three months in a row **and** you merge.
- Merge = agree, and keep the counts. Close = keep the list as it is; the three months start again.
- Needs, once: Settings → Actions → General → "Allow GitHub Actions to create and approve pull requests".
- GitHub switches the job off after 60 days without activity in the repository; merging every month prevents that.
- By hand: `node tools/review-firewall-tlds.mjs --dry-run` (report only). All limits: `tools/firewall-tlds/config.mjs`.

Counts come from HaGeZi DNS blocklists (GPLv3) and DuckDuckGo Tracker Radar (CC BY-NC-SA 4.0); only counts are kept.

## Reviews (owner decision 2026-12-04)

Two hand-scored tables are reviewed by the owner at **every major release of any extension** (for example 5.7.1 →
6.0.0):
- `SuspiciousTlds`: the abused-TLD scores. They enrich HaGeZi's abused-TLD list.
- `SuspiciousDomains`: "risky platforms". These are rated only, never blocked.

A review means Claude proposes changes and the owner approves them. After that, set the extension's new major in
`reviewedForMajor` (`sources/data-sources.json`), make a lists release, and sync. Until then, that extension's
`sync-shared-lists.mjs --check` fails.

## Open work (2026-12-04)
- **Tags `lists-2026.12.04`** (commit `442f879`) **and `lists-2026.12.04-2`** (commit `6e9fe4a`) could not be pushed from
  Claude's session. The extensions record the commit, so nothing depends on the tags.
- **uBlock Dynamic's release tool still makes three zips** (extension, tools, docs). The family rule is one zip.
- **Abused-TLD rating:** the rating code still reads only the 27-score table. The decision is "HaGeZi's list plus
  these scores as extra weight".
- **Rename** the `SuspiciousDomains` module to "risky platforms" in the code of 3PM, SSS and DS. Today only the
  register uses the new name.
- **Licence of this repository:** none chosen yet.
