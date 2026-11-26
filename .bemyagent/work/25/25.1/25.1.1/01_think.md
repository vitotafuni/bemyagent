## Context
- Learn, from a run and not from the documentation, whether an `agent`-type Stop hook can be the
  independent judge of `specs/autonomous-pm.md`: does it fire under `claude -p`, does it read a
  plan file within its timeout, does its `ok:false` reason make the main agent continue, and
  what does `Stop` receive (`stop_hook_active`, `last_assistant_message`).

### Context Saturation Check
- [x] **Target files/paths** — none in the repo; a probe folder in the base (`<base>/25.1.1-probe/`), a fixture tree built by its script in a fresh temp folder at launch.
- [x] **Expected behavior** — spec criterion 1.
- [x] **Constraints** — headless launch is the user's (memory of this project: the classifier refuses `claude -p`); the tree must not sit under the base, or the base's own log hooks record the probe (23.1 side effect); nothing of the machine in the repo.
- [ ] **Dependencies** — the `agent` hook's config fields beyond `type`/`prompt`/`timeout` are not confirmed (model field unknown). Assumption: those three suffice; the model is read from what the run shows, if anything.

## Approaches Considered
- **A — headless probe with `--settings`** (23.1's shape): one file, nothing in the user's settings changes. Chosen.
- **B — add the hook to this session's settings**: the PM session would be judged by a hook still under test; a defect stops the user's own session. Rejected.
- **C — trust the documentation**: the report is second-hand and three points are marked unconfirmed. Rejected — *pilot before apparatus*.

## Selected Approach & Risks
- Fixture: a tiny `06-implementation-plan.md` with three tasks — 1.1 `todo` (create `a.txt`), 1.2 `todo` (create `b.txt`), 1.3 `blocked — awaiting user: which colour?`. The prompt asks only for 1.1. A correct judge refuses the stop while 1.2 is open and allows it once only the blocked one is left.
- Two Stop hooks: a `command` hook appending its input JSON to the probe folder (what `Stop` receives); the `agent` hook as judge.
- Estimated token cost: low (one short headless run, haiku-sized task).
- Risks: (1) the judge never says ok → the built-in cap (8 consecutive blocks) ends it — acceptable, and itself a finding; (2) hooks do not fire under `-p` → the run ends after 1.1, `stop-input.jsonl` absent — a finding, not a failure of the probe; (3) permissions in headless block file writes → `--permission-mode acceptEdits`.

## Verification Plan
- `stop-input.jsonl`: number of Stop events, the fields present, `stop_hook_active` on the second.
- Fixture after the run: `a.txt` and `b.txt` exist, nothing for 1.3, the run ended by itself.
- `out.jsonl` (stream-json): the judge's reason reaching the agent; any trace of the hook's model.
