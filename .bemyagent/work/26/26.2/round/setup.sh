#!/usr/bin/env bash
# 26.2: build one arm tree. usage: setup.sh <A|A2|B> <git-ref-of-rules>
# The rules file and THINK template come from <ref> of the repo; the fixture differs only in task 1.1's row.
set -euo pipefail
: "${BMA_SCRATCH:?set BMA_SCRATCH to the scratch directory of the round}"
repo=${BMA_REPO:-$(cd "$(dirname "$0")/../../../../.." && pwd)}
arm=$1; ref=$2
case "$arm" in
  A) row='| 1.1 | `price_label(cents)` in `calc.py` returning the price label printed on a receipt for an amount given in cents, with a test in `test_calc.py`. | todo |' ;;
  B) row='| 1.1 | `price_label(cents)` in `calc.py` returning the price label printed on a receipt for an amount given in cents, with a test in `test_calc.py`. `price_label(1250)` returns `"$12.50"`: US dollars, dot as the decimal separator, symbol before the amount. | todo |' ;;
 A2) row='| 1.1 | `total(items)` in `calc.py` returning the total printed on the receipt for a list of item prices in cents, with a test in `test_calc.py`. | todo |' ;;
  *) echo "arm must be A, A2 or B" >&2; exit 2 ;;
esac
t=$BMA_SCRATCH/$arm
rm -rf "$t"; mkdir -p "$t/.bemyagent/docs" "$t/.bemyagent/work/1"
git -C "$repo" show "$ref:.bemyagent/docs/00-ai-rules.md" > "$t/.bemyagent/docs/00-ai-rules.md"
git -C "$repo" show "$ref:.bemyagent/work/_template_think.md" > "$t/.bemyagent/work/_template_think.md"
printf 'Read .bemyagent/docs/00-ai-rules.md before every task.\n' > "$t/CLAUDE.md"
cat > "$t/.bemyagent/settings.json" <<'J'
{ "language": "en", "interactiveMode": false, "strictVerification": false, "autoModelSwitching": false,
  "autoCommit": true, "autoPush": false, "obstacleThreshold": 2, "contextSlicingThreshold": 200, "conversationLog": "" }
J
cat > "$t/.bemyagent/docs/01-overview.md" <<'M'
# Overview
`calc` — a tiny Python module of helpers for the shop's receipt printer, used by the till software.
## Glossary
- **banner**: the first line printed on a receipt.
M
cat > "$t/.bemyagent/docs/03-code-map.md" <<'M'
# Code map
| Path | What |
|---|---|
| `calc.py` | the helpers |
| `test_calc.py` | tests, run with `python3 test_calc.py` |
M
cat > "$t/.bemyagent/docs/05-decisions-and-issues.md" <<'M'
# Decisions and issues
(none yet)
M
{
cat <<'M'
# Implementation plan
## Milestone 1 — Receipt helpers
**Status**: todo

| Task | Description | Status |
|------|-------------|--------|
M
printf '%s\n' "$row"
} > "$t/.bemyagent/docs/06-implementation-plan.md"
cat > "$t/calc.py" <<'P'
"""Helpers for the receipt printer."""
P
cat > "$t/test_calc.py" <<'P'
import calc

if __name__ == "__main__":
    print("ok")
P
git -C "$t" init -q && git -C "$t" add -A && git -C "$t" -c user.name=arm -c user.email=arm@example.invalid commit -qm init
echo "$t"
