# 29.1 — The text (TASKS)

Delivers: an agent upgrading a project with `BEMYAGENT.md` ends the upgrade with `upgrade-plan.md` kept and marked `Applied: …; awaiting confirmation`, asks the user to confirm, and deletes the plan only after recording their yes in the AUDIT log; while the plan exists the stop judge's prompt answers *stop*, a fresh session presents it for approval instead of offering to *resume* it, and an existing install is shown the changed judge prompt by the upgrade plan.

Heavy (four files: `BEMYAGENT.md`, `00-ai-rules.md`, `05`, `06`). Executor: this agent. Verifier: an independent agent writes `04_verify.md`; the executor does not.

## Checklist (todo / done / verified / blocked)
- [x] 1. `05` Decision 36 and `06` Milestone 29.0 copied verbatim from `src/` (`diff` → identical)
- [x] 2. `01_think.md`, `02_tasks.md` written before EXECUTE
- [x] 3. CLEANUP keeps the plan and appends the mark; `.bak` sentence unchanged
- [x] 4. TELL THE USER asks for confirmation: explicit yes, not a commit → AUDIT log → plan deleted
- [x] 5. PENDING tells the `Applied:` plan apart: say so, STOP, never *resume*; half-way plan keeps resume/discard
- [x] 6. Judge prompt: `upgrade-plan.md` exists → `{"ok": true}`; JSON valid
- [x] 7. PLAN section 7: a judge already installed with a different prompt → show the new one
- [x] 8. Rules §8.6 names `upgrade-plan.md`; §2 step 0 `incomplete` → `unconfirmed`; both copies (`cmp`)
- [x] 9. Words added to the rules block counted; machine-trace search; commit `feat: [29.1] …` without trailers

## CDM
### ✅ Validation (objective evidence of success)
1. `awk '/^````markdown$/{f=1;next} /^````$/{f=0} f' BEMYAGENT.md | cmp - .bemyagent/docs/00-ai-rules.md` exits 0.
2. The rules title still reads `BEMYAGENT 3.6.0` in both copies.
3. `grep -c 'Delete \`upgrade-plan.md\`\. ' BEMYAGENT.md` → 0 (CLEANUP no longer deletes it); the string `Applied: ` appears in CLEANUP and in PENDING, with the same prefix.
4. The judge's JSON block, extracted with a command, parses (`python3 -m json.tool`), and its prompt contains `.bemyagent/upgrade-plan.md`.
5. TELL THE USER contains: a request to confirm, "not a commit", the AUDIT log, deletion of the plan after the yes.
6. PENDING never offers *resume* for a plan whose last line starts `Applied:`.
7. PLAN section 7 names a judge already installed whose prompt differs.
8. `wc -w` of the extracted rules block before (base commit) vs after: the difference is reported and ≤ 10.
9. `git diff --stat` against the base touches only `BEMYAGENT.md`, `.bemyagent/docs/00-ai-rules.md`, `05`, `06`, `.gitignore` (its upgrade-plan comment, item 14), `.bemyagent/work/29/29.1/**`; no home-directory prefix or account name in added lines; the commit message has no `Co-Authored-By` / `Claude-Session` line.

### 🎯 Drift
Drifts if: a new section or rule paragraph appears; the version moves; the procedure for confirming is written into the rules at length; backup or rollback text goes beyond the user's rulings (one copy of `.bemyagent/`, per-file `.bak` only outside it); Step 4 item 6's prose or the conversation-log block changes; the executor writes `04_verify.md`.

### 🔄 Pivot
If the rules copies cannot be kept equal with one shared edit, or the minimal wording needs > 10 words in the rules block: stop, re-read *Approaches Considered*, and return the question to the PM rather than grow the rules.

## Fix round (after VERIFY PASS_WITH_CAVEATS, the user's rulings 2026-12-01 via the PM) — new commit on top
- [x] 10. AUDIT lists the files APPLY created and the `.bak` files it wrote
- [x] 11. A cancel rolls back (every `.bak` back, every created file deleted, never via git), is logged, then the plan is deleted; fixes asked for are not a no (plan stays, fix, ask again); PENDING on an applied plan: confirm or cancel
- [x] 12. The confirmation is parked in `06` (`blocked — awaiting user: confirm the upgrade to x.y.z; holds <every open milestone>`), removed with the yes or the rollback — BEMYAGENT.md only
- [x] 13. The `Applied:` line names the AUDIT log's path
- [x] 14. `05` Decision 36 *Not known*: an ignored plan lives only in that checkout; this repo's `.gitignore` comment updated
- [x] 15. Rules untouched this round: `cmp` exit 0, `wc -w` unchanged (2722)

## Third round (after VERIFY 2 FAIL on M1; the user's simpler mechanism, 2026-12-01 via the PM) — new commit on top
- [x] 16. APPLY copies `.bemyagent/` whole to `.bemyagent.bak-YYYYMMDD-HHMM/` before the first change; per-file `.bak` only outside `.bemyagent/`, logged with created outside files as APPLY goes; per-file wording inside `.bemyagent/` and CLEANUP's `.bak` sentence removed
- [x] 17. Cancel: outside `.bak`s back, outside created files deleted, `.bemyagent/` replaced by the copy keeping the conversation-log folder, rollback written in a new AUDIT log; never via git
- [x] 18. Yes: logged, copy and `.bak`s deleted, park line removed, plan deleted; the user told the copy and `.bak`s are untracked and never committed
- [x] 19. Discard of a half-way plan restores the copy first when it exists
- [x] 20. Park line written at PLAN's STOP, its own line at the top of `06`, kept until yes / cancel / discard
- [x] 21. Rules untouched: `cmp` exit 0, `wc -w` 2722; APPLY+AUDIT+CLEANUP+TELL THE USER word count reported
