## Context
- The PM pilot (`specs/autonomous-pm.md`, criterion 2): this session is the PM; one real task is
  done by an executor subagent in its own worktree and checked by a different verifier subagent;
  the PM reads the verdict, not the report.
- The real task (the user, 2026-11-26): Backlog — *a pending `upgrade-plan.md` is overwritten by a
  second upgrade*. `BEMYAGENT.md` Step 0 › UPGRADE › PLAN writes `.bemyagent/upgrade-plan.md`
  without looking for one already there; only the VERSION same-number branch mentions a pending
  plan. Rules §2 step 0 already says: a pending plan → present it for approval before any other
  work — but that is the restore path, not Step 0.

### Context Saturation Check
- [x] **Target files/paths** — `BEMYAGENT.md` Step 0 › UPGRADE (`03` row for `BEMYAGENT.md`); `00-ai-rules.md` is the extracted Step 2 and does not hold Step 0, so it is untouched.
- [ ] **Expected behavior** — not specified by the user. Assumption, aligned with §2 step 0: before VERSION, a pending `upgrade-plan.md` is **never overwritten** — say which upgrade it is (its first line) and STOP; the user chooses to resume it or discard it.
- [x] **Constraints** — a protocol change: release by the user (Decision 23), tested by someone who did not write it; surgical (one clause); `autoCommit=false` here, so the branch stays unmerged until the user says so.
- [x] **Dependencies** — none.

## Approaches Considered
- **A — one clause at the head of UPGRADE**: pending plan → show its first line, STOP, never overwrite. Smallest; matches §2.
- **B — rename the old plan** (`upgrade-plan.<date>.md`) and write the new one: no stop, but two plans and a user who may tick the stale one.
- **C — merge the two plans**: the agent judging which items still apply — a judgement the protocol avoids elsewhere (*compare states, never infer*).
- Devil's Advocate: drop the clause and rely on §2 step 0 — but Step 0 runs from the bootstrap prompt, before the rules file is the one in force, so §2 is not read at that moment. Rejected.

## Selected Approach & Risks
- A. Executor: Sonnet subagent in worktree `../bemyagent-task-25.1.2`, branch `bma/25.1.2` (§8). Verifier: Opus subagent, holding only the diff and `02_tasks.md`'s criteria — a different model from the executor so blind spots are less likely shared; the PM neither writes nor verifies the text.
- Estimated token cost: low for the edit; the pilot's point is to record it (subagent token counts from the harness's notifications).
- Pre-mortem: (1) executor edits more than the clause → criterion on diff size; (2) clause contradicts VERSION's same-number branch (*no `upgrade-plan.md` pending*) → verifier checks the two together; (3) verifier rubber-stamps → it must quote the lines it checked and attempt one counter-case.
- Not in this leaf: arms measuring the clause on seeded projects (needs the user's shell) — before landing on `main`, a separate step.

## Verification Plan
- Verifier subagent writes `04_verify.md` against `02_tasks.md`'s criteria from `git -C <worktree> diff main`.
- PM records: subagent tokens, what the PM had to read (verdict line only, or more).
