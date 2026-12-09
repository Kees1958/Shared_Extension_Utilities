# Family rules — every extension

These rules apply to **every** extension: 3P Matrix (3PM), Safe Surfing Sentinel (SSS), DownloadSentinel (DS),
3D Matrix Evolution (3DM) and uBlock Dynamic (uBD). They are the owner's standing decisions. Where a full manual
below says something different, **this file wins**.

The full manual (detailed rules with their numbers, such as C21 or B4):
[`PROGRAMMING_PRINCIPLES.md`](PROGRAMMING_PRINCIPLES.md) — one manual for every extension, merged on 2026-12-04 from
the 3PM-family manual (v24) and the uBD manual (v15). The 3PM numbers are kept; Appendix A lists the uBD numbers that
changed (C48–C59, for code comments that cite them) and the one 3PM number that moved (A10 → A11). The two old manuals
and their PDFs were deleted on 2026-12-09 (rule "delete what is superseded"); git history keeps them.

Each extension keeps a short `PRINCIPLES.md` (or its style guide) with only its own extra rules, and a link here.

## Working with the owner
- **NEVER ASSUME — "I ASSUME" = I make an ASS of U and ME** (owner 2026-12-09, hard rule). Follow instructions
  literally. When in doubt, ask. Verify a cause before stating it; a guess is labelled as a guess, never as a fact.
- **Only change code when the owner asks for that change** (owner 2026-12-09, hard rule). A question, an observation
  or a discussion is answered in words — it is never a request to change code. When the owner does ask for a change,
  everything the request does not spell out (wording of user-facing texts, placement, which extensions, scope) is
  shown as a proposal first and built only after the owner says yes. Real incident 2026-12-09: asked to "add an
  explanation line" to the site warning, Claude chose the wording, the extra level text and SSS as well, and started
  building and testing without showing the proposal first.
- **No coding until the design is agreed** (owner 2026-12-09, hard rule). Order: discuss → design (written to the
  project docs) → the owner explicitly agrees → only then code, checks and tests. No code edits, no test runs, no
  "quick prototype" before that agreement — not even locally, not even to try something out.
- **Ask before zipping.** Never make a release zip without the owner asking for it.
- **No version number until a zip is asked for.** Work done after the last zip is "Next version" (changelogs, code
  comments). The number is set (manifest, package.json, changelog headings) only when the owner asks for the zip.
- **Fixing your own mistake keeps the version**; a new request gets the next version.
- **Observations:** at most 5 lines, in simple English that non-native readers understand.
- **State the consumer inventory before saying "done":** which other places use the same fact or logic, and that
  they were checked.
- **After a functional change, the UI and hover texts must still match it**, in every extension that shows it.
- **Delete what is superseded** (owner 2026-12-09, hard rule). When a file, document, manual, list, tool or branch is
  replaced, the old one is deleted in the same change — never kept "for reference", "marked superseded" or as a
  backup copy next to the new one. Git history is the archive. Two versions side by side always raise the question
  which one counts. Real incident 2026-12-09: the old 3PM manual (v24) and uBD engineering manual (v15), with their
  PDFs, stayed next to the merged `PROGRAMMING_PRINCIPLES.md` for five days, and the owner found "a programming
  principles and an engineering manual with different versions".

## Code
- **Newest Chrome only** (owner 2026-12-04). No code for older Chrome versions — no feature checks with fallbacks,
  no compatibility shims. A new Chrome feature is used as soon as it exists; `minimum_chrome_version` follows the
  newest feature used (manual C60).
- **Structured, modular code.** One module, one job.
- **All variables, switches and magic numbers in one place**, with a clear comment. No hard-coded values, in tests
  too.
- **Guards that initialise, clear and release** every resource (memory, timers, storage).
- **Reuse proven solutions** (C21): look for how another extension of the family already solves it before inventing.

- **Never run with an old service worker** (owner 2026-12-04). An unpacked extension whose folder is overwritten keeps
  its old service worker until it is reloaded, while its pages load the new files. Every extension's popup (and other
  pages that talk to the worker) compares the manifest version on disk with the version the worker reports
  (`workerVersion` in its answer) and reloads the extension when they differ — `ui/stale-worker.js`, the same file in
  every extension (first in 3D Matrix Evolution).

## Data lists — `Shared_Extension_Utilities` (owner 2026-12-04)
- **Every data list is made in one place:** the `Shared_Extension_Utilities` repository (lists, their sources and
  the tools that build them). An extension never builds or edits a list.
- **An extension copies the finished lists it uses** with `tools/sync-shared-lists.mjs` (the same file in every
  extension) and records the lists version and file hashes in `tools/shared-lists.json`.
- **Copy only what is used.** The sync check fails on a copied file that nothing in the extension uses.
- **The release check runs `sync-shared-lists.mjs --check`.** It fails when a copied list was edited by hand, is
  unused, or is due for the owner's review.
- **Owner review at every major release of any extension** for the hand-scored tables (reviewOn "major" in
  `sources/data-sources.json`). Today these are the abused-TLD scores and the risky-platforms table.

## Releases and GitHub (owner 2026-12-04)
- **Always start from the latest on GitHub** (owner 2026-12-08). Never assume the local copy is current. Before any
  work, and again before setting a version number or zipping:
  1. Fetch ALL branches: `git fetch origin '+refs/heads/*:refs/remotes/origin/*'` (a fetch of one branch does not count).
  2. Compare `origin/main` with the working branch; if `main` has commits the branch lacks, merge `main` in first.
  3. Take the next version number from the highest version on GitHub (`main` and every branch), never from the local
     copy, a changelog draft or memory.
  Real incident 2026-12-08: 6.1.1 / 2.2.1 were released on `main` from another session; the local fetch only fetched
  `next-version-2`, so the same numbers were used again for different zips, without the released ClickFix work.
- **Release zips:** `<name>-<version>-extension.zip` (the Chrome Web Store upload). The word "extension" and the
  version are in the file name only. Inside is ONE folder without the version (for example `3P-Matrix/`), never a
  flat zip.
- **uBD and 3PM also get a tools zip and a docs zip** (owner 2026-12-09, after repeated losses of released source):
  the owner keeps local copies of all three. They are built from the same pushed commit as the extension zip. Docs
  stay out of the extension zip, so a list-only update can still pass Chrome Web Store skip-review. Other extensions:
  extension zip only; docs and tools on GitHub.
- **Changelogs live in the docs, never in the extension.**
- **Keep GitHub up to date.** Every zipped release is also put on the extension's GitHub repository, in the repo
  layout (unpacked extension in the root, tools in `tools/`, docs in the root). First check GitHub for edits the
  owner made there and carry them over, then commit the same source as the zip, then push.
- **GitHub FIRST, then the zip** (owner 2026-12-09, hard gate — replaces "a zip is not finished until it is on
  `main`"). A release zip is built only from a commit that is already on `origin/main`. In this order, every time:
  1. Fetch ALL branches (see above) and merge `main` into the working branch if it is ahead.
  2. **Check the Chrome Web Store version.** Read the version on the extension's public store page (its link is in the
     extension's README). If the page cannot be read, ask the owner for it in one line. Store version higher than
     `origin/main` = a published release is missing from GitHub: report it first and stop until it is on `main`.
  3. Set the version: one above the highest of the store, `origin/main` and every branch (never the local copy).
  4. Run the release checks.
  5. **Commit the release source and push it to `main`** (merge or fast-forward; never a force push).
  6. Build the zip from that pushed commit, and check that the zip's `manifest.json` version equals the one on
     `origin/main`. Not equal = not done.
  7. Report "on main: <version> (<commit>)" for every extension zipped.
  The owner's request for the zip is also the request to push: no separate question. A zip made before step 5 is not a
  release and is not handed over. If the push cannot be done (no permission, another branch only), the FIRST line of the
  report says so as a blocking problem and no zip is delivered.
  Real incidents: 2026-12-04 (SSS 2.0, 3PM 5.2.1 missing on GitHub), 2026-12-08 (3PM 6.1.2, SSS 2.2.2 left on
  `next-version-2`), 2026-12-08/09 (uBD 11.3.7 zipped and published but never pushed — the chat asked "commit and
  push?" and stopped; the next session took 11.3.6 from GitHub and set 11.3.7 again for different work).
- **Start-of-session check** (owner 2026-12-09). After fetching all branches: if any branch holds a higher
  `manifest.json` version than `main`, or the Chrome Web Store shows a higher version, a zipped release is missing
  from `main`. Report it first, before any other
  work, and put it on `main` once the owner confirms that version was zipped.
- **One work branch: `next-version`** (owner 2026-12-09). Unreleased work goes there, never to `main`; `main` always
  holds the last released (zipped) version. No extra branches (`next-version-2`, `release-x.y.z`, …). When a session
  may only push to a branch with another name, its work is merged into `next-version` (or, for a zip, into `main`)
  before the session ends. Once a release is on `main`, branches whose work is fully on `main` are deleted.
  Real incidents: 2026-12-04 (SSS 2.0 and 3PM 5.2.1 missing on GitHub) and 2026-12-08 (3PM 6.1.2 and SSS 2.2.2 were
  zipped but left on `next-version-2`; `main` stayed on 6.1.1 / 2.2.1, so the next session saw an old version).
- **GitHub protection** (`protect-repos.sh`): no force push and no deletion of the default branch; tags can't be
  moved or deleted. A mistake on `main` is fixed with a new commit.
