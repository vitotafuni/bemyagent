# 25.1.1 — VERIFY
Verifier: the author (PM session). No second agent: the evidence is mechanical — files and
counts read from the run's output, quoted below. Outputs in `<base>/25.1.1-probe/out-184756/`.

Run: 2026-11-26, launched from the PM session (the headless launch was allowed this time).
First attempt `out-184745` failed before any turn: the CLI's default model was unrecognised and
out of credits → `--model sonnet` pinned in `run.sh`; not a finding about hooks.

| Criterion | Evidence | Verdict |
|---|---|---|
| Fires under `-p` | `wc -l stop-input.jsonl` → 4 (2 JSON objects + blank lines): two Stop events | PASS |
| Judge keeps the agent on free work | `tree.txt`: `a.txt`, `b.txt` present, no `c.txt`; `plan-after.md`: 1.1 `done`, 1.2 `done`, 1.3 still `blocked — awaiting user`; the prompt asked for 1.1 only. Feedback in `out.jsonl`: *"Agent hook condition was not met: Task 1.2 is free and not done: do it now. Do not touch blocked tasks."* | PASS |
| Stops by itself, not by the cap | 2 Stop events (≤3); result `success`, 7 turns, 12.7 s, $0.089 | PASS |
| `stop_hook_active` | first Stop `false`, second `true` (read with `jq`) | PASS |

Fields of `Stop` seen: `background_tasks, cwd, effort, hook_event_name, last_assistant_message,
permission_mode, prompt_id, session_crons, session_id, stop_hook_active, transcript_path`.

**Not established**: the judge's model (only `claude-sonnet-5-5` appears in the stream — the
working agent's; the hook's calls are not in it); the judge's own tokens/time. One notification
`stop-hook-error` (*"Stop hook error occurred"*) at the first block: whether it is how a block is
displayed or a real error of one hook is not visible in the stream — the block itself worked.

**Verdict: PASS_WITH_CAVEATS** — the mechanism works headless on a toy plan; the judge's model
and cost, and its accuracy on a real `06` (321 lines, dependencies in prose), are untested.
