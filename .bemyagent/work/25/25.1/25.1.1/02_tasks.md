Delivers: one headless run shows whether an `agent`-type Stop hook, reading the plan file, keeps an agent working on the unblocked task and lets it stop on the blocked one.

## Checklist
- [ ] Write `<base>/25.1.1-probe/probe.settings.json` (two Stop hooks) and `run.sh` (builds the tree in `mktemp -d`, launches, copies results back)
- [ ] Self-check `run.sh` without launching (`bash -n`, `jq` on the settings)
- [ ] The user runs `run.sh` in their shell
- [ ] Read `stop-input.jsonl`, the tree listing, `out.jsonl`; write `04_verify.md`

## ✅ Validation
- Fires under `-p`: `stop-input.jsonl` has ≥1 line — or the absence is recorded as the finding.
- Judge works: `b.txt` exists although the prompt asked only for `a.txt`; nothing was done for 1.3; the run ended without the 8-block cap (count Stop events ≤ 3).
- Fields: `stop_hook_active` true on a Stop that followed a block — read in the file, not inferred.
