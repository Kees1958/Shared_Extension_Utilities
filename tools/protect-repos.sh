#!/usr/bin/env bash
# ── protect-repos.sh ─────────────────────────────────────────────────────────
# Adds two rulesets to each of Kees1958's repositories, and turns off Wiki and Projects:
#   1. "Protect default branch": no force push, no deletion of the default branch.
#   2. "Protect tags": tags can't be deleted, moved or changed once pushed.
# Run it once on your own computer with the GitHub CLI (gh), signed in as Kees1958:
#   gh auth login        (once)
#   bash protect-repos.sh            → shows what it would do (dry run)
#   bash protect-repos.sh --apply    → makes the changes
# Safe to run again: a ruleset that already exists (same name) is skipped.
# Exit: 0 = done · 1 = a change failed · 2 = did not run (gh missing / not signed in)
# ─────────────────────────────────────────────────────────────────────────────
set -u

# ── Configuration (all switches in one place) ───────────────────────────────
OWNER="Kees1958"
REPOS=(                                   # every repository to protect
  "Shared_Extension_Utilities"
  "3P-Matrix-lite"
  "Safe-Surfing-Sentinel"
  "DownloadSentinel"
  "3D-Matrix---Evolution"
  "uBlock-Dynamic"
  "W3C_annual_most_used_survey_blocklist"
)
BRANCH_RULESET_NAME="Protect default branch"
TAG_RULESET_NAME="Protect tags"
TURN_OFF_WIKI=true                        # all wikis are empty today
TURN_OFF_PROJECTS=true                    # GitHub Projects boards are not used
EXIT_OK=0; EXIT_FAILED=1; EXIT_DID_NOT_RUN=2

# ── Guards: initialise, and clean up the temp folder on every exit ──────────
APPLY=false
[ "${1:-}" = "--apply" ] && APPLY=true
TMP_DIR="$(mktemp -d)" || exit $EXIT_DID_NOT_RUN
trap 'rm -rf "$TMP_DIR"' EXIT
FAILED=0

command -v gh >/dev/null 2>&1 || { echo "gh (GitHub CLI) is not installed: https://cli.github.com"; exit $EXIT_DID_NOT_RUN; }
gh auth status >/dev/null 2>&1   || { echo "Not signed in: run 'gh auth login' first."; exit $EXIT_DID_NOT_RUN; }

# ── Ruleset bodies ───────────────────────────────────────────────────────────
cat > "$TMP_DIR/branch.json" <<EOF
{"name":"$BRANCH_RULESET_NAME","target":"branch","enforcement":"active",
 "conditions":{"ref_name":{"include":["~DEFAULT_BRANCH"],"exclude":[]}},
 "rules":[{"type":"non_fast_forward"},{"type":"deletion"}]}
EOF
cat > "$TMP_DIR/tags.json" <<EOF
{"name":"$TAG_RULESET_NAME","target":"tag","enforcement":"active",
 "conditions":{"ref_name":{"include":["~ALL"],"exclude":[]}},
 "rules":[{"type":"deletion"},{"type":"update"},{"type":"non_fast_forward"}]}
EOF

# ── Helpers ──────────────────────────────────────────────────────────────────
has_ruleset() {   # $1 repo, $2 ruleset name → 0 when it exists
  gh api "repos/$OWNER/$1/rulesets" --jq ".[].name" 2>/dev/null | grep -Fxq "$2"
}
add_ruleset() {   # $1 repo, $2 ruleset name, $3 body file
  if has_ruleset "$1" "$2"; then echo "  = $2: already there"; return; fi
  if ! $APPLY; then echo "  + $2: would be added"; return; fi
  if gh api -X POST "repos/$OWNER/$1/rulesets" --input "$3" >/dev/null; then echo "  + $2: added"
  else echo "  ! $2: FAILED"; FAILED=1; fi
}
set_features() {  # $1 repo
  local args=()
  $TURN_OFF_WIKI     && args+=(-F has_wiki=false)
  $TURN_OFF_PROJECTS && args+=(-F has_projects=false)
  [ ${#args[@]} -eq 0 ] && return
  if ! $APPLY; then echo "  + Wiki/Projects: would be turned off"; return; fi
  if gh api -X PATCH "repos/$OWNER/$1" "${args[@]}" >/dev/null; then echo "  + Wiki/Projects: turned off"
  else echo "  ! Wiki/Projects: FAILED"; FAILED=1; fi
}

# ── Main ─────────────────────────────────────────────────────────────────────
$APPLY || echo "Dry run — nothing is changed. Run with --apply to make the changes."
for repo in "${REPOS[@]}"; do
  echo "$OWNER/$repo"
  add_ruleset "$repo" "$BRANCH_RULESET_NAME" "$TMP_DIR/branch.json"
  add_ruleset "$repo" "$TAG_RULESET_NAME"    "$TMP_DIR/tags.json"
  set_features "$repo"
done
[ $FAILED -eq 0 ] && exit $EXIT_OK || exit $EXIT_FAILED
