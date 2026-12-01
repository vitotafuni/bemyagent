# 29.1 — The text (THINK)

## Context
- Goal: after an upgrade, no new work starts until the user confirms it (`05` Decision 36, `06` Milestone 29.0, `drafts/stop-judge-and-unconfirmed-upgrade.md`). Today Step 0 CLEANUP deletes `upgrade-plan.md` before any confirmation; the plan is the only file signal (PENDING, rules §2 step 0), so the stop judge, which reads files only, sees free units and sends the agent on.
- Scope (the PM's brief): `BEMYAGENT.md` Step 0 CLEANUP / TELL THE USER / PENDING / PLAN section 7, Step 4 item 6's worked-example prompt; rules §8 item 6 and, if needed, §2 step 0, in both copies (`.bemyagent/docs/00-ai-rules.md` and the block in Step 2), kept byte-identical (`cmp`). Title stays `3.6.0` (29.3 changes it). First change: Decision 36 and Milestone 29.0 copied verbatim into this branch's `05` and `06`.

### Context Saturation Check
- [x] **Target files/paths** — `BEMYAGENT.md` lines 13, 20, 23, 24, 53, 145, 380; `.bemyagent/docs/00-ai-rules.md` lines 19, 111; `05`, `06` (copy).
- [x] **Expected behavior** — the six points of the brief; Decision 36.
- [x] **Constraints** — minimal wording, no new sections, rules words counted; no version change; no absolute paths; commit without trailers; no self-verify.
- [x] **Dependencies** — none (text only).
0 unchecked. Assumptions stated: (a) the confirmation is recorded in the AUDIT log, not in the plan — the plan is deleted right after, so a line written there would not last; the brief allows either. (b) Step 4 item 6's prose is not touched: the brief places the re-offer in PLAN section 7.

## Approaches Considered
- **A — mark in the plan + self-describing mark (chosen).** CLEANUP appends a fixed last line to the plan: `Applied: <date>; awaiting confirmation — the user's yes goes in the AUDIT log, then this file is deleted`. PENDING recognises a last line starting `Applied:`. The mark carries its own exit, so a later session whose `BEMYAGENT.md` has been deleted (Step 4 item 7 invites that) still knows what to do from the rules (§2 step 0 → present it) plus the plan's own last line. Costs 0 words in the rules for the procedure.
- **B — procedure in the rules** (§2 step 0 explains confirm → record → delete). Works without `BEMYAGENT.md` too, but ~20 words paid at every session for an event that happens once per upgrade. Rejected on cost (§5 Critical Review 2).
- **C — a separate marker file** (`upgrade-applied.md`). The judge and §2 would need a second name; more text, two signals to keep in step. Rejected.
- **Devil's Advocate — keep deleting the plan, make TELL THE USER park the confirmation as `blocked — awaiting user` in `06`.** Uses existing machinery (§4 Pacing) and the judge already reads `06`. But a park holds *units*, and the upgrade is not a unit of the plan: nothing would stop the free units, which is the very failure. Not superior.

## Selected Approach & Risks
- A. Edits (each to an existing sentence):
  1. CLEANUP: `Delete upgrade-plan.md.` → keep it, append the mark line.
  2. TELL THE USER: add the ask for confirmation; explicit yes, not a commit; written in the AUDIT log; then delete the plan.
  3. PENDING: the `Applied:` last line → applied, awaiting confirmation: say so, STOP, never *resume*; otherwise the existing resume/discard choice.
  4. Judge prompt: `If interactiveMode is true, or .bemyagent/upgrade-plan.md exists, answer {"ok": true}.` (JSON-escaped as the surrounding text).
  5. PLAN section 7: the stop-judge item also covers a judge already installed whose prompt differs → show the new one.
  6. §8.6: the judge reads `upgrade-plan.md` (exists → *stop*) too. §2 step 0: `incomplete` → `unconfirmed` (0 words: an applied-awaiting-confirmation upgrade is not "incomplete", and that word invites a *resume* offer from a fresh session that reads only the rules; "unconfirmed" is true of a half-way upgrade too).
- Estimated token cost: low.
- **Pre-mortem** (it failed because…):
  1. *The two rules copies diverge* → edit both with the same string, then `awk … | cmp -` (the `03` row command); never by reading.
  2. *The judge JSON breaks* → extract the block and parse it with `python3 -m json.tool`/`jq`.
  3. *The mark is not recognisable / dead end on a "no"* → one fixed prefix `Applied:` used identically in CLEANUP and PENDING (grep both). A user who says *no* to the upgrade: not specified by the brief → raised as a question to the PM, not invented.
- Words added to the rules block: measured by `wc -w` before/after on the extracted block, reported.

## Verification Plan
- By another agent (§4 *Who verifies*). The criteria are in `02_tasks.md`.
