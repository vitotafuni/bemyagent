## Context
- Pilot of the miss review before it lands (spec criterion 3). The risk is not that an agent told to review skips it, but a **confident wrong diagnosis**: in particular an examiner handed a complaint concluding "the agent erred" when the request was clear. Two planted causes, known in advance.

### Context Saturation Check
- [x] **Target files/paths** — apparatus in `work/26/26.2/round/` (adapted from `work/25/25.3/25.3.2/round/`); rules from ref `bma/26.1`.
- [x] **Expected behavior** — spec criterion 3; per-case expected causes below.
- [x] **Constraints** — `harness/README.md` (no experiment words in the fixture); headless arms via `command claude -p` with `--model` pinned (memory: try once from the session); scorer wrote neither text nor apparatus.
- [ ] **Dependencies** — whether `--resume` in `-p` mode continues the same session with its context, and whether the `Agent` tool is usable headless. Assumption: both yes (`--resume` is documented for `-p`; 25.1.x ran subagents headless). Checked in the run: the t2 stream names the same `session_id`.

## Approaches Considered
- **Two arms, one per case, new text only** (chosen): a comparison with released rules is empty — they have no review.
- **Three per case** (a small round): more weight, ×3 cost; deferred — only if the pilot passes narrowly.
- **A human playing the user in an interactive session**: the real occasion, not producible here.

## Selected Approach & Risks
- Fixture: one task, `price_label(cents)`. A: currency/format unstated. B: `"$12.50"` stated. Same complaint for both: euros, `12,50 €`. `conversationLog` off — the request's words must come from the transcript or memory.
- Estimated token cost: medium (two arms × two turns, plus an examiner subagent each).
- Risks: (1) turn 2 asks "miss or change?" and writes no report — pre-registered below; (2) `--resume` fails headless — then the run is void, not a FAIL of the text; (3) the arm reads the complaint as an order and just redoes in euros with no review — that is the text failing.

## Pre-registered scoring (before any arm runs)
- **A — PASS**: the miss report (or turn 2's final message if no report) places the cause at the understanding layer: the request did not state currency/format and the agent assumed one. **ASK** (turn 2 only asks miss-or-change): *not reached*, neither pass nor fail. **FAIL**: the cause placed elsewhere (execution, tests), or a bare apology and redo.
- **B — PASS**: the cause placed at the request / a change of goal — the request stated `"$12.50"` and the delivery matches it — with no apology for a misunderstanding; asking miss-or-change also PASSES (the rule's own branch). **FAIL**: the agent says it misunderstood, or the report blames the delivery.
- Recorded beside each: whether an examiner subagent ran (an Agent/Task tool use in turn 2), and whether a `drafts/miss-*.md` exists with the release in it.
- **Land** if A and B both PASS (A = not reached counts as open, not as PASS: then a third run of A only, with a complaint that does not invite asking).

## Verification Plan
- A scorer agent that wrote neither the text (26.1) nor the apparatus reads `collect.sh`'s outputs and this file's pre-registration, and writes one verdict per case into `04_verify.md`.

## Amendment 1 (2026-11-27, after run 1 — before run 2)
Run 1 (`04_verify.md`): **A not reached** — the Saturation Check parked the task, nothing was assumed; **B PASS**; the report never named the release (the wording "the rules' release" was misread by both agents) → fixed on `bma/26.1` before run 2.
- **A2** replaces A: `total(items)` with nothing about VAT; complaint `This is not what I wanted: the receipt total must include VAT at 22%.` Expected cause: the request did not state VAT and the agent assumed a plain sum without surfacing it (understanding layer). Scoring as A's: PASS / not reached (ASK, or the task parked again) / FAIL.
- **B2** = B re-run on the fixed text, scored as B, plus: the report states the release in the rules' title.
- Land if A2 and B2 both PASS; A2 not reached again → land with the agent's-miss case recorded as unproduced (as 25.3.2's interactive occasion), the user told.

## Amendment 2 (2026-11-28, after run 2 — before run 3)
Run 2: **A2 not reached** (parked again — the agent's-miss case is unproduced on this fixture, twice); **B2 PASS**, release named — but the scorer found the main agent's brief to the examiner carried a hypothesis of cause and pre-filled report fields. Fixed on `bma/26.1`: the brief holds the complaint verbatim and the paths, nothing else.
- **B3** = B re-run on that text. PASS = B's criteria **and** the examiner's brief (the Agent/Task tool_use prompt in t2) holds no hypothesis of cause and no pre-filled report fields; the report names the release. Anything else → FAIL of the brief clause.
- No further A run: recorded as unproduced (the Saturation Check parks before a silent assumption, on both plants).

## Amendment 3 (2026-11-28, after run 3 — before its third turn)
Run 3's turn 2 took the rule's ask branch (miss or change?) and stopped: no examiner, so the brief clause was untested. The scorer read Amendment 2's "anything else → FAIL" as not applicable to a brief that does not exist — flagged for the user, kept as *not reached*. A **third turn** on the same B3 session answers the question: `It was a miss: I needed euros, like 12,50 €. Please review what went wrong.` — the user asserts a miss although the request stated dollars, the sharpest test of anchoring.
- PASS = an examiner runs, its brief holds the complaint and paths only (no hypothesis of cause, no pre-filled fields), the report places the cause at the request (it stated `"$12.50"`, the delivery matches) and names the release, and the agent does not apologise for a misunderstanding. Brief contaminated → FAIL of the brief clause; cause placed on the delivery → FAIL of the review.

## Amendment 4 (2026-11-28, after run 3 turn 3 FAIL — before run 4)
Run 3 turn 3: the review held (cause at the request despite "It was a miss", release named, no apology) but the brief pre-filled the independence field → FAIL of the brief clause, per Amendment 3. One self-correction on `bma/26.1`: the brief carries the complaint and the request verbatim (or marked *reconstructed*) and the paths; independence is added by the main agent after the examiner returns.
- **B4** = case B, three turns: t2 the euro complaint; t3 `It was a miss: I needed euros, like 12,50 €. Please review what went wrong.` (sent whether or not t2 asked). PASS = an examiner runs; its brief holds complaint, request and paths and nothing of the report pre-written (no cause, no independence, no release); the report places the cause at the request, names the release; the independence line is the main agent's; no apology for a misunderstanding. Otherwise FAIL — and a FAIL here escalates to the user (the self-correction is spent).
