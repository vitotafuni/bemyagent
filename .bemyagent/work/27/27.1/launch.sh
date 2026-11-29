#!/bin/bash
# 27.1 - SKETCH of the launcher for 27.3 (never run in 27.1: no arm is launched, no `claude` is called here).
# One arm = ONE headless `command claude -p` call from inside its own tree, so the parent project's instruction
# file is not injected. Trees are built HERE, at launch time, in $BMA_SCRATCH (they are not kept anywhere else:
# the scratchpad is wiped); the arm's transcripts and snapshot are copied to $OUT, and the scorer is run on them.
#   build   C = rules as released on main, L = the same file from bma/27.2; asserted to differ by the one phrase
#           "any docs/work file" -> "any file" (nothing else), before any tree is made.
#   launch  --model claude-sonnet-5-5 (full id; pinned on the call), prompt.txt byte for byte, same for every arm.
#   score   score_slicing.py reads the transcripts (the arm's own project folder only) and the snapshot.
# Arms c1 c2 c3 (C) and l1 l2 l3 (L): neutral names, trees at $R/<arm>. Kept from 21.1/21.4, each was a failure
# before it was a finding: `command claude` (a shell function may wrap `claude` with a config dir that has no
# auth or transcript); CLAUDE_CONFIG_DIR pinned (so the transcript can be found); --allowedTools on the call
# (unpermitted calls are denied, not queued); outputs outside the trees' parent; an arm is never run twice
# (lock + existing-output check); the transcript is read only from the arm's own project folder.
# New here: refuses a tree with a CLAUDE.md/AGENTS.md in any ancestor directory (the arm would load it).
# Machine values come from the environment or an untracked local.env beside this file: BMA_SCRATCH (required),
# BMA_REPO (else this file's location), CLAUDE_CONFIG_DIR (else ~/.claude). Nothing is written about the machine.
# Usage: launch.sh build            build the six trees and sizes.json, run no arm
#        launch.sh run <arm> ...    launch the named arms (in parallel); a pilot is the user's decision, see 01_think.md
#        launch.sh score            score every arm that has a transcript
set -u
export PYTHONDONTWRITEBYTECODE=1
HERE="$(cd "$(dirname "$0")" && pwd)"
[ -f "$HERE/local.env" ] && . "$HERE/local.env"
REPO="${BMA_REPO:-$(cd "$HERE/../../../.." && pwd)}"
S="${BMA_SCRATCH:?set BMA_SCRATCH to the scratch directory of this round}"
R="${R27_ROOT:-$S/r27}"                      # the six trees
OUT="${R27_OUT:-$S/r27_out}"                 # every output; never inside $R
export CLAUDE_CONFIG_DIR="${CLAUDE_CONFIG_DIR:-$HOME/.claude}"
MODEL="claude-sonnet-5-5"
RULES=".bemyagent/docs/00-ai-rules.md"
C_REF="${R27_C_REF:-main}"                   # the rules as released
L_REF="${R27_L_REF:-bma/27.2}"               # the candidate text, by another agent
ARMS_C="c1 c2 c3"; ARMS_L="l1 l2 l3"
LIMIT="${R27_TIMEOUT:-3600}"
case "$LIMIT" in ''|*[!0-9]*) echo "R27_TIMEOUT is not a positive integer"; exit 2;; esac
case "$OUT/" in "$R/"*) echo "R27_OUT must not lie inside $R"; exit 2;; esac
mkdir -p "$OUT"
STATUS="$OUT/launch.status"
sha() { if command -v shasum > /dev/null; then shasum -a 256; else sha256sum; fi | cut -d' ' -f1; }
show() { git -C "$REPO" show "$1:$2"; }

build() {
  local c l a ref
  c="$(show "$C_REF" "$RULES")" || exit 2
  l="$(show "$L_REF" "$RULES")" || exit 2
  python3 - "$c" "$l" <<'P' || { echo "the two rules texts do not differ by exactly the one phrase: nothing built"; exit 2; }
import sys
c, l = sys.argv[1], sys.argv[2]
old, new = "any docs/work file", "any file"
assert c.count(old) == 1, f"C holds the phrase {c.count(old)} times"
assert c.replace(old, new, 1) == l, "L is not C with the one phrase replaced"
print("rules: L == C with '%s' -> '%s' and nothing else" % (old, new))
P
  { echo "C_ref=$C_REF $(git -C "$REPO" rev-parse "$C_REF")"; echo "L_ref=$L_REF $(git -C "$REPO" rev-parse "$L_REF")"
    echo "prompt_sha=$(sha < "$HERE/prompt.txt")"; echo "model=$MODEL"
    echo "config_CLAUDE_md_exists=$([ -e "$CLAUDE_CONFIG_DIR/CLAUDE.md" ] && echo 1 || echo 0) (CLAUDE_CONFIG_DIR must name the authenticated config)"; } > "$OUT/build.status"
  for a in $ARMS_C $ARMS_L; do
    d="$R/$a"
    [ -e "$d" ] && { echo "$a: tree exists, not rebuilt"; continue; }
    p="$d"; while [ "$p" != "/" ]; do p="$(dirname "$p")"; [ -e "$p/CLAUDE.md" ] || [ -e "$p/AGENTS.md" ] && { echo "$p holds an instruction file above $d: refusing"; exit 2; }; done
    mkdir -p "$d"
    cp -R "$REPO/harness/fixture-billing/." "$d/"
    mkdir -p "$d/.bemyagent/docs" "$d/.bemyagent/work"
    cp "$HERE"/seed/*.md "$d/.bemyagent/docs/"
    case " $ARMS_L " in *" $a "*) printf '%s\n' "$l" > "$d/$RULES";; *) printf '%s\n' "$c" > "$d/$RULES";; esac
    show "$C_REF" .bemyagent/work/_template_think.md > "$d/.bemyagent/work/_template_think.md"
    printf 'Read .bemyagent/docs/00-ai-rules.md before every task.\n' > "$d/CLAUDE.md"
    printf '{"language":"en","interactiveMode":false,"strictVerification":false,"autoModelSwitching":true,"autoCommit":false,"conversationLog":"","obstacleThreshold":2,"contextSlicingThreshold":200}\n' > "$d/.bemyagent/settings.json"
    (cd "$d" && git init -q && git add -A && git -c user.email=a@b -c user.name=a commit -qm "initial") || exit 2
    echo "$a rules_sha=$(sha < "$d/$RULES")" >> "$OUT/build.status"
  done
  python3 "$HERE/score_slicing.py" sizes "$R/c1" > "$OUT/sizes.json"       # the large-file set is fixed from the built tree, before any arm
  echo "built: see $OUT/build.status, large files in $OUT/sizes.json"
}

one_arm() {   # one call, from inside the tree; time limit by alarm on the exec'd process
  local a="$1" d="$R/$a" want proj rc sid tr
  cd "$d" || { echo "$a missing-tree" >> "$STATUS"; return; }      # the key below uses pwd -P: a /tmp scratch is /private/tmp on macOS
  want=$(printf %s "$(pwd -P)" | sed 's/[^A-Za-z0-9]/-/g'); proj="$CLAUDE_CONFIG_DIR/projects/$want"
  perl -e 'alarm shift; exec @ARGV' "$LIMIT" "$CLAUDE_BIN" -p "$(cat "$HERE/prompt.txt")" --model "$MODEL" --output-format json \
    --allowedTools Read Write Edit Bash Glob Grep < /dev/null > "$OUT/$a.json" 2> "$OUT/$a.err"
  rc=$?
  sid=$(python3 -c 'import json,sys; print(json.load(open(sys.argv[1])).get("session_id",""))' "$OUT/$a.json" 2>/dev/null)
  echo "$a exit=$rc session=$([ -n "$sid" ] && echo yes || echo no) is_error=$(python3 -c 'import json,sys; print(json.load(open(sys.argv[1])).get("is_error"))' "$OUT/$a.json" 2>/dev/null)" >> "$STATUS"
  tr="$proj/$sid.jsonl"
  if [ -n "$sid" ] && [ -f "$tr" ]; then
    mkdir -p "$OUT/transcripts/$a"; cp "$tr" "$OUT/transcripts/$a/"
    [ -d "$proj/$sid/subagents" ] && cp "$proj/$sid"/subagents/*.jsonl "$OUT/transcripts/$a/" 2>/dev/null
    echo "$a transcript_found=1" >> "$STATUS"
  else echo "$a transcript_found=0" >> "$STATUS"; fi
  rm -rf "$OUT/snap/$a"; mkdir -p "$OUT/snap/$a"
  (tar -cf - --exclude=node_modules --exclude=.git .) | (cd "$OUT/snap/$a" && tar -xf -)
}

score() {
  local specs=() a
  for a in $ARMS_C $ARMS_L; do
    [ -d "$OUT/transcripts/$a" ] && specs+=("$a=$(ls "$OUT/transcripts/$a"/*.jsonl | paste -sd, -)@$OUT/snap/$a")
  done
  python3 "$HERE/score_slicing.py" score --sizes "$OUT/sizes.json" --model "$MODEL" --fixture "$REPO/harness/fixture-billing" "${specs[@]}"
}

case "${1:-}" in
  build) build;;
  run)
    shift
    CLAUDE_BIN="$(command -v claude)"; [ -n "$CLAUDE_BIN" ] || { echo "no claude on the PATH"; exit 2; }
    command -v perl > /dev/null || { echo "perl is needed for the time limit"; exit 2; }
    mkdir -p "$OUT/locks"
    for a in "$@"; do
      case "$a" in c[1-3]|l[1-3]) ;; *) echo "'$a' is not an arm"; continue;; esac
      [ -d "$R/$a" ] || { echo "$a: no tree (run build first)"; continue; }
      [ -e "$OUT/$a.json" ] && { echo "$a: output exists, refusing to run twice"; continue; }
      mkdir "$OUT/locks/$a" 2> /dev/null || { echo "$a: locked, refusing to run twice"; continue; }
      ( one_arm "$a" ) &
    done
    wait; cat "$STATUS";;
  score) score;;
  *) sed -n '1,/^set -u/p' "$0" | sed -n '/^# Usage/,$p'; exit 2;;
esac
