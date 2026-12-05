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
6. PENDING never offers *resume* for a plan that holds an `Applied:` line (round 12; "whose last line starts" before).
7. PLAN section 7 names a judge already installed whose prompt differs.
8. `wc -w` of the extracted rules block before (base commit) vs after: the difference is reported and ≤ 10 (round 13: §2.0 T1, the user's ruling 2026-12-05 option (a), about +15 at most; +13).
9. `git diff --stat` against the base touches only `BEMYAGENT.md`, `.bemyagent/docs/00-ai-rules.md`, `05`, `06`, `.gitignore` (its upgrade-plan comment, item 14), `.bemyagent/work/29/29.1/**`; no home-directory prefix or account name in added lines; the commit message has no `Co-Authored-By` / `Claude-Session` line.
10. (rounds 2–6) In Step 0 of `BEMYAGENT.md`: PLAN's STOP writes the park line `holds <every milestone not done>` as the first line of `06`, above its title (round 15; round 11: "at the top" before), until confirmed, cancelled or discarded (round 13; "until yes, cancel or discard" before); CLEANUP keeps it with the plan (round 13). APPLY states the principle (a backup that puts back exactly every file touched — changed, moved, deleted, created — inside `.bemyagent/` or outside), one default (`.bemyagent/` copied whole, a `file.bak-YYYYMMDD-HHMM` of each outside file), "an equivalent that restores the same" with no git branch named; the backup named in the AUDIT log before the first change, outside `.bak`s and created files listed as APPLY goes; a resumed APPLY reuses the one its AUDIT log names.
11. The `Applied:` line (CLEANUP) holds yes and cancel on its own: names the log; yes logged; cancel shows what changed since the backup and waits for the user's go, puts every file back, outside ones first (created ones deleted), never touches the current conversation-log folder or the foreign files the plan lists (section 6), never a git reset or checkout of the whole tree, logs the rollback anew; either way `upgrade-plan.md` (named, not "this file"), the backup, then the `06` park line are deleted, in that order (round 13, N7). TELL THE USER points to it, says an untracked backup is never committed, only an explicit yes confirms, fixes are not a no.
12. PENDING: an `Applied:` plan → yes or cancel, never *resume*; discard cancels first where this upgrade's AUDIT log names a backup still in place.
13. `05` Decision 36 records the 2026-12-01 rulings: principle + default + equivalent; a git branch is not one (misses uncommitted, untracked, ignored files); a cancel leaves the foreign files the plan lists untouched and restores outside files first.
14. `sed -n 12,27p BEMYAGENT.md | wc -w` (lines 12–24 until round 10; the CLEANUP fence's marker lines counted) not above 935 (the user's ruling 2026-12-05; 929 before, round 6's count); a regression table in `03_execute.log` maps every requirement of `04_verify.md`, `_2`, `_3` to the text or names it dropped.

### 🎯 Drift
Drifts if: a new section or rule paragraph appears; the version moves; the procedure for confirming is written into the rules at length; backup or rollback text details more than the principle, one default and the equivalence clause; Step 4 item 6's prose or the conversation-log block changes; the executor writes `04_verify.md`.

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

## Round 5 (after VERIFY 3 FAIL on M1, M2) — new commit on top
- [x] 22. `05` Decision 36 rewritten with all the rulings; git-branch mode as open
- [x] 23. Copy named first in the AUDIT log, reused on resume, taken under `.tmp` and renamed; cancel moves the copy back and leaves none (N2's cancel-side move-aside skipped: more words than it is worth)
- [x] 24. `Applied:` line: current log folder, never through git, `upgrade-plan.md`, show-what-changed-and-wait before a cancel; TELL THE USER points to it; PLAN cut; "every milestone not done"
- [x] 25. CDM criteria 10–14 added

## Round 6 (the user's direction: principle + one default + equivalent) — new commit on top
- [x] 26. APPLY / AUDIT / `Applied:` line / TELL THE USER / PENDING-discard rewritten as principle + default + equivalent; yes / cancel short and generic over the backup
- [x] 27. Dropped only what served the old how (`.tmp` rename, first-line lookup, move-not-copy wording), each checked in the regression table
- [x] 28. `05` Decision 36 updated; the branch is an allowed equivalent, the "open" note removed
- [x] 29. CDM 10–14 rewritten; regression table in `03_execute.log`

## Round 7 (after VERIFY 4 PASS_WITH_CAVEATS, M1; the user's ruling: a branch that misses files is no backup) — new commit on top
- [x] 30. APPLY: git-branch example dropped; backup named in the AUDIT log before the first change; resume reuses the one its log names; outside `file.bak-YYYYMMDD-HHMM`
- [x] 31. Cancel leaves the files inside `.bemyagent/` the protocol does not name untouched
- [x] 32. Cuts K1–K4
- [x] 33. `05` Decision 36 updated; regression table corrected (V2 N9, V3 M2/N3) and completed (V1 N2, N3, N6; V2 N5; V3 Q3; V4)

## Round 8 (after VERIFY 5 PASS_WITH_CAVEATS, M1 + M2) — new commit on top
- [x] 34. Cancel exempts "the foreign files this plan lists (section 6)", not a name-based set
- [x] 35. Cancel restores "outside ones first" (their list is in the AUDIT log inside `.bemyagent/`)
- [x] 36. `Applied:` line names the dated log (`upgrade-<its date>.log`); `05` duplicate phrase removed, M1/M2 recorded
- [x] 37. Regression table rows corrected ([14] V2 M1, *Dropped*; [16] V3 Q3 / V4 N3)

## Round 9 (after VERIFY 6 PASS_WITH_CAVEATS; the user chose Q1 (b), 2026-12-02) — new commit on top
- [x] 38. `Applied:` cancel: "show the user what changed since the backup, which the cancel undoes, and go on only on their go"
- [x] 39. APPLY: one AUDIT log per upgrade (a resumed APPLY reuses its log and the backup it names); UPGRADE section ≤ 929 words by cuts checked against the table
- [x] 40. `05` Decision 36: the user's (b); *Not known*: a foreign file that appears after PLAN, warned by the show step
- [x] 41. Regression table [20]: V5 N4 and V2 M1 corrected; V5 N2, V3 (e), V6 Q1 added

## Round 10 (after VERIFY 7 PASS; notes N1, N5, via the PM, 2026-12-02) — new commit on top
- [x] 42. `Applied:` cancel: "(created ones deleted)" moved before "outside ones first" (N1, 0 words; UPGRADE section stays 928)
- [x] 43. `05` *Not known*: "reverts it if changed since the backup, or deletes it if new" (N5)
- [x] 44. `03_execute.log` [21] with the reorder's regression check; `04_verify_6.md`, `04_verify_7.md` committed

## Round 11 (pilot 29.2 on opencode, D1–D3; the user's ruling on D2 (a), 2026-12-04) — new commit on top
- [x] 45. D1: CLEANUP gives the `Applied:` line in its own fenced block, copied whole, only its two dates filled in; still one line in the plan; rules extraction `cmp` 0
- [x] 46. D2: PLAN "Approval covers every item not excluded."; APPLY "Execute approved items only."
- [x] 47. D3: the park line goes "as the first line of `06`"
- [x] 48. UPGRADE section (now lines 12–27, fence markers counted) ≤ 929 by cuts checked against the table; `05` Decision 36 bullets; `03_execute.log` [22] with the regression table; `04_verify_8.md` committed

## Round 12 (after VERIFY 9 PASS_WITH_CAVEATS; S1, N4, N5 via the PM, 2026-12-04) — new commit on top
- [x] 49. S1: PENDING "It holds an `Applied:` line" (0 words); CDM 6 aligned
- [x] 50. N4: fenced line `<date>` → `<today>`, `<its date>` kept; "its two dates filled in" and the two pointers (PENDING discard, TELL THE USER) checked, unchanged
- [x] 51. N5: `05` Decision 36 Rulings "at the top of `06` (since 2026-12-04: the first line)"
- [x] 52. `03_execute.log` [23]: pilot evidence (A arms after round 11) and regression table; UPGRADE section ≤ 929, `cmp` 0, judge JSON parses; `04_verify_9.md` committed

## Round 13 (pilot 29.2 on Claude Code, T1 and T2; verify 10 N7; the user's rulings 2026-12-05: Step 0 limit 935, T1 option (a)) — new commit on top
- [x] 53. T2: CLEANUP "Keep `upgrade-plan.md` and the `06` park line, ending the plan with …"; PLAN "until yes, cancel or discard" → "until confirmed, cancelled or discarded" (0 words)
- [x] 54. N7: `Applied:` line "Either way, delete upgrade-plan.md, the backup, then the 06 park line." (0 words); PENDING's discard already names the plan before its park line
- [x] 55. T1: rules §2.0 "present it before any other work: yes or cancel, as its `Applied:` line (else `BEMYAGENT.md` PENDING) says; the `06` park line stays." in both copies (+13 words, 2735); §8.6 checked, unchanged
- [x] 56. CDM 8, 10, 11, 14 aligned; `05` Decision 36 bullets; `03_execute.log` [24] with the regression table; `04_verify_10.md` committed

## Round 14 (after VERIFY 11 PASS_WITH_CAVEATS; N1, C1, N3 via the PM, 2026-12-05) — new commit on top
- [x] 57. N1: CLEANUP "Keep the `06` park line and `upgrade-plan.md`, ending it with …" — "it" can only be `upgrade-plan.md` (−1 word)
- [x] 58. C1: TELL THE USER "as CLEANUP's `Applied:` line says" (−1 word); matches PENDING's discard
- [x] 59. N3: `05` Decision 36 2026-12-05 bullet, last clause no longer overstates what the deletion order prevents
- [x] 60. `03_execute.log` [25] with the regression table; UPGRADE section 933 ≤ 935, `cmp` 0, judge JSON parses; `04_verify_11.md` committed

## Round 15 (pilot 29.2 T5; the user's approval 2026-12-05) - new commit on top
- [x] 61. T5: PLAN "as the first line of `06`, above its title" (+3); TELL THE USER "written" cut (-1); Step 0 at 935
- [x] 62. Other names of the park line's position checked (rules 2.0, judge prompt, `Applied:` line): none; rules untouched, `cmp` 0, judge JSON parses
- [x] 63. `05` Decision 36 bullets: T5 and the known limit (cut `Applied:` line, rules-only reader)
- [x] 64. CDM 10 aligned; `03_execute.log` [26] with the regression table
