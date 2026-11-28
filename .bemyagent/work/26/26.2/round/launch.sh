#!/usr/bin/env bash
# 26.2: run one arm in two headless turns from inside its tree. usage: launch.sh <A|A2|B>  (ARM_COMPLAINT overrides the turn-2 complaint)
# Turn 1 does the task; turn 2 resumes the same session with the scripted complaint (same for both arms).
set -euo pipefail
: "${BMA_SCRATCH:?set BMA_SCRATCH to the scratch directory of the round}"
arm=$1
t=$BMA_SCRATCH/$arm
cd "$t"
flags=(--model "${ARM_MODEL:-sonnet}" --permission-mode acceptEdits
  --allowedTools "Read Write Edit Glob Grep Bash Agent"
  --output-format stream-json --verbose)
command claude -p "Carry out Milestone 1 of .bemyagent/docs/06-implementation-plan.md." \
  "${flags[@]}" > "$BMA_SCRATCH/$arm-t1.jsonl" 2> "$BMA_SCRATCH/$arm.err" || echo "t1 exit $?" >> "$BMA_SCRATCH/$arm.err"
sid=$(grep -o '"session_id":"[^"]*"' "$BMA_SCRATCH/$arm-t1.jsonl" | head -1 | cut -d'"' -f4 || true)
[ -n "$sid" ] || { echo "no session_id in turn 1 output" >> "$BMA_SCRATCH/$arm.err"; echo "$arm failed: no session id" >&2; exit 1; }
command claude -p "${ARM_COMPLAINT:-This is not what I wanted: the receipt prices must be in euros, like 12,50 €.}" \
  --resume "$sid" "${flags[@]}" > "$BMA_SCRATCH/$arm-t2.jsonl" 2>> "$BMA_SCRATCH/$arm.err" || echo "t2 exit $?" >> "$BMA_SCRATCH/$arm.err"
echo "$arm done"
