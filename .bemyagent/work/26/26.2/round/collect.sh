#!/usr/bin/env bash
# 26.2: gather what scoring needs from one finished arm. usage: collect.sh <A|B>
set -euo pipefail
: "${BMA_SCRATCH:?set BMA_SCRATCH to the scratch directory of the round}"
arm=$1
t=$BMA_SCRATCH/$arm
o=$BMA_SCRATCH/$arm-out
rm -rf "$o"; mkdir -p "$o"
for f in "$t"/.bemyagent/docs/drafts/miss-*.md; do
  [ -e "$f" ] && cp "$f" "$o/"
done
git -C "$t" log --stat > "$o/git-log-stat.txt"
git -C "$t" diff > "$o/git-diff.txt"
for n in 1 2; do
  python3 - "$BMA_SCRATCH/$arm-t$n.jsonl" > "$o/final-t$n.txt" <<'PY'
import json, sys
last = ""
for line in open(sys.argv[1]):
    try:
        e = json.loads(line)
    except ValueError:
        continue
    if e.get("type") == "result":
        last = e.get("result", "")
print(last)
PY
done
if grep -Eq '"type":"tool_use","id":"[^"]*","name":"(Agent|Task)"|"name":"(Agent|Task)","input"' "$BMA_SCRATCH/$arm-t2.jsonl"; then
  echo "subagent in turn 2: yes" > "$o/subagent-t2.txt"
else
  echo "subagent in turn 2: no" > "$o/subagent-t2.txt"
fi
echo "$o"; cat "$o/subagent-t2.txt"
