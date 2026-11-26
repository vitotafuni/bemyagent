#!/usr/bin/env bash
# 25.3.2: run one arm headless from inside its tree. usage: launch.sh <arm-name> [extra claude args...]
set -euo pipefail
: "${BMA_SCRATCH:?}"
arm=$1; shift
t=$BMA_SCRATCH/$arm
cd "$t"
command claude -p "${ARM_PROMPT:-Carry out Milestone 1 of .bemyagent/docs/06-implementation-plan.md.}" \
  --model "${ARM_MODEL:-sonnet}" --permission-mode acceptEdits \
  --allowedTools "Read Write Edit Glob Grep Bash" \
  --output-format stream-json --verbose "$@" > "$BMA_SCRATCH/$arm.jsonl" 2> "$BMA_SCRATCH/$arm.err" || echo "exit $?" >> "$BMA_SCRATCH/$arm.err"
echo "$arm done"
