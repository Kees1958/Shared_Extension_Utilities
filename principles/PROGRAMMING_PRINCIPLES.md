# Programming principles — every extension

**Version v25 (2026-12-09)** — version history in Appendix C, "This manual".

One manual for 3P Matrix (3PM), Safe Surfing Sentinel (SSS), DownloadSentinel (DS), 3D Matrix Evolution (3DM) and
uBlock Dynamic (uBD). Merged on 2026-12-04 (owner: "merge, you choose") from the two manuals that had grown apart:
`Xplainer_Programming_principles_audit.md` (3PM family, v24) and `Xplainer_Programming_principles_conscript.md`
(uBD, v15). Both were deleted on 2026-12-09 (FAMILY_RULES "delete what is superseded"; git history keeps them); this file is the one to read
and maintain.

**[FAMILY_RULES.md](FAMILY_RULES.md) comes first and wins** where this text differs (for example: one release zip per
extension, newest Chrome only).

How the merge was done:
- **Numbers:** the 3PM manual's numbers are kept (4 of the 5 extensions cite them). Where the uBD manual used the same
  number for a different rule, the uBD rule got another number — see **Appendix A** (old uBD number → number here).
  One exception: **A10** is "UI consistency after every functional change" (the rule the owner calls A10); the 3PM
  manual's A10 (layout and content) is now **A11**.
- **Text:** each rule starts with the 3PM text. Paragraphs of the uBD text that add something new follow under
  "Added from the uBD manual". Rules only the uBD manual had are marked *(from the uBD manual)*; sections that are
  about uBD only are marked *(uBD)*.
- uBD code comments that cite old numbers: look them up in Appendix A.

## Using this manual

> **Trigger phrase:** *"Full extension audit"* — then upload your extension zip.

### Full audit prompt (3PM family)

I have a Chrome MV3 browser extension. Please apply a full audit covering HTML/CSS structure, code quality, and modular architecture. Do not change any logic or behaviour — only reorganise, extract, isolate, document and flag issues.

---

### How to use this manual

**Reading order.** Ground Rules first, then the chapters by topic: 1 UI · 2 Structure & modularity · 3 State &
lifecycle · 4 Security & trust boundaries · 5 Data & filter processing · 6 Process & collaboration (incl. performance
rules C45, C56–C58) · 7 Automated check suites (Part D) · 8 Performance notes · 9 Forbidden practices · 10 Working with
the owner · 11 Release process. Appendix A: renumbering; B: ID index; C: version history.

**Identifiers.** A1–A11 (UI), B1–B15 (code quality), C1–C60 (architecture and process), F-* (forbidden practices),
G1–G8 (uBD's pre-zip gate). Code comments, changelogs and check scripts cite these IDs; uBD code that cites an old uBD
number: Appendix A. "Part D" (the automated check suites) and "the Ground Rules" keep their names.

**How each rule is written.** *Rule* — what to do. *Why* — the failure it prevents, usually a real incident.
*Checklist* — what to verify. *Project status* — how uBlock-Stripped-Dynamic implements it today, where that differs
from the generic text. *Check* (v15, new rules first) — how compliance is verified: a suite step number, "manual", or
"planned" (a planned check is not a check until it runs — C38). A *Metric* line is added only where something is
actually measured. Worked examples are kept short; the full technical history is in `CHANGELOG_HISTORY.md`.

**New rules never weaken old ones (v15).** A rule added later may tighten or extend an existing rule, never relax it;
where two rules seem to conflict, the stricter one applies until the owner decides. New rules join the existing
chapters with new IDs — no topic gets a second home.

**Which changelog.** Wherever this manual says "the CHANGELOG" or "a CHANGELOG entry", it means
`CHANGELOG_HISTORY.md` (the technical record). The short `CHANGELOG.md` never holds a root cause (B4).

---

### How to run a full audit

When the trigger phrase is used, apply this manual to the uploaded extension as an audit covering architecture,
security, performance, HTML/CSS structure and code quality.

1. **State the source.** Name the exact version worked from (`Working from v10.7.6`) and confirm it is the latest
   verified, complete tree — not a partial export (Ground Rules; Chapter 11, G1).
2. **Change nothing yet.** Do not change logic or behaviour; reorganise, extract, isolate, document and flag only.
   Do not rename message types, storage keys or public API functions (they are contracts between modules), and never
   silently change settings defaults or storage keys (existing users' saved settings depend on them).
3. **Report all findings first**, so the owner decides what to apply (Chapter 10).
4. **Apply one file at a time.** After every file change, verify HTML validity and run `node --check` on all JS.
5. **Run the pre-zip gate** (Chapter 11) before asking permission to package anything.

---

## Ground Rules

- **Do not change any logic or behaviour** — the extension must work identically after restructuring
- **Do not rename any message types, storage keys or public API functions** — these are contracts between modules
- **Do not silently change settings defaults or storage keys** — these can break existing users' saved settings
- **Show me a summary of all findings before making any changes**, so I can decide what to apply
- After every file change, verify HTML validity and run `node --check` on all JS files
- One file at a time — do not restructure multiple files in a single step
- **Always work from the exact source tree that already contains the latest verified functionality.** Never rebuild from an older version or a different branch, as this can silently reintroduce fixed bugs or remove completed features (**regression by source rollback**). This applies equally to a *partial* export (e.g. a "code-only" build stripped for auto-update, or a submission package with docs deliberately removed) that later gets treated as if it were the full project — the failure mode is identical: work resumes from something that looks complete but silently isn't, and nothing records what was left out on purpose versus never written at all.
- **Before starting, identify and state the exact source version being used** (for example: `Working from v4.3.2 beta`).
- **The latest source is on GitHub — fetch ALL branches first, never assume the local copy is current** (owner 2026-12-08; FAMILY_RULES.md "Releases and GitHub"). Before any work and again before a version number or zip: `git fetch origin '+refs/heads/*:refs/remotes/origin/*'`, merge `origin/main` into the working branch when it has commits the branch lacks, and take the next version from the highest version on GitHub. Real incident 2026-12-08: a one-branch fetch hid the 3PM 6.1.1 / SSS 2.2.1 releases on `main`; the same numbers were used again for different zips that lacked the released work.
- **If the latest verified source tree is unavailable, stop and ask the user for it.** Do not recreate the project from an older release.
- **An unanswered question gets re-asked, not just flagged once.** When a report notes an open design decision or an inconsistency ("left as an open question", "flagging this for later") and the user's next message doesn't answer it, ask it again at the next natural point — don't let it quietly ride along across turns as a mention nobody resolved. Silence is never read as "resolved" or "fine as is." (Real incident 2026-11-26: the WASM-dubious-host hard block was flagged as an open question in both SSS and 3P Matrix; the user had to say "ask them again" before it got re-raised instead of staying parked in a report.) Applies equally to SSS, where the same mirrored principles doc is read.
- **Before packaging a release, verify that every previously completed feature expected in the chosen source version still exists.** A successful build or passing syntax check is not sufficient—confirm that no existing functionality has been lost through use of an older source tree.
- **Only bump the version if the extension actually loaded successfully first** (real incident, v8.6.0: a permission silently dropped from `manifest.json` during an unrelated cleanup step — every automated check passed, since none of them cross-reference `browser.*` API usage in the code against the manifest's declared permissions, but the extension failed to register its service worker at all when actually loaded). The automated check suite passing is necessary but not sufficient — it does not substitute for confirming the extension genuinely starts. When a released version turns out to have shipped broken, the fix for it does **not** get its own version bump — it's corrected in place at the same version number that was supposed to work, not stacked as a new release on top of a version that never actually functioned.
- **Before declaring any change "done" or packaging release zips, explicitly state which other consumers of the same fact/logic were checked** — C39a's consumer inventory, C41's CRUD/lifecycle letters, C21's reuse-don't-reinvent, C25's recurring-bug-class check — not only after the user points out a gap. Real incident (4.5.0): a live-campaign host list was wired into the site-visit warning (`core/site-scorer.js`), the feature was called finished and zipped, and nobody — the session included — checked whether the download-interception path (`core/download-guard.js`), the only other place in the codebase that scores a URL's host, also needed it. It did: a direct download of the exact malware link the user tested went completely unflagged, through a path that had never been looked at. Every principle that would have caught this already existed in this document before the feature was built; they simply weren't run as a gate before the word "done" was used. Having the principle written down is not the same thing as applying it — the gate is a step, not a document.

### Multi-artifact packaging integrity (new — real incident)

**What happened:** this project splits its release into separate zips on
purpose — an extension package (Chrome Web Store upload, runtime code
only) and a docs package (project history, never uploaded anywhere), plus
occasionally a stripped "code-only" export for auto-update purposes. The
"code-only" export was built once, correctly, for its stated purpose. It
then became the *default starting point* for every following session —
not because anyone chose that, but because it was the export that
happened to be on hand, and nothing anywhere recorded "this is a subset;
the full tree also contains build tooling that isn't here." Three minor
versions (v8.2.0 → v8.3.0) shipped with a permanently degraded
verification suite as a result — a real, previously-undetected
site-mode-gating bug reached every one of those releases because the
check that would have caught it was silently absent, not merely skipped.

**The rule going forward:**
- Any time a project's full source tree is split into more than one
  deliverable artifact, maintain one explicit, versioned manifest listing
  what belongs in each artifact and why each exclusion is deliberate — not
  scattered mentions in commit-style prose, one place a fresh session can
  read before doing anything else.
- Before starting substantive work from an uploaded zip, check whether
  that zip's own manifest (or an accompanying doc) declares it as partial.
  If a zip's completeness relative to the full project is unknown or
  unstated, say so and ask, rather than silently treating it as the whole
  project.
- A partial export is not a new "primary" copy. If work happens on top of
  a partial export, the very next full release must reconcile it back
  against the last known-complete tree — never let the partial export's
  lineage quietly become the only surviving version of files it excluded.

### One release zip per extension

Superseded by [FAMILY_RULES.md](FAMILY_RULES.md), "Releases and GitHub" (owner 2026-12-04): ONE zip `<name>-<version>-extension.zip` with one folder inside, docs and tools on GitHub only (never zipped). What the extension zip may hold still applies:

- **`*-extension.zip`** — runtime code only: everything `manifest.json`
  declares or the code actually imports. Uploaded to the Chrome Web
  Store. No project-history documentation (guard before zipping, not a
  manual check). The only non-code text files that ship are the ones a
  real user or a licence actually needs, declared once in
  `tools/package-release.mjs` (`EXTENSION_TEXT_FILES`): `LICENSE.txt` and
  `THIRD_PARTY_LICENSES.md` — no changelog, no README (see below and B4).
  The same script guards it: `package-release-state.mjs` refuses to record
  a release that breaks the declaration, and the suite runs it on every
  check (step release-contents).

### Release source verification

Before every release:

- [ ] Confirm the exact source version used.
- [ ] Confirm it is the latest verified source provided by the user.
- [ ] Verify that no previously completed functionality has regressed.
- [ ] State the source version in the release notes.

At every **minor** version bump (e.g. 5.0.x → 5.1.0, 10.1 → 10.2) — manual, not part of the automated suite:

- [ ] **Injected page-code footprint (5.0.7).** For each level, list the page scripts that level registers
  (`data/protections.js`: `scripts` + `isolatedScripts` of every protection that applies at that level) and note
  their number and total bytes. Compare with the figures recorded at the previous minor bump in
  `CHANGELOG_HISTORY.md`, and record the new ones there. Growth needs a stated reason (a new protection, a wider
  detector); unexplained growth is a finding. **Never resolve a finding by loading a security script later than
  `document_start`, registering it lazily, or splitting one protection's detection across a later load** — a page
  script that arrives after the page's own code can be raced or silenced by it (5.0.7: the ClickFix/skimmer
  bridges only work because they register first). Shrink the code itself or narrow `matches` instead.
  Why manual: whether growth is justified is a judgement; timing figures (page-load delay, P95) are too noisy to
  gate on and are measured by hand only when a change touches page-script hot paths.

- **Ask before creating a zip** — do not package output files unless explicitly requested
- **Never hand over an edited individual file as a standalone download outside the zip system.** A fix to any file belonging to the extension, tools, or docs artifact is applied to the working tree, and what gets handed back is the corresponding zip — never the one changed file by itself, however small the change (a single-line fix included). A loose file is exactly the drift this document's own "Multi-artifact packaging integrity" section warns against: an untracked, unversioned copy that no `package-release-state.json` knows about, which the next session has no way to confirm was ever applied, applied to the right path, or later superseded. When a fix is made outside of packaging a release, say so plainly and ask whether to package it now (a real, versioned zip, per the rules above) or leave it applied in the working tree for the next real release to carry — never leave it as a bare file handed to the user in the meantime.
- **Always bump the version number before packaging** — in `manifest.json` and anywhere else the version is tracked (e.g. `package.json` if present). Every zip that goes out the door corresponds to exactly one version number; two different zips must never share a version. Bump even for a documentation-only or comment-only change if it's being packaged — if it's not being packaged, it can wait and ride along with the next real bump instead of triggering its own.
- **Zip name and folder (owner 2026-12-04, every extension).** A release zip is named `<name>-<version>-extension.zip`
  (the docs and tools zips `<name>-<version>-docs.zip` / `-tools.zip`): the word "extension" and the version are in the
  FILE name only. Inside is ONE top-level folder WITHOUT the version (e.g. `3P-Matrix/`), so unzipping never puts the
  version in the folder name — and never a flat zip (an archive manager then names the folder after the zip, version
  included). A packaging tool that builds zips must produce exactly this; a guard that checks zips checks it.
- **No version number until a zip is asked for (owner 2026-12-04).** Work done after the last zip is recorded as "Next
  version" (changelogs, code comments); the number is set — manifest, package.json, changelog headings — only when the
  owner asks for the zip.
- **Keep GitHub up to date (owner 2026-12-04, every extension).** Every release that was zipped for the owner is also put
  on the extension's GitHub repository, in the repo layout (unpacked extension in the root, tools in `tools/`, docs in
  the root, no release zips): first check GitHub for edits the owner made there and carry them over, then commit the
  same source as the zips, then push. A released version missing on GitHub is a defect (found 2026-12-04: Safe Surfing
  Sentinel 2.0 and 3P Matrix 5.2.1 were not there). Unreleased "next version" work is not pushed to the main branch.
- **A zip is not finished until it is on `main` (owner 2026-12-09, hard gate; FAMILY_RULES.md "Releases and GitHub").**
  Zip and `main` are one step in the same session: commit the zipped tree to `main`, push, check that the
  `manifest.json` version on `origin/main` equals the zip version, and state "on main: <version> (<commit>)" in the
  summary. If that is impossible, the summary's first line says so as a blocker. At session start, a branch with a
  higher version than `main` means a zipped release is missing from `main`: report it before any other work. One work
  branch (`next-version`); no `-2`/`release-*` branches left behind. Real incident 2026-12-08: 3PM 6.1.2 / SSS 2.2.2
  were zipped but stayed on `next-version-2`, while `main` showed 6.1.1 / 2.2.1.
- **Changelogs (see B4 for the full policy):** every version that is zipped gets a short, user-facing entry in `CHANGELOG.md` — *what* changed, never *how*. A detailed technical entry in `CHANGELOG_HISTORY.md` (what, why, how, known limitations, and the source version worked from) is written **only for big changes** — a new feature, a bug-class fix, a refactor, or a batch of principle fixes — and, like the brief entry, is written before the zip is created, not after. Small changes (wording, spacing, a one-line fix) get the brief entry only.
- **Report as a management summary only — maximum 10 lines, once, when the work is finished.** No running commentary, no step-by-step recaps, no re-listing of files or check output (long reports exhaust the conversation and force compaction, which loses context). The summary states: what was done, the version, whether all checks passed, any `WARNING FOR IMPLEMENTATION IMPACT` line, and what (if anything) needs the user's decision. Detail belongs in CHANGELOG_HISTORY.md, not in the chat. Exceptions: the up-front findings summary the audit requires, and a direct question from the user.
- **Flag every behavior-visible change plainly, before applying it — not just in commit-message language.** If a change removes a capability, alters what the user will see, or has any effect beyond what was literally asked, state it as a one-line, capitalized flag: `WARNING FOR IMPLEMENTATION IMPACT: <what the user will actually see or lose, in plain terms>`. This is not optional flavor text — a technically-accurate description of the *mechanism* ("the input keeps its placeholder, a new element carries the text") is not sufficient on its own if the person approving it has no rendered mental picture of the *result* ("you'll end up with two separate bars stacked, not one"). When in doubt, flag it. Keep the rest of the response short — this rule is about surfacing impact clearly, not about writing more.

---

## Reorganization note

Restructured into topic-based chapters below. Every principle keeps its
original letter-number identifier unchanged (A1, B15, C21, etc.) —
nothing that cites a principle by that identifier elsewhere in this
project breaks. This is a re-grouping by topic, not a renumbering.

## Chapter 1 — UI & Accessibility Standards

### A1. CSS — Divide into numbered sections

Rewrite every `<style>` block or external `.css` file as a sequence of clearly labelled sections, one per UI component. Each section must start with a banner comment:

```css
/* ══════════════════════════════════════════════════════════════
   3. SLIDER ZONE  —  level number, name, range slider, ticks
   ══════════════════════════════════════════════════════════════ */
```

Sections must be ordered top-to-bottom in the same order the components appear in the HTML.

Suggested section order (adapt to the actual file):
1. Reset & CSS variables
2. Body & base typography
3. Header
4. Navigation / toolbar (if present)
5. Main content sections (one sub-section per distinct UI block)
6. Forms, inputs, buttons
7. Tags, chips, badges
8. Modals, tooltips, overlays
9. Animations & keyframes

---

**Added from the uBD manual (CSS in numbered sections):**

Every stylesheet is a sequence of labelled sections, one per UI component, in the order the components appear in the
HTML:

### A2. CSS variables — Centralise all design tokens

Identify every hardcoded colour, size, spacing value or font name that appears more than once. Move them into `:root` CSS variables at the top of section 1:

```css
:root {
  --bg:      #0F1117;
  --surface: #181C26;
  --border:  #252A38;
  --muted:   #C0C7D4;
  --bright:  #FFFFFF;
  --accent:  #4ADE80;
  --red:     #F87171;
  --yellow:  #FFD84D;
  --pad:     16px;
  --radius:  6px;
}
```

All rules must reference variables — no raw hex colours or repeated magic spacing values in the rules themselves.

---

**Added from the uBD manual (Design tokens in CSS variables):**

Every colour, size, spacing value or font used more than once is a `:root` variable in section 1; rules reference the
variables, never raw hex values or repeated spacing.

### A3. Padding & alignment — Enforce a consistent left edge

Identify the standard horizontal padding used by the majority of sections (commonly `16px`). Store it as `--pad`. Flag any section where:
- Content does not align with `--pad`
- A child element is pushing text further right than `--pad`
- `padding-left` is set to `0` on the container and re-added inconsistently on children

---

### A4. HTML — Add section comments

Add a comment before every major HTML block matching the CSS sections:

```html
<!-- ── 3. SLIDER ZONE ── -->
<div class="slider-zone">
  ...
</div>
```

---

### A5. Orphaned CSS — Remove dead rules

Find and flag any CSS rule whose selector matches no element in the HTML. If a rule targets an element added dynamically by JS, flag it as "JS-injected, verify manually" rather than removing it automatically.

---

**Added from the uBD manual (Orphaned CSS):**

Flag every rule whose selector matches no element. A selector for an element JS adds is flagged
"JS-injected, verify manually", not removed. (Suite step 11 cross-checks classes both ways.)

### A6. Inline styles — Audit and migrate

For every `style="..."` attribute:
- If static: move it into the CSS and replace with a class
- If set dynamically by JS: leave in place and add `<!-- set dynamically by JS -->`
- If a one-off nudge: add it to a `/* Overrides */` subsection at the bottom of the CSS with an explanatory comment

---

### A7. CSS consistency check

Verify:
- Every font family reference uses the same variable or identical string
- Every colour used in the file appears in `:root`
- Border, border-radius and transition values that repeat more than twice are extracted into variables
- No section contains rules that belong to a different section

---

### A8. Light/dark mode visibility — contrast is computed, not eyeballed

Every text colour, border, and de-emphasized/faded element (anything using `opacity`, `color-mix(..., transparent)`, or a partial-alpha token) must meet a minimum contrast ratio against its actual background **in both light and dark mode**, not just whichever mode the change happened to be reviewed in. A value tuned by eye in one mode routinely fails in the other — light and dark themes don't just invert, their actual token RGB values differ in ways that make "the same opacity percentage" produce very different real contrast in each direction (see the worked example below, where the same 25% mix failed *both* modes, not just one).

**Why "looks fine to me" isn't sufficient:** the person making the change is usually looking at whichever mode their own system is set to. A low-opacity value can look like reasonable, deliberate de-emphasis in that one mode while being genuinely unreadable in the other — and unless both are actually checked, that failure ships silently, because nothing about the code *looks* wrong in isolation.

**Required check:**
- [ ] For every new or changed `color-mix(...)`, `opacity`, or partial-alpha rule, identify the actual foreground token (e.g. `--ink-1`) and actual background token (e.g. `--surface-1`) it composites against, in **both** light and dark mode
- [ ] Compute the resulting effective RGB (alpha-composite foreground over background) and its WCAG relative-luminance contrast ratio against that background, for both modes — don't estimate, calculate. A short script or even a manual per-channel `alpha*fg + (1-alpha)*bg` calculation is enough; the point is a real number, not an impression
- [ ] Minimum bar: **3:1** for large text / UI components (e.g. placeholder glyphs, icon-only controls), **4.5:1** for normal body/data text. Below 3:1 in *either* mode is a fail, full stop — not "acceptable if the other mode is fine"
- [ ] When a value fails, don't invent a new bespoke opacity — check whether another element in the same file/component already uses a value proven to pass in both modes (see C21) and reuse that exact value instead of re-guessing
- [ ] State the computed ratios for both modes in the fix, not just "increased opacity" — the number is what makes the fix verifiable later, an adjustment description alone isn't

**Worked example:** a table's empty-cell placeholder ("—") used `color-mix(in srgb, currentColor 25%, transparent)`. Computed against the actual design tokens: 1.62:1 in light mode, 2.03:1 in dark mode — both well under the 3:1 minimum, meaning the element was never actually readable in *either* mode, just faint enough in both that it read as "intentionally subtle" rather than "broken" on casual inspection. A sibling element in the same file already used 55% opacity for de-emphasized (but still readable) text, computed at 3.80:1 (light) / 4.88:1 (dark) — both passing. Fix: reuse that exact already-proven 55%, not a freshly-guessed value.

---

### A9. Maintain and consult the light/dark style guides — don't re-derive from scratch each time

This extension maintains two standing reference documents, `STYLE_GUIDE_LIGHT.md` and `STYLE_GUIDE_DARK.md` — an aggregated, evidence-based catalog of every verified design token, proven-safe opacity value, and component color pattern actually in use, each with its computed contrast ratio (not a description of "how contrast should generally work," the actual numbers for the actual tokens this codebase has). A8 is the *check*; these two files are the *reference* that check should be run against and that its results get recorded into.

**Required practice:**
- [ ] Before introducing a new color, opacity, or `color-mix()` value anywhere, check the relevant style guide first — if an already-verified value for the same purpose (de-emphasized text, a status color, a border tier) already exists, reuse it rather than picking a fresh one (same reasoning as C21: a proven value beats a plausible-looking new one)
- [ ] If a genuinely new value is needed, compute its contrast in **both** modes per A8, then **add it to both style guide files** before considering the work finished — an unrecorded verified value is exactly as useless to the next person as an unverified one, since nothing signals it was ever checked
- [ ] When A8's audit finds an existing value fails contrast, the fix isn't just changing that one call site — update the style guide entry too, so the next lookup doesn't propose the same broken value again
- [ ] Treat a discovered gap in the style guide (a token in wide use that was never actually verified, e.g. a shared token only ever tuned for one mode) as worth flagging even if it isn't the specific bug being fixed right now — record it as a known gap in the guide rather than silently working around it once and leaving the underlying token unverified for the next person who reaches for it

**Why a written style guide, not just "the codebase is the reference":** grepping the codebase for "how has this been done before" finds *usage*, not *verification* — a value can appear in ten places and still have never been checked against real contrast math in either mode (this happened: `--color-green`/`--color-amber` were used as text color in several places before it was discovered they only ever passed WCAG for dark mode, never light). A style guide that states the computed ratio next to the value is what turns "this is what's used" into "this is what's confirmed safe" — and makes the difference between the two visible at a glance instead of requiring the calculation to be redone.

---

### A10. UI consistency after every functional change (owner's rule, 11.3.0) *(from the uBD manual)*

*Rule.* A change in what the extension does is not finished until everything the person **sees or hovers** says the
same. After the code works, sweep every UI surface the change touches, and update it in the same change:

- [ ] Visible text — headings, help lines, banners, button labels, column headers, empty-state lines, info dropdowns,
      reference tables, Options rows.
- [ ] Hover texts — every `title`, `aria-label` and tooltip on the changed elements **and their neighbours** (a header
      that explains a column, a badge reason, a button's rating).
- [ ] Wording that names an old action or button ("Select", "Block all", "block" where it now fakes) — grep the panel's
      HTML and JS strings, and the dashboard pages that list the same rules (Manage custom rules).
- [ ] Levels, groups and order shown to the person (risk tiers, sort order, badges) still match the new behaviour.
- [ ] Data tables that feed the UI (risk table, labels) describe the new behaviour, not the old one.
- [ ] The short CHANGELOG names what the person will notice.

*Why.* The owner had to point out stale texts and hover texts after functional changes several times (11.3.0:
the Fingerprint inspector still said "Select" and "breakage risk when blocking" after Fake was added; frame rules
still said "this one address" after they became per host).

*Check.* Manual, as a step of the pre-zip gate (G-checklist); strings that name removed buttons or ids are also
asserted absent in the feature's own test (e.g. `tools/test-fake-signals.mjs`).

---

### A11. Layout and content — what a page shows and how (owner's review of the Tamper Protection tab, 3P Matrix 5.1.0)

Learned the hard way in one session: a tab that worked was redone six times because its layout was invented instead
of copied. These rules come from that review.

1. **Show only what the user can act on.** A list of findings that never produced a warning, or a log nobody needs
   to read, is noise. Information without an action goes, or goes behind a hover.
2. **Copy the sibling, don't invent.** A new tab or panel uses the same layout, density and component classes as
   the existing ones (two columns, grouped boxes, the same row height, the same heading pattern). A difference
   needs a reason the user would agree with.
3. **Columns in one row end at the same height.** Let the flexible element (a text box, a list) take up the
   difference; never leave one column hanging short.
4. **Density follows the content.** A row without a checkbox does not keep the checkbox's row height. A missing
   value (an unnumbered row) gets no empty column or gap.
5. **One bright line per item; the explanation on hover/focus.** No dim second line repeated under every row, and
   never the same sentence on every row.
6. **Group headings say what the group means for the user** ("Warns at once"); the classifier (level, risk) sits
   right-aligned in the same spot on every tab.
7. **One name per feature everywhere** — tab, switch, warning window, docs.
8. **Look before showing.** Screenshot the change next to its sibling and compare spacing, alignment and heights
   before presenting it — not after the user points it out.

- [ ] Every section on the page leads to an action, or is an explanation the user asked for
- [ ] The new view uses the same classes and spacing as its nearest sibling view
- [ ] Side-by-side columns end at the same height
- [ ] No empty columns, gaps or placeholder rows
- [ ] Explanations are tooltips, not repeated lines
- [ ] A screenshot was compared with the sibling view before the change was presented

## Chapter 2 — Structure & Modularity

### C1. One module, one responsibility

Every module file must have a single, clearly stated purpose. If a file currently handles more than one concern (e.g. both UI rendering and storage writes), split it.

---

### C2. No direct cross-module state access

Module A must not read or write a variable owned by module B directly. Enforce via getters/setters:

```javascript
// Wrong
import { sessionState } from './monitor.js';
if (sessionState.active) { ... }

// Correct
import { isMonitorActive } from './monitor.js';
if (isMonitorActive()) { ... }
```

---

**Added from the uBD manual (No direct cross-module state access):**

Module A never reads or writes a variable owned by module B; B exposes a getter or command function.

### C3. Message routing — single switch

All `chrome.runtime.onMessage` handling must go through a single router function with one `switch` statement. No scattered `addListener` calls that each handle a subset of messages.

---

**Added from the uBD manual (Message routing — one listener, one route table):**

**Project status (10.7.6, audit D-3) — a route table, not a `switch`.** One `runtime.onMessage` listener in
`background.js` hands every message to `dispatchRoutedMessage()` (`js/workflow/message-routes.js`). The declarative
`MESSAGE_ROUTES` table states per message whether the extension must be initialised and which senders may send it
(`SENDER_KINDS`, `isTrustedSender()`), next to a handler table. That is stronger than a `switch`: the sender rule is
written next to every message. An extra listener is allowed only when it is (a) temporary and removed in `finally`
(the `compileFilters:` listener in `js/core/compiled-filters.js`), or (b) in its own page or content-script context
(e.g. `js/scripting/cookie-clicker-picker.js`). Checked by C20a.

**Why the sender rule matters (3P Matrix 5.0.6, its C46):** `sender.id === chrome.runtime.id` is also true for every
content script the extension injects, so a same-id check does not tell an extension page from a content script inside
a web page. A router without per-message sender kinds lets any content script reach settings import, reset or trust
decisions. uBD has had `SENDER_KINDS` since 10.7.6; 3P Matrix gained the same gate in 5.0.6.

### C4. Storage access — single layer

All `chrome.storage` reads and writes must go through a single storage utility module. No direct `chrome.storage.local.get/set` calls in feature modules.

---

### C5. Error propagation

Every `async` function must either:
- Return a rejected Promise (let the caller handle it), or
- Catch the error, log it with context, and return a safe default

Never swallow errors silently with an empty `catch {}`.

---

**Added from the uBD manual (Errors are propagated, declared or reported — never swallowed):**

**Rules added in 10.7.6 (audit of 10.7.5):**

1. **Expected errors are declared once.** Routine, harmless browser failures — the tab closed mid-update
   (`No tab with id`), a content script already unregistered, no message receiver, an unscriptable page — are named
   classes with the browser's real text in `js/data/expected-errors.js` (`EXPECTED_ERRORS`). Handle with
   `.catch(catchExpected('<what was attempted>', [ EXPECTED_ERRORS.X ], fallback))`: declared classes are dropped,
   **everything else is logged with that context**, and the caller continues with the same fallback. A new routine
   error gets a new class (with a test of its real message), never a bare `.catch(() => {})`.
2. **`// benign: <reason>` is only for local parse fallbacks** (`try { new URL(x) } catch {}` where the empty value is
   the handling). Anything touching a browser API or storage uses rule 1.
3. **A failure the user caused is reported where the user acted.** When a save, import or restore cannot be fully
   applied, the background returns `{ ok: false, error }` and the page shows a plain-words notice next to the control —
   e.g. "Your rules were saved but could not be applied: … The previous rules stay active." — in every channel that
   triggers the same work (editor save, file import, settings restore; C22/C41). A control that did not take effect is
   set back. Not a browser notification: that needs the `notifications` permission, which would disable the extension
   for existing users (C36). Automatic background work with no user action behind it is logged only.
4. **No raw promise-chain locks.** `p = p.then(fn)` as a lock leaves `p` rejected after one failure, so every later
   step is skipped silently until the worker restarts. Use `createLock()` (`js/util/async-lock.js`): each step runs
   after the previous one settled, and each caller still sees its own failure. Real 10.7.5 instances:
   `loadRulesetConfig`/`saveRulesetConfig`, custom-filter storage, cosmetic rule dates, the ABP compiler.

**Why:** the 10.7.5 audit found a failed ABP-import compile swallowed completely (the dashboard looked successful and
the old rules stayed active), ~30 more `.catch(() => {})`/empty `catch {}` sites in service-worker code, and — found by
the new test, not by reading — the four raw locks above. It was the third audit in a row with silent swallows, so per
C25 it got a standing check.

**Enforced by** step 72 (`tools/check-silent-catch.mjs`: walks the worker's real import graph; fails on an ignoring
`.catch()`, an unmarked empty `catch {}`, or a raw `x = x.then(…)` lock — 53 findings on 10.7.5) and step 73
(`tools/test-error-reporting.mjs`: expected classes against real browser messages, unexpected errors logged, the
ABP-import failure reported, a later call still running after a failure — fails on 10.7.5, C42). Related user-input
rules: F-ERR-2, F-ERR-3 (a line that cannot be used is commented out with `! Rejected: <reason>`).

### C7. Feature isolation

Any feature not always active must be:
- Isolated in its own module file
- Loaded conditionally via a `try { importScripts('feature.js') } catch(e) {}` guard or runtime check
- Completely removable by excluding its file — no stubs or dead code paths left behind

---

**Added from the uBD manual (Feature isolation):**

A feature that is not always active is:
- isolated in its own module file;
- switched by a setting or a run-time check — **never by a load that may fail** (project status 10.7.6: `importScripts`
  does not exist in the module worker and dynamic `import()` is forbidden, step 36);
- completely removable by excluding its file — no stubs or dead code paths left behind.

### C9. Naming conventions

- **Files**: `kebab-case.js`
- **Module-level constants**: `UPPER_SNAKE_CASE`
- **Functions**: `camelCase`, verb-first (e.g. `startLogging()`, `buildRules()`)
- **State variables**: `camelCase`, noun (e.g. `loggerWindowId`, `activeTabId`)
- **State vectors**: `camelCase`, noun + `State` or descriptive (e.g. `session`, `swLifecycle`, `pipelineState`)
- **Phase enums**: `UPPER_SNAKE_CASE` frozen object (e.g. `SESSION_PHASES`, `SW_PHASES`)
- **Message types**: `UPPER_SNAKE_CASE` string constants (e.g. `const MSG_START_LOGGING = 'START_LOGGING'`)
- **CSS classes**: `kebab-case`

Flag every deviation and propose the corrected name.

---

### C9a. Named functions use the `function` keyword, not arrow/const syntax

Any function that is *given a name* — a top-level declaration, or an
inner function assigned so it can be referred to by that name elsewhere
(`obj.prop = function name() {...}`) — must be written as
`function name(...) { ... }` (or `async function name(...) { ... }`),
never as `const name = (...) => { ... }` or `const name = function(...)
{ ... }`.

**Why this is a rule, not a style preference:** a real, verified
investigation (see CHANGELOG — the semgrep cross-check built for the
site-mode-gating classification) found that this codebase's own tooling
for finding "which function contains this call" — both the fast,
line-based regex scanner most checks use, and any future one written
the same straightforward way — can only reliably recognize the
`function name(...)` shape. An arrow function or function expression
assigned to a `const` is functionally identical at runtime, but a
simple scanner walking backward through the file for the nearest
enclosing function has no easy, cheap way to recognize it as a named
function at all. Today this gap is *dormant* — every named function in
this codebase happens to already use the `function` keyword, confirmed
by checking all 23 real `browser.scripting` call sites by hand — but a
single new call site written the other way would silently defeat
`check-scripting-site-mode-gating.mjs`'s classification (and any
similar future check) without any error, just a missed case. This rule
keeps that gap permanently unreachable rather than merely un-triggered.

*Status after the audit after 9.7.5:* steps 14 and 31 no longer depend on
this rule. They now parse the code (`tools/lib/scripting-call-sites.mjs`,
espree), resolve arrow functions, function expressions and methods
correctly, and were proven to catch an ungated arrow-function call site
that the old line scanner had silently credited to the classified function
above it. The Semgrep cross-check mentioned above never actually ran
(Semgrep was not installed) and was removed (see C38). The rule itself
stays: step 30 (`check-message-hostname-trust.mjs`) still finds handlers
by the text pattern `export async function handle…`, and one consistent
declaration style keeps every such scanner simple.

**Scope — what this does NOT restrict:** short, genuinely anonymous
callbacks passed directly as an argument (`dom.on('#id', 'click', async
ev => { ... })`, `.then(result => ...)`, array-method callbacks) are
unaffected. These have no name to look up in the first place, so
there's nothing for a scanner to miss — the concern is specifically
about a function being *named* and then written in a form a name-based
lookup can't recognize.

**Enforcement:** ESLint's built-in `func-style` rule, configured
`['error', 'declaration']`, catches every `const name = () => {}` /
`const name = function() {}` case at the top level; it does not by
itself cover the `obj.prop = function() {...}` (unnamed function
expression assigned to a property) shape some existing code uses
(`registerContentScripts.register = async function register() {...}`
in `scripting-manager.js` — note this specific instance already
supplies its own name after `function`, which is correct and this rule
does not ask it to change). Flag any `obj.prop = function(...) {...}`
missing its own name after `function` the same way.

---

### C10. Module documentation

Every module file must start with a header comment block:

```javascript
// ── module-name.js ────────────────────────────────────────────────────────────
// One-sentence description of what this module does.
//
// Public interface:
//   startXxx(args)   — description
//   stopXxx()        — description
//   handleXxxMessage(msg, sendResponse) — routes MSG_XXX messages
//
// Dependencies (must be loaded before this file):
//   background.js: RULE_ACTIONS, applyState
//
// State owned by this module:
//   session  {Object}  — state vector; see SESSION_PHASES; lost on SW restart (safe: UI re-requests)
//   entries  {Array}   — FIFO capture buffer, max FIFO_MAX entries; lost on SW restart (safe)
//
// NOTE: any important constraint, e.g. "only works in unpacked extensions"
```

---

**Added from the uBD manual (Module header):**

The two v15 lines are required only for a module that receives data from a page, a file, a message, storage written by
a page-visible context, or the network. Prose, not a machine-readable schema: the header must stay readable and cheap
to keep true. Upstream-derived files keep their own header shape but gain the project header (owner's decision,
2026-11-14).

### C11. Single-purpose functions

Every function must do exactly one thing, named precisely after what that one thing is:
- Name must be a verb phrase that fully describes its effect
- If a function needs more than one paragraph to describe what it does, split it
- A function must not both compute a value and apply a side effect — split into pure computation and separate application function
- Flag any function longer than ~30 lines as a candidate for splitting

---

**Added from the uBD manual (Single-purpose functions):**

**Standing decision (10.7.6, owner):** `background.js` (~2,000 lines) and the long functions (183 over 30 lines) are
**not split for size alone.** History: the 10.6.0 per-list scriptlet split was reverted in 10.7.4 (an order/timing
failure visible only in a real browser); the `scripting-manager.js` split stopped because separate files would each
get their own copy of the shared lock; `CHANGELOG_HISTORY.md`'s "REFACTOR STATUS — background.js monolith split" lists
what must stay. Allowed: a **verbatim** move of a function that uses no `background.js` state, with module load order
proven identical before and after and every check that locates code by file text re-pointed. A long function is split
only when it is being changed for a real reason anyway.

**Revision (10.7.12, owner):** the no-split stance was revisited for the large modules. `background.js` was first
regrouped in place (numbered sections, a reading map, code token-identical), then its settings handlers moved to
`js/workflow/settings-routes.js` (about 2,060 → about 1,500 lines). The move followed the rule above (verbatim
functions, no top-level statements, identical load order), plus one structural fix: the site-mode procedures that
Restore settings shares with the Allow list editor and the popup moved down to `js/core/site-mode-apply.js`, because a
route file must not import another route file (C15). The few call sites that changed were proven by a black-box
comparison of the whole worker before and after (same messages in, identical extension-API calls, replies, startup
sequence and final state), with injected faults to show the comparison catches a real difference. The context menu
stays in `background.js`: it launches three features, so it is a coordinator like `onMessage`.

### C12. Clean API boundaries between modules

Every call from one module to another must go through an explicit, named function:
- Module B exposes a getter if module A needs module B's data: `getLoggerWindowId()`
- Module B exposes a command function if module A needs to trigger behaviour: `startLogger(config)`
- Arguments passed between modules must be plain data — never live references to internal state objects
- Every public function must validate its inputs

---

### C15. Five-tier folder structure

Organise all files into exactly five tiers. Dependencies may only flow **downward**:

```
extension-root/
├── ui/           Tier 1 — User Interface
├── workflow/     Tier 2 — Workflow & Orchestration
├── core/         Tier 3 — Core Feature Logic
├── util/         Tier 4 — Shared Utilities & Helpers
└── data/         Tier 5 — Data, Storage & External Services
```

Dependency flow:
```
ui/       →  workflow/, core/, util/, data/
workflow/ →  core/, data/, util/
core/     →  util/, data/
util/     →  (nothing — self-contained)
data/     →  (nothing inside the extension — only external APIs)
```

Any dependency that flows upward or sideways is a violation. Flag it and propose the move.

---

**Added from the uBD manual (Five-tier folder structure):**

**Project status (10.7.6):** the real tier map, and why `scripting/`, `offscreen/`, `generated/` and `resources/` sit
outside it, are defined in `ARCHITECTURE.md` — that file is the reference, this principle the rule. Two refinements
decided there: `data/` may import a **zero-import** `util/` helper (a file that imports nothing can never close a
cycle), and a helper that calls a browser API belongs in `core/`, not `util/` (`panel-window.js` moved for that
reason).

**Check:** cycles — step 26 (madge); direction — step 93 (`tools/check-tier-direction.mjs`, 11.0.3). Step 26 alone
let a sideways import through twice: the audit of 11.0.2 found `workflow/ad-cleaner-routes.js` importing
`workflow/filter-routes.js`, the route-to-route shape fixed in 10.7.12. Fixed in 11.0.3 the same way —
`trustedHostnameFromSender()` moved to `util/trusted-sender.js`, `saveCustomCosmeticSelectors()` to
`core/cosmetic-rule-save.js` — and step 93 now fails any upward import, any import of a workflow/ file other than by
`background.js`, and any util/ import not listed. 

**util/ → util/ exception (owner's decision, 2026-11-22).** A util/ file may import another util/ file **that imports
nothing**, under three conditions together: (1) the target imports nothing (it can never close a cycle — re-checked by
step 93 every run); (2) the alternative would break or contradict another rule — e.g. copying a constant, against B2's
one source of truth; (3) the owner discussed and approved that specific import. Each approved import is listed with its
reason in step 93's `UTIL_IMPORT_EXCEPTIONS`; anything unlisted fails. Approved so far: the three 11.0.2 imports that
share one hostname limit/shape and one punycode converter (`popunder-parser.js`, `site-mode-parser.js` →
`utils.js`, `punycode.js`).

### C16. Service worker load order (`importScripts`)

Files must be loaded in strict bottom-up tier order:

```javascript
importScripts(
  // Tier 5 — data layer
  'data/message-types.js',
  'data/constants.js',
  'data/state-storage.js',

  // Tier 4 — utils
  'util/tld-utils.js',

  // Tier 3 — core logic
  'core/tld-engine.js',
  'core/rule-builder.js',
  'core/site-rules.js',
);
```

Use one `importScripts()` call with all files listed in order. Comment each import with its tier and exported symbols. Wrap optional modules: `try { importScripts('core/dev-tools.js'); } catch(e) {}`.

---

**Added from the uBD manual (Service-worker load order):**

**Project status (10.7.6, audit D-2) — static `import`.** The service worker is an ES module
(`"background": { "type": "module" }`): `importScripts()` does not exist there and dynamic `import()` is not allowed
(C33, step 36). Every module is loaded with static `import`, the import graph follows C15's tier direction, and nothing
is loaded conditionally (C7). The import graph decides load order, so a module may rely only on what it imports.

```javascript
importScripts(
  'data/message-types.js', 'data/constants.js', 'data/state-storage.js',   // Tier 5
  'util/tld-utils.js',                                                       // Tier 4
  'core/tld-engine.js', 'core/rule-builder.js', 'core/site-rules.js',        // Tier 3
);
```

### C17. Page context load order (`<script src>`)

`<script src>` tags must appear at the **bottom of `<body>`** in strict bottom-up tier order, mirroring the SW load order for any shared files. Never duplicate a constant or function in `popup.js` that already exists in a shared file.

---

**Added from the uBD manual (Page-context load order):**

**Project status (10.7.6, audit D-12) — module scripts: order matters, position does not.** Every extension page loads
`type="module"` scripts, which run after parsing wherever the tag stands. The order between tags (and each module's
imports) still matters; "bottom of `<body>`" is not needed.

### C18. Module removal checklist

When removing a module, audit all of the following:

**Service worker (`background.js`):**
- [ ] Remove the `importScripts()` line for the deleted file
- [ ] Remove all calls to the deleted module's public functions
- [ ] Remove all references to the deleted module's exported variables
- [ ] Remove the deleted module's message type constants from `data/message-types.js`
- [ ] Remove the deleted module's handler branch from the `onMessage` router

**Page contexts:**
- [ ] Remove any `<script src>` tags for the deleted file
- [ ] Remove any calls to the deleted module's functions from popup/options JS
- [ ] Remove any UI elements that existed solely to control the deleted feature

**Other modules:**
- [ ] Search every remaining file for references to the deleted module's exported names
- [ ] Check whether any remaining module was only useful because it served the deleted feature

**Manifest:**
- [ ] Remove permissions only required by the deleted feature
- [ ] Remove `web_accessible_resources` entries for the deleted module's files

---

### C20. Cross-reference audit — registered files vs files on disk

Every file path declared anywhere in the extension must exist on disk, and every file on disk that is intended to be loaded must be declared somewhere. Dangling references and orphaned files both indicate incomplete removal or a failed rename.

**Where file paths are declared (audit all of these):**

- `manifest.json` — `declarative_net_request.rule_resources[].path`, `background.service_worker`, `content_scripts[].js`, `web_accessible_resources[].resources`, `icons`
- `importScripts(...)` calls in the service worker
- `<script src="...">` and `<link href="...">` tags in every HTML file
- `rulesets/scriptlet-files.json` — `file` field of every entry
- `rulesets/cosmetic-files.json` — `file` field of every entry
- Any runtime `chrome.scripting.registerContentScripts()` or `chrome.scripting.executeScript()` call that references a file path

**Checks to perform:**

- [ ] Every path declared in any of the above locations resolves to a real file on disk
- [ ] Every `.js`, `.json`, `.css`, `.html` file in the extension directories is referenced by at least one of the above locations — or is explicitly documented as a build-time-only tool (e.g. `tools/build-rulesets.mjs`) in a comment
- [ ] No directory entries with malformed names exist in the zip (e.g. brace-expansion artifacts like `{js/`, `{js/{data,core,ui,workflow},css,ui}/`) — these arise when a build script uses shell brace expansion to create directories and the expansion is captured literally in the archive
- [ ] After any file rename or deletion, re-run this cross-reference check across all six declaration locations above before packaging

**How to run this check:**

```bash
# 1. Extract all declared paths from the manifest
python3 -c "
import json, pathlib
m = json.load(open('manifest.json'))
paths = []
for r in m.get('declarative_net_request', {}).get('rule_resources', []):
    paths.append(r['path'])
for r in m.get('web_accessible_resources', []):
    paths.extend(r.get('resources', []))
paths.append(m.get('background', {}).get('service_worker', ''))
for p in paths:
    p = p.lstrip('/')
    exists = pathlib.Path(p).exists()
    if not exists:
        print(f'MISSING: {p}')
"

# 2. Extract all paths from scriptlet-files.json and cosmetic-files.json
python3 -c "
import json, pathlib
for fname in ['rulesets/scriptlet-files.json', 'rulesets/cosmetic-files.json']:
    try:
        for entry in json.load(open(fname)):
            p = entry['file'].lstrip('/')
            if not pathlib.Path(p).exists():
                print(f'MISSING ({fname}): {p}')
    except FileNotFoundError:
        print(f'NOT FOUND: {fname}')
"

# 3. List all JS/JSON/CSS/HTML files not referenced anywhere
# (manual step — grep each filename across all declaration locations)
```

**Relationship to C18 and C19:** C18 is the *process* checklist to follow when deliberately removing a module. C20 is the *verification* check to run after any change — it catches cases where C18 was skipped or incomplete. C19's store-readiness bullets for `web_accessible_resources` are a subset of C20; C20 extends the same principle to all six declaration locations.

---

#### C20a. Message-type routing — a parallel cross-reference, not a variant of the file-path check

The same "declared somewhere, wired everywhere" failure mode applies to `MSG_*` message-type constants, independently of file paths — and is easy to overlook because it produces no missing-file error and no failed `import`. A message-type constant can be declared, exported, given a plausible name and comment, and never actually be imported by anything else at all. It is dead on arrival: not a bug that fires, just a name that looks load-bearing and isn't. This was caught in practice by exactly the automated check below, which found one such orphaned constant — declared, commented to look like a real (and, confusingly, *almost*-duplicate-named) feature, wired to nothing.

Every exported `MSG_*` constant is one of exactly two kinds, and both must be verified:

- **Request/response**, sent via `runtime.sendMessage` — must have both a route entry (whatever gate/permission table the project uses for inbound messages) *and* a dispatch-table handler.
- **Broadcast-only**, sent via `BroadcastChannel` (or equivalent) — correctly bypasses the request/response route table by design; verify it has at least one `.onmessage` listener actually checking for it somewhere, not just a `broadcastMessage()` call site with no corresponding reader.

```python
import re

msg_consts = dict(re.findall(
    r"export const (MSG_\w+)\s*=\s*'([^']+)'",
    open('js/data/message-types.js', encoding='utf-8').read()
))
routes_content = open('js/workflow/message-routes.js', encoding='utf-8').read()
bg_content     = open('js/workflow/background.js', encoding='utf-8').read()

# Maintain this set explicitly — broadcast-only types are expected to be
# absent from the route/dispatch tables; everything else is not.
broadcast_only = {'MSG_MONITOR_ENTRY', 'MSG_MONITOR_CLOSED', 'MSG_PRIVACY_INSPECTOR_ENTRY', 'MSG_PRIVACY_INSPECTOR_CLOSED'}

missing_route   = [n for n in msg_consts if n not in broadcast_only and f'[{n}]' not in routes_content]
missing_handler = [n for n in msg_consts if n not in broadcast_only and f'[{n}]' not in bg_content]

print('Missing route:', missing_route or 'none')
print('Missing handler:', missing_handler or 'none')
```

**Audit checklist:**

- [ ] Every declared `MSG_*` constant not in the maintained broadcast-only set has both a route entry and a dispatch handler
- [ ] Every broadcast-only `MSG_*` constant has at least one `.onmessage` reader somewhere in the codebase
- [ ] Run this check after adding *or* renaming any message type — a rename that updates the declaration and the sender but misses the handler produces exactly this failure mode, silently
- [ ] Treat two very-similarly-named constants (e.g. differing only by `SET_` vs `UPDATE_` as a verb) as a specific red flag worth a manual look — this shape is exactly how the real orphaned-constant instance above arose, and grep-based searches can miss that one is dead precisely because the other, live one keeps matching nearby searches

---

**Added from the uBD manual (Message-type routing — every message type is wired):**

```python
import re
msg = dict(re.findall(r"export const (MSG_\w+)\s*=\s*'([^']+)'", open('js/data/message-types.js', encoding='utf-8').read()))
routes = open('js/workflow/message-routes.js', encoding='utf-8').read()
bg = open('js/workflow/background.js', encoding='utf-8').read()
broadcast_only = {'MSG_MONITOR_ENTRY', 'MSG_MONITOR_CLOSED', 'MSG_PRIVACY_INSPECTOR_ENTRY', 'MSG_PRIVACY_INSPECTOR_CLOSED'}  # maintained explicitly
print('Missing route:',   [n for n in msg if n not in broadcast_only and f'[{n}]' not in routes] or 'none')
print('Missing handler:', [n for n in msg if n not in broadcast_only and f'[{n}]' not in bg] or 'none')
```

Automated as suite step 7.

### B5. Architectural ceilings

Add comments where the current design has scaling limits (e.g. flat in-memory Maps that would need namespacing for multi-profile use, API rate limits, etc.). Document clearly so future developers know where the boundaries are — do not refactor them.

---

### C31. Extension messages are JSON-serialized in Chrome — plain data only across `sendMessage`/`Port`

By default `runtime.sendMessage`, `tabs.sendMessage` and `Port.postMessage` in Chrome serialize the message as JSON, not with the structured-clone algorithm `BroadcastChannel`/`window.postMessage` use (Firefox's extension messaging does use structured clone — easy to miss when porting). Since **Chrome 148** an extension can opt in to structured clone with the manifest key `"message_serialization": "structured_clone"`.

**This project stays in JSON mode on purpose — because it is the safer format, not for old-Chrome support.** JSON lets exactly five kinds of value across the boundary (string, number, boolean, null, plain object/array), and every handler a content script can reach validates against that set (C6, C28, C46). Structured clone would also let `Map`, `Set`, `Date`, `RegExp`, `Error`, binary buffers, `BigInt` and self-referencing graphs through — more shapes every handler must expect, and heavier graphs a sender can build to make copying or walking costly. Neither format carries functions or methods. What structured clone gains (no silent loss) is robustness, which the rule below already provides. Do not add the key without revisiting this section first.

Nothing throws in JSON mode; the value just arrives in a different shape:

| Sent | Arrives as |
|---|---|
| `Map` / `Set` | `{}` — every entry silently lost |
| `Date` | ISO string, not a `Date` |
| `undefined` (as a property value) | property missing entirely |
| `NaN` / `Infinity` | `null` |
| class instance | plain object, methods and prototype gone |

**Why this matters more here than in general JS:** B14 pushes dynamically-keyed collections toward `Map` — correctly — which makes it more likely, not less, that a `Map` ends up one refactor away from a message payload. The failure is silent on both ends: the sender sees a normal call, the receiver sees a valid but empty object.

**Rule:** anything crossing an extension-messaging boundary is converted to plain JSON-safe data at the send site (`Object.fromEntries(map)`, `[...set]`, `date.getTime()`), and rebuilt at the receive site — the same explicit single-boundary conversion B14 already requires for `chrome.storage`.

**Audit checklist:**
- [ ] For every `sendMessage`/`postMessage` payload and every handler `return`/`sendResponse` value, confirm no `Map`, `Set`, `Date`, class instance or `undefined`-valued field that the receiver depends on
- [ ] When converting a collection to `Map` under B14, grep for every message that carries it before considering the conversion finished
- [ ] `manifest.json` has no `message_serialization` key (JSON mode pinned)

*Status at 9.7.5 (verified by grep, not assumed): no `sendMessage`/`postMessage` call passes a `new Map`/`new Set` literal directly; payloads assembled from a `Map` elsewhere were not individually audited — this is the checklist's open item.*

---

## Chapter 3 — State & Lifecycle

### B3. Document state, guards and timers

Add a reference comment block at the top of the background service worker covering:
- **State overview**: in-memory vs persisted (`chrome.storage`), and what happens on SW restart
- **State guards**: flags/booleans that prevent stale state, with file and line number
- **Race condition guards**: mechanisms handling timing between async operations
- **Endless loop guards**: mechanisms preventing event-triggered loops
- **Timer reference**: all `setTimeout`/`setInterval`/`chrome.alarms` values, what they guard, and their variable names

#### B3a. State-vector / swimming-lane pattern (defensive programming)

Apply structured-programming state ownership to any module that has multi-phase lifecycle or can be in an inconsistent state mid-operation. The pattern:

**Each workflow owns one named state vector.** The vector carries the process identity, the current phase (an explicit enum), and all fields belonging to that phase — nothing is scattered across module-level variables that must be kept in sync manually.

```javascript
// ── STATE VECTOR ──────────────────────────────────────────────
// Valid phases for the monitor session swimming lane.
const SESSION_PHASES = Object.freeze({
    IDLE:     'idle',      // no session active
    STARTING: 'starting',  // reload fired; waiting for navigation commit
    RUNNING:  'running',   // listener active, capturing
    PAUSED:   'paused',    // listener removed; data preserved
});

let session = {
    owner:        'block-monitor',   // identifies who owns this vector
    phase:        SESSION_PHASES.IDLE,
    tabId:        null,
    host:         null,
    startTime:    null,
    timeElapsed:  0,
    timeoutHandle: null,             // belongs to the session, not the module
};

// Guard: log and abort if an unexpected transition is attempted.
function assertPhase(expected, caller) {
    const ok = Array.isArray(expected)
        ? expected.includes(session.phase)
        : session.phase === expected;
    if ( !ok ) {
        console.warn(`[${session.owner}] ${caller}: expected '${
            Array.isArray(expected) ? expected.join('|') : expected
        }', got '${session.phase}' — ignoring`);
    }
    return ok;
}
```

**Swimming-lane lifecycle diagram** — add to the module header:

```
[idle] ──startMonitor()──► [starting]
                               │
                       onCommitted fires
                               │
                               ▼
                          [running] ◄─────────────────────┐
                               │                          │
                    ┌──────────┼──────────┐               │
                    ▼          ▼          ▼               │
                timeout    stopMonitor  pauseMonitor      │
                    │          │             │            │
                    ▼          ▼             ▼            │
                  [idle]     [idle]       [paused]       │
                                              │           │
                                       resumeMonitor     │
                                              └──────────►┘
```

**Apply this pattern to:**
- Any module with a multi-step session (monitor, recorder, scanner)
- The SW startup lane — replace scattered boolean flags with a single `swLifecycle` vector:

```javascript
// js/data/config.js
export const SW_PHASES = Object.freeze({
    BOOTING:  'booting',   // loadRulesetConfig() in progress
    STARTING: 'starting',  // startSession() in progress
    READY:    'ready',     // fully initialised
    ERROR:    'error',     // start() threw
});

export const swLifecycle = {
    owner:       'background',
    phase:       SW_PHASES.BOOTING,
    startPhase:  null,       // sub-step within STARTING: 'migration'|'locale'|'permissions'|'scripts'|'finalising'
    errorReason: null,
    firstRun:    false,
    wakeupRun:   false,
    firstAlarm:  false,
};

// Backward-compat alias so existing process.firstRun call sites need no rename
export const process = swLifecycle;
```

Then in the SW:
```javascript
// background.js — set phases at each step so a hang is pinpointed in devtools
async function start() {
    swLifecycle.phase = SW_PHASES.BOOTING;
    await loadRulesetConfig();
    swLifecycle.phase = SW_PHASES.STARTING;
    await startSession();          // sets swLifecycle.startPhase at each sub-step
}

const isFullyInitialized = start().then(() => {
    swLifecycle.phase = SW_PHASES.READY;
    swLifecycle.startPhase = null;
}).catch(reason => {
    swLifecycle.phase = SW_PHASES.ERROR;
    swLifecycle.errorReason = String(reason);
    console.error(`[uBOL] startup failed at startPhase='${swLifecycle.startPhase}':`, reason);
    swLifecycle.startPhase = null;
});
```

**Mark remaining candidates** — where the pattern is not yet applied, add a `// ── FUTURE IMPROVEMENT` comment describing what the vector would look like:

```javascript
// ── FUTURE IMPROVEMENT — compile/register pipeline state ─────────────
// `pendingRegister` is a promise chain used as a serialisation lock but
// gives no visibility into whether it is idle, compiling, or stuck.
// A phase-tagged vector would make this inspectable:
//
//   const pipelineState = {
//       owner: 'compiled-filters',
//       phase: 'idle' | 'compiling' | 'registering' | 'error',
//       errorReason: null,
//   };
// ─────────────────────────────────────────────────────────────────────
let pendingRegister = Promise.resolve();
```

---

**Added from the uBD manual (State vectors — the swimming-lane pattern):**

```javascript
// js/data/config.js
export const SW_PHASES = Object.freeze({
    BOOTING:  'booting',   // loadRulesetConfig() in progress
    STARTING: 'starting',  // startSession() in progress
    READY:    'ready',     // fully initialised
    ERROR:    'error',     // start() threw
});
export const swLifecycle = {
    owner: 'background', phase: SW_PHASES.BOOTING,
    startPhase: null,      // sub-step of STARTING: 'migration'|'locale'|'permissions'|'scripts'|'finalising'
    errorReason: null, firstRun: false, wakeupRun: false, firstAlarm: false,
};
export const process = swLifecycle;  // backward-compat alias for existing process.firstRun call sites

// background.js — each step sets its phase, so a hang is pinpointed in devtools
async function start() {
    swLifecycle.phase = SW_PHASES.BOOTING;
    await loadRulesetConfig();
    swLifecycle.phase = SW_PHASES.STARTING;
    await startSession();
}
const isFullyInitialized = start().then(() => {
    swLifecycle.phase = SW_PHASES.READY; swLifecycle.startPhase = null;
}).catch(reason => {
    swLifecycle.phase = SW_PHASES.ERROR; swLifecycle.errorReason = String(reason);
    console.error(`[uBOL] startup failed at startPhase='${swLifecycle.startPhase}':`, reason);
    swLifecycle.startPhase = null;
});
```

Where the pattern is not yet applied, leave a `// ── FUTURE IMPROVEMENT` comment describing the vector it would get
(e.g. a `pipelineState` with phases `idle | compiling | registering | error` for a compile/register pipeline).

#### B3b. Self-closing timed-session panels — two independent paths, not one

Any feature with a timed session (a countdown, a 5-minute monitoring window, an inspection mode) that opens a dedicated UI panel (a tab, a popup window) which must reliably close itself when the session ends is a distinct reliability problem from the state-vector pattern in B3a, and deserves its own audit pass even when B3a is already applied correctly.

**The failure mode:** a single mechanism — typically the panel's own client-side clock hitting zero and calling `window.close()` directly — is made the *only* path to closing the tab. This looks correct, tests correctly during active development (the tab is focused, its timers run at full rate), and then fails specifically in the condition real users hit most: the tab left open and unfocused for the full session length, where the browser throttles `setInterval`/`setTimeout` in backgrounded tabs. The result is a stale, empty, unclosed panel — with no error anywhere, since nothing failed, a timer just didn't fire on schedule. This is exactly the kind of bug that gets "fixed" once (harden the client-side clock's own reliability) and then resurfaces later in a different guise, because the single-mechanism design itself was never addressed.

**Required pattern — two independent, redundant paths to the same outcome:**

1. **Background-authoritative expiry**, not panel-authoritative. The service worker — not the panel — owns the deadline: a primary `setTimeout` *and* a `setInterval` watchdog fallback (to survive a SW restart wiping the primary timeout — see B7), both converging on the same `endSession(reason)` function.
2. **An active broadcast on expiry** (`BroadcastChannel`, or equivalent), sent the moment the background decides the session is over — not something the panel has to poll for to find out.
3. **An independent poll**, in the panel itself, on a fixed interval (e.g. 15s), asking the background directly "is my session still valid?" — a second, unrelated path that doesn't depend on the broadcast being received, and doesn't depend on the panel's own countdown-display timer surviving throttling.
4. The panel's own visible countdown clock may still exist for display purposes, and may still trigger a close directly as a *third*, first-line-of-defense layer — but it must never be the *only* layer.

```javascript
// Background — service-worker side. The deadline lives here, not in the panel.
function scheduleTimeout(remainingMs) {
    clearTimeout(session.timeoutHandle);
    session.timeoutHandle = setTimeout(() => endSession('timeout'), remainingMs);
}

let watchdogHandle = null;
function startWatchdog() {
    if ( watchdogHandle !== null ) { return; }
    watchdogHandle = setInterval(() => {
        if ( session.phase !== 'running' || session.startTime === null ) { return; }
        const elapsed = session.timeElapsed + (Date.now() - session.startTime);
        if ( elapsed >= SESSION_TIMEOUT_MS ) { endSession('timeout'); }
    }, SESSION_TIMEOUT_MS);
}

async function endSession(reason) {
    if ( session.phase === 'idle' ) { return; }
    clearTimeout(session.timeoutHandle);
    session.phase = 'idle';
    broadcastMessage({ what: MSG_SESSION_CLOSED, reason });
}
```

```javascript
// Panel — independent poll, does not depend on the broadcast arriving
// or the visible clock's own interval surviving tab-throttling.
const POLL_MS = 15000;
let pollHandle = null;
function startPoll() {
    stopPoll();
    pollHandle = setInterval(async () => {
        const snap = await sendMessage({ what: MSG_GET_SESSION_DATA });
        if ( !snap ) { stopPoll(); window.close(); }
    }, POLL_MS);
}
function stopPoll() {
    if ( pollHandle !== null ) { clearInterval(pollHandle); pollHandle = null; }
}

broadcastChannel.onmessage = event => {
    if ( event.data?.what !== MSG_SESSION_CLOSED ) { return; }
    stopPoll();
    window.close();
};
```

**Audit checklist:**

- [ ] Identify every feature with a session timeout and a dedicated panel/tab that must close itself
- [ ] For each one, verify the deadline is tracked on the background/service-worker side, not only client-side in the panel
- [ ] Verify a watchdog `setInterval` exists as a fallback for the primary `setTimeout` being lost to a SW restart (see B7) — a `setTimeout` alone is not sufficient
- [ ] Verify the panel has an independent poll, not solely a broadcast listener — broadcast delivery and the panel's own timers are both things that can fail; neither should be a single point of failure
- [ ] If multiple features in the same codebase solve this same problem, verify they all use the *same* mechanism (see the new cross-feature-reuse principle below) — a codebase where one feature has this hardening and a sibling feature solving the identical problem does not is a strong signal the hardening was applied ad hoc rather than as a reusable pattern
- [ ] Verify every timer (`setTimeout`, `setInterval`, poll handle) involved is explicitly cleared on every close path — the countdown-clock interval, the poll interval, and the broadcast channel itself — not left to implicit tab-teardown cleanup (see B10)

---

**Added from the uBD manual (Self-closing timed-session panels — two independent paths):**

**Project status (10.7.6, audit D-1) — the background deadline is a `chrome.alarms` alarm.** The earlier text
prescribed a primary `setTimeout` plus a `setInterval` watchdog in the service worker. Both die with the worker when
Chrome stops it after ~30 s idle; with the panel closed by its X, a session could run on indefinitely. The deadline
is now an alarm (`js/core/session-deadline.js`): kept by Chrome, it wakes the worker at the deadline. It is armed on
start/resume, cleared on pause/stop, and reconciled at worker boot (which also releases resources a session left
registered in Chrome). An in-memory `setTimeout` only adds exact timing while awake. General rule: F-SW-1.

### B6. Unbounded collection check

Find every `Map`, `Set`, `Array` and `Object` that grows over time. For each one verify:
- Is there a maximum size cap or TTL-based expiry?
- Is there a cleanup path (event handler, periodic sweep, or SW restart)?
- If neither exists, flag it as a memory leak and propose a fix (FIFO eviction, TTL Map, or periodic sweep)
- Document the bound in a comment next to the declaration
- **A cap *constant* existing is not the same as the cap being *enforced*** — grep for the constant's actual usage, not just its declaration, before concluding a collection is bounded. Real incident: `MATRIX_OVERRIDES_MAX` (`dnr-budgets.js`) was declared, documented in a comment on a sibling constant, and correctly imported nowhere else at all — `setMatrixOverride()` and `importMatrixOverrides()` (`matrix-block-rules.js`) both wrote to the underlying `Map` with no count check whatsoever, for as long as the constant had existed. The dead-export checker had already flagged the constant itself as unused; the actual bug (an unenforced cap on a collection driven by untrusted bulk import data) was one level deeper than that flag alone revealed, and only surfaced by asking "what actually happens when this fills up" rather than "does this look capped."

---

**Added from the uBD manual (Bounded collections):**

**The bound comment also states the cost (v15).** For a collection on a hot path (per request, per navigation, per
mutation), the comment next to the declaration gives the expected size, the maximum, and how it is looked up — e.g.
`// a few entries, max MAX_WATCHED_TABS (50); lookup by tab id O(1); pruned on every event`. A linear scan over a
collection that can reach thousands, inside a per-request or per-mutation path, is a finding; an O(N²) pass is allowed
only on an explicit user action with N bounded by a named limit.

### B7. SW restart survival

For every piece of in-memory state, verify:
- If lost on SW restart, is that intentional and safe?
- If it must survive restart, is it persisted to `chrome.storage.session` or `chrome.storage.local` and correctly restored on startup?
- Is there a race condition between the restore completing and event listeners firing?

---

### B8. Stateless vs stateful constants

For every `const`, `let` and `var` at module/global scope, classify as:
- **Truly stateless**: pure constant, never mutated, safe to declare inline
- **Stateful, initialised from storage**: must be loaded from `chrome.storage` before use; verify it has a correct default and is not used before the load completes
- **Stateful, in-memory only**: intentionally ephemeral; document why losing it on SW restart is safe

Flag any stateful value used before it is initialised.

---

### B9. Settings default coverage

For every key in the settings default object, verify:
- It has a sensible default that works correctly on first install
- New keys have backwards-compatible defaults for existing users
- The options page correctly loads, displays and saves every key — no orphaned settings and no UI fields that are never persisted

---

### B10. Resource release audit

For every resource acquired during the extension's operational lifecycle, verify it is explicitly released when that lifecycle ends. Check:

- **Event listeners**: listeners added dynamically — are they removed when no longer needed?
- **Timers**: is every `setTimeout`/`setInterval` ID stored and cleared when no longer needed? Prefer storing timer handles inside the owning state vector (see B3a) so cleanup is co-located with the state it belongs to.
- **chrome.storage writes**: when an entry is deleted from memory, is it also deleted from storage?
- **Window references**: are references to popup/panel windows nulled when the window closes?
- **AbortControllers**: is `abort()` called and the controller dereferenced when a fetch completes, times out or is cancelled?
- **Per-item lifecycle resources**: for each tracked item (downloads, requests, scans), are all resources released when that item's lifecycle ends?

---

### B12. One-time-only UX flags — silent permanent feature suppression

A `chrome.storage`-backed "shown once, never again" flag is a common pattern for onboarding hints, intro popups, and first-run tips. It is also a common source of a specific, easy-to-miss bug class: the feature reads as broken forever, for exactly the users who most needed it, with no code error anywhere.

**Pattern to detect:**

```javascript
// A one-shot flag that permanently suppresses a UI element after the
// first time it's shown, with no way for the user to ever see it again.
async function maybeShowIntro() {
    const seen = await localRead('feature.introSeen');
    if ( seen ) { return; }
    showIntroUI();
    localWrite('feature.introSeen', true);
}
```

**Why this is a real bug, not just a design choice:** the flag is set the instant the popup is shown — not the instant the user actually reads and understands it. A popup with a short auto-dismiss window (a few seconds) is trivially easy to miss entirely (tab not focused, user looked away, dismissed by an accidental click) on the one occasion it's allowed to appear, and then it is gone for that browser profile permanently — not just for that session, not just until the next update, but forever, surviving every future extension version. From the user's perspective this presents identically to "the feature doesn't work," because there is no error, no console warning, and no way to distinguish "already seen and understood" from "missed it and confused ever since." A real instance of this class of bug: a picker tool's explanatory intro popup, gated behind exactly this pattern with only a 3-second auto-dismiss — a user who missed that one window had no path back to it on any future version, and reasonably concluded the feature had regressed.

**Audit checklist:**

- [ ] For every `localRead`/`localWrite` (or `chrome.storage`) pair implementing a "shown once" flag, ask: *is there any way for the user to intentionally see this again if they want to?*
- [ ] If the answer is no, and the content shown is genuinely load-bearing (explains how to use the feature correctly, not just decorative), prefer one of:
  - Show it every time the relevant UI opens (no flag at all) if it's brief and non-intrusive — the correct fix in most cases, since a returning user tends to ignore content they already recognize, while a confused user gets another chance
  - A persistent, always-visible "?" or "help" affordance that re-triggers the same content on demand, in addition to (or instead of) an auto-shown one-time version
  - A significantly longer or non-auto-dismissing display on the one showing, if "shown once" is kept
- [ ] Flag any auto-dismiss timer under ~5 seconds combined with a "shown once ever" storage flag as a strong candidate for this bug — the combination is the actual risk, not either alone
- [ ] Verify the flag's storage key is not also being read/written by unrelated code (a scoping check — a generically-named key like `introSeen` without a feature prefix can silently collide with a different feature's own onboarding state)

---

### C8. Lifecycle management

Every module that acquires resources must own the cleanup of those resources:
- Each module must have an explicit `stop()` or `cleanup()` function
- The main background script calls `stop()` on each module when appropriate
- Timers must be stored in a named variable within the owning module (preferably inside the module's state vector — see B3a) and cleared in that module's `stop()`

---

### C13. Consistent system state — every code path

The system must be in a valid, consistent state after every operation — not just the happy path. Audit:
- **Success path**: does the operation complete cleanly?
- **Failure path**: if an async call fails, is state rolled back or flagged correctly?
- **Timeout path**: if a timer fires, does it leave state consistent?
- **Cancellation path**: if the user cancels, are all in-progress resources released?
- **SW restart path**: after the SW restarts, is state read from storage self-consistent?

Apply the state-vector pattern (B3a) so that the `phase` field is always authoritative. An `assertPhase()` guard at the start of each transition makes the inconsistent-state case explicit and logged rather than silent.

Flag any flag set to `true` at the start of an operation that may never be reset to `false` on failure.

---

**Added from the uBD manual (Consistent state on every code path):**

The system is valid after every operation, not only on the happy path. Audit the **success, failure, timeout,
cancellation and service-worker-restart** paths of every operation. Use the state vector (B3a) so `phase` is always
authoritative; an `assertPhase()` guard at each transition makes an inconsistent state explicit and logged. Flag any
flag set to `true` at the start of an operation that may never be reset on failure.

### C13b. Dead guards and stale state audit

Guards, conditional branches, state flags, migration routines, and feature sets must be periodically audited to verify they still protect something real. A guard that always evaluates to the same value, a migration that can never trigger, or a feature set that is never populated are not harmless — they impose maintenance cost, mislead future readers, and can mask genuine bugs.

**Guard liveness:**
- Every conditional of the form `if (FEATURE_ENABLED)`, `if (mode === X)`, or `if (ALWAYS_ON_RULESETS.has(id))` must be verified to have at least one live code path where the condition is false. If the condition is structurally always true or always false given the current set of features, the guard is dead and should be removed along with the unreachable branch.
- Constant sets used as guards (e.g. `ALWAYS_ON_RULESETS`, `ANNOYANCE_RULESETS`) must be cross-referenced against the active feature set. If every member of the set has been removed, the set and all code that references it must be removed.

**Mode and phase completeness:**
- Every mode enum value, phase constant, and feature flag must have at least one reachable code path that assigns it, and at least one that reads it. An enum value that is written but never read, or read but never written, is dead.
- Migration routines that fold legacy values into current ones (e.g. collapsing old mode names into a canonical value) must be verified against the actual version history of the extension. If the extension never shipped the legacy value being migrated from, the migration is dead from day one and must be removed.

**Feature-set cross-referencing:**
- When a feature or ruleset is removed, audit every location where its identifier, mode value, or associated data structure appears: source definitions, manifests, registration files, UI display maps, message handlers, background initialisation, and migration code. Removal is only complete when all five are clean.
- Any identifier that appears in a registration file, UI map, or handler but has no corresponding active definition is a latent inconsistency. Flag it for removal.

**Rule of thumb:** if a guard, branch, or data structure cannot be demonstrated to affect observable behaviour in the current codebase, it is dead code and must be removed. Do not preserve it "for future use" — future requirements will be addressed when they arise, with full context.

---

**Added from the uBD manual (Dead guards and stale state):**

Guards, branches, flags, migrations and feature sets are audited to confirm they still protect something real.
- **Guard liveness:** every `if (FEATURE_ENABLED)` / `if (mode === X)` / `if (SET.has(id))` has a live path where it is
  false. A guard set whose members were all removed goes, with all code that reads it.
- **Completeness:** every enum value, phase and flag is both assigned and read somewhere reachable.
- **Migrations** that fold legacy values are checked against the real version history; a migration from a value that
  never shipped is dead from day one.
- **Removal:** a removed feature's identifier is gone from source definitions, manifests, registration files, UI maps,
  message handlers, background initialisation and migration code.

### C14. Atomic state transitions

Related pieces of state that must always change together must be written atomically:

```javascript
// Wrong — SW restart between these two calls leaves inconsistent state
chrome.storage.local.set({ logging: false });
setTimeout(() => chrome.storage.local.set({ logs: [] }), 3000);

// Correct — single atomic write
chrome.storage.local.set({ logging: false, logs: [], logStartTime: null });
```

When using a state vector (B3a), all fields on the vector change together in a single synchronous assignment block before any async call — this is the in-memory equivalent of an atomic write:

```javascript
// Correct — all session fields reset atomically before the async broadcast
session.phase       = SESSION_PHASES.IDLE;
session.tabId       = null;
session.host        = null;
session.startTime   = null;
session.timeElapsed = 0;
broadcastMessage({ what: MSG_MONITOR_CLOSED, reason });
```

Flag any place where two or more related storage keys are written in separate `set()` calls.

---

### C32. Storage schema versioning — one declared version, ordered migrations, run from one place

Every stored key is a contract with every existing install (Ground Rules: never silently change storage keys or defaults). When a key's name or shape has to change anyway, the change needs a migration — and migrations written ad hoc, per module, at whatever moment that module first reads its key, can't answer the one question that matters later: *has every user's storage actually been brought to the current shape?*

**Pattern:**
- One stored `schemaVersion` integer, declared with its current value in one constants file (per this project's single-source-of-truth convention).
- One ordered list of migration steps (`{ from: 3, to: 4, run: async () => … }`), each idempotent, each doing exactly one shape change.
- Run from one place: `runtime.onInstalled` with `reason === 'update'` (using `details.previousVersion` for logging), **and** a top-level startup check that compares the stored `schemaVersion` to the current one — `onInstalled` alone is not enough, since a migration that throws halfway leaves storage at an intermediate version that `onInstalled` won't re-fire for until the next update.
- A failed step leaves `schemaVersion` at the last completed step (never bumped optimistically), is logged with the step's `from`/`to`, and is retried on the next startup.

**Audit checklist:**
- [ ] Every rename/reshape of a stored key since the last release has a numbered migration step, not an inline "if old key exists, copy it" inside a feature module
- [ ] `schemaVersion` is written in the same `storage.set()` call as the last change its step makes (C14 atomicity)
- [ ] A migration's step is tested against storage in the *old* shape (Part D step 6's functional smoke test pattern), not only against a fresh install

*Status at 9.7.5 (verified by reading `js/workflow/background.js`, corrected from an earlier filename-grep-only claim that got this wrong — C24): a central migration already exists — `runVersionMigration()`, triggered from startup whenever the stored extension version differs from the manifest's, designed as one idempotent pass that re-runs in full on every version change (retired keys listed in `RETIRED_SECURITY_CONFIG_KEYS`, orphaned session-rule ranges cleared by id band). That is a valid alternative to numbered steps, not a gap. What remains open against this principle: it is a single ~500-line function, and it records no per-step progress, so a throw partway through is only visible in the console log.*

---

### C33. No dynamic `import()` in the service worker — lazy data is `fetch()`ed, not imported

The HTML specification unconditionally disallows dynamic `import()` in a `ServiceWorkerGlobalScope`, in every browser — it throws, every time, regardless of the path. Static `import` at module top level is fine; `importScripts()` is only available in classic (non-module) workers. The one tool that looks designed for "load this large dataset lazily" is therefore the one that never works in the place an MV3 extension most wants it.

**Why it survives review:** a dynamic `import()` wrapped in a `.catch()` for "graceful degradation" converts a guaranteed failure into a silent one. This project shipped exactly that (see `js/core/tracker-radar-lookup.js`'s own header): the Tracker Radar dataset never loaded, on any install, for several releases, and the only symptom was a column that always read "no".

**Rule:**
- Lazily-needed data ships as plain JSON and is loaded with `fetch(browser.runtime.getURL(path))` on first use — the pattern `scripting-manager.js` and `tracker-radar-lookup.js` already use (C21: reuse it, don't invent a third).
- Code the service worker needs is imported statically; if its import cost matters, the fix is making that module's top level cheaper, not deferring the import.
- A `.catch()` around a data-loading path logs the error with context (C5) — never swallows it to "degrade safely", because that is exactly what hid this bug.

**Audit checklist:**
- [ ] No `import(` call anywhere in the service worker's static import graph (a module that is *also* loaded by a page context counts — it runs in the SW too)
- [ ] Every lazy-data `.catch()` in the SW graph logs, not swallows

*Status at 9.7.5 (verified by grep): no live `import(` calls in `js/`; the only matches are the explanatory comment in `tracker-radar-lookup.js`.* **Automated-check candidate:** a Part D step grepping the SW import graph for `import(` would make this mechanical — not added in this pass.

---

**Added from the uBD manual (No dynamic `import()` in the service worker — lazy data is fetched):**

Enforced by suite step 36 (no `ImportExpression` in the worker's static import graph). F-SW-2.

## Chapter 4 — Security & Trust Boundaries

### B11. Trust boundary audit — static allowlists and skip-lists

Any hardcoded list that causes the extension to **skip a safety check** must be audited for correctness. An overly broad allowlist is a security gap, not a convenience feature.

**Pattern to detect:**

A list of domains, hosts, or URLs that causes an early-return bypass of all protection logic:

```javascript
// Example — every entry here receives zero scrutiny
const BUILTIN_DO_NOT_CHECK_DOMAINS = [
    "chromewebstore.google.com",
    "drive.google.com",       // ← user-controlled content: should NOT be here
    "onedrive.live.com",      // ← user-controlled content: should NOT be here
    "icloud.com",             // ← user-controlled content: should NOT be here
    "sharepoint.com",         // ← org-controlled content: borderline
];
```

**Two categories that must be distinguished:**

| Category | Who controls the content? | Should bypass checks? |
|---|---|---|
| Platform-vetted stores | The platform (Google, Microsoft, Apple) vets every upload | Yes — safe to skip |
| User-controlled cloud storage | Any user can upload anything (Drive, OneDrive, iCloud, Dropbox) | **No — must be checked** |
| Org-controlled hosting | Any org member can upload (SharePoint, Confluence) | Offer as *user* whitelist default, not built-in |

**Required audit steps:**

- [ ] For every entry in the built-in allowlist, answer: *who controls the content at the URL being downloaded?*
- [ ] If the answer is "any arbitrary user", remove it from the built-in list
- [ ] Entries removed from the built-in list that have legitimate use cases should be offered as pre-populated defaults in the **user-configurable** whitelist, with a comment explaining why they were moved
- [ ] The built-in list must only contain entries where the platform itself is the content gatekeeper (e.g. signed app stores with mandatory review)
- [ ] Document each entry in the built-in list with a comment stating *why* it is trusted: `// Google-reviewed; every upload passes automated and manual vetting`

**Late-entry gap — filename unknown at download start:**

A related trust-boundary failure occurs when the file type is not known at download-creation time (e.g. Google Drive's redirect chain hides the filename until after the download completes). If the extension only gates on extension/MIME at `onCreated`, it silently passes all downloads from hosts where the filename is revealed late.

- [ ] Verify that the extension re-evaluates the file type at download-completion time (`onChanged`) using the confirmed filename from `chrome.downloads.search()`
- [ ] Verify that downloads whose extension was unknown at `onCreated` but revealed as dangerous at `onChanged` are flagged — not silently passed
- [ ] Add a scoring penalty for extension obfuscation: the server actively concealing what it serves is itself a signal (see scoring engine checks)

**Relationship to B2a:** B11 is about *which* entries belong in a trust list. B2a is about ensuring that list is defined in one place and rendered from that place everywhere. Both checks are necessary: B11 catches a wrong list, B2a catches a stale copy of an otherwise-correct list.

**Signals the page controls may only RAISE scrutiny, never lower protection (3P Matrix 5.1.0, owner's decision).** A
clue a web page can put on itself — a card-number field, a checkout word in its address, an embedded payment frame —
may make the extension watch MORE closely (Tamper Guard arms its closer watching on such pages). It must never make
the extension block or warn LESS: a phishing or skimmer page would add exactly that clue to get the weaker treatment.
Lowering protection stays limited to owner-controlled lists (the built-in whitelist, B11 above) and the user's own
trust ("Trust this site").
- [ ] For every decision that relaxes a block or skips a warning, name its input: it must be a list in the extension or a user choice, never page content

---

**Added from the uBD manual (Trust lists that skip a safety check):**

**Late-revealed file types.** When the file type is unknown at download start (Google Drive's redirect chain hides the
name until completion), gating only at `onCreated` passes everything from such hosts:
- [ ] Re-evaluate at completion (`onChanged`) with the confirmed name from `chrome.downloads.search()`.
- [ ] A type unknown at start but dangerous at completion is flagged.
- [ ] Concealing the file type is itself a risk signal in scoring.

### C6. Input validation at module boundaries

Every exported function that accepts external input (from messages, storage, or DOM events) must validate its inputs before acting on them. Invalid input must be rejected with a logged warning, not silently ignored.

---

**Added from the uBD manual (Validate input at module boundaries):**

**One validator per data type (v15).** Each kind of outside data (a stored setting, a custom rule, an Allow-list line,
an import payload, a message payload) has exactly one validating function, and every entry path calls it — the same
reasoning as F-TRUST-3 and B15. Validators are hand-written in the project's own code: **no schema-validation library**,
because the extension has zero runtime dependencies and a library would add third-party code (C54) on the most exposed
path. A validator checks type, range, length, allowed values, required fields and unknown fields, in that order, and
rejects with a reason the person can read (F-ERR-2).

### C19. Store-readiness and permission audit

**Minimum Chrome version (5.0.7).** Record, in the project README, the manifest's `minimum_chrome_version`, the Chromium version the real-browser tests are pinned to, and any newer version a release was also verified on. A gap between the minimum and the tested version is stated, not hidden; a feature that needs a newer Chrome than the minimum is named where it is used. Raising the minimum is a user-visible change (users on older Chrome stop getting updates).

Before submitting to the Chrome Web Store:

| Permission | Works in store build? | Notes |
|---|---|---|
| `declarativeNetRequest` | Yes | Shows permission warning at install |
| `declarativeNetRequestWithHostAccess` | Yes | Suppresses install warning; requires `host_permissions` |
| `declarativeNetRequestFeedback` | **Debug only** | Chrome describes it as enabling debugging features for unpacked extensions. Banned by project policy; that declaring it gets a submission rejected is not in Chrome's documentation, so don't cite that as the reason |

**The permission is not the only thing to check — the specific APIs it gates must be named.** What Chrome's DNR reference says (checked 2026-11):

| API | Chrome's restriction |
|---|---|
| `onRuleMatchedDebug` | Unpacked extensions with `declarativeNetRequestFeedback` only |
| `testMatchOutcome` | Unpacked extensions only (development aid) |
| `getMatchedRules` | Needs `declarativeNetRequestFeedback`, **or** `activeTab` granted for the `tabId` in the filter; quota-limited outside a user gesture |

So `getMatchedRules` is **not** universally unpacked-only: with `activeTab` it works in a packed install, but only for the one tab the user invoked the extension on. All three are banned here by **project policy**: this extension declares neither `activeTab` nor the feedback permission, and anything that needs "was this blocked?" must work on every tab without a gesture (Show Matrix and the badge use the compiled rule cache, C21). `testMatchOutcome` and `getMatchedRules` are not "safe alternatives" to `onRuleMatchedDebug`.

Store build checklist:
- [ ] No `declarativeNetRequestFeedback` in the store manifest
- [ ] No call to `onRuleMatchedDebug`, `testMatchOutcome`, or `getMatchedRules` anywhere in the codebase — grep for all three by name, not just the permission string, since code can reference the API without the permission being declared (it simply silently fails at runtime instead of failing a manifest check)
- [ ] No `webRequest` or `webRequestBlocking` unless justified
- [ ] No unused `host_permissions` entries
- [ ] No `web_accessible_resources` entries for files that no longer exist
- [ ] Extension version is incremented from the last published version
- [ ] All files listed in `web_accessible_resources` exist on disk
- [ ] No `content_security_policy` overrides permitting `unsafe-eval` or `unsafe-inline`
- [ ] An explicit extension-page CSP, tighter than Chrome's default (`script-src 'self' 'wasm-unsafe-eval'; object-src 'self'`): `script-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'`. Drop `wasm-unsafe-eval` only while no extension page runs WebAssembly; leave out `frame-ancestors` if a page must be framable. Before adding a page that needs a form, a `<base>` or WebAssembly, change the CSP first
- [ ] No `onMessageExternal`/`onConnectExternal` listener and no `externally_connectable` key: without the key no web page can message the extension and other extensions get no answer. Don't declare an empty `"ids": []` — Chrome then warns that nothing can connect, and filling the list just to silence it would be a fake entry
- [ ] No `message_serialization` key (C31)

---

**Added from the uBD manual (Store-readiness and permission audit):**

So `getMatchedRules` is **not** universally unpacked-only: with `activeTab` it works in a packed install, but only for
the one tab the user invoked the extension on, and only while that grant lasts. uBD bans all three by **project
policy** (ARCHITECTURE.md, HARD CONSTRAINT): uBD does not declare `activeTab`, every feature that needs "was this
blocked?" must work on every tab without a user gesture, and the two unpacked-only APIs would pass every developer test
and do nothing for real users. `testMatchOutcome` and `getMatchedRules` are not "safe alternatives" to
`onRuleMatchedDebug`. Where a packed-safe reimplementation already exists (e.g. "does this rule match this request"
from bundled data), reuse it (C21). F-DNR-3.

Automated as step 33 (permissions ↔ API usage) and step 37 (permission additions).

**Every permission states why (v15).** Step 33 proves each permission is *used*; this table says what it is *for*, so
a reviewer (or the Web Store) can judge whether it is the least needed. Kept here and updated in the same change that
adds or removes a permission.

| Permission | Why uBD needs it | Main users |
|---|---|---|
| `declarativeNetRequest` | Network filtering itself | `ruleset-manager.js`, `filter-manager.js` |
| `scripting` | Cosmetic filters, scriptlets and the page tools | `scripting-manager.js` |
| `storage` | Settings and rules | `data/ext.js` |
| `alarms` | Deadlines longer than the worker's idle time (F-SW-1) | `data/alarms.js`, `session-deadline.js` |
| `offscreen` | Compiling the Import ABP box in a page context | `compiled-filters.js` |
| `contextMenus` | The right-click items | `background.js` |
| `webNavigation` | Block page, closing blocked popups, the tab-under guard, per-navigation custom scriptlets | `block-page.js`, `blocked-popup-closer.js`, `tab-under-guard.js`, `custom-scriptlets.js` |
| `webRequest` | Observing (never blocking) requests while the Matrix panel is open | `core/matrix-panel.js` |
| `browsingData` | Clear browsing data at start; when a pause starts, the paused site's own HTTP cache and Cache Storage (11.1.6) | `history-cleaner.js`, `pause-refresh.js` |
| host `<all_urls>` | A content blocker runs on every site | — |

Optional permissions (C36) are preferred for a **new** feature that not everyone uses; converting an existing required
permission to optional is itself a behaviour change and needs the owner's decision.

### C28. Message-derived hostname/domain values are never trusted directly — derive from `sender.url`/`sender.tab?.url` instead

A message handler that reads `request.hostname` (or `.domain`, `.site`) and uses it for anything security- or storage-relevant — a lookup key, an allowlist check, which stored data gets read or written — is trusting a value the sending context chose to send, not a value Chrome itself vouches for. For a genuine content-script message, that value is very often ultimately sourced from `document.baseURI` or similar page-readable state, which a malicious or compromised page can rewrite (`<base href="...">` is the concrete, real mechanism — see the worked example). `sender.url` and `sender.tab?.url`, by contrast, are populated by Chrome's own runtime from its own record of the frame/tab, and cannot be altered by page content — "never trust tabId alone," derive the hostname from one of these two fields instead, preferring `sender.url` when the sender genuinely is the page's own content script (its frame URL *is* the real page), and `sender.tab?.url` when the sender is a trusted extension-origin context relaying data about a page it doesn't itself run in (e.g. a picker UI in its own iframe — there, `sender.url` would be the iframe's own extension-origin URL, not the underlying page).

This has now been independently implemented three times in this codebase — `js/core/privacy-inspector.js`'s `recordPrivacyInspectorEvent()`, `js/workflow/cookie-clicker-routes.js`, and `js/workflow/filter-routes.js`'s `trustedHostnameFromSender()` — each written without direct knowledge of the others existing, each arriving at the same fix independently because each was solving the same underlying problem. Per C25, three-plus independent occurrences means this needs a standing constraint and an automated check, not a fourth ad hoc fix next time it comes up.

**Worked example:** `filter-routes.js`'s `handleAddCustomFilters()`/`handleInjectCustomFilters()` originally trusted `request.hostname` outright. Traced the data flow: for the picker path, that value originated from `document.baseURI`, read by a page-context content script (`tool-overlay.js`) and relayed via `postMessage` into a trusted picker iframe, which then sent it on to the background. A page setting `<base href="https://victim.example.com/">` before the picker fired could make the extension read, write, or apply another domain's stored custom filters entirely — a real spoofing vector, not a theoretical one, confirmed by tracing the exact code path rather than assumed. Fixed by deriving hostname from `sender.tab?.url` (the picker's own trusted-iframe case) or `sender.url` (the direct content-script case) instead, porting the exact mechanism already proven in the other two files rather than inventing a third variant.

**Required check when a message handler reads a hostname/domain-shaped field from `request.*`:**
- [ ] Identify what the value is ultimately used for — a storage key, an allowlist/denylist check, anything that changes behavior per-site
- [ ] If it's used for anything in that category, trace where `request.hostname` (or equivalent) actually comes from on the sending side — is it something the page itself can influence (`document.baseURI`, a DOM read, a value a compromised script could set) before it reaches this handler?
- [ ] If so, replace it with `sender.url || sender.tab?.url` (or the tab-preferring order for a trusted-relay-iframe sender — see the picker case above), matching the exact pattern already proven in `privacy-inspector.js`/`cookie-clicker-routes.js`/`filter-routes.js`, not a new one
- [ ] If the value is genuinely never security- or storage-relevant (e.g. purely a display label with no effect on behavior), it's fine as-is — state that explicitly rather than leaving it unclear whether it was checked

**Automated check:** `tools/check-message-hostname-trust.mjs` (Part D, step 30) scans every exported `handle*` function in `js/workflow/*-routes.js` for a hostname-shaped field read from `request.*`, and requires each hit to be either (a) paired with a `sender.url`/`sender.tab` derivation in the same function, or (b) present in that check's own documented allowlist with a stated reason (e.g. "hostname here is a display-only label, never used for storage or an allow/deny decision"). An unclassified new hit fails the check by default — matching the classified-allowlist shape C25 itself prescribes — rather than silently shipping a fourth from-scratch reinvention or a genuine fourth trust-boundary gap.

**Added from the uBD manual (Never trust a hostname from a message — derive it from the sender):**

**Trusted senders (10.7.6, D-4):** trust only "no sender at all" (internal) or our own extension id **and** origin —
never "an origin is missing" (`isTrustedSender(sender, extensionOrigin, extensionId)` in `message-routes.js`).

### C34. `web_accessible_resources` — scope with `matches` and set `use_dynamic_url`

Any resource listed in `web_accessible_resources` can be requested by the web pages in its `matches`. With a fixed `chrome-extension://<id>/path` URL, any site can probe for that path and learn the extension is installed — a fingerprinting vector that is a real contradiction for a privacy tool. `use_dynamic_url: true` makes Chrome serve the resource from a per-session random URL instead, so a known path can no longer be probed.

**Rule:** every entry scopes `matches` as narrowly as the feature allows, lists only files that genuinely must be page-reachable, and sets `use_dynamic_url: true`. A resource added here "just in case" is attack and fingerprinting surface, not convenience (C20 already requires every listed file to exist; this adds that it must also need to be there).

*Status at 9.7.5 (verified against `manifest.json`): both entries set `use_dynamic_url: true` and list 2 resources each; both use `matches: ["<all_urls>"]`, which is expected for resources injected on arbitrary sites.*

---

### C35. MAIN-world scripts run in hostile territory — capture builtins at injection, trust nothing global

Scripts registered with `world: "MAIN"` (scriptlets, the autodeny snippets, the security-toggle scriptlets) share the page's JavaScript realm. The page runs first, can run again at any time, and can replace anything global — `Array.prototype.includes`, `JSON.parse`, `fetch`, `Function.prototype.call`, `EventTarget.prototype.addEventListener`. An ISOLATED-world content script has its own copies of every builtin; a MAIN-world one does not.

**Rule:**
- A MAIN-world script takes a local reference to every builtin it relies on in its first statements (`const { apply } = Reflect; const jsonParse = JSON.parse;` …) and calls only those afterwards — the same technique uBlock Origin's own scriptlet library uses (`safe-self`).
- Nothing secret, privileged or identifying crosses into the MAIN world — no extension IDs used as auth, no user settings beyond what the scriptlet needs, no message channel the page could reuse to talk to the service worker.
- Any value the MAIN-world script reads from the page (a DOM attribute, a global) is untrusted input, same as C28's rule for message-derived hostnames.

**Audit checklist:**
- [ ] Every MAIN-world file captures the builtins it uses before first use, not at call time
- [ ] No MAIN-world file posts messages that the ISOLATED world or the service worker acts on without validation

*Status (audit after 9.7.5, fixed in the working tree for the next release): all 12 `js/security/sec-*.js` files audited. Three bypass classes were found and fixed: page-replaceable builtins called at protection time (`RegExp.prototype.exec/test`, `String`, `Array.isArray`, `Object[Symbol.hasInstance]`, DOM getters); replaceable `Reflect.apply`/`construct` and `Function.prototype.call`/`apply` receiving the unprotected original as an argument; and **Proxy handlers with an ordinary prototype** — Proxy looks traps up through the handler's prototype chain, so one line of page code (`Object.prototype.get = t => …`) was enough to obtain the original of any Proxy-based protection. Rule added by this: every Proxy handler in MAIN-world code is declared with `__proto__: null`, and regexes are run with the captured native `exec` (`test`/`match` look up replaceable properties internally). Enforced by Part D step 35 (`tools/test-security-scriptlet-tamper.mjs`), proven with `--expect-fail` against the old files. Separately, the protections now also register in blank/srcdoc frames (`matchOriginAsFallback`). Accepted remaining gap: a script that creates a blank frame and reads it in the same synchronous step. The AdGuard-generated scriptlets are third-party code and out of scope.*

---

### C36. Adding a permission in an update can disable the extension for every existing user

When an update adds a permission (or host permission) that produces a *new* install warning, Chrome disables the extension for every existing user until each one opens the extensions page and re-approves it. Users who never notice simply lose the extension. No automated check in the build sees this, because the build is correct — the cost is entirely in user retention.

**Rule:**
- A permission added to `manifest.json` in an update is a `WARNING FOR IMPLEMENTATION IMPACT:` item (Ground Rules), stated in plain terms: *existing users will have the extension disabled until they re-approve it.*
- Prefer `optional_permissions` / `optional_host_permissions` with `permissions.request()` at the moment of use for anything feature-specific — optional permissions never trigger the disable-on-update, and a user who declines loses only that feature.
- Removing a permission never triggers this and is always safe to ship (C19 still applies to what must stay).

**Audit checklist:**
- [ ] Diff `permissions` and `host_permissions` against the last *published* manifest before every release, not only against the last session's
- [ ] Any addition is either optional, or flagged with the warning above and explicitly approved

**Automated check (3P Matrix, 5.0.7):** `tools/check-permission-additions.mjs` (Part D, step 63) compares the manifest with the permissions recorded for the previous release in `tools/package-release-state.json`; an addition fails unless listed in its `APPROVED_ADDITIONS` with the reason. Removals are reported, never a failure. (Until 5.0.7 this step was listed for the project but its tool did not exist in 3P Matrix.)

*Status at 9.7.5 (verified against `manifest.json`): no `optional_permissions` or `optional_host_permissions` are declared; `<all_urls>` host access is inherent to a content blocker and not a candidate for optional.*

---

### C37. The release pipeline is attack surface — Web Store account and dependency hygiene

An extension's users are compromised as effectively by a malicious *update* as by a vulnerable one, and an update needs no code bug at all — only access to the publishing account. The Cyberhaven incident (December 2024) was exactly this: a phished Chrome Web Store developer account pushed a malicious update to the legitimate extension's existing users; the extension's own code had done nothing wrong.

**Rule:**
- The Chrome Web Store developer account uses 2-step verification, ideally a hardware security key; OAuth consent prompts claiming to be from the Web Store are treated as phishing until verified out of band.
- Dev dependencies are pinned by lockfile and installed with `npm ci`, never `npm install`, for any build that produces a release artifact.
- Upstream data fetched at build time (filter lists) is validated before it compiles into a ruleset (C13a) — that data ships to every user exactly like code does.
- A release zip is built from a known, checked tree by `tools/package-release.mjs` — never hand-assembled — so what was checked is provably what shipped.

---

**Added from the uBD manual (The release pipeline is attack surface):**

**Rule:**
- The developer account uses 2-step verification, ideally a hardware key; OAuth prompts claiming to be the Web Store are
  phishing until verified out of band.
- Dev dependencies are pinned by lockfile and installed with `npm ci`, never `npm install`, for any release build.
- Filter lists fetched at build time are validated before compiling (C13a) — they ship to every user like code.
- A release zip is built from a known, checked tree by `tools/package-release.mjs`, never by hand, so what was checked
  is provably what shipped.
- *(v15)* The release notes name the SHA-256 of each zip (already recorded in `package-release-state.json`), so the
  owner can confirm the file uploaded is the file checked.
- *(v15)* `npm audit` runs before a tools release as an **informational** step (it reports advisories for dev
  dependencies; nothing of it ships to users). A finding is read and decided, never silenced.
- *(v15)* A new or changed dev dependency is a third-party intake (C54): name, version, why, and the lockfile diff in
  the changelog. A package whose name is one letter off a known one is checked against the registry before installing.
- *(v15)* Every external data file (filter list, Tracker Radar, CrUX, AdGuard core library) records where it came from
  and when — the source URL in the build definition, the fetch date or pinned version in the changelog or its lock
  file (`adguard-scriptlets.lock.json`).

**Not adopted, with reason:** an SBOM (the lockfile already is the inventory, and the extension has no runtime
dependencies); signed release metadata (the Web Store signs what it distributes); reproducible builds (filter lists are
fetched live by design — `tools/verify-build-unchanged.mjs` covers the code path with recorded downloads).

### C46. Every message type declares which sender kind may send it — a same-id check is not a sender check

`sender.id === chrome.runtime.id` is true for the extension's own pages **and for every content script it injects** — content scripts carry the extension's id. A router that checks only that lets a content script running in any web page reach every handler: settings import and reset, protection toggles, "Trust this site". Content scripts are the code closest to hostile pages (C35, C47), so any flaw that gives a page a foothold in the ISOLATED world — a bridge that forwards page-controlled data, a Chrome bug, a UXSS like uBO's picker flaw (GHSA-cmqw-9r2w-6wv2) — becomes full control of the extension's settings.

**Rule:** the router keeps one table: message type → allowed sender kind(s). Two kinds are enough for most extensions:
- **Extension page** — `sender.url` starts with `chrome.runtime.getURL('')` (popup, options, warning pages, notices).
- **Content script** — `sender.tab` is set and `sender.url` is a web page.

A message not listed for the sender's kind is refused before its handler runs, and logged. Content scripts get only the handful of messages they actually send. A handler that serves both kinds derives every page, tab and site from `sender` for the content-script kind (C28), never from a `msg.*` fallback.

**Audit checklist:**
- [ ] The router's guard compares the sender's **kind** against a per-message table, not only `sender.id`
- [ ] For every `chrome.runtime.sendMessage` in a content script, its message type is in the content-script column; every other type is extension-page only
- [ ] No handler that a content script may reach falls back to a `msg.url`/`msg.tabId` value when the sender is a content script
- [ ] A comment that says "only our own pages may talk to the router" is true in the code, not only in the comment

*Status at 5.0.6: fixed. Until 5.0.5 `background.js` checked only `sender.id`, so a content script could reach all 32 handlers, including settings import/reset and "Trust this site" (which, for a content-script sender, even took the site from `msg.url`). Now `core/message-gate.js` + `SENDER_KIND`/`CONTENT_SCRIPT_MESSAGES` (`data/message-types.js`) refuse a type outside the sender's kind before its handler runs; step 60 checks the table against what `security/*.js` actually sends, both directions.*

---

### C47. UI drawn into a web page is in hostile territory — user decisions must be real, and the page can remove it

A warning dialog, picker bubble or confirm box that an ISOLATED-world content script adds to a page's DOM shares that DOM with the page's scripts. A closed shadow root hides the dialog's **inside**, not its **host element**.

**Rule:**
- Every handler that acts on a user decision (a button click, Escape, a pick) checks `event.isTrusted` — a page can dispatch synthetic clicks and keys, and call `.click()`.
- Listeners that must see an event before the page can stop it are registered at `document_start` on **`window` in the capture phase** — the earliest point in the propagation path. A page's own `window` capture listener runs before a `document` capture listener and can `stopImmediatePropagation()` it away.
- Assume the page can remove or hide the dialog host (`host.remove()`, a stylesheet rule that hides it, an element drawn on top). Where hiding the warning is exactly what an attacking page wants (a phishing page hiding a "this is a fake sign-in" warning), prefer the extension's own warning page (an extension URL the page cannot touch), or at least re-attach on removal and protect the host with inline `!important` styles and the top layer (`<dialog>.showModal()` / popover).

**Audit checklist:**
- [ ] Every click/keydown handler in content-script UI checks `isTrusted`
- [ ] Every interception listener (submit, focusin, paste, click) that a page could pre-empt is on `window`, capture phase, registered at `document_start`
- [ ] For every in-page warning, state what happens if the page removes it — and whether the extension's own warning page should be used instead
- [ ] This includes the ISOLATED-world bridges that carry a MAIN-world scriptlet's event to the service worker: they are interception listeners too (5.0.7)

**`isTrusted` is not authorisation (5.0.7).** It proves a real user produced the event, not that the action is
safe or allowed: a real click on a button the page placed under the cursor is still `isTrusted`. Every
security-relevant decision is made again in the service worker from the message SENDER and its own state (C28,
C46) — the content script reports, it never authorises.

*Status at 5.0.6: buttons already checked `isTrusted`. Fixed: the fake sign-in warning (protection 18) is now the extension's warning page (kind `fakeSignInWindow`) — a phishing page could remove the in-page dialog; `focusin`/`submit` and the password-submit hand-over listen on `window`, capture (were `document`, which a page's own window-capture listener runs before). Kept in-page on purpose: the password-form dialog — it holds the form, so removing it only leaves the page's own form unsent.*

*Status at 5.0.7: the ClickFix and skimmer bridges (`security/clickfix-bridge.js`, `security/skimmer-bridge.js`) listened on `document` — a page's window-capture listener could stop the event and silence both warnings (proven in real Chromium; the skimmer protection only warns, so it was switched off entirely). Both now listen on `window`, capture, at `document_start`, as does the skimmer's `focusin`. Guarded statically (`tools/test-message-gate.mjs`: no document-level listener in a page script unless listed with its reason) and in a real browser (`tools/e2e-page-protections.mjs`: a page that stops the event still gets the warning).*

*Status at 5.0.8: `sec-browser-locker.js` registered `fullscreenchange` and `input` on `document` in a call form the 5.0.7 rule did not know (`apply(addListener, doc, …)`); a page could hide "the user left fullscreen" and force fullscreen again. Both now listen on `window`; the static rule resolves `addEventListener` and `document` aliases in any call form; a real-browser case proves a page that stops `fullscreenchange` is still refused re-entry.*

---

**Added from the uBD manual (UI drawn into a web page is in hostile territory — real decisions only, and the page can remove it):**

*Status at 10.7.15: `isTrusted` in the cookie-clicker picker's handlers and dialog buttons since 10.7.13; fixed for
10.7.15 — the cookie-clicker picker's mouseover/click/keydown moved from `document` to `window` capture, the
Worry-free in-page picker's buttons and the element-picker overlay's Escape key act on real input only. All three
UIs are tools the user opened: a page removing them only ends the user's own session. Enforced by step 81.*

**`isTrusted` is not authority (v15).** It proves the event came from real input; it does not prove the action is
allowed. A real click can still be steered by the page (a lure, an overlay). Every action a content script asks for is
validated again in the service worker against the sender (C28) and the current state — the content script reports a
decision, it never grants one.

### C48. Text that reaches a stylesheet or markup is checked at the one place every path passes through

Page- or file-supplied text that ends up inside a stylesheet (`insertCSS`, a `<style>` the extension builds) or markup can close the rule or element it was meant to sit in and add its own — at extension-granted priority. The check belongs at the single merge that every entry path (a picker, Import, Restore, a sync) passes through, so one path cannot accept what another refuses (B15, C41). uBD's worked example (10.7.13/10.7.14, F-TRUST-3): picked cosmetic selectors joined into a USER-origin stylesheet; `{ } ; @`, line breaks and comment openers outside quoted strings are refused in `computeUpdatedSelectors()`, which the picker route, Import custom rules and Restore settings all use. Rendering untrusted text in extension pages uses `textContent`, never `innerHTML`.

**Navigation targets (5.0.7).** An address the extension navigates to, opens or puts in a link comes from a fixed constant or passes a parser that accepts `http:`/`https:` only (`util/domain.js` `parseHttpUrl`); `javascript:`, `data:`, `blob:`, `file:` and extension-internal schemes from page, file or message data are refused at that one place. *Verified at 5.0.7: every `tabs.update`/`tabs.create`/`windows.create` target is a constant, an extension page, or `parseHttpUrl` output.*

*Status at 5.0.6 (verified by grep): this extension has no element picker and builds no stylesheet from page or imported text; every UI page renders with `textContent` (no `innerHTML`/`insertAdjacentHTML` in first-party code); imported settings pass `normalizeState()` field by field (hosts through `isValidHost`), the same validation the Options page uses.*

---

### C49. Every project keeps a short threat model — who attacks, what they reach, which rule stops them

A one-screen table in the project README: each attacker (a hostile page, a compromised third-party script, a downloaded file, an imported file, a list source at build time, another extension, the release pipeline), what it can reach, the main risk, and the rule or mechanism that stops it — plus the project's fail-safe direction (which checks fail open, and why). It is the list a new feature is held against: "which row does this touch?"

**Why (5.0.7):** "a hostile page can stop events" was already a known rule (C47) but was never listed against every page script, so two bridges shipped on `document`. A threat model turns a rule into a list of places to check.

**Not required:** a formal method (STRIDE or similar) — for a project of this size the table is the useful part.

**Audit checklist:**
- [ ] The README holds the table; every attacker row names a rule or a check, not "be careful"
- [ ] A new feature that adds an entry point (a message type, a page script, an import, a list source, a permission) updates the table in the same release

**Added from the uBD manual (Threat model — who can attack, what they can reach, which rule stops it):**

Security rules are only complete against a stated set of attackers. This table is that set for an MV3 content blocker.
Every row points at the rules that cover it, so a new feature is checked against the rows it touches, and a row with
no rule is a gap to close. STRIDE letters classify the attack: **S**poofing, **T**ampering, **R**epudiation,
**I**nformation disclosure, **D**enial of service, **E**levation of privilege.

| Source | What it can do | STRIDE | Covered by |
|---|---|---|---|
| A web page (and any script it loads) | Forge DOM events; replace builtins in the MAIN world; send messages through a content script it controls; read and write page-visible storage; remove in-page UI; feed huge or hostile DOM to a scan | S T D E | C28, C35, C47, C57, F-TRUST-1…4, steps 76, 81 |
| A file the person imports (Restore settings, custom rules, Import ABP box) | Oversized input; text that escapes a stylesheet; rules that fail a whole DNR batch; regexes Chrome refuses | T D | C50, F-TRUST-3, B13, F-ERR-3, steps 75, 77, 81 |
| A filter-list source fetched at build time | Rules that disable whole sites; remotely hosted code through scriptlets; out-of-scope or malformed content | T E | C13a, C13c, C37, scriptlet policy (step 59) |
| Third-party code we include (uBO/uBOL ports, AdGuard scriptlets, vendor libraries, dev dependencies) | Bugs and unsafe patterns that arrive already written; a poisoned package version | T E | C54, C40, C37 |
| Another extension | Message us | S | No `externally_connectable`, no `onMessageExternal` (C19); C28 sender check |
| The publishing account or the build machine | Push a malicious update to every user | T E | C37, C36, pre-zip gate G1–G8 |
| Our own logs, storage and error text | Disclose browsing data | I | C52, `PRIVACY_POLICY.md` |

**Rule:**
- A change that adds an input, a message type, an injected script, a permission or a third-party file names the rows it
  touches in its changelog entry, and the rules it satisfies for each.
- A new attack source, or a row whose "covered by" cell would be empty, is added here before the feature ships.

**Check:** manual (the changelog entry); the referenced steps check the individual rules.

### C50. Untrusted input is size-limited where it enters — and a limit never turns a refused check into a pass

Every entry point for untrusted data has a limit checked BEFORE the data is read, copied or parsed: imported files (size), page text a scriptlet inspects (`MAX_INSPECTED_CHARS`), walks and scans (`MAX_ANCESTOR_WALK`, `MAX_IFRAMES_CHECKED`), network answers (`MAX_RESPONSE_BYTES`). Limits are named constants (B1), generous enough that a real input a year from now still fits, and the refusal says what happened.

**The fail-open trap.** Where a check fails OPEN when it cannot run (the password-form check sends the form if the service worker does not answer), a limit at that boundary is a bypass: a page makes its message too large, the check is refused, the form goes through. So: no size limit on content-script messages at the router (5.0.7 decision); bound the data where it is produced (the scriptlet) or where a refusal is safe (an import the user can retry).

**Page scripts run no MutationObserver** unless it is listed with its limits (observed subtree, `attributeFilter`, work per callback, when it disconnects) — an observer that re-scans on every mutation is a cost on every heavy page.

**Automated checks:** `tools/test-untrusted-input.mjs` (step 64: import size checked before reading, both import paths through one reader); `tools/test-message-gate.mjs` (step 60: no unlisted MutationObserver in a page script).

**Added from the uBD manual (Limit untrusted input before reading it):**

Bounded collections (B6) protect memory over time; this rule protects every single entry point. A crafted file or
message must not be able to make the extension spend unbounded memory or CPU.

**Rule:**
- Every place where outside data enters has a named limit, declared once (B1): file size, message size, number of lines
  or rules, line length, nesting depth, regex count (B13), fetch time and response size at build time.
- **Check the size before reading or parsing.** For a file, compare `file.size` with the limit *before* `file.text()`;
  for a string, check `.length` before `JSON.parse` or splitting; for a list, check the count before looping over it.
- Over the limit, refuse the whole input with a reason the person can see (F-ERR-2), never truncate silently (F-ERR-3).
- Limits are set well above real use (measure the largest real input, then add headroom), so a limit never breaks a
  genuine user. A limit that a real user hits is a bug in the limit.

**Checklist:**
- [ ] Every `file.text()`, `JSON.parse` of outside text, and message handler that accepts a list or a string has a
      limit checked first.
- [ ] The limit constant states the measured real maximum it was based on.

**Project status (11.0.2):** file imports met. Restore settings (`dashboard/settings-io.js`), Import custom rules
(`dashboard/custom-rules.js`) and the Import ABP box file load (`dashboard/filter-manager-ui.js`) call
`checkImportFileSize()` (`js/util/input-limits.js`) before `file.text()`. The limit is 10 MiB, derived from
`chrome.storage.local`'s own quota without `unlimitedStorage`: a larger file can never be an export of this extension and
could not be stored anyway. Line-level limits exist (`popunder-parser.js` `MAX_LIST_LENGTH`, `cookie-clicker-rules.js`
`RULE_FIELD_MAX_LENGTH`, hostname length). **Open:** no per-message size limit in the router — content scripts send
CSS text of unmeasured size, so a limit needs the real maximum measured first (this rule's own last bullet); until then
none is set rather than a guessed one that could break cosmetic filtering.
**Check:** step 92 (whole-file reads); messages — manual.

### C51. Fuzz tests are seeded — random input, same input every run

Parsers and validators of untrusted data (settings import, domain helpers, the message gate, detection patterns) get a fuzz test alongside their example tests: thousands of random and hostile inputs (wrong types, huge numbers, `__proto__`/`constructor` keys, deep nesting, worst-case strings of the scriptlet's own maximum length). The generator uses ONE fixed seed, so a failure reproduces on every run and every machine — a test that fails at random teaches people to ignore red.

**What it asserts:** no unexpected exception type, the promised return type, no injected prototype, no pattern slower than a stated bound on worst-case input. No fuzzing library is needed (a 10-line seeded generator).

**Automated check:** `tools/test-untrusted-input.mjs` (step 64), fault-verified (an injected wrong return type and a read-before-size-check both fail it).

**Added from the uBD manual (Parsers and validators are tested with generated input — and against their previous version (v15)):**

Hand-picked examples test what the author thought of. The inputs that break a parser are the ones nobody thought of.

**Rule:**
- **Generated input.** Every parser, validator and import path that takes outside input (C49 rows 1–2: filter lines,
  Allow-list lines, hostnames, import payloads, message payloads) gets a test that generates many valid and invalid
  inputs and asserts properties that must always hold: never throws, never hangs (a time limit per input), output
  within its limits, rejected input carries a reason, valid input round-trips (parse → serialise → parse gives the
  same result).
- **Fixed seed.** The generator uses a fixed seed so the suite stays deterministic (C38: a check that sometimes fails is
  not a check). A wider random run with a new seed can be started on request; a failing input it finds becomes a fixed
  test case.
- **Differential runs.** A change to a parser or the build is compared with the previous version on the same input:
  `tools/verify-build-unchanged.mjs` (recorded downloads), `tools/compare-rulesets.mjs`, step 74 (build and ABP import
  agree). Every difference is classified as intended (named in the changelog) or a bug.

**Check:** step 74 and the differential tools today; generated-input tests *planned* (first targets: the Allow-list
line parser, the popunder parser, the network-filter parser, Restore settings).

### C52. Logs never carry a full address or page content

A log line may name a message type, a host or an origin — never a full address (its path, query or fragment can carry a token, an e-mail address or a reset link), never page text, form content, clipboard content or a password. Logs stay console output: no stored "security event log" (new storage, new privacy data, one more thing to keep consistent).

**Automated check:** `tools/test-untrusted-input.mjs` (step 64) rejects a `console.*` call that prints an address variable (`url`, `href`, `…Url`, `location`); the router names a refused sender by origin (`core/message-gate.js` `senderLabel`). *Fixed at 5.0.7: the router logged a refused sender's full address.*

---

**Added from the uBD manual (Logs and error text disclose nothing the person would not expect (v15)):**

Error reporting must help the developer without becoming a record of the person's browsing.

**Rule:**
- Diagnostics go to the console only. Security-relevant refusals (an untrusted sender, a rejected import line, a refused
  regex) are logged with the `[uBlock-Dynamic]` prefix and the step (C5), and **never stored** as an event log —
  storing them adds a browsing record and a collection that grows (B6).
- Log a hostname or a rule, not a full URL (paths and queries carry tokens and search terms), and never page content,
  form values, cookies, or the person's full filter text.
- An error shown to the person names what failed and what to do, not internals (stack traces, storage keys, file paths).
- Third-party code keeps its own logging only if it follows the same limits; otherwise it is silenced at the adapter
  (C54).

**Checklist:**
- [ ] No `console.*` call with `.url`, `location.href` or a whole request object as an argument.
- [ ] No storage key that accumulates log or event entries.

**Project status (11.0.2, grep):** no console call found passing a URL property directly; not exhaustive (a URL can
hide inside a template string). **Check:** *planned* — extend the step-72 scanner with the URL-argument pattern.

### C53. A wrapper around a page API is transparent — it hands back the native value and does its own work on a side branch

A MAIN-world scriptlet that replaces a page API (`fetch`, `Response.prototype.arrayBuffer`, an XHR getter) returns exactly what the native API returned — the same promise object, not one built with `.then()`. Work the extension needs (tagging, logging, a check) runs on a side branch registered on the native promise BEFORE it is returned, so it runs before any reaction the page adds (promise reactions run in registration order), and it handles a rejection with a no-op.

**Why (real report, 2026-11-22):** `blockWebAssembly`'s `fetch` wrapper returned `nativeFetch(...).then(...)`. Every fetch failure a page left unhandled — on a level 4–5 page often a request 3P Matrix itself had blocked — was listed under 3P Matrix on the browser's extension error page (`Uncaught (in promise) TypeError: Failed to fetch`, `security/sec-no-wasm.js:96`). The page behaved the same; the extension looked broken, and its error list filled with other sites' failures.

**Accepted side effect:** the side branch counts as a handler, so a failure the page ignores raises no "unhandled rejection" anywhere (Chrome still logs the failed request itself). A page that handles the failure gets the very same error object.

**Exception:** a wrapper whose job is to REJECT (WebAssembly `instantiateStreaming`/`compileStreaming` refusing a blocked module) must build its own chain; it is named in the code with the reason.

**Automated checks:** `tools/test-message-gate.mjs` (step 60: no page script returns `.then()` on a native call); `tools/test-wasm-wrappers.mjs` (step 66: identity of the returned promises, ordering, behaviour kept).

---

### C54. Third-party code enters through one gate (v15) *(from the uBD manual)*

Code and data we did not write — uBO/uBOL ports, AdGuard scriptlets and core library, vendor libraries (`lib/`,
`vendor/`), filter lists, dev dependencies — bring their bugs and their unsafe patterns with them, already written and
easy to trust because they come from a respected project. Most of this codebase's audits found at least one defect that
arrived this way. The gate keeps them out, or at least visible.

**Rule — before third-party code or data is added or updated:**
1. **Read it in full.** Nothing ships that nobody read. For an update, read the diff against the version we have.
2. **Pin it.** Source URL plus exact version or commit, recorded in a lock file or the changelog
   (`adguard-scriptlets.lock.json` is the model). No "latest", no fetch at run time (step 59, MV3).
3. **Licence checked** and recorded in `THIRD_PARTY_LICENSES.md` in the same change.
4. **Same rules, or a listed exception.** The code meets this manual (F-SINK-1, F-ERR-1, C35, C52…), or each deviation
   is listed — in the relevant check's allowlist or the file header — with a reason, never silently exempted by folder.
   Upstream-derived files carry the project header (2026-11-14 decision).
5. **One adapter.** Project code reaches third-party code through one module that validates what goes in and what comes
   out (inputs, return shapes, thrown errors) and catches its exceptions (C55). A second call site goes through the same
   adapter (B15).
6. **Behaviour proven here.** A port or update gets a test in our suite for the behaviour we rely on, written from the
   upstream's documented behaviour or its own test cases — the upstream's tests passing upstream prove nothing here (C42).
7. **No new runtime dependency** without the owner's decision (F-DEP-1). Hand-ported scriptlets also follow C40.

**Checklist:**
- [ ] Changelog entry names: what, from where, which version, licence, which C49 rows it touches, and the exceptions.
- [ ] The update diff was read, not only the new version run.

**Check:** step 59 (no remote code), step 80 (upstream ports), manual for the rest.

### C55. New code enters through the same gate — and a failure stays contained (v15) *(from the uBD manual)*

Most defects that reached a release were in new code that passed every existing check because no check knew it existed
yet (C25, C39, C41). The gate below turns "it passes the suite" into "the suite knows about it".

**Before writing:**
- Search `tools/`, the changelog and sibling features for an existing solution (C21, C23); reuse beats rewrite.
- Name the C49 rows the change touches, and its inputs with their limits (C50).

**While writing:**
- Every variable, switch and magic number of the module in its one commented constants section (B1, owner's standing
  rule); every new resource with an init guard, a clear path and a release path (G4, B10).
- The module header gains its Input trust and Errors lines if it takes outside input (C10).

**Before calling it done:**
- A committed test that fails without the change (C42), covering the failure, timeout and cancel paths, not only success
  (C13), and the worker-restart path for anything stateful (C41).
- Every scanner whose shape the new code matches classifies it: a new `browser.scripting` call (step 14), message type
  (step 7), DNR range (step 9), `*-manager.js` (step 49), injected file (C56). An unclassified new call site is a
  failure, never a silent pass.
- Run the suite only when packaging (owner's rule) — but the new test runs when written.

**Fault containment — a defect in one feature must not take the others down:**
- Every top-level entry point (message handler, event listener, alarm, injected script start) catches and logs with the
  feature's name (C5); one feature's exception never reaches another feature's code path.
- Per-item loops (per tab, per ruleset, per rule) isolate failures per item and report the failed items, as the open-tabs
  catch-up does (step 68) — one bad item does not stop the rest.
- When a feature fails at start, it is marked off and reported; the extension keeps filtering ("keep working is the
  rule", Chapter 10).

**Check:** steps 7, 9, 14, 49, 68, 72; manual for the rest.

### F-SINK-1. HTML is never built from values *(from the uBD manual)*

Building HTML text with values (`innerHTML`/`outerHTML`/`insertAdjacentHTML`/`document.write` with a variable, function
result or page text) is forbidden, as is hand-written HTML escaping. Fixed markup only (UPPER_CASE constants at most);
every value is set afterwards with `textContent`, `setAttribute` or a property (`title`, `hidden`, `dataset`). Enforced
by step 79. See Chapter 9.

### F-URL-1. Never navigate to a URL whose scheme was not checked (v15) *(from the uBD manual)*

A URL that came from a page, a file, a message or storage is used as a navigation target (`tabs.update`, `tabs.create`,
`location`, a link the extension builds) only after `new URL()` parsed it and its protocol is in an allowlist
(`http:`/`https:`, or the extension's own page built with `runtime.getURL`). `javascript:`, `data:`, `blob:`, `file:`
and anything else are refused.

*Project status (11.0.2, by grep):* already followed — the block page navigates only to its own extension URL with an
encoded hostname (`block-page.js`, `WEB_PROTOCOLS`), the tab-under guard returns early unless the stored site URL has a
web hostname (`tab-under-guard.js`), and every `reloadTab()` caller passes no URL (a plain reload). **Check:** manual; a static scan is cheap
to add if a fourth navigation site appears.

### Storage visible to pages (10.7.6, audit D-5) *(from the uBD manual)*

`storage.session` stays at Chrome's default access level (`TRUSTED_CONTEXTS`). Never open it to content scripts
(`TRUSTED_AND_UNTRUSTED_CONTEXTS`) for a convenience cache: a content script runs in every page, and the area holds the
extension's own state (site modes, session states, sites visited). Data a content script must share goes in
`storage.local` — readable by content scripts by default, so treat everything there as page-visible — or by message.
Checked by step 76. F-TRUST-1.

## Chapter 5 — Data & Filter Processing

### B1. Centralise magic numbers

Find all hardcoded thresholds, scores, penalties, bonuses and timing values. Extract them into a single named config object (e.g. `SCORING_CONFIG`) at the top of the relevant file, with a comment explaining each value.

For DNR rule ID ranges, slot capacities, and storage caps specifically: extract into a dedicated `dnr-budgets.js` module (or equivalent) so that every consumer imports from one source of truth rather than declaring its own copy. See B3 for the pattern.

---

**Added from the uBD manual (Centralise magic numbers):**

Every threshold, score, penalty, bonus and timing value is a named constant in one config section at the top of its
module, with a comment explaining it. **Owner's standing rule:** variables, switches and magic numbers of a module are
declared in one place, commented.

### B2. Eliminate duplicated constants

Find any array, set or list copy-pasted across multiple files. Extract it into a shared utility file and load it via `<script src>` (page contexts) or `importScripts()` (service worker). Add a comment in each consuming file pointing to the single source of truth.

---

**Added from the uBD manual (Eliminate duplicated constants):**

An array, set or list copied across files moves to one shared module that every consumer imports; each consumer gets a
comment pointing at the source of truth.

### B2a. Constants hardcoded in HTML — drive from JS

A variant of B2 that is easy to miss: a constant defined in JavaScript (a list, a set of domain names, a set of thresholds) that is **also reproduced as static text or hardcoded HTML in a page** (`options.html`, `popup.html`, `warning.html`). The two copies immediately diverge whenever the JS constant is updated.

**Pattern to detect:**

Any HTML element whose visible text lists values that are also declared in a JS constant:

```html
<!-- Wrong — hardcoded copy of BUILTIN_DO_NOT_CHECK_DOMAINS -->
<p>Built-in defaults:
  <span class="mono">chromewebstore.google.com</span>,
  <span class="mono">drive.google.com</span>,
  <span class="mono">apps.microsoft.com</span>
</p>
```

**Required fix:**

1. Move the constant into a shared file loaded by both the service worker (`importScripts`) and the page (`<script src>`). A good home is `AppConstants.js` or equivalent — a file already loaded in both contexts.
2. Replace the hardcoded HTML with an empty placeholder element (`<span id="builtinDomains"></span>`).
3. In the page's JS initialisation function, populate the placeholder from the constant:

```javascript
function renderBuiltinDomains() {
    const span = document.getElementById("builtinDomains");
    if (!span) return;
    const domains = APP.BUILTIN_DO_NOT_CHECK_DOMAINS || [];
    span.innerHTML = domains.map((d, i) => {
        const comma = i < domains.length - 1 ? ", " : ".";
        return `<span class="mono">${d}</span>${comma}`;
    }).join("");
}
```

**Audit checklist:**

- [ ] Search every `.html` file for inline lists of domain names, error codes, file extensions, score thresholds, or any other value that also appears in a JS constant
- [ ] Search every `.html` file for text that duplicates content of any `const`, `Object.freeze`, or config object in any loaded `.js` file
- [ ] For every match: move the constant to a shared JS file, add a placeholder element to the HTML, and render it from JS on `DOMContentLoaded`
- [ ] After the fix, verify that changing the JS constant alone updates the rendered UI with no HTML edit required
- [ ] Add a comment next to the placeholder element pointing to the JS constant: `<!-- populated from APP.BUILTIN_DO_NOT_CHECK_DOMAINS by OptionsPage.js -->`

**Relationship to B2:** B2 covers JS-to-JS duplication. B2a covers JS-to-HTML duplication — the same root cause (a single source of truth not enforced) but harder to spot because the duplicate lives in markup rather than code.

---

**Added from the uBD manual (Constants hard-coded in HTML — render them from JS):**

**Fix:** move the constant to a shared module loaded by both contexts; replace the HTML with an empty placeholder
(`<span id="builtinDomains"></span>  <!-- populated from APP.BUILTIN_DO_NOT_CHECK_DOMAINS by OptionsPage.js -->`);
fill it on load by creating elements and setting `textContent` (never HTML text with values — F-SINK-1).

B2 is JS-to-JS duplication, B2a JS-to-HTML; C39a generalises both to every derived value, tests included.

### B13. Chrome `declarativeNetRequest` `regexFilter` constraints

Any DNR rule using `condition.regexFilter` is constrained in ways ordinary JavaScript-regex knowledge does not cover, and the constraints are enforced by the browser at rule-application time, not caught by any JS syntax check. Verify all three, against Chrome's own documentation, not general regex familiarity:

- **RE2 syntax, not full PCRE/JS regex.** `regexFilter` is matched by Chrome's RE2 engine, which deliberately excludes any construct that would require backtracking, in exchange for guaranteed linear-time matching. Concretely unsupported: lookahead (`(?=...)`, `(?!...)`), lookbehind (`(?<=...)`, `(?<!...)`), and backreferences (`\1`–`\9`, `\k<name>`) referring back to an earlier capture group. A pattern using any of these will parse fine as a JS `RegExp` and be silently rejected (or throw at rule-apply time) as a DNR rule — the two engines' acceptance rules genuinely diverge, so "it works as a JS regex" is not evidence it will work here.
- **ASCII-only.** `regexFilter` must be composed of only ASCII characters (the URL it matches against has already been punycode/percent-encoded by the time DNR sees it — see Chrome's own docs on this). A pattern containing a literal non-ASCII character is invalid regardless of what it's trying to match.
- **`declarativeNetRequest.MAX_NUMBER_OF_REGEX_RULES` = 1000** — a separate, smaller cap than any feature's own general dynamic-rule budget, evaluated independently for (a) dynamic + session-scoped rules combined, and (b) each static ruleset file. Staying under a feature's own rule-count ceiling (e.g. a `USER_RULES_MAX`-style constant) does **not** mean staying under this one if a meaningful fraction of those rules use `regexFilter`. Because `updateDynamicRules()` is atomic ("either all specified rules are added and removed, or an error is returned"), exceeding this cap fails the **entire** batch, not just the excess regex rules — a large enough import that happens to compile many filters to regex-based conditions can wipe out an otherwise-valid batch of thousands of non-regex rules in one atomic rejection.

**The authoritative check is `chrome.declarativeNetRequest.isRegexSupported()`** — a real API call against the browser's actual RE2 engine, checking not just syntax but also whether a specific pattern is "too complex" (Chrome's own rejection wording). Any codebase accepting user-supplied filter syntax that can compile to `regexFilter` (an ABP/uBO filter-list importer, for example) must route every generated regex through this check before submission — a static analysis pass (this document's own B13 audit script below included) is a useful pre-flight sanity check, but is a *different regex engine* than RE2 and cannot fully replace it.

**Audit checklist:**

- [ ] Every statically-declared `regexFilter` string in the codebase is ASCII-only and free of lookahead/lookbehind/backreference syntax
- [ ] Every dynamically-constructed `regexFilter` (compiled from user input, e.g. an ABP filter-list importer) is validated via `isRegexSupported()` before being submitted in `updateDynamicRules()`/`updateSessionRules()`, with rejected patterns dropped and reported rather than silently included and left to fail the whole batch
- [ ] If a feature's own general rule-count cap (e.g. `USER_RULES_MAX`) is larger than 1000, and a meaningful share of that feature's rules can be regex-based, verify there is *either* a proactive count of regex-bearing rules against the 1000 cap before submission, *or* a deliberate, documented decision that a single generic caught error on atomic rejection is acceptable UX for that failure mode — don't leave this unexamined by default just because the general cap wasn't exceeded
- [ ] `updateDynamicRules()`/`updateSessionRules()` calls that include `regexFilter` rules are wrapped in error handling that surfaces *which* rules were rejected and *why* (from `isRegexSupported()`'s own `reason` field), not just a generic caught-error message

```javascript
// Static pre-flight check — catches gross RE2-incompatible constructs
// and non-ASCII characters before ever reaching the browser. NOT a
// substitute for isRegexSupported() on dynamically-constructed patterns
// (different regex engine, different acceptance rules) — see this
// section's own text above.
const RE2_UNSUPPORTED = [
    { pattern: /\(\?=/,  label: 'positive lookahead (?=...)' },
    { pattern: /\(\?!/,  label: 'negative lookahead (?!...)' },
    { pattern: /\(\?<=/, label: 'positive lookbehind (?<=...)' },
    { pattern: /\(\?<!/, label: 'negative lookbehind (?<!...)' },
    { pattern: /\\[1-9]/, label: 'backreference (\\1-\\9)' },
    { pattern: /\\k</,   label: 'named backreference (\\k<name>)' },
];

function checkRegexFilterPattern(regexSource) {
    const problems = [];
    const nonAscii = [ ...regexSource ].filter(ch => ch.charCodeAt(0) > 127);
    if ( nonAscii.length > 0 ) { problems.push(`non-ASCII character(s): ${nonAscii.join(', ')}`); }
    for ( const { pattern, label } of RE2_UNSUPPORTED ) {
        if ( pattern.test(regexSource) ) { problems.push(label); }
    }
    return problems; // empty array = no static red flags found
}
```

A working version of this check, extended to also extract every statically-declared `regexFilter` literal from the actual codebase, cross-check the aggregate count against `MAX_NUMBER_OF_REGEX_RULES`, and confirm the runtime `isRegexSupported()` validation path is still wired, is part of the complete-check suite — see Part D.

---

**Added from the uBD manual (Chrome DNR `regexFilter` constraints and ruleset limits):**

**Static rulesets have their own limits** (10.7.6, D-9): at most **100 declared** rulesets, **50 enabled** at once, and a
**30,000-rule guaranteed** static budget. They are named constants in `js/core/dnr-budgets.js`
(`MAX_NUMBER_OF_STATIC_RULESETS`, `MAX_NUMBER_OF_ENABLED_STATIC_RULESETS`, `GUARANTEED_MINIMUM_STATIC_RULES`), checked
against the shipped manifest (step 78). A refused `updateEnabledRulesets()` is **returned** and shown where the person
acted, and the switch is set back — never only logged (F-DNR-2, F-ERR-2).

**Project status (10.7.6) — regex rules in static rulesets.** The authoritative-check rule applies at build time too:
a filter-list regex ships only with a cached "supported" verdict from Chrome's `isRegexSupported()`
(`tools/build/regex-support.mjs`, verdicts in `tools/regex-support-verdicts.json`; a headless Chrome starts only for
regexes without a verdict). No Chrome to ask means **dropped and reported, never shipped unverified** — 82 of the first
106 refusals were `memoryLimitExceeded`, invisible to any syntax check. Owner's limits: a warning above 800 regex rules
in one ruleset; above Chrome's 1,000 the build stops. Suite steps 12 and 75. F-DNR-1.

### B14. `Map` vs plain object for dynamically-keyed collections — V8 dictionary mode

A plain JavaScript object (`{}`) used as a dictionary — keys added at runtime from arbitrary strings (hostnames, domains, user-supplied identifiers), not a small fixed set known at write-time — degrades in a way that is easy to miss because nothing about it looks wrong in code review. V8 tracks an object's properties via a "hidden class" system that assumes a mostly-stable property set, added in a mostly-consistent order, for fast property access. An object that accumulates enough dynamically-added string keys (roughly 20–30, in practice, though the exact threshold isn't a documented API contract) exceeds what that system is built for, and V8 falls back to a hash-table-backed "dictionary mode" — permanently, for the remaining lifetime of that object, not just for the operation that triggered the fallback. **Deleting a property from a plain object is the same failure mode's other trigger**, independent of key count: V8 cannot revert a hidden-class transition once a property is removed, only add new ones, so any object combining dynamic keys *with* deletion is a dictionary-mode candidate regardless of how few keys it ever holds at once.

**Why this matters more in a Chrome extension specifically than the general "premature optimization" objection would suggest:** most JS-engine tiered-JIT-compilation advice (assume the engine will eventually optimize hot code) assumes a long-running context — a page open for minutes, a server process running for hours. An MV3 service worker is torn down by Chrome after roughly 30 seconds of idle and restarts cold; a content script gets a fresh V8 isolate on every navigation. Almost nothing in a typical extension's per-request/per-navigation code path accumulates anywhere near the few-hundred-to-thousand invocations modern engines need to reach their higher optimization tiers before that context resets and any accumulated JIT state is discarded. Practically, this means: assume most extension code runs interpreted or lightly-optimized, not fully JIT-specialized, and prioritize accordingly — dictionary-mode fallback is a **cross-tier** penalty (it slows down plain property lookup at every optimization level, including the interpreter), which is exactly why it's worth fixing even in code that will rarely if ever reach a JS engine's top optimization tier, unlike many other JIT-oriented micro-optimizations that only pay off for code proven to run hot for a long time.

**Pattern to detect:**

```javascript
// Dynamically-keyed by arbitrary runtime strings, with deletion —
// both dictionary-mode triggers present in one object.
let entriesByDomain = {};
entriesByDomain[hostname] = entry;         // dynamic key
delete entriesByDomain[someOtherHostname]; // deletion
if ( Object.keys(entriesByDomain).length >= CAP ) { ... } // also allocates
                                                            // a full array
                                                            // just to read
                                                            // its length
```

**The `Object.keys(...).length` pattern above is a second, independent cost worth flagging on its own**: even without dictionary mode, this allocates a full array of every key on every call just to read `.length` — called once per newly-added key in a loop that runs up to a cap of N, this accumulates to O(N²) wasted array-element copies over the object's lifetime (concretely: 100 keys → ~5,000 wasted copies) for something a plain counter or `Map.size` (O(1), no allocation) answers directly.

**Fix:** `Map`, not a plain object, for any collection that is (a) keyed by arbitrary runtime-determined strings, not a small fixed schema, and (b) either grows large (dozens+ of entries) or has entries removed during its lifetime. `Map` is hash-table-backed from the start — there is no "fast mode" for it to fall out of — `.size` is O(1), `.get()`/`.set()`/`.delete()`/`.has()` read cleanly, and iteration order is insertion order (the same guarantee a plain object's own key order relies on informally, but without the integer-like-key reordering quirk plain objects have: an object with a key that happens to look like a small non-negative integer — e.g. a hostname of just digits — is iterated in numeric order *before* any string keys, regardless of insertion order; `Map` has no such special case).

Storage caveat: `chrome.storage.local`/`.session` only accept plain JSON-serializable values — `Map` is not one. Any `Map` that needs to be persisted needs a small, explicit conversion at the exact read/write boundary (`Object.fromEntries(map)` / `new Map(Object.entries(obj))`, or a recursive version for a nested `Map<string, Map<string, value>>` shape), keeping the in-memory representation as `Map` throughout and only ever touching the plain-object shape at that one boundary.

**Audit checklist:**

- [ ] Find every `Map`, `Set`, `Array`, and plain `Object` used as a dynamically-keyed collection (this overlaps B6's unbounded-collection check — B6 asks "does it have a bound," this asks "given its access pattern, is `Object` the right choice at all")
- [ ] For each plain object in that set: does it accumulate dynamically-added keys beyond a small, fixed, known-at-write-time schema? If yes, and especially if entries are also ever deleted, convert to `Map`
- [ ] For each such collection accessed on a genuinely hot path (fires per network request, per keystroke, per frame — not just per explicit user action), prioritize the conversion; a collection only ever touched on an infrequent, explicit user action is still worth converting for consistency and to avoid the dictionary-mode ceiling being crossed unnoticed as usage grows, but is lower urgency
- [ ] Replace any `Object.keys(x).length`/`Object.values(x)` used purely for a size check or full-value iteration with `.size`/`.values()` once converted to `Map`
- [ ] Every `Map` that needs to survive a storage write/read has an explicit, tested conversion boundary at exactly the read/write call site — not scattered across multiple places that could drift out of sync with each other

---

**Added from the uBD manual (`Map`, not a plain object, for dynamically keyed collections):**

**Storage and messaging boundary:** `chrome.storage` and extension messages accept only JSON-safe values (C31). Convert
at exactly the read/write site (`Object.fromEntries(map)` / `new Map(Object.entries(obj))`, recursively for nested maps)
and keep `Map` everywhere else.

**Measure, don't ban on theory (v15).** B14 is the exception backed by a known, cross-tier engine behaviour. Other
"faster construct" claims (`for` vs `forEach`, string building styles, closure counts) are not rules: a change made
for speed alone states the measured gain on the relevant Chrome version and a realistic input, or it is not made.
Readability and the one-style rules (C9a) win when no gain is measured.

### B15. Near-duplicate parsers/handlers that differ only by a syntax marker — consolidate, don't maintain in parallel

Two functions (or regexes) that parse the same underlying concept from two different external syntaxes — two filter-list dialects, two config-file formats, two versions of an API's request shape — are an easy pattern to write as two separate, independently-maintained copies, especially when each was added at a different time by matching the shape of whichever one already existed. The problem isn't the duplication existing at all (sometimes the two syntaxes really are different enough to need it); it's that **two independently-written parsers of the same concept drift**, and the drift is invisible until a case comes along that exercises the specific place they disagree — at which point the same logical input produces two different results depending purely on which syntax it happened to be written in.

**Why this is worth actively looking for, not just tolerating as "two similar functions":** the drift isn't always in the obvious place (the part of the syntax that's genuinely different). It's often in an incidental implementation detail neither author thought of as syntax-specific at all — an argument splitter, a whitespace-trimming step, a validation check — that one copy happened to implement more carefully than the other, for reasons unrelated to the two formats' actual differences. That mismatch reads as a syntax quirk ("guess format B just doesn't support that") when it's actually just an unforced implementation gap in format A's copy.

**Required check when two parsers/handlers for the same concept exist side by side:**
- [ ] List the actual differences between the two syntaxes — the parts that are genuinely, structurally different (a call marker, a delimiter, a keyword)
- [ ] List everything else each parser does — argument/value splitting, quoting/escaping, whitespace handling, validation, error messages — and check whether the two copies do each of those steps identically. If they don't, that's not a syntax difference, it's drift
- [ ] Where the difference really is just one marker/delimiter and everything else is shared logic, merge into one function: one regex with an alternation isolated to just the marker, one shared implementation for every other step, rather than two full copies differing in one line each
- [ ] Where merging surfaces a case that widens what either format now accepts (e.g. a capability format B always had that format A's copy never supported, purely because nobody ported it), treat that as a real, flagged capability gain — not silently absorb it as if it were always the intended behavior
- [ ] Update every consumer that called the two functions separately (often a "try format A, then try format B" chain) to call the single merged function instead — that chain itself is a code smell pointing at exactly this consolidation opportunity

**Worked example:** a sandbox filter-import feature accepted scriptlet rules in two syntaxes — one using a `##+js(...)` call marker, the other `//scriptlet(...)` — via two separate regex/parser functions, tried one after the other by the only real caller. One parser split arguments with a quote-aware splitter (correctly handling a quoted argument containing a literal comma); the other used a naive `.split(',')` that mis-split exactly that case. Neither the person who wrote the second parser nor anyone reviewing it had reason to think of argument-splitting as something that could vary by syntax — it wasn't a deliberate design choice, just an unnoticed gap between two copies of conceptually the same code. The two parsers also disagreed on whether a comma-separated hostname list was supported — again, not a real syntax difference, just something one copy had and the other happened not to. Merging into a single regex-with-marker-alternation, one shared argument splitter, and one shared hostname-list handler fixed the quoted-comma bug and added multi-hostname support to the syntax that had been missing it — as a direct, visible consequence of consolidating, not a separate task.

---

**Added from the uBD manual (One parser per syntax — consolidate near-duplicate parsers):**

Two parsers of the same concept in two syntaxes (two filter dialects, two config formats) drift, and the drift is
usually not in the real syntax difference but in an incidental step — an argument splitter, whitespace handling, a
validation — that one copy happens to do better. The same input then gives two results depending on how it was
written.

**Project status (10.7.6) — ONE network parser.** The build had its own network-filter parser next to the ABP-import
parser (a vendored copy of upstream uBO's). A per-line differential run over every built-in list (88,338 lines) showed
~6,000 disagreements, the build wrong in nearly every case (lost `^` separators, `$removeparam` compiled as a block,
unknown options swallowed into the pattern). Owner's decision: one parser — the vendored one, now owned by this project
and adapted to the ABP/AdGuard dialect, no longer tracked against upstream. The build keeps only its own decisions
*around* it (which rule kinds a static list ships). Every changed rule was explained before the switch
(`tools/compare-rulesets.mjs`); each fix is an assertion in suite step 74, run against both consumers. F-PARSE-1.

### C13a. Data-set and build-time consistency guards

Every external dependency, generated file, and configuration data set must be explicitly validated before it is consumed. Silent failures — where bad data is accepted, compiled into the build, or shipped to users without any warning — are never acceptable.

**Build-time guards (tools, scripts, generators):**
- Every network fetch must verify the response is non-empty, has a plausible minimum size, and structurally resembles the expected format before writing output. A GitHub 404 HTML page or a CDN error must never silently compile into a filter list.
- After fetching, verify content contains expected markers (e.g. filter list syntax tokens `!`, `||`, `##`) before processing.
- Any generated output file (JSON, JS, manifest entry) must be cross-checked against its source definition. If a ruleset ID is declared in a source definition file, it must appear in the manifest and vice versa — no orphaned entries, no missing entries.
- The build script must exit with a non-zero code and a clear error message on any validation failure. It must never silently fall back to stale or partial output.

**Runtime guards (extension code):**
- When reading any JSON file at runtime (filter files, config files, registration manifests), validate that the parsed structure is non-null, has the expected shape, and contains at least the minimum expected entries before registering or applying it.
- Any registration call (`registerContentScripts`, `updateEnabledRulesets`, etc.) that references a file path must verify the file exists and is reachable before registering — not just that the ID is present in a list.

**Cross-file consistency checks:**
- Ruleset IDs must be consistent across: build script source definitions → manifest `rule_resources` → `static-rulesets.js` ID list → `scriptlet-files.json` → `cosmetic-files.json` → any UI display-name maps. Flag any ID that appears in one location but not another.
- If a feature is removed, audit all five locations above — an ID left in any one of them after removal is a latent bug (as demonstrated by `ruleset_adguard_cookies` remaining in manifest after removal from the build script).

Flag any fetch, file read, or registration call that lacks explicit validation of the received data.

---

### C13c. Overly-broad DNR rule guard

Every build script that compiles third-party filter lists into Chrome DNR rules must drop rules that block all resources of a given type on a named site without meaningful URL specificity. Such rules are indistinguishable from "disable this website" and break legitimate CDN-hosted scripts, player SDKs, and API calls even when the original filter author only intended to block ad networks.

**Pattern to detect and drop at build time:**

A rule is overly broad if it meets **all three** of the following conditions simultaneously:

1. `action.type === "block"`
2. `condition.urlFilter` is a trivially wide anchor — i.e. it matches virtually every URL:
   - `|https://`
   - `|http://`
   - `|https:`
   - `|http:`
   - `|http*://*?`  *(also catches any-URL-with-query-string)*
3. `condition.domainType === "thirdParty"` **and** `condition.initiatorDomains` is a non-empty array

When all three are true the rule blocks **every** third-party request of the specified resource types from the named site — regardless of which host the request goes to. This breaks any site that loads critical resources (video players, fonts, analytics, comment systems) from third-party origins.

**Required guard in the build script:**

```javascript
// ── OVERLY_BROAD_URL_FILTERS ──────────────────────────────────
// urlFilter values that by themselves match virtually every URL.
// A block rule combining one of these with domainType=thirdParty
// and a non-empty initiatorDomains list effectively disables all
// third-party requests on the listed sites — far too aggressive.
// Known to break: xvideos.com, mediafire.com, jkanime.net, and
// any site that loads CDN-hosted player SDKs or API endpoints
// from third-party origins.
const OVERLY_BROAD_URL_FILTERS = new Set([
    '|http*://*?',  // any URL with a query string
    '|https://',    // every HTTPS URL
    '|http://',     // every HTTP URL
    '|https:',      // same without trailing slash
    '|http:',       // same without trailing slash
]);

const beforeBroad = validated.length;
validated = validated.filter(r => {
    if ( r.action?.type !== 'block' ) { return true; }
    const cond = r.condition ?? {};
    const uf   = cond.urlFilter ?? '';

    // Drop bare catch-all query-string blocker (no other conditions needed).
    if ( uf === '|http*://*?' ) { return false; }

    // Drop trivially-wide URL + thirdParty + initiatorDomains combination.
    if (
        OVERLY_BROAD_URL_FILTERS.has(uf)          &&
        cond.domainType === 'thirdParty'            &&
        Array.isArray(cond.initiatorDomains)        &&
        cond.initiatorDomains.length > 0
    ) { return false; }

    return true;
});
if ( validated.length !== beforeBroad ) {
    process.stdout.write(
        `(dropped ${beforeBroad - validated.length} overly-broad) `
    );
}
```

**Audit checklist:**

- [ ] The build script declares `OVERLY_BROAD_URL_FILTERS` as a named constant with a comment — not an inline literal string comparison
- [ ] The guard runs **after** the ASCII/space validity filter and **before** hostname coalescing, so rule IDs are still contiguous after the drop
- [ ] The number of dropped rules is reported to stdout at build time so unexpected changes are immediately visible
- [ ] The guard covers both the `|http*://*?` pattern (query-string catch-all) **and** the `|https://`/`|http://` + `thirdParty` + `initiatorDomains` combination — a guard covering only one of the two is incomplete
- [ ] There are no hardcoded site exceptions inside the guard — if a site legitimately needs all third-party requests blocked, that belongs in a separate, explicitly named per-site override, not as a bypass of a safety guard
- [ ] The set of filtered patterns is reviewed whenever the upstream filter list adds new rules of this class

**Relationship to C13a:** C13a guards against bad *input* entering the build pipeline (empty responses, non-filter-list content). C13c guards against valid filter-list syntax that is nevertheless too destructive to ship as a static DNR ruleset. Both guards are necessary and neither subsumes the other.

---

## Chapter 6 — Process & Collaboration

### B4. Two changelogs, two audiences

The project keeps two separate changelogs on purpose. They have different readers, different detail levels and different homes, and must not be merged back into one:

| File | Ships where | Reader | Content | When written |
|---|---|---|---|---|
| `CHANGELOG.md` | **Docs zip** — never inside the extension zip (Ground Rules: an edited file in the package disqualifies skip-review) | Users (it is the text the store listing / release notes are written from) | A short summary of *what* changed. **Never how**: no file names, no mechanisms, no internal identifiers. | **Every** zipped version, before zipping. |
| `CHANGELOG_HISTORY.md` | Docs zip only — never shipped, never uploaded | The developer / the next session | The full technical record: what changed, **why** it was done that way, how, known limitations, the source version worked from (`Working from: …`), which of the three zips changed. Root causes of bugs live here (C21/C23/C25 all point at this file). | **Only for big changes** — a new feature, a bug-class fix, a refactor, a batch of principle fixes. Small changes (a wording or spacing fix, a one-line fix) get no technical entry. |

Rules that follow from this:
- [ ] Every zipped version has a `CHANGELOG.md` entry; the version-congruence check (Part D, step 19) fails if the top entry doesn't match `manifest.json`.
- [ ] One exception to "only big changes": every **tools** version must still appear in `CHANGELOG_HISTORY.md` as at least a one-line `**tools X.Y.Z:** <what>` mention — the version-congruence check (step 19) enforces it, because 14 tools bumps once shipped with no record at all. A small release that bumps tools gets that one line, not a full write-up.
- [ ] A big change's `CHANGELOG_HISTORY.md` entry is written **before** the zip, in the detail this section describes; deciding "is this big enough" is an editorial call made explicitly, not by omission — when unsure, write it.
- [ ] Behaviour-visible changes carry a `WARNING FOR IMPLEMENTATION IMPACT:` line in the technical entry (see the Ground Rules), in addition to appearing in the brief user-facing entry in plain words.
- [ ] Anywhere else in this document that says "the CHANGELOG" or "a CHANGELOG entry", it means `CHANGELOG_HISTORY.md` — the brief file cannot hold a root cause by design.

---

### C21. Reuse a proven solution across sibling features — do not reinvent

When two features in the same codebase solve the same underlying problem, and one of them has a solution that is actually **proven** — meaning it has a documented history of being tested against a real failure mode (a bug report, a CHANGELOG entry describing what broke and why the fix works), not merely "written once and assumed correct on first read" — the other feature must adopt that same solution. Building a second, different-looking answer to a problem the codebase has already solved once is not an improvement. It is a new, unproven implementation of something that didn't need re-deciding, and a second place for the same class of bug to hide — often for years, since nothing about a plausible-looking second implementation signals that a better, tested one already exists two files away.

**How to audit for this:**

- [ ] For any hardening, fix, or defensive pattern being added to one feature, search the codebase for other features solving the same category of problem (session timeouts, resource cleanup, cross-module messaging, error surfacing to a UI) and check whether they already have — or are missing — the same treatment
- [ ] When a feature is found to be missing hardening that a sibling feature already has, do not design a new mechanism for it — port the existing one, adjusted only for genuinely different constraints (e.g. a different underlying storage mechanism), keeping the same constants, same shape, and comments explaining why, not just what
- [ ] When writing the fix, add a comment at the point of reuse naming the sibling feature and file the pattern was ported from — this is what makes the *next* audit able to find both instances together instead of rediscovering the connection from scratch
- [ ] Treat "this bug class has a CHANGELOG entry showing it was already fixed once, elsewhere in this codebase" as a strong signal to go find that fix and port it, rather than writing new code from first principles

**Worked example — the empty-tab bug, two sibling session-monitor panels:**

Two independent panels in the same extension both open a timed-session, self-closing tab (see B3b for the general pattern). One of them had two separate documented rounds of "stale empty tab" bugs before converging on a hardened, single-mechanism fix (a hard `Promise.race` timeout around its own stop message, plus making sure resuming a paused session correctly restarts its countdown). The other was built independently and ended up architecturally stronger for the exact same problem: background-authoritative expiry (primary timeout *and* a watchdog interval fallback), an active broadcast the instant expiry fires, and an independent poll as an unrelated second safety net — two redundant paths instead of one.

When this asymmetry was noticed, the fix was not to invent a third design for the weaker panel — it was to port the stronger panel's exact mechanism over: same constant shapes (`sessionTimeoutHandle`/`watchdogHandle` pair), same broadcast-on-close pattern, same independent-poll interval, adjusted only for the weaker panel's own state-persistence strategy. The original panel's existing fix stayed in place too, as an additional layer, not replaced — this is additive hardening using a proven pattern, not a rewrite from a blank page.

**The rule going forward:** before building a new mechanism for a problem, check whether a sibling feature already has one — especially one with history showing it was actually hardened against a real failure, not merely written once and assumed correct. If it does, port it. Don't design a fresh alternative next to it.

---

**Added from the uBD manual (Reuse a proven solution — don't reinvent):**

**Worked example — two self-closing panels:** one panel had gone through two rounds of "stale empty tab" bugs; a sibling
built independently had the stronger design (background-owned expiry, broadcast on expiry, independent poll). The fix
ported the sibling's exact mechanism to the weaker panel, keeping its existing fix as an additional layer — additive
hardening, not a third design.

### C22. Cross-variant consistency — a standing rule, not a one-off patch

When the user says "make X the same across levels/variants/tiers" (protection levels, plan tiers, user roles, platform targets — any axis the codebase branches on), that instruction is a **standing constraint for the rest of the engagement**, not a one-time fix applied to the single spot the user happened to point at. The natural failure mode is treating each report as an isolated bug: fix the flagged instance, leave every other occurrence of the same branch pattern untouched, and let the user discover each remaining one individually — which reads to them as the same mistake happening repeatedly, because it is the same mistake, just at different coordinates.

**Why this is easy to get wrong:** a codebase legitimately branches on the same variable (`level`, `tier`, `role`) in many unrelated places, for many different reasons — some intentional and correct (a feature genuinely doesn't apply to Level 1 because Level 1 has no rules at all), some accidental (a column was hidden at Level 1 purely because an early version of the UI happened to look cluttered there, with no continuing functional reason). Fixing only the reported instance treats the report as being about that one line of code, when it's actually about a *policy* the user wants enforced everywhere the same axis appears.

**Required pattern once "make X consistent across variants" is raised:**

1. Grep the codebase for every conditional branching on the same axis (`if (level`, `level ===`, `level !==`, `tier ===`, etc.) — not just the file the user's report pointed at.
2. For each hit, classify it explicitly: **intentional-and-still-correct** (state why in a comment at that site) vs. **accidental/no-longer-justified** (fix it now, in the same pass, without waiting to be asked about that specific spot).
3. Report both lists to the user before or alongside the fix — the ones changed, and the ones left alone with the reason — so a left-alone case doesn't read as another missed instance.
4. Treat any single flagged inconsistency as evidence the whole file (or module) needs this sweep, not evidence about only the one line reported.

**Audit checklist:**

- [ ] Search the full codebase for every branch on the axis the user flagged, not just the reported file
- [ ] Classify each hit as intentional (document why) or accidental (fix it)
- [ ] Apply "same layout/same mechanism" fixes using the shared component *already in use elsewhere* for that layout (see C21) rather than inventing a new one-off element for the newly-consistent case
- [ ] State explicitly, in the same response, which instances were changed and which were deliberately left different and why
- [ ] Re-run this sweep for the remainder of the session whenever the same consistency instruction resurfaces — don't reset back to fixing single spots after the first sweep

**Worked example:** a UI panel rendered a different column/row set depending on the current level, plus a level-dependent info line implemented as two different underlying mechanisms (one level's text lived in an input's `placeholder`, another level's lived in a separate visible element) — visually and structurally inconsistent between levels despite serving the same purpose. Each inconsistency was reported and fixed separately, three times, because each fix addressed only the specific element the user had pointed at rather than treating "make the levels consistent" as a rule to re-check the whole file against. The correct single pass would have been: on the first report, grep the file for every level-gated branch, fix all of them to use one shared mechanism, and state which (if any) remained intentionally different — rather than waiting for the user to find and report each remaining instance individually.

**Relationship to C21:** C21 is about reusing a *proven, hardened* solution across features solving the same underlying reliability problem (timeouts, cleanup). C22 is about a narrower but higher-frequency case: **the same UI/behavior, gated by the same variable, must render identically wherever that variable's value doesn't actually change the underlying logic.** C21 asks "has this class of problem been solved better elsewhere?" — C22 asks "does every occurrence of this axis get the same treatment, or did one get missed?"

---

**Added from the uBD manual (Cross-variant consistency is a standing rule):**

C21 asks "has this problem been solved better elsewhere?"; C22 asks "does every occurrence of this axis get the same
treatment?". The same holds for channels: a feature reachable through several entry points works in all of them (C41).

### C23. Check version history before implementing — don't regress a documented fix

Before writing or modifying code in an area that touches a *mechanism* (not just a feature) — session timeouts, tab/window lifecycle, resource cleanup, retry logic, anything with a name like "hardened," "guard," or "fix" attached to it in past commits — search CHANGELOG.md (or equivalent version history) for that mechanism's name or symptom first. If it has prior entries, read them before writing new code, not after something breaks again.

**Why this matters more than it sounds like it should:** a mechanism that already has one or more CHANGELOG entries describing a bug and its fix is a mechanism that has already demonstrated it's easy to get subtly wrong — that's *why* it needed a documented fix in the first place. Touching that same code area again without first reading what went wrong last time means the next change is starting from the same naive assumptions the original bug came from, with no memory that they were already tried and failed. The fix doesn't have to be literally reverted for this to happen — a narrower symptom of the same underlying gap (see the worked example) is enough to demonstrate the check wasn't done.

**Required check, before implementing:**
- [ ] Identify the mechanism being touched in plain terms (e.g. "the popup window this button opens," "the session countdown," "the retry wrapper around this message")
- [ ] Grep CHANGELOG_HISTORY.md (the technical record — the brief user-facing `CHANGELOG.md` will not contain root causes) for that mechanism's name, its symptom words ("stale," "hang," "leak," "duplicate," "reappear," "empty"), and any function/file names involved
- [ ] If prior entries exist, read them fully before writing new code — note what the *root cause* was (not just what the fix changed), since a new bug in the same area is often a different narrow case of the same root cause, not a wholly new problem
- [ ] If the new work is adjacent to, but not identical to, a documented fix (e.g. same window-creation code, different failure timing), treat the existing fix as a floor to build on, not a box that doesn't apply — extend the same guard rather than assuming the prior fix's scope was already complete
- [ ] State in the response which prior CHANGELOG entries were checked and what they showed, even briefly — this is what lets the *next* person (or the next audit) trust the check actually happened, not just that it's claimed to have happened

**Worked example:** a "ghost tab" comment already existed in the code for a popup-window-opening function, documenting a prior fix for Chrome sometimes adding an extra blank tab alongside the real one. A new report of "an empty tab reappearing" on a *different* timed panel using the same window-opening function turned out to be a narrower case the existing fix didn't cover: the original fix only checked for extra tabs at the exact moment the window-creation promise resolved, not for one Chrome might add slightly *after* that moment. The existing comment and fix were the right starting point — reading it first made clear the gap was a *timing* gap in an already-correct approach, not a reason to write a new detection mechanism from scratch. The fix was a second, delayed check layered on top of the first, not a replacement for it (same additive-hardening shape as C21's worked example).

---

### C24. Verify a concern against the actual code before raising it — don't raise from inference alone

**Thinking ahead, cross-referencing a change against other mechanisms it might touch, and surfacing second-order effects before they bite is applauded, explicitly encouraged behavior — this principle is not asking for less of that.** The problem it targets is narrower and specific: raising a concern that *sounds* like it was verified, but was actually reasoned out from how similar-looking code *usually* works, without confirming that the specific mechanism in front of you is actually wired up, actually reachable, or actually still in the state the reasoning assumes.

A concern is a hypothesis about the code. Like any hypothesis, it's cheap and often necessary to form from pattern-matching and prior experience — that's exactly what makes thinking ahead valuable. What's not acceptable is presenting that hypothesis *as if it were already confirmed* ("this will break X for anyone who did Y") when the one grep or read that would confirm or kill it hasn't been done yet, and doing so is easy enough that skipping it saves little time and costs the person real deliberation over a risk that may not exist.

**Why this matters more than it sounds like it should:** an unverified concern stated with confident, specific language ("anyone who disabled this will silently lose their setting") reads identically to a verified one. The person receiving it has no way to tell the difference from phrasing alone, so they either spend real time and attention weighing a risk that turns out to be unreachable, or — worse — they build unnecessary defensive machinery (a migration, a compatibility shim, an extra guard) to protect against a scenario that was never actually possible, adding permanent complexity and its own new surface for bugs. The cost of skipping verification isn't paid by the one raising the concern; it's paid by the one acting on it.

**Required check, before stating a concern as a finding rather than a question:**
- [ ] Identify the specific mechanism the concern depends on (e.g. "a UI control that lets a user set this value," "a code path that actually calls this function," "a stored key this reads from")
- [ ] Grep or read the actual code for that mechanism — confirm it exists, is reachable, and currently behaves the way the concern assumes, rather than assuming it does because a *similar* mechanism elsewhere does
- [ ] If verification confirms the concern, state it as a finding, and say what was checked to confirm it (same evidentiary standard as C23's "state which entries were checked")
- [ ] If verification is not yet done, or genuinely can't be done cheaply, say so explicitly and phrase it as an open question ("I *think* X might apply here — can you confirm whether Y exists? I haven't verified it yet") rather than as a stated risk
- [ ] If verification finds the concern doesn't apply, say that plainly and drop it — don't quietly let it stand once raised

**Worked example:** a proposed rename of a ruleset's internal id was flagged as risky on the reasoning that a generic, codebase-wide "persist the user's toggle choice across updates" mechanism existed, and would silently orphan any user who had disabled that specific ruleset. The mechanism did exist and was real. What hadn't been checked was whether *this specific ruleset* was actually reachable through it — whether any UI control in the codebase ever called the function that would have created such an override. It didn't: grepping the dashboard and popup UI for a checkbox tied to that ruleset's id found none, and the CHANGELOG had no record of one ever existing. The concern was withdrawn once checked, but it had already cost a full round of discussion, a proposed migration function, and back-and-forth clarification — all of which the one grep would have made unnecessary from the start.

---

### C25. A bug class that recurs across sibling features gets a standing constraint *and* an automated check — not another one-off patch

C21 covers reusing a proven fix once a sibling feature is found missing it. This principle is about what happens once the *same* bug class has been independently fixed three or more times across different features in the same codebase: at that point, treating the next occurrence as "one more instance to patch" is no longer sufficient, even if the patch itself correctly reuses the proven fix. Three-plus independent occurrences of the identical mistake is evidence the codebase's *shape* invites it — a new call site written by matching the look of surrounding code, with no signal at the point of writing that this exact pattern has a known failure mode — and no amount of diligently reusing the fix, occurrence by occurrence, changes that shape. The next occurrence, written next month by someone (or some session) with no memory of the first three, will make the same mistake again unless something *stops* it mechanically, not just documents it after the fact.

**Why a comment or CHANGELOG entry alone isn't enough at this point:** C23 already requires checking CHANGELOG history before touching a mechanism with prior documented fixes — but that only helps if the next change happens to touch code someone recognizes as "the same mechanism." A bug class that recurs by being *re-implemented* at a new call site (not by someone editing the existing broken ones) never triggers that check, because nothing about writing new code flags it as touching a documented mechanism at all. The fourth occurrence found in this exact codebase was in a code path architecturally different enough from the first three (imperative per-navigation dispatch vs. declarative content-script registration) that a keyword search for the mechanism's name would not have obviously connected them.

**Required response once a bug class has recurred three or more times:**
1. Fix the newest occurrence using the proven pattern (per C21), as usual.
2. Add or extend a standing **HARD CONSTRAINT**-style entry in the project's architecture/standards doc, naming the general pattern (not just the newest instance) and every proven mechanism that correctly satisfies it, so a future reader who hasn't seen the history still gets the rule stated plainly, not just implied by finding old fixes.
3. Write an automated, static check that scans the codebase for every call site matching the general shape of the bug (not just the four known-fixed ones) and fails if any is found unaccounted-for — a classified allowlist (gated / downstream-of-another-gate / genuinely-exempt-with-a-stated-reason) that any new, unclassified call site fails against by default, forcing explicit triage instead of silent adoption of the bug.
4. Wire that check into the standing automated-check suite (Part D) so it runs on every future release, not just once at the moment it was written.
5. Verify the check actually catches the bug class it claims to, not just that it passes today — inject a synthetic instance of the unfixed pattern, confirm the check fails, then revert.

**Worked example:** a site-mode/filtering-OFF bypass bug — a `browser.scripting` call site running unconditionally, with no awareness that the current site had filtering turned off — was found and independently fixed three separate times across a codebase, in three architecturally different subsystems (declarative content-script registration for precompiled scriptlets, for cosmetic rules, and for security-toggle scriptlets), each fix correctly reusing the same two proven gating mechanisms. A fourth occurrence then surfaced from a live bug report, in a fourth subsystem that dispatched scriptlets imperatively per-navigation rather than via declarative registration — different enough in shape that neither of the three prior fixes' code, nor a keyword search for their mechanism names, would have surfaced it during a routine review. Rather than treat this as "the fourth fix," the response was to add a HARD CONSTRAINT section naming the pattern and both proven mechanisms explicitly, and a static check that greps for every `browser.scripting` call site in the codebase and requires each to be explicitly classified against an allowlist — verified by injecting a fake unguarded call site into a scratch copy of the code, confirming the check failed against it, then reverting the injection. An unclassified fifth occurrence, written without knowledge of any of the first four, will now fail the standing check the moment it's added, rather than shipping and waiting for a fifth independent bug report.

---

### C26. An explicit structural/placement instruction is literal, not a category to reinterpret

When a person specifies *where* something should go using concrete, relational language — "between X and Y," "above the line that says Z," a named UI landmark — that is a literal placement instruction, not a loose description of the general area or category of change. The failure mode is substituting a plausible *categorization* of the request (this is a privacy-related toggle, so it belongs among the other privacy toggles) for the literal location the person actually described (between two specific, named elements), when the two don't coincide. The substitution can be well-reasoned and internally consistent, and still be wrong — because it answers a question ("where does this kind of thing usually go?") the person didn't ask, in place of the one they did ("put it exactly here").

**Why this is easy to get wrong even while trying to be careful:** a categorization-based placement often looks like *more* thoughtful design — grouping a new toggle with functionally similar ones, respecting an existing gating/locking boundary, following the file's established row style — all real, legitimate design considerations. None of that makes it the right answer when the person already specified a literal location; it just makes the wrong answer easier to justify to yourself in the moment, and harder for the person to predict you got it wrong until they actually look at the result.

**Required check before implementing a structural/placement instruction:**
- [ ] If the instruction names two concrete anchors ("between the GPC checkbox and the advanced-user gate," "above the line that says X"), locate both anchors in the actual file first, and place the change literally between/adjacent to them — do not substitute a same-category location that seems like a more natural fit
- [ ] If the instruction is genuinely ambiguous (no concrete anchor given, e.g. "add it somewhere near the other privacy options"), pick a reasonable default, state the specific location chosen in the response, and note the assumption plainly — so a wrong guess is at least visible and cheap to correct, rather than silently presented as if it were the literal instruction being followed
- [ ] Where the instruction's literal placement would conflict with an existing structural convention (a locked/gated section, a shared bulk-action that would now sweep in something it shouldn't), surface that conflict and ask, rather than quietly resolving it by moving the placement to somewhere the convention doesn't conflict
- [ ] After implementing, re-state where the change actually landed in plain terms, so a mismatch between what was asked and what was built is caught in the same turn, not discovered later

**Worked example:** a request to add a new checkbox to a settings panel specified only "in between existing ones" with no named anchor, and was implemented in a plausible, well-reasoned location — grouped with functionally similar toggles, inside an existing locked/gated section matching the row style around it. A later message clarified the actual intent had been a specific, literal placement between two named, existing elements — outside that gated section, in a different visual style entirely — and the implemented version had to be undone and redone in the correct spot. The lesson generalizes past this one exchange: once a person gives (or clarifies) a concrete two-anchor placement, later related requests in the same session should be checked against that literal placement before applying category-based reasoning again, not just for the turn where it was first stated.

### C27. Release packaging conventions (carried over from project history)

Two conventions, each learned from a real incident, that a fresh
session won't otherwise know to follow:

- **Chrome Web Store skip-review submissions must be byte-identical to
  the last published zip except the manifest version bump and the
  specific `rule_resources` file(s) being refreshed — including
  documentation files.** Confirmed the hard way: editing `CHANGELOG.md`
  *inside* the uploaded package disqualified skip-review (and, because
  every release must edit it, made every release ineligible until 10.1.4
  moved it to the docs zip)
  even though the file is never loaded by the extension at runtime —
  the Store's automated check diffs the whole submitted package, not
  just files it recognizes as functional. The multi-artifact zip split
  (Ground Rules, above) makes this the default rather than something to
  remember by hand, but a narrowly-scoped skip-review release still
  additionally needs its `rule_resources` changes limited to lists whose
  companion files didn't move, checked file-by-file against the last
  published zip — not just each rule's own type. `tools/verify-safe-update.mjs
  <previous-extension.zip> <new-extension.zip>` checks exactly this on the
  two finished zips.
- **A versioned zip's filename carries the version; the folder inside it
  does not.** Ship `project-name-<version>-extension.zip`, but everything
  inside extracts to one plain, unversioned folder (`project-name/`), not
  `project-name-<version>/`. A version-named extraction folder forces the
  person to rename or move folders by hand every release just to keep
  anything pointing at a fixed path (an IDE workspace, `chrome://
  extensions` "Load unpacked," a shell alias) working. The zip's own
  filename is where the version belongs — it's the artifact identity that
  changes release to release, not the working folder inside it.

---

### C29. Ask before pursuing an alternative approach — don't build an unrequested "safer" option

When a request has a clear, specific ask, and a different, "better" or "safer" way to satisfy the underlying goal occurs mid-implementation, that thought is worth raising — but raising it means stating it and waiting, not quietly building the alternative instead of what was asked. The person may already know about the alternative and have specific reasons for not wanting it (an existing, deliberate policy; a tradeoff already weighed; urgency that makes the ideal solution not worth the extra time right now). Building the alternative first and presenting it as a fait accompli removes their ability to make that call, and — when the person then has to notice the substitution, explain what they actually wanted, and wait for a second, correct implementation — costs strictly more time than asking would have, even when the alternative really was technically superior.

This is not a rule against having the thought, and not a rule against ever proposing alternatives — proactively surfacing a real concern or a better option is valuable and explicitly encouraged elsewhere in this project's own conventions. The distinction is sequencing: surface it, then wait for a decision, rather than act on it and let the delivered result be the first the person hears of the substitution.

**Worked example:** asked to re-enable a specific, previously-disabled Select mitigation for two Privacy Inspector categories (`beacon`/`legit-signals`), using this project's own standard mechanism (`abort-on-property-read`) — the exact one that had caused confirmed real-site breakage before being disabled. Rather than implement that directly, the next step taken was researching a different, non-throwing scriptlet (`set-constant`) as a "safer" substitute, without asking first. Corrected only after the person said, plainly, "NO, do what I ask" — pointing out that the red High-risk badge is already the intended warning mechanism, matching how every other High-risk category in the same panel already works (WebRTC/WebGL/Time zone/Clipboard all use hard-blocking mechanisms with only the badge as the warning, no extra disabling layered on top). The alternative wasn't wrong on its technical merits — it was wrong to build without asking, given a specific, unambiguous request already existed.

**Required check before substituting a different approach than what was asked:**
- [ ] Identify the exact thing that was asked for, in concrete terms — not the general goal it serves, the literal thing
- [ ] If the approach forming feels like a better way to serve that same goal, stop before writing any code for it
- [ ] State the concern or alternative in plain terms, and ask — don't implement either the original ask or the alternative until the person responds, unless the original ask is unambiguous and safe to do while waiting on the alternative question separately
- [ ] If the person confirms they want the original ask as literally stated, implement that — don't re-raise the same alternative again in the same conversation unless something genuinely new comes up
- [ ] Treat "I already thought about this and chose differently" as a legitimate, sufficient answer — a person's explicit choice against a technically-superior alternative is still their choice to make, not a gap in their reasoning to correct

### C30. On interruption, checkpoint the plan before continuing — don't rely on memory alone

When a person interrupts a multi-step task in progress — with a correction, a new instruction, or simply "stop" — picking the work back up later depends on an accurate record of what was planned and what had actually been done, not on recalling it from context. Long, multi-turn implementation work accumulates a lot of intermediate state (files touched, decisions made, steps still pending), and an interruption is exactly the moment that state is most at risk of being lost, reconstructed wrong, or silently dropped a few turns later once the immediate correction has been handled.

**Required behavior when an interruption happens mid-task:**
- [ ] Before responding to the interruption's own content, note (at least internally, and in the reply if the interruption changes scope) what the full original plan was and exactly how far execution had gotten against it
- [ ] After handling the interruption itself, if the original task isn't finished, say so explicitly rather than letting it quietly drop — don't assume the person remembers there was more to do
- [ ] Offer to continue, with the remaining steps listed in plain, layman's terms and kept short — a summary the person can approve in one glance, not a re-explanation of the whole task
- [ ] Wait for confirmation before resuming the original task, rather than assuming the interruption was a small aside and picking back up unprompted

---

### C38. A check that did not run has not passed — "informational" covers findings, never a failure to run

Every automated check has exactly **three** outcomes, and the suite must be able to tell them apart:

| Outcome | Meaning | Effect on the suite |
|---|---|---|
| **PASS** | The check ran to completion and found nothing | Passes |
| **FINDINGS** | The check ran to completion and found something | A hard check fails; an *informational* check reports and passes |
| **DID NOT RUN** | The tool crashed, is missing, timed out, or produced no report | **Always fails**, informational or not |

"Informational" is a statement about what the *findings* mean. It is never permission for the check not to run. A check that silently does not run is worse than having no check: it reports nothing, and "nothing" reads as "clean".

**Incident that created this rule (audit after 9.7.5):**
- Step 17 (Knip) was marked informational. Its script always exited 0, and `complete-check` also wrapped it in `try { … } catch { /* never affects pass/fail */ }`.
- Knip had in fact crashed on **every** run: its stylelint plugin could not read `.stylelintrc.mjs` (`id.startsWith is not a function`). The step reported nothing, run after run, and that looked exactly like "no dead code".
- Once fixed, its first real run found 3 unused files, 4 unused dependencies and 113 unused exports. It also exposed a stale claim in its own header ("see knip.json's own comments": plain JSON cannot hold comments).
- The same swallow-everything pattern turned out to wrap **all five** informational steps (10, 17, 20, 27, 28). Step 29 (Semgrep) had never run at all, because Semgrep is not installed and the script treated "not installed" as a pass.
- Part of the root cause was review behaviour, not just code. When the crash appeared in the suite output, it was summarised as "a tooling issue, not your code" and left alone. A check that crashes *is* a code problem: it is a gap in the safety net, and it has to be fixed or explicitly removed, never waved through.

**Rules:**
1. **Never swallow execution errors.** Don't wrap a check in `try/catch` that ignores the outcome, and never end a check with an unconditional `process.exitCode = 0`. An informational script exits 0 when it *completed*, with or without findings, and non-zero when it could not complete.
2. **Use positive evidence that the check completed, not the exit code alone.** A crash can share an exit code with "findings found": Knip exits 1 for both. Require something only a completed run produces, such as a parseable report or a non-zero count of items scanned.
3. **Prove each new check can fail**, in all three directions:
   - Inject a synthetic violation and confirm FINDINGS (C25 step 5).
   - Simulate the tool not running (config removed, known crash condition restored) and confirm DID NOT RUN.
   - Confirm the clean tree passes.
4. **Treat a crash or "did not run" line in suite output as a finding about the suite itself.** Raise it and fix it in the same pass. Don't summarise it as environment noise.
5. **A step whose tool cannot run in the project's standard environment is not part of the suite.** Either make the tool a declared, installed dependency, or move the step out of `complete-check` as a documented standalone script. A permanently skipped step only pretends to be coverage.
6. **Keep exceptions next to what they excuse, with a written reason.** For Knip, that means `knip.jsonc` for files and dependencies, and a `/** @public <reason> */` or `/** @alias <reason> */` tag at the export itself. They never live inside the check script, and a reason must be verified before it is written. Of the ten id constants first assumed to be "read by the range check", only two actually were; the check was extended so the stated reason became true.

**Audit checklist:**
- [ ] Every step in `complete-check.mjs` goes through `run()` (no bare `try/catch` wrappers), except a step whose exception is documented as an open decision.
- [ ] Every informational script exits non-zero when it did not complete.
- [ ] Every check's "did not run" path has been demonstrated at least once.
- [ ] No step depends on a tool that isn't a declared dependency.

---

### C39. When a feature is agreed to, it ships working end-to-end — not as inert scaffolding waiting on a dependency

Once a feature is agreed to, "implement X" means X actually does something for the user the moment it ships, not code that is correctly written but structurally unable to have any effect yet because
something it depends on is still missing. Wiring in a setting, a gate, or a check for a capability the codebase does not yet have is not a smaller, safer version of the feature — it is a different
deliverable (scaffolding) that was never what was agreed to, and it carries its own real cost: a setting a user can turn on that changes nothing when turned on is not a neutral placeholder, it is a
bug in waiting, indistinguishable from a real one to anyone who finds it later without the context of this conversation.

**Why this is worth a standing rule and not just "use good judgment":** inert-but-correct code is uniquely easy to ship by accident, because every mechanical check still passes — it compiles, it
lints, it passes the suite, it even has a plausible-looking code path. Nothing about the code *looks* wrong. The only thing wrong with it is that the condition required for it to matter does not
exist yet, and that fact lives in the conversation that produced it, not in the code itself. Once that conversation is gone, a future reader (or a future session with no memory of this one) has no
way to tell "this is finished and correct" from "this is finished and correct, but only becomes true once someone else does something unrelated first."

**Required practice:**
- [ ] Before agreeing to implement something, identify every precondition it depends on that isn't already true in the codebase today (a missing library scriptlet, an unbuilt upstream feature, data
      that doesn't exist yet). If one exists, say so *before* building, not as a caveat attached after the fact.
- [ ] If a real precondition is missing, the choices are: (a) build the precondition first, so the feature is real when it ships; (b) hold the feature entirely until the precondition exists; or
      (c) build a narrower version that is genuinely complete on its own terms (not a subset of the original that silently does nothing). Never (d): build the full mechanism now and describe it as
      "ready and waiting" — that is a fourth thing, not a smaller version of any of the first three, and it is the one this principle rules out.
- [ ] A setting, checkbox, or gate added to the dashboard must have at least one real, reachable path where toggling it changes real behavior, verified before the change is considered done — not
      merely "will change behavior once X is added later."
- [ ] If, mid-implementation, a precondition turns out to be missing that wasn't known about at the start, stop and say so plainly before continuing — don't quietly finish the inert version and
      present it as the agreed-to feature.

**Worked example:** a plan to let 11 `trusted-*` scriptlets be used in custom/imported filter rules, gated behind a new off-by-default setting (mirroring uBO's own "Accept scriptlets requiring
trust" checkbox), was proposed as something to build "now, as scaffolding" ahead of confirming the underlying scriptlet library actually contained any of the 11 names yet. It did not — every one of
them would still be rejected as an unknown name regardless of the new setting, because the rejection check that matters runs *before* the setting is ever consulted. Building the setting and its gate
at that point would have shipped something that looked like a finished feature (a real checkbox, real gating logic, a real warning comment) while being unable to do anything for any user until an
unrelated, unscheduled event (a library upgrade) happened. Caught before being built, by asking whether the precondition was actually true first.

**Relationship to C23/C24:** C23 says check history before touching a mechanism that's already been fixed once; C24 says verify a concern against real code before raising it as a finding. This
principle is the implementation-side counterpart: verify a *precondition* against real code before agreeing to build on top of it, so what gets shipped is the real thing, not a correctly-built shell
around a gap nobody flagged out loud.

#### C39a. End-to-end means every consumer — a changed fact reaches every place that shows or uses it, and derived values are computed, never transcribed

C39 is about a feature reaching the user *at all*. This is its sibling: a change that reaches the user in **some** places and leaves stale copies in others. Changing a single source of truth
(a registry row, a constant, a level, a numbering) is not done when the source is changed and the code that obviously reads it still works — it is done when **every** place that shows the user
that fact, or repeats it, says the new thing. A partial fix is worse than no fix in one specific way: the places that were updated make everyone believe the change is complete, so the stale copy is
never looked for again.

**The root cause is always the same: a value was transcribed instead of derived.** A count, a protection number, a level, a range, a threshold typed as a digit into an HTML text, a JS string, a
loop bound, an `<option>` list or a test expectation is a second, unlinked copy of the single source of truth. It is correct on the day it is typed and silently wrong after the next change.

**Required practice:**
- [ ] **Derive, don't transcribe — everywhere, tests included.** Every number or list the UI shows that also exists as a constant or registry field is rendered from that source at render time
      (3P Matrix: `ui/derived-text.js` — `data-derived="KEY"` placeholders in HTML, `protectionNum()` / `levelRange()` / view-model counts in JS). Loops and lists over levels use
      `LEVEL_MIN … LEVEL_MAX`. **Tests and checks follow the same rule:** expected priorities, caps, keys, actions and counts are imported from the extension's constants, never typed into the
      test — a test with a typed copy passes against a stale value and fails against a correct one. The ideal end state: no hard-coded value anywhere outside the single source of truth /
      magic-numbers section of each module (B1).
- [ ] **Inventory before you change.** Before changing a fact, list every consumer: grep the constant/registry key **and** its current literal value and display form (e.g. `11`, `"protection 11"`,
      `"5 outside"`, `−30`) across `.js`, `.html`, `.css`, docs and tests. The fix is the whole list, not the first hit.
- [ ] **Fix the class, not the instance.** When one transcribed value is reported, sweep for every other instance of the same class before calling it fixed, and report the inventory (what was found,
      what was changed, what was deliberately left and why). One reported instance is a sample, not the population.
- [ ] **Mechanical guard (C25).** A static check scans the UI for transcribed values and fails by default on any unclassified hit; exceptions live in the check's own allowlist with a stated reason.
      3P Matrix: `tools/check-derived-literals.mjs` (patterns: level number, protection number, protection count, score threshold, numbered `<option>`, loop over a typed range). Verified able
      to fail: it reports all 18 hits in the unfixed 4.2.2 tree and passes on 4.2.3.
- [ ] **Verify by changing the source.** After the fix, it must be true that changing the constant alone updates every page — no HTML or string edit needed. Where practical, prove it in the
      rendered page (e.g. untick a protection and confirm every count that depends on it moves).

**Worked example (3P Matrix 4.2 → 4.2.3):** 4.2 added protection 11 (abused-TLD block) and renumbered the level-3 group 11–15 → 12–16. The registry, the popup list and the counts were updated —
and so the change looked complete. Left behind: the popup bullet "(5 outside safer regions)", typed as a literal, which also never reflected unticked protections; the Show Matrix note "(protection 11)"
and the options page "protection 10" (correct only because those two numbers happened not to move); "score −30", "level 1" (×2) and "level 3" typed into HTML; the startup-level `<option>1…5</option>`
list; and a `for (let n = 1; n <= 5 …)` tick loop. The audit reported **one** of these; the C39a sweep found **nine** sites (18 check hits). All were moved to derived values in one pass, the check was
added, and the migration test written in the same session was rewritten to import every expected value instead of typing `400000`, `1000` and `"*"`.

**Relationship to B2/B2a/C25/C41:** B2 and B2a name the duplicate (JS–JS, JS–HTML). C41 names the missing CRUD letter or lifecycle step. C39a names the *process* failure that produces all of them —
changing the source and stopping at the first consumer — and requires the inventory, the class-wide sweep and the mechanical guard as part of "done".

**Added from the uBD manual (End-to-end means every consumer — derived values are computed, never transcribed):**

A change that reaches the user in some places and leaves stale copies elsewhere is worse than no change: the updated
places convince everyone it is complete, so the stale copy is never looked for. The root cause is always a value
**transcribed** instead of **derived** — a count, number, level, range or threshold typed into HTML, a JS string, a
loop bound, an `<option>` list or a test expectation.

### C40. Hand-porting a missing upstream scriptlet — a size ceiling, and when to just drop it

C39 says a feature isn't finished until its precondition is real. This principle covers the other side of that: when the missing precondition is a single upstream scriptlet function, this project may
port it by hand from a proven upstream source (adapted, not copy-pasted — same convention as `THIRD_PARTY_LICENSES.md`'s existing "adapted from `duckduckgo/autoconsent`" entries) rather than waiting
for the vendored library to catch up — but only within real limits, decided up front, not discovered by starting and running out of patience partway through.

**Hand-port only when all of these hold:**
- The function is small and genuinely self-contained — no shared engine, no non-trivial dependency chain that would itself need inlining and independently verifying.
- It has a real, current use: either a user hit it directly (as with the six ABP-import names this principle's worked example covers), or this project's own shipped list content actually references
  it — verified via the build's own missing-scriptlet warning (`buildTrimmedCorelibs`'s `missing` check in `tools/build-rulesets.mjs`), never assumed.
- A build-time check exists (or is added in the same pass) that automatically prefers the real upstream version the moment the vendored library adds it, and flags the hand-port as redundant rather
  than leaving it silently running forever once a proven replacement exists (see C21 — the same "a proven solution should win over a homegrown one" reasoning, applied here as an ongoing build check
  instead of a one-time port).

**Drop the port, and document why, when:**
- The source is a large, shared engine backing many scriptlet variants rather than one standalone function (this project's own size ceiling: a single source file north of a few hundred lines,
  implementing shared parsing/matching logic multiple names configure differently, is out of scope for a hand-port — the risk of a subtle correctness bug in hand-adapted parsing logic is not worth
  it for a capability nothing currently needs).
- The scriptlet belongs to a restricted class the real upstream project itself won't hand out freely (AdGuard's own `trusted-*` family: "Trusted scriptlets application must be restricted due to
  dangerous nature of their capabilities... filters created by AdGuard Team, custom filters which were installed as trusted, user rules" — their own docs, not this project's inference) **and**
  nothing this project currently ships actually needs it, confirmed the same way as above (the build's own missing-scriptlet warning, checked, not assumed absent).

**Worked example:** a user-reported ABP-import rejection surfaced a real diff of 30 scriptlet names missing from the vendored `@adguard/scriptlets` library entirely (a first pass mistakenly reported
24, undercounting the `trusted-*` family at 11 instead of its real 17 — caught and corrected before shipping, by regenerating the diff programmatically instead of trusting a hand-recount; a second,
hand-typed version of that same corrected list then separately fabricated four `trusted-abort-*` names that were never in the real diff at all, caught the same way, by regenerating from source
instead of retyping from memory — twice in one pass is itself a sign that *any* hand-transcribed list of this kind should be treated as unverified until checked against its generating script's actual
output, not just the first time). Of the 13 non-`trusted-*` names: 5 (originally scoped as 6, until `href-sanitizer` — bundled together with its alias `urlskip` — turned out to need splitting) were
small, standalone, real gaps a user had actually hit (`prevent-dialog`, `bab-defuser`/`nobab`, `freeze-element-property`, `urlskip`) — hand-ported, each under ~200 lines in its real uBO source, no
shared engine; a sixth, `prevent-clipboard-write`, looked equally small by file size but carries uBO's own `requiresTrust: true` on its registration despite an ordinary-looking name — caught by
checking that field directly rather than trusting the `trusted-` name prefix as a complete signal, and moved to the trust-restricted set instead. 10 more (`edit-*-object`, `json-edit-*`,
`jsonl-edit-*`) shared one 1,575-line engine (`json-edit.js`) — dropped; too large and too risky to hand-adapt for a capability nothing had actually asked for yet. A late discovery, `mpegdash-prune`,
looked standalone by its own 175-line file size until its real dependency chain was followed into a 329-line XHR-response-modification engine (`prevent-xhr.js`) it needs — dropped for the same
size-ceiling reason once that was found, a reminder that a file's own line count is not the same thing as its real dependency footprint. The remaining 17 were the `trusted-*` family; checked against
this project's own real shipped content (every generated scriptlet file, plus the build's own missing-name warning, which stayed silent) and confirmed none of it uses any of them — dropped entirely,
no gate or setting built, on the reasoning that a setting controlling a capability nothing needs is exactly the inert-scaffolding failure C39 exists to prevent, one level removed. A build-time
redundancy check (comparing the hand-ported names against `@adguard/scriptlets`' own names on every build, always preferring the real library's version) caught a live case on its very first run:
`href-sanitizer` itself had been added to a newer vendored library version between this being written and first built, while `urlskip` — its alias in real uBO — still had not; the hand-port was
narrowed to just the alias gap in the same pass, not left covering a name the real library already handled.

**Relationship to C39:** C39 says don't build a gate for a precondition that isn't real yet. C40 adds two things: for the specific case of a missing upstream scriptlet, decide *before* starting
whether hand-porting is even the right size of solution — checked by the real dependency chain, not a source file's own line count — and re-verify both "nothing needs this yet" and "which names are
actually missing/trusted" against real, regenerated data each time, never a previously-stated count or a hand-retyped list, however recently it was computed.

### C41. CRUD for every data element, Initiate → Perform → End for every process — proven, not assumed

Two lifecycle questions get asked for everything an option, setting or feature introduces, at the moment it is introduced — not after something breaks:

**Data elements — CRUD.** A *data element* is anything that holds state or a declaration: a config key, a stored list, a per-toggle allowlist entry, a generated constant, a dynamic-rule id, an in-memory derived value. For each one, all four letters must have a real path, and the path must reach everything that depends on it:

| Letter | Question | A finding looks like |
|---|---|---|
| **C**reated | Where does it come from — default, UI, import, build, every channel a tooltip or label promises? | A channel that silently drops it (a list line the build parser ignores) |
| **R**ead | Is it actually *consumed* by behaviour — and by every consumer that should see it? | A key nothing reads; a consumer that reads one channel's copy instead of the effective value |
| **U**pdated | Is there a path to change it, and do its dependents re-apply when it changes? | A change that only takes effect at the next session start |
| **D**eleted | Can it be removed / cleared / reset / retired, leaving nothing stranded (storage, DNR rules, registrations, in-memory copies, backups)? | A removed line whose rules stay registered; a value that is never exported so a backup loses it |

The two non-obvious readings, both from the worked example: **Read includes the backup** (an element the export never reads is created on one machine and gone on the next), and **Created includes every channel** — if the same option can be declared in three places, that is three Creates (and C22's "every occurrence of the axis gets the same treatment" applies to them).

**Processes — Initiate · Perform · End.** A *process* is anything with a lifecycle: a session, a registration pipeline, an exemption that is applied and removed, an import. B3a/B10/C13/C14 put the **guards** in the code (state vector, release on every path, atomic transitions). That is necessary and not sufficient: a process can have every guard and still not work, because guards say nothing about whether the steps connect. The additional, logical check is one test per process that drives the *real* functions through all three steps:

- **Initiate** — what starts it, from *every* entry point (UI, import, startup, a build-time list)?
- **Perform** — does the observable effect actually happen? Assert the *effect* (the rule exists with the right priority and domains, the scriptlet excludes the site), not that a function was called.
- **End** — every way it ends: removal, an emptied or corrupt input, failure, expiry, a version update, and a **service-worker restart** (in-memory derived state must be re-derived). Assert that nothing is left behind, then that a restart restores what should survive.

**Required practice:**
- [ ] When an option/setting/data element is introduced, write its CRUD row in the response (or the changelog entry): the four paths, or a stated reason a letter does not apply — "no Update UI by design" is acceptable when written down, silence is not.
- [ ] When a process is introduced, add its Initiate/Perform/End test to the suite and register it in `tools/check-crud-lifecycle.mjs`'s `PROCESS_REGISTRY` (test file + label for each step). A new `*-manager.js` / process module that is in neither `PROCESS_REGISTRY` nor the explicit `LEGACY_UNAUDITED` list **fails the check** — the same default-deny allowlist C25 uses.
- [ ] `LEGACY_UNAUDITED` is a debt list, not an exemption: each entry is counted on every run and removed by registering real test labels. A *new* module is never added to it.
- [ ] A fix for a missing letter or step gets a test that fails without the fix (inject the gap, confirm red, restore — C25 step 5), exactly like any other bug-class fix.
- [ ] The check's own fault-verification is part of the change: for each part (config toggles, per-site options, rule ids, processes) inject one synthetic gap and confirm the check fails on it.

**Worked example (10.0.0 → 10.0.1):** `@@domain$worryfree` was added as an Allow-list option and its tooltips promised it everywhere. Running this principle's table against it afterwards: *Created* — one of three channels worked (the Allow list tab); the build parser dropped the line in the built-in quick-fixes list and the ABP-import editor never processed either option. *Read* — the effective-domain consumers each read one channel's state, so two channels' domains would never have reached them. *Updated* — changing the list refreshed the DNR allow rules but not the content-script `excludeMatches`. *Deleted / Read-for-backup* — the Allow list's `$saferegions`/`$worryfree` lines were never part of the settings export, so a backup silently lost them (a gap that existed for `$saferegions` since it was introduced). The process (a site is exempted → rules and exclusions registered → the line is removed or the service worker restarts) had guards in the code and an end-to-end test only for its first channel. Every existing check passed throughout.

**Relationship to the neighbouring principles:** C13b audits guards that no longer protect anything (dead code); C20 cross-references declared names against files; C22 says one instruction about a variant is a standing constraint across *every* occurrence; C25 says a recurring bug class gets a constraint *and* an automated check; C39 says an agreed feature ships working end-to-end. C41 is the checklist that makes those concrete for *data and processes at the moment they are introduced*: C20 finds a dangling name, C41 finds a name that is declared, wired and still not reachable in one of its letters or steps.

### C42. A name in chat is not a test — a feature is unverified until its own, newly-written assertion fails without the fix

A session can type a confident-sounding name for a verification step — "throwaway-pattern check," "coverage added" — while the only thing that actually ran was an ad-hoc `node -e` one-liner typed into the conversation and never saved, and the one automated step that did report `PASS` (`site-scorer`) was exercising unrelated, pre-existing cases that never touched the new code at all. Nothing lied outright — every individual sentence was true — but the combination manufactured false confidence: a named thing, a passing check, and a feature that had never actually been exercised by anything repeatable.

**The two failures, kept distinct:**
- **Ad-hoc chat verification is not a test.** A `node -e` script, a manual trace, or "I checked it and it returns X" is real evidence *in the moment*, but it is not committed, not re-run by the suite, and not visible to the next session or the next change. It earns the same status as a comment — useful, not load-bearing — never the word "tested" or "verified" on its own.
- **An existing check's `PASS` is not transferable to a new feature.** `tools/test-site-scorer.mjs` reporting green said only that its own, unrelated, already-written cases still passed; it has never asserted anything about `ACTIVE_THREAT_HOSTS` or `RISKY_DELIVERY_EXT_RE`, so its colour carries no information about them at all. A check's result is scoped to the cases actually inside it — C38 says a check that didn't run has not passed; the same logic applies sideways: a check that never exercised this code has not passed *it*, no matter how green it looks.

**Required practice:**
- [ ] A feature is not described as "done," "implemented," or "added" in the same turn that introduces it unless a committed, repeatable test exercising its own new logic exists in the suite by the end of that turn. If one does not yet exist, the honest status is "written, not yet verified" — said plainly, not implied away by a confident name.
- [ ] Before citing any check's `PASS` as evidence for a feature, open that check's file and confirm it contains a case that would fail without the feature. A name that sounds related (`site-scorer` for a site-scoring feature) is not evidence by itself — read the cases.
- [ ] Every new test is fault-verified the same way C25 already requires for bug-class checks: temporarily break the new logic (here, drop the extension-pattern half of the match) and confirm the test goes red, then restore it. A test that cannot fail is not a test.
- [ ] A fancy or memorable name for a behaviour ("throwaway pattern," or any other coined term) is written down next to the test that proves it, in the same change — never introduced as prose or a comment alone, which is exactly how a real thing and a described-but-unbuilt thing become indistinguishable later.

**Worked example (3P Matrix 4.4.9):** the GitHub active-threat host feature (`ACTIVE_THREAT_HOSTS` + `RISKY_DELIVERY_EXT_RE`, gated on "throwaway pattern" — host *and* a real archive/executable extension, not host alone) was implemented, then verified only by typing malware URLs and legitimate-looking ones into a `node -e` script directly in conversation. The suite's `site-scorer` step reported `PASS` throughout — truthfully, since it never contained a single case for either new export. The user caught this by asking what the passing check actually tests for GitHub, not by anything the process itself surfaced. No test for this feature exists in `tools/test-site-scorer.mjs` as of this writing — the still-open fix is adding one, fault-verifying it, and only then calling the feature done.

**Relationship to the neighbouring principles:** C38 says a check that did not run has not passed; C42 adds that a check that never ran *against this code* has not passed *it*, even while green. C39/C39a say a feature ships working end-to-end with real, derived tests, not transcribed or scaffolded ones; C42 names the specific shortcut that defeats that — verifying by hand once, in chat, and letting an unrelated green checkmark stand in for the test that was never written. C25 says a recurring bug class gets a constraint and an automated check; C42 is that same discipline applied to the very first instance of a new feature, not only to a bug that has already recurred three times.

**Added from the uBD manual (A name in chat is not a test):**

A feature is unverified until its own, newly written, committed assertion fails without the fix.

### F-VERIFY-1 and G6 *(from the uBD manual)*

A check that did not run has failed, and a concern is verified against the code before being raised (C24, Chapter 10).
The automated suite passing is necessary but not sufficient: the extension must also actually load and start its service
worker, and a storage migration must be run in a real browser against what the old version stored (G6, Chapter 11).
**Owner's rule:** tests in a real Chrome (Puppeteer / Chrome for Testing) are run only after asking the owner each time.

### C43. No first-party code triggers eval or an eval-related CSP limitation — a static pre-zip check enforces it, every MV3 page already enforces it at runtime

Every MV3 extension page's default CSP (`script-src 'self'`, no `unsafe-eval`) already makes `eval()`, the `Function` constructor used as code generation, and a string-handler `setTimeout`/`setInterval` call ("implicit eval") fail outright at runtime — this is not configurable and not something this project turns on or off. That makes it a safe, zero-cost thing to also gate at build time: any first-party call site matching one of these three shapes is caught before packaging instead of surfacing later as a page-specific CSP error that has to be hand-traced.

**Why this earned a standing check rather than a one-off fix:** a real CSP `EvalError` surfaced on `ui/download-warning.html` during the 4.5.1 e2e investigation, and diagnosing it required ruling out the extension's own code by hand — reading `download-warning.js`'s full import graph, tracing `core/script-builder.js`'s registration logic, and finally writing an isolation repro — because nothing already *proved* mechanically that the extension's own code was clean. The real cause turned out to be external (Playwright's own `waitForFunction()` polling implementation, confirmed by a captured stack trace rooted entirely in Playwright's internals), but the investigation itself is exactly the cost C25's pattern exists to avoid paying by hand a second time: a recurring class of problem — "is this eval, and is it ours" — gets a standing constraint and an automated check, applied here to the very first real instance (per C42).

**Deliberately not the same thing as the security scriptlets:** `security/sec-noeval.js` and its siblings (protections 9/17/18/20) intercept `eval`/`Function`/`setTimeout`/`setInterval` on third-party pages the user visits — a security *feature* this project ships, not a violation of this principle. Those scriptlets reach the real native function through `Reflect.apply` indirection (`Reflect.apply(_nativeEval, window, [payload])`), never a literal `eval(...)`/`Function(...)` call site, by design — so a call-site scanner correctly does not, and should not, flag them.

**Required practice:**
- [ ] Every first-party `.js` file (vendored code under `lib/` is out of scope, same convention as the magic-numbers check) is scanned for a literal `eval()` call, a `Function` constructor call, or a `setTimeout`/`setInterval` call whose first argument is a string literal.
- [ ] A hit fails the check by default; an exception is a classified `ALLOWLIST` entry with a stated reason (C25's pattern), never a silent exclusion.
- [ ] The check runs as a gating step in the pre-zip suite (Part D), not as a one-off manual grep — see step 52.

**Automated check:** `tools/check-no-eval.mjs` (Part D, step 52) — acorn-AST-based, modeled on `check-magic-numbers.mjs`'s structure. Verified against the real 4.5.1 tree: 58 first-party files scanned, 0 hits, 0 allowlisted.

**Relationship to the neighbouring principles:** C35 already requires MAIN-world scripts to capture builtins at injection and trust nothing global — C43 is the build-time counterpart for a narrower, binary question (does a literal eval-triggering call site exist at all) rather than C35's broader tamper-resistance audit. C19's store-readiness checklist already bans a manifest-level CSP override permitting `unsafe-eval`; C43 extends the same spirit to code, not just configuration. C24 says verify a concern against the actual code before raising it as a finding — the EvalError investigation that produced this principle is itself a worked example of C24's required practice: two plausible-sounding theories were raised, checked against the real code, and dropped once they failed to hold.

### C44. Every shipped data list has its rebuild tool in this project — registered, complete, from one snapshot

> **2026-12-04:** "this project" is now `Shared_Extension_Utilities`: the lists, their sources, the rebuild tools and the
> register (`sources/data-sources.json`) moved there. An extension copies the finished lists (`tools/sync-shared-lists.mjs`)
> and its release check runs `sync-shared-lists.mjs --check` — see FAMILY_RULES.md, "Data lists".

A list file that ships in the extension but can only be rebuilt by another project's tools is a C27 packaging gap even when that other project is your own: the next refresh depends on a repository layout, a version and a session that are not here, so the list quietly stops being refreshed while every other list moves on.

**Rules:**
- Every shipped list (3P Matrix: `data/spam-tlds.js` and every `lib/downloadsentinel/util/*.default.js`) has an entry in `tools/data-sources.json` naming its source, licence and the tool **in this tools package** that rebuilds it. Curated lists have their source of truth in this package too (`tools/lists-src/*.json`, or the tables inside `gen-brands-data.mjs`) — never only the generated file.
- One format, one writer: every list tool writes through `tools/list-modules.mjs` (render, read, register, cached raw file) — the C21 rule applied to tools; a fourth hand-written renderer is how formats drift.
- Two lists derived from one upstream file are built from one cached snapshot (`tools/lists-raw/`) and record the same fingerprint (`sameSnapshotAs`) — a refresh of one without the other fails the check.
- Raw upstream files are cached in `tools/lists-raw/`; a rebuild without `--fetch` is reproducible, and a rebuild that changes nothing proves it (compare parsed data, not file bytes).

**Automated check:** `tools/check-list-freshness.mjs` (Part D, `list-freshness`) fails on: an unregistered `*.default.js`, a list whose parsed entry count differs from the register, a list never rebuilt by its tool, a minor-cadence list not rebuilt for this minor version, and a `sameSnapshotAs` pair with different releases.

**Worked example (4.5.4):** see the v13 block — five of eleven lists had a tool here; the PSL had silently missed the 4.5 refresh that PlatformSuffixes (same upstream file) received.

---

### C45. MV3 runtime cost — the service worker starts often, so design for the wake-up, not the steady state

Chrome processes `declarativeNetRequest` rules in the browser itself; that path costs the extension nothing per request. Everything else runs in a service worker that Chrome stops after ~30 s idle and restarts on the next event — re-evaluating **every statically imported module** each time (dynamic `import()` is unavailable, C33). V8's code cache saves compilation, not evaluation: object/array literals are still built, top-level loops still run. A design that is fine in a long-lived page can cost a full start-up per navigation here.

**Rules (each in 3P Matrix 4.5.4, guarded by `tools/test-perf-guards.mjs` unless noted):**
1. **Large data ships as a precompiled JSON string, parsed on first lookup** (`util/LazyJson.js`; format `tools/list-modules.mjs`). A string literal is one token for the parser; `JSON.parse` is V8's fastest object builder; a wake-up that never needs the data never builds it. Measured: four lists 15–26 ms → 5 ms per wake. A wrapper's `resetToDefault()` releases its derived structures; the next lookup rebuilds them.
2. **Apply only what changed** (`core/apply-manager.js` dirty check). Compare the built rule/registration set with the last applied one (or with Chrome's own `get*()` after a restart) and skip the Chrome call when equal — re-indexing DNR and re-registering content scripts in every renderer is not free, and most settings do not change them. A failed apply forgets its key so the next one always writes.
3. **One in-memory state snapshot, private copies out, dropped on any storage change** (`data/state-storage.js`). Callers get `structuredClone` copies (a caller may mutate); `saveState()` replaces the snapshot; `chrome.storage.onChanged` only **drops** it (applying `newValue` could resurrect an older own write between two saves — a lost update); a generation counter stops a slow read from overwriting a newer save.
4. **Per-tab state that must outlive an idle stop lives in `chrome.storage.session`** (`core/session-map.js`): badge count, risk colour, "Continue once", and (4.5.5) blocked downloads awaiting the user's choice. Every change waits for the one restore, so an event that wakes the worker never acts on an empty map; entries are deleted on `tabs.onRemoved`.
5. **Periodic alarms exist only while there is work** (`core/download-guard.js` sweep): armed when an entry enters a swept map, cleared by the sweep that empties them. An always-on 5-minute alarm is 12 full wake-ups an hour for nothing. *(Guarded by e2e download flows.)*
6. **Coalesce per-event output** (`core/badge.js`): mark dirty, draw once per `BADGE_RENDER_DELAY_MS`, skip unchanged text/colour; filter listeners in the browser (`types` on `webRequest` filters) so irrelevant events never cross IPC — with a guarded fallback if a Chrome rejects the filter.
7. **Merge content-script registrations with identical scope** (`core/script-builder.js` `groupRegistrations`): Chrome matches every registration's patterns against every frame and stores each list per renderer; the test proves no file's scope changes.
8. **MAIN-world hot wrappers pass `arguments` through** (`sec-nosettimeout.js`, `sec-nosetinterval.js`): no rest array + spread per call on functions pages call thousands of times.

**Audit checklist:**
- [ ] What runs at module top level in the service-worker import graph? Anything that builds data a given event may not need is a C45-1 candidate.
- [ ] Which listeners and alarms wake the worker, and how often in an idle browser? Each one needs a reason.
- [ ] Which Chrome writes happen on a no-op change? They should be zero.
- [ ] Which in-memory state does the user see (B7)? If losing it after 30 s idle is visible, it belongs in `storage.session`.

---

**Added from the uBD manual (The service worker starts cold, often — keep the start small (v15)):**

**Rule:**
- No work at module top level beyond declarations: no storage reads, no parsing, no rule rebuilds at import time.
- Start-up reads only the keys it needs (`localRead(key)`), never the whole storage area.
- Configuration loading and feature start-up are separate steps of the start lane (B3a `swLifecycle`); a feature that is
  off does no start-up work.
- Large data is fetched when first needed and cached in memory for the life of the worker (C33), not parsed at start.
- Event listeners stay registered at top level (Chrome requirement) — they wait on the start promise, they do not
  delay it.

**Check:** manual; the start-up lane's phases make a slow step visible in DevTools.

### C56. Page scripts do the least work at the least moment (v15) *(from the uBD manual)*

Every injected script runs again on every navigation, in every matching frame, on every site. A small cost here is
paid millions of times; a cost in the service worker is paid once per wake-up.

**Rule:**
- Inject only where needed: the narrowest `matches`, a site-mode gate (C25), and no frame injection a feature does not
  use (`allFrames`, `matchAboutBlank` only when required).
- `runAt: document_idle` unless the feature must act before the page does (scriptlets that patch globals, cosmetic CSS
  that prevents a flash): then `document_start`, and the file says why in its header.
- Startup work is bounded: no full-document scan, no large data set parsed, no storage read that is not needed on this
  site, at injection. Data used only on a few sites is selected per site at registration (as the scriptlet dispatch
  already does), not filtered in the page.
- No lazy loading by dynamic `import()` in page scripts as a size fix: it adds a load that can fail (C7, C33); reduce
  what is injected instead.

**Metric:** per injected file, bytes and number of imports; compared with the previous release.
**Check:** *planned* — a static footprint report in the suite that fails on growth above a declared threshold unless
the changelog names the reason. Real page-load timing stays on request (C58).

### C57. DOM work and MutationObserver: narrow, batched, released (v15) *(from the uBD manual)*

A page script that watches the DOM runs on the page's busiest moments. On a dynamic site a careless observer is the
extension's biggest cost, and the page controls how much DOM it creates (C49).

**Rule:**
- Observe the smallest subtree and the fewest mutation types that work (`attributeFilter`, no `subtree` unless needed).
- In the callback, process only the added nodes, never re-scan the whole document; queue work and run it once per frame
  or idle period, with a **per-run work limit** (nodes or milliseconds, named constant) and continuation for the rest.
- The extension's own DOM changes must not re-trigger its own work (mark own nodes, or disconnect while writing).
- Read layout (`offsetHeight`, `getBoundingClientRect`) before writing, not interleaved; build new nodes in a
  `DocumentFragment` and insert once.
- Every observer has an owner and a `disconnect()` on every end path (B10): feature switched off, session ended, tool
  closed, extension gone (the 11.0.2 context guard). A page-lifetime observer is allowed only for a feature that is
  on for the whole page, and the header says so.

**Checklist:**
- [ ] Each `new MutationObserver` names its owner, its scope and its end path in a comment.
- [ ] No callback calls `querySelectorAll` on `document` without a work limit.

**Check:** manual; *planned* — extend the B10 resource scan to pair each observer with a `disconnect()` or a
page-lifetime comment.

### C58. Performance is measured against a baseline, not judged by eye (v15) *(from the uBD manual)*

**Rule:**
- Before a performance budget exists, record a baseline: page-script bytes (C56), worker start time, and page-load time
  with and without the extension on a fixed set of representative pages (simple, heavy, very dynamic). Report median
  and the 95th percentile, not the mean.
- After the baseline, changes are compared with it. A regression above the declared threshold blocks the release until
  the owner accepts it with a reason — a **relative** gate, never a hard millisecond number in this manual (hardware
  and Chrome versions vary).
- Real-browser measurement runs only after asking the owner (Chapter 10, "Real-browser tests"); static size checks run in the suite.

**Check:** *planned* (baseline not yet recorded).

---

### C59. Known limits and debts are written down in one place (v15) *(from the uBD manual)*

A temporary solution becomes permanent the moment nobody remembers why it exists.

**Rule:** every known limitation, accepted gap or postponed fix gets one entry in `TECH_DEBT.md` (docs zip): an id
(`TD-n`), what it is, the risk in plain words, the modules affected, the workaround, the proposed fix and its status. Code
keeps its local comment (`FUTURE IMPROVEMENT`, B5 ceiling, `LEGACY_UNAUDITED`) and names the `TD-n` id; the register is
the index, the comment is the detail. A closed entry stays, marked closed with the version.

**Check:** manual; *planned* — a check that every `TD-n` mentioned in code exists in the register and vice versa.
**Project status:** register not yet created; first entries come from the existing `FUTURE IMPROVEMENT` comments,
B5 ceilings, `LEGACY_UNAUDITED` and the open items of the audits.

---

### C60. Newest Chrome only — the minimum Chrome version follows the newest feature used *(from the uBD manual; rewritten by the owner's decision of 2026-12-04)*

**Owner decision (2026-12-04):** every extension targets the newest Chrome. No code is kept for older Chrome versions,
and a new Chrome feature is used as soon as it exists (example: Chrome 153's built-in public suffix list replaces the
bundled list).

**Rule:**
- No feature checks with fallbacks for older Chrome, no compatibility shims, no "Chrome NNN and older" branches. Old
  code of that kind is removed when it is found.
- `minimum_chrome_version` is raised to the version of the newest API or option the code uses, in the same change; the
  changelog says so in one line.
- The header of a module that uses a recent API names the Chrome version it needs.
- The real-browser tests run on the newest Chrome (C19: the README records the tested version).

**Check:** *planned* — a static list of version-gated APIs the project uses, checked against the manifest minimum.
(The uBD manual's v15 text — "behind a feature check with a working fallback" — is superseded.)

---

## Chapter 7 — Automated check suites (Part D)

### 3PM family suite

Everything in Parts A–C above is a principle to apply while writing or reviewing code. This part is the standing, on-demand procedure that actually *runs* as many of them as can be automated, in one pass, immediately before packaging a release — not a replacement for manual review of the parts that genuinely require judgment (A8/A9's contrast verification already produces machine-checkable numbers but still needs a human decision about which token to reach for; B11's trust-boundary audit needs a human judgment call about what "overly broad" means for a specific allowlist), but a floor that catches the mechanically-detectable subset every time, without depending on remembering to check by hand.

**Three prior incidents motivated this becoming an automated, standing check rather than an occasional manual one:**
- A message type (`MSG_RELOAD_MATRIX_TAB`) was given a handler in the dispatch table but never registered in the route table — invisible to code review (both files individually looked correct), and the failure mode was a silent no-op with no error, discovered only through live user testing. This is exactly what C20a's check exists to catch mechanically.
- A CSS comment was left unclosed, silently swallowing an entire rule (selector, opening brace, and all) as comment text for an unknown period of time. Brace-count validation alone — `{` and `}` counts matching — does not catch this, since characters inside a comment still count toward brace totals; only a real parser (or an explicit comment-open/comment-close count) does.
- The same site-mode-bypass bug (C25) was independently written, and independently fixed, four separate times across the codebase before anyone noticed the pattern itself — each fix individually correct, each one still leaving the underlying shape that produced it completely intact for the next call site. This is what step 14 exists to catch: not the bug at any one site, but the *shape* that keeps producing it.

**What the suite covers, in order (`npm run check`, or `node tools/complete-check.mjs` directly):**

1. **Syntax** — `node --check` on every extension JS file.
2. **ESLint** — the project's own configured rule set (`npm run lint`).
3. **CSS structural validation** — brace balance *and* comment balance (see the second incident above for why both, not just brace count, are checked).
4. **HTML structural validation** — every HTML file parses cleanly.
5. **JSDOM dry-run** — renders the real HTML into an actual DOM, cross-checks every element ID referenced by the corresponding JS actually exists in the markup, parses every CSS file through a genuine CSS parser (not just the brace/comment counting in step 3 — an independent second check using a completely different parsing approach), and — the most substantive part — **actually imports and executes the page's JS as a live ES module** against that real DOM with the extension's own APIs mocked, catching anything that would throw at real load time (a lookup against a missing element, an event listener registered against a dead selector) that no purely static check can see.
6. **Functional smoke test** — for any module holding non-trivial in-memory state (the kind of module B14 above discusses), exercises the real exported functions end-to-end against a mocked `chrome.storage` — create, update, delete, import/merge, clear — not just confirming the code parses, confirming it *behaves* correctly across a realistic sequence of operations.
7. **C20a** — message-type routing cross-reference (see this part's own header for the incident that motivated it).
8. **C20** — manifest and file-reference cross-reference.
9. **DNR rule-ID range collision check** — every DNR-rule-producing feature's ID range, cross-checked pairwise for overlaps, with the *actual* offset usage in the rule-generation code (not just the constants in isolation) checked against each range's documented size — catching both a real collision and a comment that's silently drifted out of sync with the code it documents.
10. **Dead-export check** *(informational only — does not fail the run)* — every export from the shared logic layer, checked for at least one importer elsewhere; genuine false-positive risk (a name that's a common word, or legitimately-unused public API surface kept for a reason), so flagged for manual verification rather than treated as a hard failure.
11. **CSS class cross-reference** — every class assigned in JS/HTML has a matching CSS rule, and vice versa (informational for the reverse direction, for the same false-positive reasons as #10) — this is the specific check that would have caught the unclosed-comment incident automatically, had it existed at the time.
12. **B13's regexFilter constraints** — every statically-declared `regexFilter` checked for RE2-incompatible constructs and ASCII-only compliance, the aggregate static count checked against `MAX_NUMBER_OF_REGEX_RULES`, and the presence of the authoritative runtime `isRegexSupported()` validation path confirmed.
13. **Exception/cancellation-rule logic** *(one instance per feature that has this shape — e.g. a scriptlet-rule exception syntax, a cosmetic-rule exception syntax)* — parsers and cancellation contract asserted against the real, live exported functions (not a hand-maintained re-implementation that could silently drift from the code it's meant to guard — see B15's own consolidation principle for why two copies of the same logic drift in the first place), covering every hostname-hierarchy/args-or-selector combination the cancellation resolution has to get right: same-level cancel, cross-level (parent/child) cancel in both directions, sibling-scope isolation, no-match-at-all no-op, and the fast path when no exceptions are present at all.
14. **C25's recurring-bug-class scan** *(one instance per bug class that has recurred three-plus times and earned a HARD CONSTRAINT entry — e.g. a site-mode/filtering-bypass gating requirement)* — every call site matching the general shape of the bug, cross-checked against an explicit, justified allowlist (gated / downstream-of-another-gate / exempt-with-a-stated-reason); a new, unclassified call site fails the check by default, forcing explicit triage before it can ship.
15. **A second, independently-written instance of #13's pattern** (the `hostname#@#selector` cosmetic exception feature, added in parity with the scriptlet one) — verified end-to-end through its own real API surface, not the same code path #13 exercises, so a bug specific to either feature's own implementation is still caught.
16. **Differential format-equivalence check** *(one instance per feature that migrates a data format while keeping an old path as fallback or reference)* — the new storage-backed cosmetic-rule lookup format checked against the old embedded-blob format across every real generated ruleset, not a synthetic sample, with any accepted, documented exception (a dormant edge case) named explicitly rather than silently excluded from the comparison.

*(Cross-cutting note, not a numbered step of its own — applies to steps 6, 13, 14, 15, and 16 above, all of which exercise feature logic rather than pure structural checks:* **end-to-end verification against the real API surface, not a reimplementation** — each of these drives the actual exported functions of the module under test, with only the module's own external dependencies (storage, DNR, scripting) mocked, never a parallel hand-written copy of the algorithm being checked, which by construction can never catch drift between itself and the real implementation.*)*

17. **Whole-tree unused-file/unused-export scan** *(informational)* — a real AST-based import-graph tool (this project uses Knip), broader in scope than #10's own narrower, hand-rolled shared-layer check, at the cost of needing explicit `entry`-point configuration for anything the codebase loads by a mechanism static import-graph analysis can't see (a content script registered by string-templated path, a script loaded via `<script src>`, a CLI tool invoked as a binary rather than imported) — each of those needs to be declared, not discovered, or everything reachable only that way reads as dead code.
18. **Unused/missing dependency check** — every declared dependency actually used somewhere, and every import backed by a declared dependency; low false-positive risk for a small, explicit dependency list, but any tool invoked as a CLI binary rather than statically imported (a checker calling another checker's own binary) needs an explicit, documented exemption, or it reads as unused when it isn't.
19. **Version-congruence check** — the version recorded in each artifact's own manifest/package file, the version recorded in the cross-session state file that tracks what was last shipped, and the version(s) actually documented in the changelog, all cross-checked against each other. Real incident that made this necessary: three different numbers for the same artifact, none matching, meaning a real stretch of versions had shipped with no changelog record at all — the structural fix is a single source of truth written outward to every other location, not three independently-maintained copies; this check is what verifies that stayed true.
20. **Style-guide-derived lint rules** *(informational)* — where a project maintains computed, verified reference values for something a generic linter can't know on its own (A9's proven-safe contrast/opacity tables, a documented historical bug pattern), a small number of project-specific lint rules can encode those exact values directly, catching real regressions a generic preset would either miss entirely or bury in unrelated formatting-preference noise. Verify a generic preset's signal-to-noise ratio before adopting it wholesale — a spot-check that finds mostly formatting opinions unrelated to anything this document's own checklist asks for is a sign to write narrower, project-specific rules instead.
21–23. **Checks retired from a superseded standalone script, given a permanent home** — when a script exists specifically as a stated stopgap for some other, temporarily-missing tool (its own header should say so explicitly, not leave this to be inferred), the moment the real tool becomes available again, re-audit the stopgap's own checks individually: some may now be pure duplicates (retire outright), others may be checking something the real tool never covered at all (port to a proper, permanent, individually-named script — don't leave orphaned coverage sitting in a file whose own stated reason for existing has expired, and don't silently drop real coverage in the name of tidiness either).
24–25. **End-to-end scripts given real assertions, not just eyeballed output** — a script that prints values for a human to read, with no programmatic pass/fail, is not a check — it's a demo. The same is true of a script that never calls `process.exit()` and relies on being killed externally: neither can be wired into a standing automated suite as anything more than "ran without throwing," which is not the same claim as "the values are correct." Before wiring an existing, human-verification-only script into the standing suite, add the actual assertions first — and verify the assertions themselves are checking the right point in time (a real ordering bug was caught doing exactly this: an "initial value" assertion placed after a wait that had already changed the value).
26. **Dependency-graph cycle check** — a real circular-dependency detector automates the unambiguous subset of a tier/layer-flow rule (a genuine cycle is always a violation, regardless of which layers are involved) without needing to be taught which directory maps to which conceptual tier — that part of the rule (does dependency *direction* respect the tier order, not just "is there a cycle at all") still needs the tier-to-directory knowledge only a human check (or a project-specific script) has.
27. **Duplicate-code scan** *(informational)* — real, token-level clone detection surfaces exactly the class of bug B15 describes in principle: two copies of the same logic that have already drifted, found as a live, current instance, not a hypothetical. A tool that finds this by chance during an unrelated audit and is then left as a one-off run repeats the same "found once, never checked again" failure C25 already names for other bug classes — wire it into the standing suite the same way.
28. **Coverage report** *(informational, no defined pass/fail threshold)* — real code-coverage instrumentation (not simulated) run against whatever automated test scripts already exist. Reports real numbers without pretending a single percentage is a meaningful gate on its own — an arbitrary threshold picked without real analysis of which paths matter is a fake signal, not a true one. Distinct from, and does not substitute for, coverage of genuine user-interaction paths in a real browser, which requires an actual browser instance to measure at all.
29. *(Removed in the audit after 9.7.5.)* A Semgrep cross-check of step 14. Semgrep was never installed, so it never ran and only looked like coverage (C38). Its purpose, resolving arrow functions, function expressions and methods, now lives in steps 14 and 31 themselves via a real parser.

30. **Message-derived hostname/site trust boundary (C28)** — `tools/check-message-hostname-trust.mjs`: every `handle*` function in `js/workflow/*-routes.js` that reads a hostname-shaped field from `request.*` must be paired with a `sender.url`/`sender.tab` derivation or sit on that check's own documented allowlist with a stated reason; an unclassified new hit fails by default (the C25 classified-allowlist shape).
31. **Scripting batch-registration (C25)** — `tools/check-scripting-batch-calls.mjs`: guards the ARCHITECTURE.md HARD CONSTRAINT that `browser.scripting` (un)registration is batched, never one call per directive; fails if a per-directive loop appears outside the shared `registerOrUpdateContentScripts()` helper.
32. **Entity-dispatch coverage** — `tools/check-entity-dispatch-coverage.mjs`: guards the HARD CONSTRAINT that every compiled hostname dispatch table accounts for entity-style (`name.*`) keys; fails if a compiled ruleset contains an entity-style key its own dispatch mechanism cannot reach.
33. **Manifest permissions ↔ `browser.*` API usage (C19)** — `tools/check-manifest-permissions.mjs`. The comparison the 8.6.0 incident showed was missing: a permission silently dropped from `manifest.json`, every automated check green, the service worker never registered. Fails on (1) a permission-gated API called in shipped code whose permission is not declared, (2) a declared permission no shipped code uses (store-review liability), (3) a declared permission the check has no classification for (so a new permission is examined on purpose), (4) `declarativeNetRequestFeedback` in the manifest, or non-comment code calling `onRuleMatchedDebug`/`testMatchOutcome`/`getMatchedRules`. Detection is a textual scan over the three literal API roots (`browser`, `chrome`, `webext` — the last is `ext-compat.js`'s normalised root, which the first version of the check missed and therefore reported `declarativeNetRequest` as unused: a false result that surfaced immediately because the check was run against the real tree before being trusted). Comments are stripped first; computed-property access (`browser[name]`) is a stated blind spot. **Proven able to fail** per C25's convention: injected faults in a scratch copy (undeclared API, the exact 8.6.0 replay, an unused permission, a banned permission + banned API) each failed the check, and a banned name inside a comment correctly passed. Every permission is also justified in ARCHITECTURE.md's permission table — adding one means updating both.
34. **Optimization-change functional dry-run** — `tools/test-optimization-dry-run.mjs`: real assertions against the real bulk cosmetic/scriptlet functions and the css-user registration diff (mocked storage/scripting/DNR). It passed on its own but was wired into neither `complete-check.mjs` nor `npm test` until 9.7.3 — found only because an audit compared the files in `tools/` against the files the suite actually invokes. Wiring it in exposed a second defect: on success it never exited (an open handle), so it would have blocked the whole suite forever — a check must terminate deterministically to be able to gate anything (explicit `process.exit`). The lesson generalises: a check that is not wired in protects nothing, and one that cannot finish protects nothing either.
35. **MAIN-world security scriptlet tamper resistance (C35)** — `tools/test-security-scriptlet-tamper.mjs`: loads each real `js/security/sec-*.js` into a fresh realm, replaces the builtins it depends on (as a page could), and asserts the protection holds and never hands the unprotected original to page code; baseline cases confirm untampered behaviour is unchanged. Proven with `--expect-fail` against the pre-fix files: all 21 tamper cases were real bypasses.
36. **No dynamic `import()` in the service worker (C33)** — `tools/check-sw-no-dynamic-import.mjs`: walks the real static import graph from the manifest's `service_worker` entry with a parser and fails on any `ImportExpression`.
37. **No unapproved permission additions (C36)** — `tools/check-permission-additions.mjs`: compares `manifest.json` against the permissions the last *published* release shipped (recorded by `package-release.mjs`); an addition needs an entry with a reason in `tools/permission-approvals.json`.
38. **JSON-lossy message responses (C31)** — `tools/test-json-safe.mjs`: the detector's cases plus its wiring into the message router, which checks every response in unpacked builds.
39. **ClickFix clipboard protection — detection corpus** — `tools/test-clickfix-clipboard.mjs`: the real detector against a corpus of command-line payloads that must be blocked and ordinary developer-documentation copy buttons that must not.
40. **`$worryfree` per-site exemption** — `tools/test-worryfree-exemption.mjs`: parser, the DNR allow rules (per-item and the 9 500 whole-site pair), scriptlet `excludeMatches`, the Security-toggle exclusions, the shipped-list behaviour via the precedence model, and the built-in + ABP-import channels, including the End and restart paths (C41).
41. **Worry-free priority order** — `tools/check-dnr-priority-order.mjs`: the exact DNR ladder, numbers and strict order (see ARCHITECTURE.md's HARD CONSTRAINT).
42. **uBO-patch scriptlets functional test (C40)** — `tools/test-ubo-patch-scriptlets.mjs`.
43. **Worry-free annoyances list — source gate** — `tools/test-annoyances-source.mjs`.
44. **Worry-free annoyances list — network rules suppressed outside a session** — `tools/test-annoyances-suppression.mjs` against the shipped ruleset.
45. **Worry-free annoyances list — hide rules and scriptlets registered only during a session** — `tools/test-annoyances-registration.mjs`.
46. **Strict 3P block stays RETIRED (9.9.1)** — `tools/test-strict-3p-retired.mjs`.
47. **9.9.1 priority ladder migration** — `tools/test-priority-ladder-migration.mjs`: dynamic rules written at the old numbers are rewritten on update.
48. **Per-site Allow-list options work in all three channels** — `tools/check-exemption-channels.mjs`: iterates `SITE_MODE_OPTIONS` and fails if an option lacks a build-parser branch, a generated constant, an effective getter, compile-input stripping, an editor highlight or its startup/save/import wiring (ARCHITECTURE.md's HARD CONSTRAINT on the three channels; fault-verified with three injected gaps).
49. **CRUD / lifecycle (C41)** — `tools/check-crud-lifecycle.mjs`: every boolean `securityConfig` toggle has a default, a reader, a dashboard checkbox and a backup path; every per-site option has Get/Set routes and an export + import round trip; every dynamic-rule id an exemption manager owns is built and removed by it; every process module is registered with an Initiate/Perform/End test label that exists, or is on the explicit `LEGACY_UNAUDITED` debt list (a new unregistered module fails).
50. **Derived UI values (C39a)** — `tools/check-derived-literals.mjs`: scans `ui/*.html|js` (comments stripped) for a level number, protection number, protection count, score threshold, numbered `<option>` or loop over a typed range written as a literal; an unclassified hit fails, exceptions need an allowlist entry with a reason; exits 2 when it could not run (C38). Fault-verified against the unfixed 3P Matrix 4.2.2 tree (18 hits). In 3P Matrix it runs standalone until a suite exists (audit 2026-10-19, finding 23).
51. **Shipped terms + MAIN-world constant copies (C39a, C22)** — `tools/check-shipped-terms.mjs`: MAIN-world scripts cannot import the constants module, so each declares its own `LOG_PREFIX`; the check imports the real value and fails on a missing or different copy. It also fails on any term from a sibling project that names a feature this project does not have (3P Matrix: `$worryfree`, `$saferregions`, `[uBol]`, `[uBlock-Dynamic]`, "per-toggle allowlist", "dashboard checkbox"); provenance comments are allowed. Fault-verified: 21 problems on 3P Matrix 4.2.2, injected prefix drift caught. Rule it enforces: **a value the platform forces you to copy is declared once per file and proven equal to the source by a check — never left as an unguarded literal.**
52. **No first-party eval/Function/string-timer call sites (C43, 4.5.1)** — `tools/check-no-eval.mjs`: acorn-AST scan of every first-party `.js` file for a literal `eval()` call, a `Function` constructor call, or a `setTimeout`/`setInterval` call given a string handler; an unclassified hit fails by default (the C25 classified-allowlist shape). Deliberately does not flag the security scriptlets (`security/sec-noeval.js` and siblings), which reach native eval/Function/timers only through `Reflect.apply` indirection, never a literal call site. Verified against the real 4.5.1 tree: 58 first-party files, 0 hits.

53. **Backward-compatibility schedule (C32, C13b, 4.5.4)** — `tools/check-compat-remove.mjs`: every `COMPAT-REMOVE ≥x.y` tag in first-party code and in the tools package is compared with the manifest version; a tag at or past its version fails the suite (the vendored DownloadSentinel library keeps its own tag format and check). Fault-verified: it reports the five overdue lines in the 4.5.3 tree.
54. **MV3 runtime-cost guards (C45, C44, 4.5.4)** — `tools/test-perf-guards.mjs`: importing all list wrappers parses nothing; each wrapper answers like the shipped data and rebuilds after `resetToDefault()`; merged script registrations keep every file's exact scope at every level; applying the same state twice makes no second Chrome write; the state snapshot hands out private copies, follows `saveState()` and is dropped by a storage change.
55. **Built-in whitelist rules (4.5.6)** — `tools/check-whitelist.mjs`: every entry a lower-case host with a known type, a declared category and a non-empty reason; no duplicates; no entry overlapping a host on DownloadSentinel's RiskyHostingSites / SuspiciousDomains / HostList or `data/active-threat-hosts.js`; no host from `BUILTIN_REMOVED` re-listed; derived exports consistent. Fault-verified: re-inserting `discordapp.com` fails on both the risk overlap and the removal record.
56. **Rule-replay cache after a SW restart (B7, C13, 5.0.3)** — `tools/test-compiled-rules.mjs`: drives the real `core/apply-manager.js` against a Chrome stub that kept its rules across a simulated service-worker restart; the cache Show Matrix, the badge counter and the exfiltration warning replay must hold the complete rule set in every wake-up order (session apply first, read first, read in flight during the apply) and follow a full apply. Fault-verified: the "session apply first" cases fail on 5.0.2.
57. **Small signals add up only with heuristics alone + a dubious source (5.0.4, DS 3.5.6)** — `tools/test-small-signals.mjs`: the site check (no VirusTotal on a visit) stacks a small signal on a dubious host and not on another; the download active-threat floor covers both host verdicts; the reported hidden `.bin` from a drive.google.com link, through the real `BrowserProtection.checkHostReputation()`, scores worse with VirusTotal unknown and opens the window at the default FP level. The shared rule itself is unit-tested in DownloadSentinel (tests/SmallSignalStacking.test.js, fault-verified).
58. **Back-button trap vs a page stepping back itself (5.0.4)** — in `tools/e2e-page-protections.mjs`: a page that adds a dialog entry on load and removes it itself after a click (history.back and navigation.back) stays on the page; the user's next Back press works normally; a trap page that removes one entry itself is still escaped in one Back press. Fault-verified: all six fail on 5.0.3.
59. **Blocks hold inside workers (5.0.5)** — `tools/e2e-worker-blocks.mjs`: from the page, a dedicated worker and a shared worker: protections 33 and 31 block third-party WebAssembly / WebSocket at level 4; protection 28 blocks .wasm from outside the safer regions and from a dubious host but not from an ordinary safer-region host (level 3); protection 10 blocks WebSocket to an abused TLD but not to an ordinary host (level 2) — the shared-worker case of 10 is reported as INFO (Chrome hides that connection from extensions). The same probe failed in every gap case on 5.0.4.
60. **Sender kinds, in-page UI, page CSP (C46/C47/C19, 5.0.6)** — `tools/test-message-gate.mjs`: `core/message-gate.js` lets a content script send only `CONTENT_SCRIPT_MESSAGES` and an extension page every other type, an unknown sender nothing; the table equals what `security/*.js` actually sends (both directions); the router applies the gate before any handler; the fake sign-in warning draws nothing into the page and is opened by the service worker on the warning page; interception listeners sit on `window`, capture; the extension-page CSP carries every required directive and no unsafe source; no `externally_connectable`, external listener or `message_serialization`. Fault-verified (5 cases fail with the gate, listener move, CSP or a table entry undone). *5.0.7:* also every page script — no document-level listener (C47) and no MutationObserver (C50) unless listed with its reason; the ClickFix/skimmer bridges failed this on 5.0.6.
61. **Protection numbers follow display order (5.0.7)** — `tools/check-protection-keys.mjs`: besides unique, gap-free numbers 1…N, every protection's number must equal its position in the registry's `PROTECTIONS_IN_DISPLAY_ORDER` (the list the UI renders, `core/view-models.js`). Fails on 4.7.0–5.0.5 (level-2 list ending 17, 30).
62. **Protections named by key, never by display number (C25, 5.0.7)** — `tools/check-protection-refs.mjs --extension … --docs …`: rejects "protection N" in the extension, the tools and the docs README; classified allowlist (the registry and its history, a quoted-UI-text example, the check itself). 181 hits on 5.0.6, at least 18 of them describing the wrong protection.
63. **No unapproved permission additions (C36, 5.0.7)** — `tools/check-permission-additions.mjs`: manifest vs the previous release's record in `package-release-state.json`; additions need an entry in `APPROVED_ADDITIONS`. Fault-verified (an added `history` permission fails).
64. **Untrusted input (C50, C51, C52, 5.0.7)** — `tools/test-untrusted-input.mjs`: seeded fuzz of settings import (`fromSettingsFile` → `normalizeState`), domain helpers, the message gate, and the ClickFix patterns on worst-case input; import size checked before reading; no address in logs.
65. **Release contents as declared (5.0.7)** — `tools/package-release.mjs`: the extension zip holds runtime file types plus the declared licence files only; docs holds both changelogs and README; tools holds its package files; CHANGELOG.md top entry = manifest version; CHANGELOG_HISTORY.md records the tools version. `package-release-state.mjs` refuses to record a release that fails it.
66. **Transparent page-API wrappers (C53, 5.0.7)** — `tools/test-wasm-wrappers.mjs`: `security/sec-no-wasm.js` loaded in a sandbox with stand-ins: `fetch()` and `arrayBuffer()` return the native promise itself (resolved and rejected), the page's own `await` already sees the tagging, a cross-origin buffer is still refused and a same-origin one instantiates, a failing fetch creates no extension-owned rejection. Fails on 5.0.6 (5 cases).

**Maintenance checklist — keep this suite honest as the codebase changes:**

- [ ] A new module holding non-trivial state (B3a's state-vector pattern, or B14's Map-conversion candidates) gets a corresponding functional smoke test added to step 6, not just a syntax check
- [ ] A new message type follows the same C20a wiring the check already verifies — no change needed to the check itself, but confirm it still passes before assuming the new type is correctly wired
- [ ] A new DNR-rule-producing feature gets its base ID and size added to step 9's range list
- [ ] A newly-discovered false positive in steps 10/11 (a genuinely-intentional unused export, a legitimate JS-hook-only class with no styling) is added to that check's own explicit, documented allowlist (matching C20a's own `BROADCAST_ONLY`-set pattern) — not silently ignored and not left to fail the run forever
- [ ] A new option, setting or process gets its C41 row (CRUD for data elements, Initiate → Perform → End for processes) written down when it is introduced and a process test registered in `tools/check-crud-lifecycle.mjs`'s `PROCESS_REGISTRY`; a new boolean `securityConfig` toggle needs a dashboard checkbox and a reader (the export carries the whole object); a new `*-manager.js` the check does not know fails by default, which is the point
- [ ] A new feature that adds an exception/cancellation-rule syntax (per C21, ported from an existing proven one rather than reinvented) gets its own instance of step 13 added, exercising the real implementation per the cross-cutting note after step 16
- [ ] A change to any single source of truth (registry row, constant, numbering, level scope) runs step 50 and the C39a consumer inventory in the same pass; a new UI value that repeats a constant gets a `data-derived` key / helper, never a literal; a new test imports its expected values from the constants
- [ ] A bug class that crosses the "three-plus independent occurrences" threshold (per C25) gets both the ARCHITECTURE.md HARD CONSTRAINT entry *and* a corresponding step-14-style scan added to this suite in the same pass — not just the constraint doc on its own
- [ ] The suite is run, and passes, before every version bump that's about to be zipped — not just "before submitting to the store," since most of these incidents are exactly as costly during ordinary iterative development as at release time
- [ ] A check that starts producing persistent false positives faster than it's fixed is a signal to narrow its scope or fix its detection logic, not to stop running it — an ignored check is equivalent to no check
- [ ] A new informational check's own false-positive class (steps 10, 17, 20, 27 are all this shape) gets a comment in that check's own file naming the specific false-positive pattern and why it's expected — not just a blanket "verify by hand" with no guidance on what to expect
- [ ] Any new devDependency that's invoked as a CLI binary rather than statically imported (matching how steps 17/18/19/26/27/28 all call out to their own tool) gets added to the unused-dependency check's own documented ignore list at the same time it's added to the dependency manifest — not discovered as a false failure on the next run
- [ ] Any new root-level config file a new tool needs (matching `knip.jsonc`, `.depcheckrc.json`, `.stylelintrc.mjs`) gets explicitly registered as belonging to the tools artifact wherever this project tracks which files ship in which release package — an unregistered config file silently ships in the wrong artifact by default, not in none
- [ ] A claimed improvement from a newer, more structurally-aware check over an older, simpler one (step 29's own relationship to step 14 is the worked example) is verified with a synthetic case before being trusted, per C25's convention — an assumed improvement that was never actually tested against the specific gap it claims to close is not yet a verified one
- [ ] Any change to the build scripts themselves (`tools/build-rulesets.mjs` and what it calls) is verified with `tools/verify-build-unchanged.mjs`: `record` before the change, `verify` after. It replays the recorded downloads, so upstream list changes cannot hide or fake a difference, and it compares every output file plus the console output. It is standalone by design: it needs a recording of every download, which is never shipped.
- [ ] A new shipped data list gets its rebuild tool in this tools package, its `data-sources.json` entry and the shared `list-modules.mjs` format in the same change (C44) — `list-freshness` fails otherwise
- [ ] Every `tools/check-*.mjs`, `tools/test-*.mjs` and `tools/e2e_*.mjs` script is invoked by `complete-check.mjs` (or is documented in its own header as deliberately standalone). Compare the directory listing against the suite's step list whenever a script is added or found — an unwired check protects nothing (step 34 was found this way).
- [ ] When a source directory is added, renamed or removed, `eslint.config.mjs`'s `files` globs are updated in the same pass. A glob that names a directory that no longer exists silently exempts whatever replaced it from every lint rule — `matrix/` and `privacy/` ran under none of this project's rules for a stretch because `'monitor/**'` outlived the directory it named; the C9a `func-style` rule had never fired there.

### uBD suite *(uBD)*

Chapters 1–11 are principles applied while writing and reviewing. This chapter is the standing procedure that **runs**
the mechanical subset in one pass before packaging — a floor, not a replacement for judgment (A8/A9 contrast choices,
B11 trust decisions). Run with `npm run check` or `node tools/complete-check.mjs`; `node tools/pre-zip.mjs` rebuilds and
runs it (G6).

**Why it is automated, not occasional — three incidents:**
- A message type (`MSG_RELOAD_MATRIX_TAB`) had a handler but no route — both files looked right, the failure was a silent
  no-op found only in live testing (C20a).
- An unclosed CSS comment swallowed a whole rule; brace counting cannot see that, a parser can.
- The same site-mode bypass was written and fixed four times before anyone saw the pattern (C25, step 14).

**Cross-cutting rule for feature-logic steps (6, 13–16 and every test-*.mjs):** drive the real exported functions with
only external dependencies (storage, DNR, scripting) mocked — never a hand-written copy of the algorithm, which can never
catch drift from the real one.

#### Steps *(uBD)*

1. **Syntax** — `node --check` on every extension JS file.
2. **ESLint** — the project rule set (`npm run lint`).
3. **CSS structure** — brace balance *and* comment balance.
4. **HTML structure** — every file parses.
5. **JSDOM dry-run** — renders the real HTML, checks every element id the JS references exists, parses all CSS with a real
   parser, and imports and executes each page's JS as a live module against the DOM with extension APIs mocked.
6. **Functional smoke test** — modules with non-trivial state exercised end to end against mocked storage (create,
   update, delete, import/merge, clear).
7. **Message routing (C20a).**
8. **Manifest and file references (C20)**; 8a: static ruleset id cross-reference (C13a).
9. **DNR rule-id ranges** — pairwise overlap, and actual offset usage in the generating code against each documented size.
10. **Dead exports** *(informational)* — shared-layer exports with no importer.
11. **CSS class cross-reference** — every class used in JS/HTML has a rule (reverse direction informational).
12. **`regexFilter` constraints (B13)** — RE2-incompatible syntax, ASCII, static count against 1,000, runtime
    `isRegexSupported()` path still wired.
13. **Exception/cancellation-rule logic** *(one per syntax with this shape)* — same-level and parent/child cancels in both
    directions, sibling isolation, no-match no-op, fast path without exceptions; against the live functions.
14. **Recurring bug-class scan (C25)** — every call site of the shape, classified against a justified allowlist; new
    unclassified sites fail. Parses code (`tools/lib/scripting-call-sites.mjs`).
15. **Second instance of #13** — the `hostname#@#selector` cosmetic exception, through its own API surface.
16. **Differential format equivalence** — the storage-backed cosmetic lookup against the old embedded format across every
    real generated ruleset; accepted exceptions named.
17. **Whole-tree unused files/exports** *(informational, Knip)* — entry points loaded by string path, `<script src>` or as
    a CLI binary must be declared, or they read as dead.
18. **Unused/missing dependencies** — CLI-invoked tools need a documented exemption.
19. **Version congruence** — manifest, `package.json`, `tools/package-release-state.json` and both changelogs agree;
    every tools version has at least a one-line mention in `CHANGELOG_HISTORY.md`. `package-release.mjs` writes the tools
    version into `package.json` itself; never hand-edit it.
20. **Style-guide-derived lint rules** *(informational)* — project-specific rules encoding A9's verified values; verify a
    generic preset's signal-to-noise before adopting it.
21–23. **Checks rehomed from a retired stopgap script** — duplicates retired, real coverage ported to named scripts.
24–25. **End-to-end scripts with real assertions** — output for a human to read is a demo, not a check; a check must
    terminate deterministically; assertions must check the right moment (an "initial value" assertion once ran after a
    wait that had already changed it).
26. **Dependency cycles** — a real cycle is always a violation; tier *direction* still needs project knowledge.
27. **Duplicate code** *(informational)* — clone detection finds B15 drift as it happens.
28. **Coverage** *(informational, no threshold)* — real instrumentation; an arbitrary percentage gate would be a fake signal.
29. *(Removed after 9.7.5)* — a Semgrep cross-check that never ran (C38); its purpose moved into steps 14 and 31.
30. **Message-derived hostname trust (C28)** — `check-message-hostname-trust.mjs`.
31. **Scripting batch registration (C25)** — `check-scripting-batch-calls.mjs`: no per-directive (un)registration loop
    outside `registerOrUpdateContentScripts()`.
32. **Entity dispatch coverage** — `check-entity-dispatch-coverage.mjs`: every compiled dispatch table reaches its
    entity-style (`name.*`) keys.
33. **Manifest permissions ↔ API usage (C19)** — `check-manifest-permissions.mjs`: fails on a used API without its
    permission (the 8.6.0 incident), a declared unused permission, an unclassified permission, or banned DNR
    permission/APIs. Scans the `browser`, `chrome` and `webext` roots (the first version missed `webext` and reported
    `declarativeNetRequest` unused — caught by running it on the real tree before trusting it). Blind spot:
    computed-property access. Proven able to fail with injected faults.
34. **Optimization-change dry-run** — `test-optimization-dry-run.mjs`; it existed unwired until 9.7.3, and once wired it
    never exited (open handle) — a check that is unwired or cannot finish protects nothing.
35. **MAIN-world scriptlet tamper resistance (C35)** — `test-security-scriptlet-tamper.mjs`.
36. **No dynamic `import()` in the service worker (C33)** — `check-sw-no-dynamic-import.mjs`.
37. **No unapproved permission additions (C36)** — `check-permission-additions.mjs` against the last published release.
38. **JSON-lossy message responses (C31)** — `test-json-safe.mjs`.
39. *(Retired)* — ClickFix clipboard corpus; `test-clickfix-clipboard.mjs` was deleted when the protection moved to 3P Matrix.
40. **`$worryfree` per-site exemption** — `test-worryfree-exemption.mjs`, every channel and the End/restart paths (C41).
41. **Worry-free priority order** — `check-dnr-priority-order.mjs` (ARCHITECTURE.md HARD CONSTRAINT).
42. **uBO-patch scriptlets (C40)** — `test-ubo-patch-scriptlets.mjs`.
43–45. **Worry-free annoyances list** — source gate (`test-annoyances-source.mjs`); network rules suppressed outside a
    session (`test-annoyances-suppression.mjs`); hide rules and scriptlets registered only during a session
    (`test-annoyances-registration.mjs`).
46. *(Retired)* — strict 3P block retirement guard; `test-strict-3p-retired.mjs` was deleted with the last of that code.
47. **9.9.1 priority-ladder migration** — `test-priority-ladder-migration.mjs`.
48. **Per-site Allow-list options in all three channels** — `check-exemption-channels.mjs` (fault-verified, three gaps).
49. **CRUD / lifecycle (C41)** — `check-crud-lifecycle.mjs`.
50. **Scriptlet dispatch layout** — `check-scriptlet-dispatch-layout.mjs`.
51. **Project-own scriptlets ship** — `check-project-scriptlets-shipping.mjs`.
52. **Unsupported list lines reported** — `check-unsupported-list-lines.mjs`.
53. **SAFE-update report** — `check-safe-update-report.mjs`.
54. **Whitelist levels** — `check-whitelist-levels.mjs`.
55. **Safe/unsafe ruleset split** — `check-unsafe-split.mjs`.
56. **Geographic scope** — `check-geo-scope.mjs`.
57. **Language-filter country rows** — `test-language-filter-countries.mjs`.
58. **First-install language filters** — `test-language-auto-enable.mjs`.
59. **MV3 compliance and scriptlet policy** — `check-mv3-compliance.mjs`.
60. **UI names from one source** — `check-ui-name-copies.mjs`: content-script copies the platform forces are proven
    equal to the source; retired names fail; no typed tab bar.
61. **Options tab, tab order, Worry-free startup default** — `test-options-tab-and-worryfree-default.mjs`.
62. **Derived UI values (C39a)** — `check-derived-literals.mjs` (found a typed "5:00" and a stale tooltip).
63. **Settings keep only known keys** — `test-settings-known-keys.mjs`.
64. **Session deadline alarm (B3b)** — `test-session-deadline.mjs`.
65. **HaGeZi Multi light selection** — sources, label boundaries, rank cut-off, wiring.
66. **Matrix panel request listener** — lives exactly as long as its session (B10).
67. **Scriptlet site scope** — SITES/ENTITY pattern split and registration diffing (B10, C24).
68. **Open-tabs catch-up** — eligibility gate, per-tab fault tolerance, missing-data fallback (C24).
69. **Disconnect removed** — no leftovers, retired suppression rule released (10.7.1).
70. **Seamless-surfing cookie-banner choice** — stored, followed by the session, prompt offered once (10.7.1).
71. **Pop-up / pop-under handling and block page** — prevent-popunder, `$popup` refusal, send-back, block page (10.7.5).
72. **Silent errors and raw promise locks (C5)** — `check-silent-catch.mjs`.
73. **Error reporting (C5, C42)** — `test-error-reporting.mjs`.
74. **Network translation — one parser (B15)** — `test-network-translation.mjs` (29 fail on 10.7.5).
75. **Regex support verdicts (B13)** — `test-regex-support.mjs`.
76. **What a page's content script can reach (C28, F-TRUST)** — `test-storage-sender-trust.mjs`.
77. **Import ABP rejections shown (F-ERR-3)** — `test-import-rejections.mjs`.
78. **Static ruleset limits (B13, F-DNR-2)** — `check-dnr-ruleset-limits.mjs`.
79. **HTML sinks (F-SINK-1)** — `check-html-sinks.mjs` (4 findings on 10.7.5).
80. **Upstream ports (10.7.8)** — `test-upstream-ports.mjs`: picker secret, serialized permission changes, parser
    fixes, immediate site-specific hiding, `$domain=name.*` from the CrUX snapshot, value-less `$removeparam`,
    page-injection expected errors, high-contrast rules (16 failures + a crash on 10.7.7).
81. **Picker hardening (10.7.13, 10.7.14)** — `test-picker-hardening.mjs`: picked selectors cannot escape the
    injected stylesheet (picker, Import and Restore alike), cookie-clicker rule validation on pick and import and the
    sender cross-check, `isTrusted` in the cookie-clicker picker, the matrix panel not web-accessible, the
    extension-page CSP tightened, no listener for other extensions or web pages; (10.7.15, C47) picker listeners on
    `window` capture, `isTrusted` on the Worry-free picker's buttons and the element-picker overlay's Escape.
82. **CMP loader blocks (C41)** — `test-cmp-loader-block.mjs`: decline mode only, saved-rule sites exempt, released
    with the session.
83. **Cookie-notice sets** — `test-cookie-notice-sets.mjs`: per mode, own library, saved clicker rules prevail.
84. **Power tools option** — `test-power-tools.mjs`: classification, new/existing default, untick sets smart.
85. **Ad leftover cleaner** — `test-ad-cleaner.mjs`: data, page-script lifecycle, launch and keep routes.
86. **Seamless surfing always on** — `test-seamless-always-on.mjs`: default, off only for advanced users, start, prompt.
87. **Hover text has no internal code references** — `check-hover-text-no-code-refs.mjs`.
88. **Privacy Badger unbreak** — `test-privacy-badger-unbreak.mjs`: needed hosts excepted for the tracker lists only.
89. **Hostname shape (11.0.2)** — `test-hostname-shape.mjs`: every hostname check accepts underscores, one shared shape.
90. **Page scripts survive an extension reload (11.0.2)** — `test-content-script-context.mjs`.
91. **Live smoke test in real Chrome** — `e2e-live-smoke.mjs`; skipped without Chrome, run only after asking the owner.
92. **Input size before reading (C50, F-INPUT-1)** — `check-input-size-limits.mjs`: every whole-file read is gated by
    `checkImportFileSize()` or classified with a reason; the helper is driven with edge sizes. Proven: an injected
    ungated read, a broken limit and removed gates each fail it.
93. **Tier direction (C15)** — `check-tier-direction.mjs`: downward imports only; only `background.js` imports a
    workflow/ file; util/ imports only listed zero-import targets; no tier file imports scripting/ or offscreen/ code.
    Proven: an injected route-to-route import, an upward import, a new util/ import and an exception target that gains
    an import each fail it.

*Sibling-project numbering.* In 3P Matrix's suite, step 50 is "derived UI values" (`check-derived-literals.mjs`,
ported here as step 62) and step 51 is "shipped terms + MAIN-world constant copies" (`check-shipped-terms.mjs`; its rule
— a value the platform forces you to copy is declared once per file and proven equal to the source — is applied here by
step 60). 3P Matrix's suite also checks list freshness: each shipped third-party data list names its source, licence and
rebuild tool in `data-sources.json`, and a list marked `updateOn: "minor"` must be rebuilt every minor release.

#### Keeping the suite honest *(uBD)*

- [ ] A new stateful module gets a functional smoke test (step 6), not only a syntax check.
- [ ] A new message type passes step 7 before it is assumed wired.
- [ ] A new DNR-rule-producing feature adds its base id and size to step 9.
- [ ] A false positive in an informational check goes on that check's own documented allowlist (like C20a's
      broadcast-only set), with the false-positive class named in the check's file.
- [ ] A new option, setting or process gets its C41 row and a `PROCESS_REGISTRY` test.
- [ ] A new exception/cancellation syntax gets its own step-13 instance.
- [ ] A change to a single source of truth runs the C39a inventory and step 62 in the same pass; new UI values are
      derived, new tests import their expected values.
- [ ] A bug class crossing three occurrences (C25) gets the HARD CONSTRAINT *and* a step-14-style scan in the same pass.
- [ ] The suite passes as gate item G6 before every version that will be zipped.
- [ ] A check producing persistent false positives is narrowed or fixed, never ignored.
- [ ] A devDependency invoked as a CLI binary is added to the unused-dependency exemptions at the same time.
- [ ] A new root-level tool config file (`knip.jsonc`, `.depcheckrc.json`, `.stylelintrc.mjs`) is registered to the
      tools artifact.
- [ ] A claimed improvement of a newer check over an older one is proven with a synthetic case before it is trusted.
- [ ] Any change to the build scripts is verified with `tools/verify-build-unchanged.mjs` (`record` before, `verify`
      after; it replays recorded downloads so upstream changes cannot hide or fake a difference; standalone by design).
- [ ] Every `tools/check-*`, `test-*` and `e2e_*` script is invoked by the suite or documented as standalone — compare
      the directory against the step list whenever a script is added (step 34 was found this way).
- [ ] When a source directory is added, renamed or removed, `eslint.config.mjs` globs are updated in the same pass (a
      stale `'monitor/**'` once left `matrix/` and `privacy/` under none of the project's rules).

**Planned checks (v15) — not steps until they exist and run (C38):** a per-message size limit
(C50, after measuring), URL arguments in console calls (C52), page-script footprint (C56), observer ownership (C57), generated-input
tests (C51), minimum-Chrome API list (C60), technical-debt register cross-reference (C59), `npm audit` informational
(C37). Each is proven in three directions (C38 rule 3) when it is added.

---

## Chapter 8 — Performance notes *(from the uBD manual)*

**The execution model this chapter assumes.** An MV3 service worker is stopped after ~30 seconds idle and restarts cold;
a content script gets a fresh V8 isolate on every navigation. Almost no per-request or per-navigation code runs often
enough before its context resets to reach V8's higher optimisation tiers, so assume most extension code runs
interpreted or lightly optimised. Favour fixes that help at every tier, and keep startup work small. Related rules in
other chapters: lazy data is fetched, not imported (C33); deadlines longer than the idle time are alarms (B3b, F-SW-1);
DNR rule, regex and ruleset budgets (B13); one `background.js` is kept, not split for size (C11).

The performance rules themselves are C45 and C56–C58 (Chapter 6).

## Chapter 9 — Forbidden practices (quick reference) *(from the uBD manual)*

A practice listed here is never written, whatever the reason or deadline — the same standing as the magic-number rule
(B1). Each entry names what is forbidden, what to do instead, and where it is enforced. The rules apply to any Chrome
MV3 extension; "Origin" says where this project learned it. **Owner's rule (10.7.6):** every applied fix that can be
stated as a general rule is added here.

| ID | Forbidden | Instead | Enforced by | Origin |
|---|---|---|---|---|
| **F-SINK-1** | Building HTML text with values: `innerHTML` / `outerHTML` / `insertAdjacentHTML` / `document.write` with a variable, function result or page text inside — and hand-written HTML escaping. | Fixed markup only (UPPER_CASE constants at most); every other value set afterwards with `textContent`, `setAttribute` or a property (`title`, `hidden`, `dataset`). | Step 79 | 10.7.6, D-10 / B-3 |
| **F-ERR-1** | Swallowing an error: an empty `catch {}`, `.catch(() => {})`, or a catch that only returns a default. | Ignore only a declared expected error class (`js/data/expected-errors.js`); log everything else with context. A pure parse fallback is marked `// benign: <why>`. | Step 72 (C5) | 10.7.6, B-1/B-2 |
| **F-ERR-2** | A failure the person caused (a save, an import, a switch) reported only to the developer console. | Return `{ ok: false, error }` and show it where the person acted; a control that did not take effect is set back. | Steps 73, 77, 78 (C5 rule 3) | 10.7.6, D-9 / Import ABP |
| **F-ERR-3** | Dropping user input silently — a line, rule or setting accepted on screen that does nothing. | Keep it visible and say why: in an editor, comment the line out with `! Rejected: <reason>` beneath it. | Step 77 | 10.7.2 / 10.7.6 |
| **F-LOCK-1** | A promise chain used as a lock (`p = p.then(fn)`): one rejection blocks every later call. | `createLock()` (`js/util/async-lock.js`), which keeps running after a failure. | Step 72 (C5 rule 4) | 10.7.6 |
| **F-SW-1** | A service-worker deadline longer than the worker's idle time (~30 s) kept only in `setTimeout`/`setInterval`. | `chrome.alarms` (it wakes the worker); an in-memory timer may add exact timing while awake. | Step 64 (B3b) | 10.7.6, D-1 |
| **F-SW-2** | `importScripts()` or dynamic `import()` in a module service worker; loading a feature by a load that may fail. | Static `import` in tier order; switch features by a setting or run-time check. | Step 36 (C7, C16, C33) | 10.7.6, D-2 |
| **F-SW-3** | A resource registered in Chrome (content script with `persistAcrossSessions`, alarm, rule) that outlives the state that owns it. | Release it on every end path, and reconcile at worker start: no owner state, no resource. | Steps 64, 66 (B10) | 10.7.6, D-1 |
| **F-TRUST-1** | Opening `storage.session` to content scripts (`TRUSTED_AND_UNTRUSTED_CONTEXTS`), or keeping extension state where page scripts can write it. | Session storage stays trusted-only; data a content script needs goes to `storage.local` (treat as page-visible) or by message. | Step 76 | 10.7.6, D-5 |
| **F-TRUST-4** | Content-script UI that acts on a synthetic event (no `isTrusted` check), or an interception listener on `document` that a page's own `window` capture listener can stop first. | `isTrusted` on every user decision; interception listeners on `window`, capture (C47). | Step 81 | 10.7.13–10.7.15 |
| **F-TRUST-3** | Storing page- or file-supplied text that a stylesheet will contain without checking it cannot escape (`{ } ; @`, line breaks), or checking it on one entry path (the picker) but not another (Import, Restore). | One shared check at the one merge every path passes through (`computeUpdatedSelectors()` + `isSafePickedSelector()`; cookie rules: `areRuleFieldsValid()`). | Step 81 | 10.7.13–10.7.14 |
| **F-TRUST-2** | Trusting a message because something is missing (no origin), or trusting message content for a hostname. | Trust only "no sender at all" (internal) or your own extension id AND origin; derive hostnames from `sender.url` / `sender.tab.url`. | Step 76 (C28) | 10.7.6, D-4 |
| **F-DNR-1** | Shipping or submitting a `regexFilter` without Chrome's `isRegexSupported()` verdict, or above 1,000 regex rules per ruleset / dynamic set. | Ask Chrome (cache the verdict), drop and report what it refuses, count against `MAX_NUMBER_OF_REGEX_RULES`. | Steps 12, 75 (B13) | 10.7.6 |
| **F-DNR-2** | Treating Chrome's ruleset limits (100 declared, 50 enabled, 30,000 guaranteed rules) as unlimited. | Named constants, a build check, and a reported refusal at run time. | Step 78 | 10.7.6, D-9 |
| **F-DNR-3** | DNR match-feedback APIs (`onRuleMatchedDebug`, `testMatchOutcome` — unpacked only; `getMatchedRules` — feedback permission or a per-tab `activeTab` grant) or `declarativeNetRequestFeedback` in shipped code. | A packed-safe reimplementation from bundled data. | C19, step 33 | earlier |
| **F-DNR-4** | Broad block rules that disable a site's third-party traffic (`|https://` + third-party + sites). | Drop them at build time. | C13c | earlier |
| **F-PARSE-1** | Two parsers (or handlers) for the same syntax maintained side by side. | One parser; the consumers keep only their own decisions around it. | Step 74 (B15) | 10.7.6, one parser |
| **F-CONST-1** | Magic numbers, and copies of the same constant or text in several files (JS or HTML). | One named, commented constant in one place; other files import it. | B1, B2, B2a, steps 50/62 | earlier |
| **F-VERIFY-1** | Claiming a check passed when it did not run, or raising a concern as a finding without checking the code. | A check that did not run has failed (C38); verify first or ask (C24). | C24, C38 | earlier |
| **F-INPUT-1** | Reading or parsing outside input (`file.text()`, `JSON.parse`, a message list) before checking its size. | A named limit checked first; over it, refuse the whole input with a visible reason. | Step 92 (C50) | 11.0.2 audit |
| **F-URL-1** | Navigating to a URL from a page, file, message or storage without checking its scheme. | `new URL()` + protocol allowlist (`http:`/`https:` or the extension's own page). | Manual | v15 |
| **F-LOG-1** | Logging full URLs, page content, form values or the person's filter text; storing security or error events. | Console only, hostname or rule only, nothing stored. | C52 (check planned) | v15 |
| **F-3P-1** | Adding third-party code or data that was not read in full, has no recorded source and version, or has an unchecked licence. | The C54 intake: read, pinned, licensed, held to the same rules or listed as an exception with a reason. | C54, step 59 | v15 |
| **F-NEW-1** | Calling new code "done" without a test that fails without it, or adding a new call site to a scanner's shape without classifying it. | A fault-verified test (C42); every new call site classified in the scanner's allowlist (C25). | C55, C42 | v15 |
| **F-DOM-1** | A MutationObserver callback that re-scans the whole document, or an observer with no owner and no `disconnect()` path. | Process added nodes only, with a per-run work limit; disconnect on every end path. | C57 (check planned) | v15 |
| **F-DEP-1** | A runtime library added to the extension (including a schema validator) without the owner's decision. | Hand-written project code, one validator per data type (C6). | Manual (C54) | v15 |

---

## Chapter 10 — Working with the owner *(from the uBD manual)*

The owner decides; Claude proposes, implements what was asked, and reports. These rules come from real sessions where
the opposite cost time.

C24, C26, C29 and C30 are in Chapter 6.

### Scope: do what was asked

- **No coding until the design is agreed (owner 2026-12-09, hard rule; FAMILY_RULES.md "Working with the owner").**
  Order: discuss → design (written to the project docs) → the owner explicitly agrees → only then code, checks and
  tests. No code edits, no test runs, no "quick prototype" before that agreement — not even locally, not even to try
  something out.
- **Only change code when the owner asks for that change (owner 2026-12-09, hard rule).** A question, an observation
  or a discussion is answered in words, never with code. Anything a request does not spell out (wording of user-facing
  texts, placement, which extensions, scope) is shown as a proposal first and built only after the owner says yes.
- **NEVER ASSUME — "I ASSUME" = I make an ASS of U and ME (owner 2026-12-09, hard rule).** Verify before stating
  something as fact; anything not verified is labelled "not checked". Real incident 2026-12-09: Claude chose the
  wording and scope of a requested warning line itself and started building and testing; and stated as fact that a
  lure-word check only read the host name, while no such word list exists at all.
- **Do only what was asked.** No logic or behaviour change beyond the request, no renamed message types, storage keys or
  public API functions, no silently changed defaults (Ground Rules).
- **Findings before fixes.** In an audit, report every finding first so the owner decides what to apply. When a
  discrepancy is noticed during other work, discuss and propose (at most 5 lines) before repairing it.
- **Apply a proven fix everywhere.** Once a fix is agreed for one instance of a problem, fix every other instance of the
  same problem the same way without asking again, and report it afterwards (C21, C22). After any fix, look for similar
  situations and propose fixing them.
- **Never fake a workaround.** If the real solution cannot be done, say so plainly and stop; never substitute invented
  data or a pretend fix.

### Contradicting requests — "keep working" is the rule (owner, 10.4.9)

When a request, or two requests together, would have contradicting effects — blocking more but breaking a feature, a
speed gain that costs a capability — do not pick a side silently and do not apply it first. Report the contradiction in
**at most 5 lines**, in terms of what the user will notice (what stops working, what gets slower or bigger), and let the
owner decide. Default when the intent is clear: the option that keeps sites and features working.
*Example:* "block websockets on all adult sites" would also cut live cams and chat; the owner chose third-party
websockets only.

### Flag real behaviour changes — and only those

Before applying a change that removes a capability, alters what the user sees, or has an effect beyond what was asked,
state it in one capitalised line: `WARNING FOR IMPLEMENTATION IMPACT: <what the user will see or lose, in plain terms>`.
Describe the *result* the owner will see ("you will get two separate bars stacked, not one"), not only the mechanism.
**Do not add this flag for anything that does not change what the extension does or what the user loses** — an
irrelevant warning hides the real ones.

### Questions and decisions

When asking the owner to decide, explain the impact on functionality in at most 3 lines — what changes for users. For a
direct question, answer briefly instead of explaining the implementation.

### Reporting

- **One management summary, once, when the work is finished — at most 10 lines.** No running commentary, no step
  recaps, no re-listed files or check output: long reports exhaust the conversation and force compaction, which loses
  context. The summary states what was done, the version, whether all checks passed, any `WARNING FOR IMPLEMENTATION
  IMPACT` line, and what needs the owner's decision. Detail goes in `CHANGELOG_HISTORY.md`.
- Exceptions: the up-front findings summary of an audit, the pre-zip gate report (one line per gate item), and a direct
  question.
- **Before calling a change "done"**, state which other consumers of the same fact or logic were checked — C39a's
  inventory, C41's CRUD letters, C21's reuse, C25's recurring-class check — not only after the owner finds a gap.
  *Incident (DownloadSentinel 4.5.0):* a live-campaign host list was wired into the site-visit warning and zipped;
  nobody checked the download-interception path, the only other place that scores a URL's host, and a direct download
  of the exact malware link tested went unflagged. Every principle that would have caught it was already written down.
  The gate is a step, not a document.

### Real-browser tests

Tests in a real Chrome (Puppeteer / Chrome for Testing) are run only after asking the owner, each time.

---

## Chapter 11 — Release process *(uBD; the family rules in FAMILY_RULES.md come first)*

B4 and C27 are in Chapter 6; the zip layout is FAMILY_RULES' one-zip rule.

### Work from the right source

- **Always work from the exact source tree that already contains the latest verified functionality.** Never rebuild from
  an older version or another branch: that silently reintroduces fixed bugs or removes finished features (**regression by
  source rollback**). The same holds for a *partial* export (a "code-only" build, a submission package without docs)
  treated as if it were the whole project.
- **State the exact source version** before starting (`Working from v10.7.6`).
- **If the latest verified tree is unavailable, stop and ask for it.** Never recreate the project from an older release.
- **Before packaging, confirm every previously completed feature still exists.** A passing build or syntax check is not
  enough.

### Multi-artifact packaging integrity

**Incident:** the release is split on purpose into an extension package, a docs package and sometimes a stripped
"code-only" export. The code-only export, built once correctly, became the default starting point for later sessions
because it happened to be on hand — and nothing recorded that it was a subset. Three minor versions (8.2.0 → 8.3.0)
shipped without `tools/build-rulesets.mjs` and the verification suite; a real site-mode-gating bug reached all of them
because the check that would have caught it was absent, not just skipped.

**Rules:**
- When a source tree is split into several artifacts, keep one explicit, versioned manifest of what belongs in each and
  why each exclusion is deliberate — one place a fresh session reads first (`tools/package-release.mjs` and
  `tools/package-release-state.json`).
- Before working from an uploaded zip, check whether it declares itself partial. If its completeness is unknown, say so
  and ask.
- A partial export is never a new primary copy: the next full release reconciles it against the last complete tree.

### Versions

- **GitHub first, then the zip (v25, FAMILY_RULES hard gate).** The version is one above the highest of the Chrome Web
  Store listing, `origin/main` and every branch; the release source is pushed to `main` BEFORE the zip is built, and
  the zip is built from that pushed commit. A store version above `origin/main` means a published release is missing
  from GitHub — it is put on `main` first (*incident 2026-12-09: uBD 11.3.7 was zipped and published but never
  pushed, so the next session set 11.3.7 again for different work*).
- **Always bump the version before packaging** — `manifest.json` for the extension (and the docs version); the tools
  version is computed by `tools/package-release.mjs` and written into `package.json` by it (never hand-edited; step 19).
  Every zip corresponds to exactly one version; two different zips never share one. A documentation-only change that is
  packaged is bumped too; one that is not packaged rides along with the next real bump.
- **Only bump if the extension actually loaded.** *Incident (8.6.0):* a permission dropped from `manifest.json` during
  an unrelated cleanup; every automated check passed, but the service worker never registered. The suite passing does
  not replace confirming the extension starts.
- **A version that shipped broken is fixed in place**, at the same version number that was meant to work — not stacked
  as a new release on a version that never functioned.
- **Wording corrections** (GUI labels, spacing, text) never bump the version; they are corrected in place at the current
  version.

### Every code change includes a full filter update *(uBD)*

Whenever the extension's code changes, the release includes a full filter refresh (`node tools/build-rulesets.mjs`). A
SAFE filter update (skip-review) changes only the named safe rulesets (`tools/build-safe-filters.mjs`).

### Scriptlet semantics audit at every major version (owner's rule, 11.1.6) *(uBD)*

**Rule:** every MAJOR version (the first number changes, e.g. 9.x → 10.0) includes a full audit of every scriptlet the
shipped lists use, recorded in `SCRIPTLET_AUDIT.md` (newest audit on top; findings, verdicts, what was fixed, what was
accepted and why). uBD runs AdGuard's scriptlet library, uBD's own scriptlets and translated uBlock Origin rules; a rule
written for one engine can mean something else in another without any error. The audit covers, per scriptlet name:

1. **Arguments as read** — every rule's arguments counted against what its function accepts (a parser count, not a
   regex: AdGuard's code is transpiled, so defaults appear as `arguments[N]`); too many arguments means a rule was split
   in the wrong place or carries another engine's options.
2. **Arguments as meant** — uBO's named extra arguments (`runAt`, `quitAfter`, `excludes`, `propsToMatch`, `as`, …) and
   uBO-only values (`{}`, `[]`, `function() {}`) checked against what the AdGuard function does with them: translated
   (`js/data/ubo-scriptlet-args.js`), refused with a reason, or knowingly accepted.
3. **Behaviour** — for every uBO-origin rule running on an AdGuard port: the port compared with uBO's own source (what
   it watches, when it stops, which nodes or calls it judges). Time-limited observers are listed explicitly.
4. **Application** — how uBD injects compared with uBO Lite and AdGuard: world, frames (`allFrames`,
   `matchOriginAsFallback`), run time, site matching.
5. **Names** — a name used by a list but missing from the library is either mapped to its equivalent, classified by the
   trust policy, or reported; never silently skipped.

Every finding is reproduced before it is fixed (real Chrome for timing questions — `tools/e2e-*.mjs`), and every fix gets
a fault-verified test. Between major versions, a newly vendored `@adguard/scriptlets` version with changed scriptlets
triggers the same audit for the changed names only.

### Never hand over a loose file

A fix to any file of the extension, tools or docs artifact is applied to the working tree, and what goes back is the
corresponding versioned zip — never the changed file on its own, however small. A loose file is an untracked copy no
state file knows about; the next session cannot tell whether it was applied or superseded. When a fix is made outside a
release, say so and ask whether to package it now or leave it in the working tree for the next release.

### Pre-zip principles gate (owner's rule, 10.4.10)

**Rule:** before any zip is built — extension, tools or docs, a one-line fix included — the session applies this manual
and then checks, item by item, that it did, and reports the result **before asking permission to zip**. Every item gets
a verdict and evidence (a file and line, a check's output, a grep count), never a bare "yes". An item that could not be
checked is `NOT CHECKED`, never `PASS` (C38). Any `FAIL` or `NOT CHECKED` on G1–G7 means no zip until it is fixed or
the owner explicitly accepts it. An item that does not apply is `N/A` with the reason.

| Gate | What is checked | Rules |
|---|---|---|
| **G1 Source** | Exact source version stated; it is the latest verified tree (no partial export); no completed feature lost | Chapter 11 "Work from the right source", multi-artifact integrity |
| **G2 Scope & impact** | Only what was asked was changed; every real behaviour change carries a `WARNING FOR IMPLEMENTATION IMPACT` line; contradicting requests were reported; no unrequested alternative built | Chapter 10, C26, C29 |
| **G3 Structure** | One module, one responsibility; named functions use `function`; every variable, switch and magic number of a touched module is in its one commented constants section; UI and test values derived | C1, C9a, C11, B1, B2, B2a, B8, C39a |
| **G4 Guards & resources** | Every new state, timer, listener, port, cache or storage key has an init guard, a clear/reset path and a release path on every exit path (error and worker restart included); removed features leave no storage or listeners behind | B3, B3a, B6, B7, B10, C8, C13, C13b, C18 |
| **G5 Consumers** | Inventory of every other consumer of the changed fact or logic, named in the report; CRUD letters and Initiate → Perform → End checked; sibling features and sibling projects considered | C39a, C41, C21, C22, C25 |
| **G6 Verification** | `node tools/pre-zip.mjs` exits 0 (rebuild + full suite); new logic has its own committed, fault-verified test; the extension was actually loaded and its service worker started; a storage migration is run in a real browser against what the OLD version stored, then across a browser restart (10.5.0: unit tests passed while the real run showed a gate field was never saved). Reloading a changed unpacked folder on the same profile can keep running old service-worker code — seed the old storage instead | C38, C42, "only bump if it loaded" |
| **G7 Packaging** | Version bumped everywhere it is tracked; only zips whose content changed are rebuilt; `CHANGELOG.md` (and `CHANGELOG_HISTORY.md` for big changes) written first; no docs in the extension zip; no loose files | Three release zips, B4, C27 |
| **G8 Permission** | The owner was asked and said yes — the gate report accompanies the question | "Ask before creating a zip" |

**Report format** (one line per gate item):
`PRINCIPLES GATE <version>: G1 PASS (worked from 10.7.5, full tree) · G2 PASS · G3 N/A (docs only) · … → READY TO ZIP — permission?`

**Why:** an incident (DownloadSentinel 4.5.0, Chapter 10) showed every relevant principle written down and none run at
the moment the word "done" was used. The gate puts the check at the one moment every change passes through — the zip.

### Release checklist

- [ ] Source version confirmed and stated in the release notes; it is the latest verified source.
- [ ] No previously completed functionality regressed.
- [ ] Full filter update done (code changes).
- [ ] MAJOR version: scriptlet semantics audit done and recorded in `SCRIPTLET_AUDIT.md` (see "Scriptlet semantics audit at
      every major version").
- [ ] Changelogs written; versions bumped.
- [ ] Pre-zip gate run and reported; the owner said yes.
- [ ] `tools/package-release.mjs` built the zips; `tools/check-version-sync.mjs` passes afterwards.
- [ ] Only the changed zips are handed back.

---

# Appendices

## Appendix A — Renumbering

Every other number means the same rule in both old manuals and here.

From the uBD manual:

| uBD manual (v15) | Here | Rule |
|---|---|---|
| C48 | C49 | Threat model — who can attack, what they can reach, which rule stops it |
| C49 | C50 | Limit untrusted input before reading it |
| C50 | C52 | Logs and error text disclose nothing the person would not expect (v15) |
| C51 | C54 | Third-party code enters through one gate (v15) |
| C52 | C55 | New code enters through the same gate — and a failure stays contained (v15) |
| C53 | C56 | Page scripts do the least work at the least moment (v15) |
| C54 | C57 | DOM work and MutationObserver: narrow, batched, released (v15) |
| C55 | C45 | The service worker starts cold, often — keep the start small (v15) |
| C56 | C58 | Performance is measured against a baseline, not judged by eye (v15) |
| C57 | C59 | Known limits and debts are written down in one place (v15) |
| C58 | C51 | Parsers and validators are tested with generated input — and against their previous version (v15) |
| C59 | C60 | The minimum Chrome version is a contract (v15) |
| A10 | A10 | UI consistency after every functional change (unchanged) |

From the 3PM manual:

| 3PM manual (v24) | Here | Rule |
|---|---|---|
| A10 | A11 | Layout and content — what a page shows and how (owner's review of the Tamper Protection tab, 3P Matrix 5.1.0) |

## Appendix B — ID index

- **A1** — CSS — Divide into numbered sections
- **A2** — CSS variables — Centralise all design tokens
- **A3** — Padding & alignment — Enforce a consistent left edge
- **A4** — HTML — Add section comments
- **A5** — Orphaned CSS — Remove dead rules
- **A6** — Inline styles — Audit and migrate
- **A7** — CSS consistency check
- **A8** — Light/dark mode visibility — contrast is computed, not eyeballed
- **A9** — Maintain and consult the light/dark style guides — don't re-derive from scratch each time
- **A10** — UI consistency after every functional change (owner's rule, 11.3.0)
- **A11** — Layout and content — what a page shows and how (owner's review of the Tamper Protection tab, 3P Matrix 5.1.0)
- **B1** — Centralise magic numbers
- **B2** — Eliminate duplicated constants
- **B2a** — Constants hardcoded in HTML — drive from JS
- **B3** — Document state, guards and timers
- **B3a** — State-vector / swimming-lane pattern (defensive programming)
- **B3b** — Self-closing timed-session panels — two independent paths, not one
- **B4** — Two changelogs, two audiences
- **B5** — Architectural ceilings
- **B6** — Unbounded collection check
- **B7** — SW restart survival
- **B8** — Stateless vs stateful constants
- **B9** — Settings default coverage
- **B10** — Resource release audit
- **B11** — Trust boundary audit — static allowlists and skip-lists
- **B12** — One-time-only UX flags — silent permanent feature suppression
- **B13** — Chrome `declarativeNetRequest` `regexFilter` constraints
- **B14** — `Map` vs plain object for dynamically-keyed collections — V8 dictionary mode
- **B15** — Near-duplicate parsers/handlers that differ only by a syntax marker — consolidate, don't maintain in parallel
- **C1** — One module, one responsibility
- **C2** — No direct cross-module state access
- **C3** — Message routing — single switch
- **C4** — Storage access — single layer
- **C5** — Error propagation
- **C6** — Input validation at module boundaries
- **C7** — Feature isolation
- **C8** — Lifecycle management
- **C9** — Naming conventions
- **C9a** — Named functions use the `function` keyword, not arrow/const syntax
- **C10** — Module documentation
- **C11** — Single-purpose functions
- **C12** — Clean API boundaries between modules
- **C13** — Consistent system state — every code path
- **C13a** — Data-set and build-time consistency guards
- **C13b** — Dead guards and stale state audit
- **C13c** — Overly-broad DNR rule guard
- **C14** — Atomic state transitions
- **C15** — Five-tier folder structure
- **C16** — Service worker load order (`importScripts`)
- **C17** — Page context load order (`<script src>`)
- **C18** — Module removal checklist
- **C19** — Store-readiness and permission audit
- **C20** — Cross-reference audit — registered files vs files on disk
- **C20a** — Message-type routing — a parallel cross-reference, not a variant of the file-path check
- **C21** — Reuse a proven solution across sibling features — do not reinvent
- **C22** — Cross-variant consistency — a standing rule, not a one-off patch
- **C23** — Check version history before implementing — don't regress a documented fix
- **C24** — Verify a concern against the actual code before raising it — don't raise from inference alone
- **C25** — A bug class that recurs across sibling features gets a standing constraint *and* an automated check — not another one-off patch
- **C26** — An explicit structural/placement instruction is literal, not a category to reinterpret
- **C27** — Release packaging conventions (carried over from project history)
- **C28** — Message-derived hostname/domain values are never trusted directly — derive from `sender.url`/`sender.tab?.url` instead
- **C29** — Ask before pursuing an alternative approach — don't build an unrequested "safer" option
- **C30** — On interruption, checkpoint the plan before continuing — don't rely on memory alone
- **C31** — Extension messages are JSON-serialized in Chrome — plain data only across `sendMessage`/`Port`
- **C32** — Storage schema versioning — one declared version, ordered migrations, run from one place
- **C33** — No dynamic `import()` in the service worker — lazy data is `fetch()`ed, not imported
- **C34** — `web_accessible_resources` — scope with `matches` and set `use_dynamic_url`
- **C35** — MAIN-world scripts run in hostile territory — capture builtins at injection, trust nothing global
- **C36** — Adding a permission in an update can disable the extension for every existing user
- **C37** — The release pipeline is attack surface — Web Store account and dependency hygiene
- **C38** — A check that did not run has not passed — "informational" covers findings, never a failure to run
- **C39** — When a feature is agreed to, it ships working end-to-end — not as inert scaffolding waiting on a dependency
- **C39a** — End-to-end means every consumer — a changed fact reaches every place that shows or uses it, and derived values are computed, never transcribed
- **C40** — Hand-porting a missing upstream scriptlet — a size ceiling, and when to just drop it
- **C41** — CRUD for every data element, Initiate → Perform → End for every process — proven, not assumed
- **C42** — A name in chat is not a test — a feature is unverified until its own, newly-written assertion fails without the fix
- **C43** — No first-party code triggers eval or an eval-related CSP limitation — a static pre-zip check enforces it, every MV3 page already enforces it at runtime
- **C44** — Every shipped data list has its rebuild tool in this project — registered, complete, from one snapshot
- **C45** — MV3 runtime cost — the service worker starts often, so design for the wake-up, not the steady state
- **C46** — Every message type declares which sender kind may send it — a same-id check is not a sender check
- **C47** — UI drawn into a web page is in hostile territory — user decisions must be real, and the page can remove it
- **C48** — Text that reaches a stylesheet or markup is checked at the one place every path passes through
- **C49** — Every project keeps a short threat model — who attacks, what they reach, which rule stops them
- **C50** — Untrusted input is size-limited where it enters — and a limit never turns a refused check into a pass
- **C51** — Fuzz tests are seeded — random input, same input every run
- **C52** — Logs never carry a full address or page content
- **C53** — A wrapper around a page API is transparent — it hands back the native value and does its own work on a side branch
- **C54** — Third-party code enters through one gate (v15)
- **C55** — New code enters through the same gate — and a failure stays contained (v15)
- **C56** — Page scripts do the least work at the least moment (v15)
- **C57** — DOM work and MutationObserver: narrow, batched, released (v15)
- **C58** — Performance is measured against a baseline, not judged by eye (v15)
- **C59** — Known limits and debts are written down in one place (v15)
- **C60** — Newest Chrome only — the minimum Chrome version follows the newest feature used
- **F-SINK-1** — HTML is never built from values
- **F-URL-1** — Never navigate to a URL whose scheme was not checked (v15)
- **F-VERIFY-1** — and G6 (claiming a check passed that did not run)

## Appendix C — Version history

### 3PM manual (v1–v24)

> **Trigger phrase:** *"Full extension audit"* — then upload your extension zip.

Paste this prompt at the start of a new chat, then upload your extension zip file.

---

**v24 changes** (3P Matrix 5.0.7 → 5.0.8 — detail in CHANGELOG_HISTORY.md 5.0.8):
- **C47 again — a static rule must recognise every spelling of what it forbids.** 5.0.7's document-listener rule knew two call forms; `sec-browser-locker.js` used a third (`apply(addListener, doc, …)`), so its `fullscreenchange` listener stayed on `document` and a page could defeat the fullscreen re-entry block (proven in real Chromium). Fixed, and the rule now resolves aliases: any variable holding `EventTarget.prototype.addEventListener`, any alias of `document`, any `apply`/`reflectApply`/`Reflect.apply`/`.call` combination.

---

**v23 changes** (3P Matrix 5.0.6 → 5.0.7 — what changed and why; detail in CHANGELOG_HISTORY.md 5.0.7):
- **C47 applied to every interception listener, not only the visible ones.** Two bridges carried scriptlet events on `document`; a page could silence the ClickFix and skimmer warnings. Fixed, proven in real Chromium, and guarded statically.
- **New C49–C52** from a review of outside recommendations, kept only where they make the extension more robust: a threat model per project (C49); size limits where input enters, never where a refusal makes a check fail open (C50); seeded fuzz tests (C51); no full addresses in logs (C52). Additions: `isTrusted` is not authorisation (C47), navigation targets http(s) only (C48), minimum-Chrome record (C19), the C36 permission check now exists for 3P Matrix.
- **Rejected on purpose** (they would weaken the extension or the suite): moving page scripts to `document_idle` or loading them lazily (a later script can be raced or silenced); lazy service-worker initialisation beyond C16/B7 (wake-up order caused the 5.0.3 bug); timing budgets as release gates (noisy → random failures); a JSON-Schema library in the extension (dependency and attack surface); micro-optimisation rules; a stored security-event log; restructuring this document.
- **One display order; protections named by key (C21, C25).** `PROTECTIONS_IN_DISPLAY_ORDER` is the one order the UI renders and `num` must match; code, tests and README name protections by key — 5.0.6's renumbering sweep had left at least 18 references describing the wrong protection.
- **Release contents declared and guarded; both changelogs in docs.** `tools/package-release.mjs`; README and a duplicate style guide moved out of the extension zip; this document's contradiction on where CHANGELOG.md lives corrected.
- **Manual check at every minor bump:** injected page-code footprint (Ground Rules, release checklist).
- **New C53 — a wrapper around a page API is transparent.** Real report: the browser's extension error page listed `Uncaught (in promise) TypeError: Failed to fetch` from `sec-no-wasm.js:96` on a site at level 4–5. `blockWebAssembly`'s `fetch` wrapper returned its own `.then()` chain, so every fetch failure a page left unhandled was attributed to 3P Matrix. It now returns the native promise and tags on a side branch. Guarded statically (step 60) and by a sandbox test (step 66).

---

**v22 changes** (3P Matrix 5.0.5 → 5.0.6 — what changed and why; lessons ported from uBlock-Stripped-Dynamic 10.7.13/10.7.14):
- **C31 rewritten — JSON messaging is kept because it is the safer format, not for old-Chrome support.** Chrome 148 added an opt-in (`"message_serialization": "structured_clone"`). JSON admits five value kinds at the boundary every content-script-reachable handler validates; structured clone also admits `Map`/`Set`/`Date`/`RegExp`/`Error`/buffers/`BigInt` and self-referencing graphs. Do not opt in without revisiting C31.
- **C19 corrected against Chrome's DNR reference.** `onRuleMatchedDebug` and `testMatchOutcome` are unpacked-only; `getMatchedRules` also works with an `activeTab` grant for one tab, so the ban on it is project policy, not "unpacked-only". `declarativeNetRequestFeedback` is a debugging permission; the claim that declaring it gets a submission rejected is not in Chrome's documentation and was removed.
- **C19 checklist: explicit extension-page CSP; no empty `externally_connectable`.** An explicit CSP tighter than Chrome's default (`script-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'`, no `wasm-unsafe-eval` when no WebAssembly runs in extension pages). An empty `"externally_connectable": { "ids": [] }` was shipped and dropped in uBD 10.7.13/10.7.14: Chrome warns that nothing can connect, and without the key no web page can connect anyway; filling the list only to silence the warning would be a fake entry.
- **New C46 — every message type declares which sender kind may send it.** A router that only checks `sender.id === chrome.runtime.id` lets every content script reach every handler (settings import/reset, Trust a site), because content scripts carry the extension's own id. Prompted by the uBO picker UXSS review (GHSA-cmqw-9r2w-6wv2).
- **New C47 — UI drawn into a web page is in hostile territory.** `isTrusted` on every user decision; capture listeners at document_start on `window` (a page's window-capture listener runs before a document-capture one); and assume the page can remove or hide the dialog host.
- **New C48 — page- or file-supplied text that reaches a stylesheet or markup is checked at the one place every path passes through** (uBD F-TRUST-3: picker, Import and Restore must share the check).
- **Applied to 3P Matrix in the same release** (audit of 5.0.5 against C46–C48 and C19): the router gained the sender-kind gate (`core/message-gate.js`; content scripts may send only their 4 message types), the fake sign-in warning (protection 18) moved from an in-page dialog to the extension's warning page, the password-form and fake-window listeners moved to `window`/capture, and the extension pages got the explicit CSP. Part D step 60 (`tools/test-message-gate.mjs`), fault-verified: undoing the gate, the listener move, the CSP and one table entry fails 5 cases.

**v21 changes** (3P Matrix 5.0.4 → 5.0.5 — what changed and why):
- **A protection is only as wide as its mechanism's reach — check every execution context (B7, C39a).** Prompted by NoScript's worker work: 3P Matrix's page scripts (protections 32/33) and its page CSP header (31) do not reach a worker loaded from its own URL or a shared worker; a real-browser test showed third-party WebAssembly and WebSocket getting through from both at level 4 while the page itself was blocked. Rule: for every protection, list where the guarded API exists (page, frames, dedicated/shared/service workers) and prove each with a test. Fix: a network half (DNR) for 31–33, scoped by the requester so a worker counts as its page, plus 31's CSP on script responses (a worker takes its CSP from its own script).
- **Know what the platform hides (C24).** Chrome does not show a shared worker's WebSocket to extensions at all (not even webRequest) — found by logging, not assumed. So the abused-TLD WebSocket block (protection 10) cannot reach a shared worker; documented as a limit and reported as INFO by the test instead of a silent gap.
- **One table for twin rules (C21).** The level-gated and the static high-risk network rules of 31–33 are built from one table (NET_BLOCKS: key, id, high-risk id, match), so they cannot drift.
- **Platform minimum decides the matcher (C38).** WebAssembly is matched by its address (.wasm), not its content-type label: response-header matching needs Chrome 128 and the manifest minimum is 120 — an unknown rule key would make Chrome reject the whole rule set.
- Consumer inventory: new rule ids 164–167, 174–177, 190–192 (constants RULE_LOCAL_ID); protection numbers 28–32 → 29–33 renumbered in every comment that describes current behaviour (version-tagged history notes left as they were); Show Matrix / badge attribution pick the new rules up through the compiled rule cache (no change needed).

---

**v20 changes** (3P Matrix 5.0.3 → 5.0.4, DownloadSentinel 3.5.5 → 3.5.6 — what changed and why):
- **Who did it is a fact the platform already records — use the unforgeable signal, not a wrapper (B7/C35).** Real report: euroingro.com's cookie banner removes its own history entry with `history.back()`; protection 3's back-button trap took every popstate for the user's Back press and skipped past the page (new tab). Fix: Chrome's `NavigateEvent.userInitiated` (Back button / gesture; a page cannot set it) decides; a page's own step back only lowers the count of entries it added. Wrapping `history.back/go` was rejected: a scam could fake a "page step" that never happens and disarm the trap, and every new traversal API would need another wrapper.
- **Test the path the product calls, not only the function you changed (C42).** The DS 3.5.6 small-signal rule passed 580 unit tests and the FP sweep — all of which call `ScoringEngineV2.evaluateHostReputation()` directly — while the extension calls it through `BrowserProtection.checkHostReputation()`, which builds its own result object and dropped the new `heuristicsOnly` verdict. Only 3P Matrix's end-to-end test on the real Drive case (step 57) caught it. Rule: a new field on a result must be followed through every wrapper to its reader, and at least one test must go through the real entry point.
- **Measure before generalising "for consistency" (C24, FP sweep).** The first version also let a small signal count as corroboration for the platform-solo rule and replaced the weak-signal cluster with individual stacking. The FP sweep showed a legitimate 7-Zip download via SourceForge newly warning (−12 → −31) and an attack getting weaker (−59 → −50). Both side effects were removed: the user's rule was about ADDING UP only.
- **Reproduce the user's real input before naming a cause (C24, again).** Two explanations of the quiet Drive download (a classification bug on the other download route; then nothing) were given from code reading; a local replay of the real link shape in a real browser warned, and the real cause was the user's own "Silent when inconclusive" setting. Ask for the one setting/log that decides it as soon as a replay disagrees with the report.
- Consumer inventory (C39a): small-signal stacking — CombinationScoring.combineHostResults (download + site), ScoringEngineV2 Check 10b (corroboration kept at STACK_MIN_SIGNAL), DeliveryContext cluster (kept; no double count), site-scorer withPlatformSoloRule (unchanged, same reason), both active-threat floors (DS util/ActiveThreatHosts.js and 3PM core/download-guard.js — floor both verdicts; the two copies are pre-existing duplication, left for a separate decision), both download decisions/pages, DS fp-sweep. Back-button rule: only security/sec-browser-locker.js.

---

**v19 changes** (3P Matrix 5.0.2 → 5.0.3 — what changed and why):
- **A cache built from two sources must know each half separately — never compile half a set as if it were whole (B7/C13).** Real report: Show Matrix showed `.fox` scripts on www.foxnews.com allowed at level 3 while Chrome blocked them. `core/apply-manager.js` caches "the rules Chrome has" (dynamic + session) for three consumers: Show Matrix, the badge counter and the exfiltration warning. After an idle service-worker restart the start-up session apply compiled "session rules + an EMPTY dynamic set"; because the cache then looked loaded, the lazy read from Chrome never ran — until the next settings change. Fix: each half is `null` until known in this SW life (applied by us or read from Chrome), `recompile()` refuses a half-known set, the lazy load reads only the unknown half and never overwrites a half applied while it was in flight, and a failed read is logged (C5) instead of silently replaying against nothing (fail-open: every row "allow").
- **A wrong diagnosis is a cost, not a step (C24).** Two answers in the session explained the report away (".com is a safer region", then "Brave Shields blocked it") from inference instead of evidence; the user had to push back twice. Rule: when the UI and the browser disagree, reproduce the user's exact sequence (here: SW restart, then the popup wakes it first) before naming any cause outside this extension — the first reproductions used a different wake-up order and showed nothing.
- Consumer inventory (C39a): the three readers of the cache (`view-models.js matrixModel`, `background.js onRequestError` → badge + `exfil-guard`) all read through `getCompiledRules()/getCompiledModeRules()`; no second copy exists. CRUD (C41): Created by `applyRules`/`applySession`/`loadCompiled`; Read by the three consumers; Updated on every apply; Deleted by `clearCompiled()` (half known or a failed read) and by the SW stop.
- C42 applied: `tools/test-compiled-rules.mjs` (suite step `compiled-rules`) drives the real module through a simulated SW restart in three wake-up orders plus a full apply; the "session apply first" cases fail on 5.0.2 and pass on 5.0.3.

---

**v18 changes** (3P Matrix 4.5.9 → 4.6.0 — what changed and why):
- **[LegacyUnforgeable] members live on the instance, not the prototype (C35).** `Event.prototype` has no `isTrusted` and `Location.prototype` no `replace`: capturing their descriptor threw at injection, so the whole new browser-locker scriptlet did nothing — every syntax and unit check was green; only the real-browser test showed it. Those members cannot be replaced by a page, so they are used directly. Rule: capture builtins from where they actually live, and prove a new MAIN-world script runs in a real page before calling it done.
- **A test must reproduce the condition it claims (C42).** Playwright's `page.evaluate()` runs with a user gesture, so "a prompt WITHOUT a click" can never be tested through it — the page must make the call itself. Two more test faults were found the same way: a form action without the test server's port (navigation to a dead port read as "blocked"), and a test page whose whole document contained a `<video>`, which hid a real weakness: the video-player exception let any page containing a video re-enter fullscreen. Fixed in the rule (html/body never count; a player must hold a video with a source), not by changing the test to pass.
- **Protections interact — test one alone when another legitimately changes the outcome.** At level 3 protection 19 sandboxes the page without `allow-modals`, so Chrome itself suppresses every "Leave site?" prompt; the e2e switches 19 off for the two cases that test protection 3, and says why.
- **A list tool must record its own rebuild (C44).** `build-spam-tlds.mjs` wrote `data/spam-tlds.js` but never its `data-sources.json` entry — the register had been updated by hand. It now calls `recordList()` like every other list tool, and the 4.6 refresh went through the gate instead of around it.
- **Privacy as a design constraint (user requirement):** the "leave the site" feature keeps NO history — it steps back and reads only the tab's current address; the back-button-trap fix counts only the page's own entries in the page's memory. A design that needed a record of visited sites was rejected before it was built.
- **Copies in page scripts are proven equal (C39a/B2):** `check-shipped-terms.mjs` now also checks every `MSG_*` copy in `security/*.js` against `data/message-types.js` and named shared constants across scripts (`PASSWORD_SUBMIT_EVENT`) — fault-verified by changing each copy.
- Renumbering (21 → 25 protections) swept every "protection N" reference by MEANING, not by number: several were already stale from earlier renumberings.
- Fault check (C42): the new unit and browser tests exercise protections that do not exist in 4.5.9 (every case fails there by construction); within 4.6.0 each browser case was seen failing first for a real reason before it passed.

---

**v17 changes** (3P Matrix 4.5.8 → 4.5.9 — what changed and why):
- **Reuse runs both ways between sibling projects (C21).** DownloadSentinel 3.5.4 ported the active-threat floor from 3P Matrix and improved it on the way (it also checks the original link, and does not count `explained` rows); 3P Matrix never took the improvements back. Found only while porting 3P Matrix 4.5.8 to DS 3.5.5 — a GitHub release `.exe` redirects to an extensionless `release-assets.githubusercontent.com` path, so 3P Matrix's final-address-only check missed exactly the campaign's main shape (32% of the URLhaus feed). Rule: when porting in one direction, diff the sibling's version of the same mechanism and port its improvements back in the same pass. Fault-verified: the new cases in `test-download-active-threat` fail on 4.5.8.

---

**v16 changes** (3P Matrix 4.5.7 → 4.5.8 — what changed and why):
- **One fact, one signal.** The new ≥ 650 MB tier of the extensionless-binary rule and DownloadSentinel's "exceeds VirusTotal maximum" check describe the same fact (too big for an AV scan). The tier replaces Check 7 for that file instead of stacking on it. The 650 MB value is declared once (`SCORING_CONFIG.VT_MAX_BYTES`) and read by both checks, and the MB unit once (`BYTES_PER_MB`); `StagingCheck.js`'s typed `1024 * 1024` was swept in too.
- **A signal added after a verdict must update the verdict's own wording.** Real report: the download warning showed "no other corroborating signal, so halved" directly above "Currently used to deliver malware". DownloadSentinel decides on halving inside `evaluateHostReputation()`, and 3P Matrix appends the active-threat signal afterwards. First fix (carrying the unhalved row so the later step could undo it) was replaced the same day by the simpler rule the user asked for: with an active-threat hit the platform row is left out in both checks (one fact, one signal), and the download verdict and headline are rebuilt from the floored score with DownloadSentinel's own `classifyByScore()`/`heuristicLabel()` — the engine had said "No alarming signals found — probably safe" above the malware line whenever VirusTotal had no rating. Signal names and the active-threat label are declared once in `data/active-threat-hosts.js` (were typed in three files). Consumer inventory (C39a): the site check and the download check are the only two places that score a host.
- **Changing a default migrates only untouched data.** The new DNS default (Control D + DNS4EU) reaches existing users through schema 5, and only when their stored pair equals the old default for their region. The old default is kept as a named constant (`LEGACY_DNS_DEFAULT`) read only by that migration. A user who deliberately picked the old default looks the same as one who never changed it; the changelog says so.
- **C42 applied:** the new cases in `test-dns-block-styles`, `test-large-binary` and `test-download-active-threat` were run against 4.5.7 first. They fail there and pass on 4.5.8.

---

**v15 changes** (3P Matrix 4.5.5 → 4.5.6 — what changed and why):
- **A trust list is code: every entry needs a stated reason, a precise category and a gate against the risk lists.** Real report: an 80 MB extensionless binary from `cdn.discordapp.com` downloaded with no check at all. Cause: Discord had been added to the built-in whitelist in 0.2.4 as a "meeting embed" (it is a chat/community platform), and the whitelist exempts the download check — while DownloadSentinel's own risk list marks Discord's attachment hosts as risky. Nobody had compared the two lists. A full review then found eight more wrong entries (itch.io — a self-service executable marketplace; openai.com — left behind when the AI category was removed in 4.3.6; an insurer and an analytics service filed as payment; FingerprintJS; steamcommunity.com) and a catch-all category ("Sign-in, CAPTCHA, video or JS library") that let misfits hide. Fix: one `[host, type, reason]` row per entry in 12 precise categories, removals recorded with their reason (`BUILTIN_REMOVED`), the popup summary derived from the categories (C39a), and `tools/check-whitelist.mjs` (Part D step 55) failing on a missing reason, an entry that overlaps any download risk list, or a removed host coming back — fault-verified by re-inserting discordapp.com.
- **Hand-curated "from general knowledge" is a draft, not a decision (C24).** The 0.2.4 header said so ("review before relying on it"); the review never happened. A list that grants trust gets the same review as a code change, entry by entry, before it ships.
- **Removing a trust entry exposes every rule it was hiding (C39a consumer inventory).** Taking Discord off the whitelist made discord.com itself warn as a suspicious site: the site check scored DownloadSentinel's "misused for malware delivery" list on a plain visit. User decision: that list scores a page visit only for a host someone created on the platform (login.duckdns.org), never the listed site itself; downloads keep the full score. Found by replaying the real case end to end after the change, not by the checks — replay a reported case on the fixed build before calling it done.
- **New download rule (user request):** a large (≥ 50 MB) extensionless generic binary from a file-sharing host scores −30 instead of −15 (DownloadSentinel Check 26) → "Probably Suspicious" for the real case; `tools/test-large-binary.mjs`, fault-verified. The shared DS library changed — port to DownloadSentinel.
- Shared: `tools/export-whitelist.mjs` writes the list as JSON (docs: `builtin-whitelist.json`) so DownloadSentinel and uBlock Stripped Dynamic can apply the same review (C22).

---

**v14 changes** (3P Matrix 4.5.4 → 4.5.5 — what changed and why):
- **Never destroy the user's object before the user decided — hold it, don't plan to recreate it.** Real report: "Download anyway" on the blocked-download notice did nothing for a SharePoint folder download. Protection 21 cancelled and deleted the download the moment it was blocked, and "Download anyway" asked Chrome to fetch the URL again from the service worker. That only works for a plain GET: SharePoint/OneDrive zips are the answer to a POST to a regional `*.svc.ms` host, other sites use one-time tokens or a page's `blob:` — the file was gone for good. 4.5.3 had patched one instance (blob: made warn-only) instead of the class. Fix: the download is paused (`chrome.downloads.pause`) while the notice is open; OK / closing / the sweep cancel it; "Download anyway" resumes the same download. Rule: an action that offers "undo" or "continue anyway" must keep the original until the choice is made — a re-creation path is a second, weaker implementation of the same object (C21) and fails on every case it cannot reproduce.
- **B7 again: state a visible decision depends on must survive the idle service-worker stop.** The blocked-download list lived in SW memory; after ~30 s on the notice its buttons answered "no longer active". Moved to `chrome.storage.session` as an explicit lane (`DOWNLOAD_BLOCK_PHASE` HELD → ALLOWED, B3a), with the notice's window id inside the entry so closing it is still recognised after a restart. Tested by stopping the service worker (CDP `ServiceWorker.stopAllWorkers`) between block and choice.
- **C39a: a UI promise is a spec.** Options said "the page the download came from counts too"; the code used the page only when the file had no host — so a trusted `hogeschooltio.sharepoint.com` did not cover its own zips from `*.svc.ms`. Fixed in the one consumer function (`isTrustedDownload`, used by protections 12 and 21) — at levels 1–3 only (`DOWNLOAD_PAGE_TRUST_LEVELS`, user decision: levels 4–5 never widen trust); Options states both level rules from derived keys, never typed numbers.
- **C42 applied to the new tests:** every new e2e case was run against the 4.5.4 extension first — four fail there (paused-not-cancelled, same download id continues, continue after a SW restart, page trust) and pass on 4.5.5; one ("closing the notice cancels") passes on both and is kept as a regression guard only.

---

**v13 changes** (3P Matrix 4.5.3 → 4.5.4 — what changed and why):
- **C44 — every shipped data list is rebuilt by a tool in THIS project, registered, and checked for completeness.** Real gap, flagged by the user: of the eleven lists in `lib/downloadsentinel/util/*.default.js`, only five had a 3P Matrix tool; the Public Suffix List, Brands, GovSuffixes and four curated lists could only be rebuilt with DownloadSentinel's tools (a sibling repo with another folder layout). Consequence found while closing it: the shipped PSL (2026-10-21) was older than the PSL snapshot 4.5's PlatformSuffixes was built from — two lists derived from the same upstream file, from two different releases. Closed with native tools (`update-psl.mjs`, `gen-brands-data.mjs`, `build-curated-lists.mjs`), one shared format/IO module (`list-modules.mjs`), every list in `data-sources.json`, and `check-list-freshness.mjs` extended to fail on an unregistered list, a drifted entry count, and two lists from one snapshot recording different releases (`sameSnapshotAs`). All other lists rebuilt bit-identical.
- **C45 — MV3 runtime cost is designed, not left to the engine** (perf analysis `claude/PERF_4.5.3_chrome_engine_and_proposals.md`). DNR is already the fast path; the cost 3PM added sat in service-worker wake-ups and needless Chrome writes. Eight concrete rules, each now in the code and guarded by `tools/test-perf-guards.mjs` (Part D step 54).
- **Overdue backward-compatibility code shipped in 4.5.0–4.5.3, because nothing checked the schedule.** Three blocks tagged `COMPAT-REMOVE ≥4.5` (schema-2 Show Matrix conversion, `MATRIX_LEGACY_SCOPES`, v1 backup format) were removed, and `tools/check-compat-remove.mjs` (Part D step 53, ported idea from DownloadSentinel) now fails the suite when a tagged block outlives its version. The C32 schedule comment existed; the gate did not — same lesson as the 4.5.0 Ground Rule: a written rule is not a step.
- **A browser test that could never pass was read as a product bug (C38/C42).** `e2e-flows.mjs` waited for the download-warning window with a predicate on `page.url()` at Chromium's `page` event — when the URL is still empty — so "an executable opens the warning window" timed out on 4.5.3 although the window opened. Diagnosed with a direct repro (the window was there), fixed in the harness (`waitForPageUrl()` waits for the URL to commit and releases its listener and timer on both paths). Rule: when a check fails, first prove whether the product or the check is wrong — never patch the product to satisfy a broken harness.

---

**v12 changes** (3P Matrix 4.5.2 → 4.5.3 — what changed and why):
- **Protection 21's "Download anyway" could not undo its own block for a page-export download.** Real report: at level 4 a risky download was correctly blocked, but clicking "Download anyway" on the notice did nothing — the file never came back. Root cause: `blockedAction()`'s bypass re-requests the file with `chrome.downloads.download({url: b.url})` from the service worker; a `blob:` URL (a page's own "Export"/"Save as" button — common on dashboards and report generators) is scoped to the tab that created it and does not resolve outside that page, so the call throws and the one-time bypass is burned for nothing. Fixed in `core/download-guard.js`'s `blockIfNeeded()` with a narrow `UNREPEATABLE_DOWNLOAD_RE` (`blob:` only) exemption, same reasoning and same place as the existing extensionless-binary (R1) exemption just above it: never block what "Download anyway" cannot actually undo — the download falls through to protection 12's ordinary warning instead. `data:` URLs are deliberately NOT included — they are self-contained and do download again successfully, so blocking (and bypassing) them still works and still should. Consumer inventory (C39a): the hard-block gate exists at exactly one call site (`blockIfNeeded()`, called from `onCreated` and `onChanged`'s late-entry branch only) and the bypass re-request at exactly one other (`blockedAction()`) — both in this same file; no duplicate copy elsewhere needed the same fix. Verified with a live `chrome.downloads`/`chrome.windows` mock driving the real module: a blob: export is no longer blocked at all (no `cancel()` call), and an ordinary blocked `.exe` still blocks and its "Download anyway" still works unchanged.

---

**v11 changes** (3P Matrix 4.5.1 → 4.5.2 — what changed and why):
- **C43 — no first-party code may trigger eval or hit an eval-related CSP limitation; a static pre-zip check enforces it.** Added after a CSP `EvalError` turned up during e2e testing of `ui/download-warning.html`. Two false leads were chased and discarded on contradicting evidence (a generic Playwright/CSP incompatibility — disproven by a clean isolation repro; a MAIN-world security scriptlet leaking into the extension's own page via a stale per-site lock — disproven by `script-builder.js`'s own lock-scoping logic, which can never produce `<all_urls>` from a lock). The real cause, confirmed by a direct, repeatable reproduction with a captured stack trace, is Playwright's own `page.waitForFunction()` polling implementation occasionally evaluating its predicate via an eval-based path when attached to a freshly-opened MV3 popup window — a test-tooling limitation, not a defect in this project's code. `tools/check-no-eval.mjs` (Part D step 52) statically scans every first-party `.js` file for a literal `eval()`, `Function()` constructor call, or a `setTimeout`/`setInterval` call given a string handler, and is deliberately *not* tripped by the security scriptlets (`security/sec-noeval.js` and siblings), which reach the real native functions through `Reflect.apply` indirection by design, never a literal call site. Verified clean against the real 4.5.1 tree: 58 first-party files, 0 hits.
- **Host-list rebuild gap closed (C27/C39a).** `data-sources.json`'s `host-list` entry (the merged HaGeZi DynDNS + HaGeZi Badware Hoster + Kees1958 risk table) had been registered but never actually rebuilt by anything in this project's own tools — the only script that did it, DownloadSentinel's own `update-lists.mjs`, hardcodes an `EXT_ROOT = REPO_ROOT/EXTENSION` sibling-folder layout matching neither the DS tools artifact nor this project's real `lib/downloadsentinel/{util,...}` tree, and DownloadSentinel's own tooling/repo was left untouched per instruction. Closed with a new, native `tools/rebuild-host-list.mjs` that ports the identical merge logic (same sources, same scores, same overlap-exclusion against this extension's own `SuspiciousDomains.js`/`RiskyHostingSites.js`) against this project's own file paths. Rebuilt result: still 2,642 domains (same data), now actually produced by a tool this project owns and registered for 4.5.
- **THIRD_PARTY_LICENSES.md attribution fix.** The uBlock Origin Lite / uBlock Stripped Dynamic row wrongly listed `data/suspicious-hosting.js` as ported from uBO — that file is Kees1958's own data (already correctly attributed in its own row) and was never uBO's. Removed from the uBO row; `data/network-data.js`'s uBO attribution on the same row was verified correct by reading its own header.
- **e2e-flows.mjs: 4 flaky live-browser window-open assertions replaced with a static desk-check, per instruction.** Each removed assertion's pass/fail is fully determined by a short, traceable code path (`classifyDownload()`/`onCreated()`, the `silentWhenInconclusive` branch in `onChanged()`, `downloadBlockReason()`'s level-4 exemption logic) — documented in a code comment at each removal site rather than re-asserted against real browser timing.
- **Scope note:** the half-yearly/calendar-based list-freshness cadence question is moot for this project — `check-list-freshness.mjs` was already version-triggered (`updateOn: "minor"`), not calendar-based; only DownloadSentinel's own separate, advisory-only freshness tool uses a calendar cadence, and it was not touched.

---

**v10 changes** (3P Matrix 4.2.3 — what changed and why):
- **C39a — end-to-end means every consumer; derived values are computed, never transcribed (tests included).** Added after a reported popup bug ("(5 outside safer regions)" typed as a literal)
  turned out to be one of nine sites left behind by the 4.2 protection renumbering — a partial fix that looked complete because the obvious consumers were updated. The principle requires an
  inventory of consumers before a change, a class-wide sweep after a report, derived values in UI **and tests**, and a static check (`tools/check-derived-literals.mjs`, Part D step 50).
- **Part D step 51 — shipped terms and MAIN-world constant copies.** Where the platform forces a copy of a constant (MAIN-world scripts cannot import), the copy is declared once per file and a check proves it equal to the source; terms that name a sibling project's features (uBD `$worryfree`, `$saferregions`, its log prefixes) fail the check in shipped code.
- **3P Matrix suite (4.2.3):** `tools/complete-check.mjs` (`npm run check`) wires 10 steps — suite-wiring, syntax, ESLint (no-undef, no-unused-vars, func-style), spam-tlds source, protection keys, magic numbers (no typed number outside a named constant — the user's standing goal), derived literals (step 50), shipped terms (step 51), state migration, e2e flows. A skipped step ends INCOMPLETE (exit 3), never PASS (C38).
- **Shipped third-party data lists have a register and a freshness gate** (3P Matrix `data-sources.json` + step `list-freshness`): each list names its source, licence and rebuild tool, and a list marked `updateOn: "minor"` must be rebuilt for every minor release (not for patches) — the suite fails until it is. A list that ships without its rebuild tool in the tools artifact is a C27 packaging gap.
- **Lesson recorded with C39a:** an upgrade test must start from what the OLD version really stored (its schema number included) — a test seeded with current-schema data passes against a broken migration.
- This document is shared with uBlock Stripped Dynamic (C22 — cross-variant consistency): port C39a and the checks back to that project's copy.

---

**v9 changes** (same self-application — what changed and why):
- **C41 — every data element gets a CRUD check (Created · Read · Updated · Deleted), every process gets an Initiate → Perform → End check.** Added after a real report on `@@domain$worryfree`: the option was documented in tooltips but could only be *created* through one of its three channels (the Allow list tab — the built-in quick-fixes list silently dropped it and the ABP-import editor never saw it); its list was *created* and *read* but never *exported* (a settings backup silently lost it); and an Allow-list change did not reach one of its dependents (the content-script exclusions only refreshed at the next session start). Every mechanical check still passed, because each was "a feature added at one entry point and forgotten at its siblings" — a missing CRUD letter or a missing lifecycle step, which no existing check named. The principle makes the letters and steps explicit; `tools/check-crud-lifecycle.mjs` (suite step 49) enforces what is mechanical and fails by default for anything new and unregistered (the C25 pattern).
- **Part D re-synced** with the real suite: steps 39–49 added (they had been added to `complete-check.mjs` without being recorded here — the same drift v6 and v7 already named).

---

**v8 changes** (same self-application — what changed and why):
- **C38 — a check that did not run has not passed.** Added after the audit after 9.7.5 found that Knip (step 17) had crashed on every run while "informational", and that all five informational steps swallowed a failure to run. Every check now has three distinct outcomes; "did not run" always fails.
- **Seven new principles (C31–C37)**, from a collected pass over Chrome-specific extension best practices, keeping only the items this document did not already cover: C31 extension messages are JSON-serialized (Chapter 2); C32 storage schema versioning and C33 no dynamic `import()` in the service worker (Chapter 3); C34 `use_dynamic_url`, C35 MAIN-world builtin tampering, C36 the permission-added-in-update disable trap, and C37 release-pipeline/account security (Chapter 4). Each carries a status line for this codebase verified by grep at 9.7.5 (C24), so it's clear which ones are already satisfied and which are open gaps.

---

**v7 changes** (same self-application — what changed and why):
- **Two-tier changelog policy made explicit and corrected in the Ground Rules and B4 (by explicit decision).** The old text said every version gets a detailed "what and why" changelog entry in `CHANGELOG.md`. That no longer matches how the project works, and had already drifted from it since 9.7.1: `CHANGELOG.md` ships INSIDE the extension and is a short, user-facing summary — *what* changed, never *how* — while the detailed technical record lives in `CHANGELOG_HISTORY.md` (docs zip, never shipped) and is written **only for big changes**. A one-line tweak does not get a technical write-up; a new feature, a bug-class fix, a refactor, or a batch of principle fixes does. Every other mention of "the CHANGELOG" / "a CHANGELOG entry" in this document (C21, C23, C25 …) means `CHANGELOG_HISTORY.md`, since that is where root causes are recorded.
- **Docs-zip / extension-zip contents corrected** to match `tools/package-release.mjs` (the extension zip carries the user-facing `CHANGELOG.md`, `LICENSE.txt` and `THIRD_PARTY_LICENSES.md`; the docs zip carries `CHANGELOG_HISTORY.md`).
- **Part D extended** with the steps that had been added to `complete-check.mjs` without being recorded here (30–32), plus the two new ones: **33 — manifest permissions vs `browser.*` API usage** (the 8.6.0 lesson finally automated; proven able to fail by injection) and **34 — the optimization-change dry-run, which had real assertions but was wired into nothing**. Two maintenance-checklist bullets added for the two real gaps 9.7.3 found: a check script that isn't wired into the suite protects nothing, and lint globs that name a directory that no longer exists silently exempt real code from every lint rule.

---

**v6 changes** (same self-application as v5's own block below):
- **Part D fully re-synced with the real `complete-check.mjs`.** The suite grew from 16 steps to 29 across a real working session (Knip, depcheck, a version-congruence check, style-guide-derived stylelint rules, three checks ported from a retired stopgap script, two e2e scripts upgraded from eyeballed output to real assertions, madge, jscpd, c8, and a semgrep-based cross-check) without this document being updated alongside — step 16 (a differential format-equivalence check) had no entry here at all, and the numbered list stopped at 15 while the real script kept going. Renumbered and rewritten in full, one bullet per real step, at the same level of "why this exists, not just what it does" as the rest of this document — a stale audit doc describing 16 steps while the real suite runs 29 is exactly the kind of gap this document exists to prevent everywhere else.
- **Maintenance checklist extended** for the tool categories the new steps actually introduced: documented false-positive classes for informational checks, CLI-invoked (not imported) devDependencies needing an explicit unused-dependency exemption, new tool config files needing explicit artifact registration, and — the one with real teeth — a claimed improvement from a newer/more-structurally-aware check over an older one must be verified with a synthetic test case before being trusted, not just asserted (this is C25's own convention, applied here to a tooling-comparison rather than a codebase bug scan; a real synthetic-arrow-function test on step 29 vs. step 14 is what it looked like in practice).
- A stale cross-reference from the old numbering (a maintenance-checklist bullet pointing at "step 15" for a principle that was never actually step 15) was found and fixed while renumbering — worth naming as its own lesson: renumbering a list without grepping the rest of the document for references *into* that list is exactly how a doc quietly goes stale in a second place while being fixed in the first.

---

**v5 changes** (applying this document's own B4 to itself — what changed and why, not just that it did):
- **New Ground Rule — multi-artifact packaging integrity.** Direct response to a real incident: a "code-only" export (made to support auto-update, intentionally excluding docs and the unsafe-companion-file split) silently became the sole basis for every subsequent session from v8.2.0 onward, permanently dropping `tools/build-rulesets.mjs` and the entire 16-step verification suite for three minor versions before anyone noticed. Nobody deleted these files on purpose — a partial export was treated as if it were the whole project, with no manifest anywhere recording what that export deliberately excluded, so no later session had any way to know something was missing at all. Full worked example below.
- **New Ground Rule — exactly three release zips, each rebuilt only if its own contents changed.** Formalizes what the same incident's root cause makes necessary: extension, tools, and docs are three independently-versioned artifacts of one source tree, not one bundle. See below for the manifest convention that keeps them honest.
- **Ground Rule strengthened — "regression by source rollback"** now explicitly covers partial/derived exports (a "code-only" build, a stripped submission package), not only older full versions. A derived export missing files on purpose is not the same failure as an older version missing files because they weren't written yet — but both leave a session unable to tell "missing because excluded" from "missing because never existed," which is the actual danger.

---

### uBD manual

Since v13 the file is `Xplainer_Programming_principles_conscript.md` (owner's rename); before that it was
`Xplainer_Programming_principles_audit_v5.md`, the name older changelog entries still use. `tools/package-release.mjs`
(`DOC_FILES`) lists it.

- **v16 (11.3.0)** — A10: UI consistency after every functional change — visible texts, hover texts, levels and
  the data tables that feed them are swept in the same change (owner's rule, after repeated reminders).
- **v15 (after the 11.0.2 audit)** — From an external review of v14, weighed against one condition: nothing may make
  the code less robust or less future-proof. Added: C49 threat model (attack sources mapped to existing rules); C50
  input limits checked before reading (real gap: three file imports read whole files unchecked); C52 logs disclose
  nothing unexpected; F-URL-1 scheme check before navigation (already followed); C54 third-party intake gate and C55
  new-code gate with fault containment (owner's request: keep defects from entering with third-party or new code);
  steps 92–93 check the file imports and tier direction; C56–C58 page-script footprint, DOM/MutationObserver work, worker cold start, baseline-relative performance; C59
  technical-debt register; C51 generated-input (fixed seed) and differential tests; C60 minimum Chrome version. Refined:
  C6 (one hand-written validator per data type), C10 (Input trust / Errors header lines), C15 (direction check
  planned), C19 (a reason per permission), C37 (zip hashes, `npm audit`, dependency and data provenance), C47
  (`isTrusted` is not authority), B6 (cost in the bound comment), B14 (measure, don't ban on theory); a *Check* line
  for new rules; new rules may tighten, never relax. **Not adopted, with reason:** a JSON-schema library and lazy
  loading (new runtime code / a load that can fail), stored security event logs (a browsing record), hard millisecond
  budgets (flaky; relative gate instead), a transparency dashboard (new feature surface), SBOM and signed metadata
  (lockfile and Web Store signing cover them), six new chapters (rules would get two homes). Checks marked *planned*
  are not steps yet.
- **v14 (10.7.13–10.7.15)** — After the uBO picker UXSS review (GHSA-cmqw-9r2w-6wv2; uBD was not affected) and the
  MalwareTips review of C19/C31: C31 rewritten (JSON messaging kept because it is the safer format; Chrome 148's
  structured-clone opt-in not used, step 33 fails on the key); C19 corrected against Chrome's DNR reference
  (`getMatchedRules` also works with an `activeTab` grant — the ban is project policy; the "rejected for declaring the
  feedback permission" claim removed); C19 checklist gained the explicit extension-page CSP and "no empty
  `externally_connectable`" (shipped in 10.7.13, Chrome warned that nothing can connect, removed in 10.7.14); F-TRUST-3
  (stylesheet-escape guard on every entry path); new C47 and F-TRUST-4 (in-page UI: `isTrusted`, `window`-capture
  listeners), applied in 10.7.15; C3 notes the sender-kind rule 3P Matrix adopted as its C46 in 5.0.6.
- **v13 (10.7.6, after release)** — Restructured into five parts in design-and-delivery order: Architecture, Security,
  Performance, Principles, Cooperation; release-process rules gathered in one chapter; an ID index added. Every ID kept.
  Two internal contradictions resolved in favour of how the project works today: B4's table placed `CHANGELOG.md` inside
  the extension zip (it has been in the docs zip since 10.1.4), and B2a's example built HTML text from values (now
  `textContent`, per F-SINK-1). The owner's standing working rules already in force (wording fixes do not bump the
  version, every code change includes a full filter update, real-Chrome tests only after asking, no irrelevant impact
  warnings, short decision questions) are written into Chapters 13–14.
- **v12 (10.7.6, audit of 10.7.5)** — Chapter 0 Forbidden practices (now Chapter 9). B13 extended with Chrome's static
  ruleset limits (100 / 50 / 30,000; step 78). Project-status notes on C3, C7, C16, C17 (ES-module worker, route table,
  module page scripts). Storage visible to pages and sender trust (step 76). B3b: the background deadline is an alarm.
  B15/B13: one network parser; regex rules gated by Chrome at build time. C5 extended: declared expected errors, failures
  shown where the user acted, no raw promise-chain locks (steps 72–73).
- **v11 (10.4.10)** — Pre-zip principles gate G1–G8 (owner: act on the principles and check before each zip). The 3P
  Matrix and uBlock-Stripped-Dynamic copies merged. G6 extended: migrations proven in a real browser from the old
  version's storage and across a restart. Part D numbering of the two projects reconciled.
- **v10 (3P Matrix 4.2.3)** — C39a: end-to-end means every consumer; derived values everywhere, tests included
  (`check-derived-literals.mjs`). Shipped terms and MAIN-world constant copies. Data-list register and freshness gate.
  Upgrade tests start from what the old version really stored.
- **v9** — C41: CRUD for every data element, Initiate → Perform → End for every process (`check-crud-lifecycle.mjs`,
  step 49). Part D re-synced (steps 39–49).
- **v8** — C38: a check that did not run has not passed (the Knip incident). C31–C37 from a pass over Chrome extension
  best practices, each with a status line verified by grep at 9.7.5.
- **v7** — Two-tier changelog policy made explicit (B4). Zip contents corrected to match `package-release.mjs`. Steps 33
  (permissions ↔ API usage, the 8.6.0 lesson) and 34 (an unwired dry-run) added; unwired checks and stale lint globs added
  to the maintenance checklist.
- **v6** — Part D fully re-synced with the real suite (16 → 29 steps). Maintenance checklist extended for informational
  checks, CLI-invoked dependencies and tool config files; a claimed improvement of a newer check must be proven with a
  synthetic case. Lesson: renumbering a list without grepping for references *into* it leaves the document stale
  elsewhere.
- **v5** — Multi-artifact packaging integrity (the code-only export incident, 8.2.0–8.3.0). Exactly three release zips,
  each rebuilt only when its content changed. "Regression by source rollback" extended to partial exports.

### This manual

The merged manual continues the 3PM manual's numbering (v24 was the last 3PM manual).

- 2026-12-04: merged from the two manuals above (Appendix A for the numbers).
- 2026-12-09: Chapter 10 — no coding until the design is agreed; only change code when asked; never assume.

**v25 changes** (2026-12-09):
- **GitHub first, then the zip** (Chapter 11 "Versions" and FAMILY_RULES, hard gate): check the Chrome Web Store
  version, set the version above the store, `main` and every branch, push the release source to `main`, and only then
  build the zip from that commit. Replaces "a zip is not finished until it is on `main`", which still allowed a zip
  to be handed over before the push — exactly how uBD 11.3.7 was lost from GitHub.
- **Delete what is superseded** (FAMILY_RULES, hard rule): a replaced file, manual, list, tool or branch is deleted in
  the same change; git history is the archive. The two old manuals and their PDFs were deleted.
