Delivers: an agent handed a `BEMYAGENT.md` while `.bemyagent/upgrade-plan.md` is pending tells the user which upgrade is pending and stops, instead of overwriting it — and the change was written and verified by two subagents, not by the PM.

## Checklist
- [x] PM: worktree `../bemyagent-task-25.1.2`, branch `bma/25.1.2` from `main`
- [x] Executor (Sonnet): one clause in `BEMYAGENT.md` Step 0 › UPGRADE, commit on the branch
- [x] Verifier (Opus, did not write it): `04_verify.md` from the diff and these criteria
- [x] PM: record tokens per subagent and what the PM read; verdict to the user; merge is the user's (`autoCommit=false`)

## ✅ Validation
1. The diff touches `BEMYAGENT.md` only, in Step 0 › UPGRADE, adding at most 3 lines (`git diff --stat main`).
2. The clause sits before any step that writes (before VERSION's STOP-free paths and before PLAN), says the pending plan is never overwritten, names what to show (its first line `Upgrade: … → …`) and STOPs.
3. No contradiction with VERSION's same-number branch (*no `upgrade-plan.md` pending*) nor with §2 step 0 — quoted side by side.
4. Counter-case attempted by the verifier: a project with a pending plan **and** a downgrade file — which STOP comes first, and does the text say so unambiguously?
5. The PM's context: the PM did not open the executor's or verifier's full report to reach the verdict (recorded in `03_execute.log`).
