PASS_WITH_CAVEATS — all 9 CDM criteria hold; no must-fix; three open questions for the user (NO answer, judge timing, ignored/worktree plan).

# 29.1 — VERIFY (independent)
Verifier: a separate agent that did not write the task; read `00-ai-rules.md` whole first (one read, 112 lines, §1–§8 seen). Evidence below comes from commands run during this VERIFY on `bma/29.1` @ 6ba03f6 (base 93b05ca).

## CDM criteria
1. Extract + `cmp`: `awk '/^````markdown$/{f=1;next} /^````$/{f=0} f' BEMYAGENT.md | cmp - .bemyagent/docs/00-ai-rules.md` → rc=0, no output. PASS.
2. Title: line 1 of the rules file and of the extracted block both `# AI Rules & TTEV Workflow — BEMYAGENT 3.6.0`. PASS.
3. `grep -c 'Delete \`upgrade-plan.md\`\. ' BEMYAGENT.md` → 0. `Applied:` appears in PENDING (line 13, "last line starts `Applied:`") and CLEANUP (line 23, "`Applied: <date>; …`"), same prefix. PASS.
4. Judge JSON extracted (item 6's ```json block) → `python3 -m json.tool` rc=0; parsed prompt contains `.bemyagent/upgrade-plan.md` → True. Condition reads "If interactiveMode is true, or .bemyagent/upgrade-plan.md exists, answer {"ok": true}" (ok:true = may stop). PASS.
5. TELL THE USER (line 24): "ask the user to confirm the upgrade: only their explicit yes confirms it — a commit is not one. Write it in the AUDIT log, then delete `upgrade-plan.md`." All four elements present. PASS.
6. PENDING (line 13): last line `Applied:` → "say so — never offer to *resume* it"; "Otherwise it is incomplete" keeps resume/discard. PASS.
7. PLAN §7 (line 20): "the stop judge (Step 4, item 6) — already installed with a different prompt: show the new one." PASS.
8. `wc -w` of block: base 2718, now 2722 (+4 ≤ 10). The rules file itself `wc -w` = 2722. PASS.
9. `git diff --stat 93b05ca 6ba03f6`: BEMYAGENT.md, 00-ai-rules.md, 05, 06, work/29/29.1/{01,02,03}. Commit message grep `co-authored|claude-session` → 0. Added-lines grep for `/Users|/home|<account>|.local|macbook` → none. PASS. (`04_verify.md` is this file, new, uncommitted.)

Judge reachability: the prompt names the exact path and a conditional on its existence, so an agent with file tools must check it; it is not in the prompt's "read these files" list, only in the condition. Works as written; whether a model actually checks existence is what pilot 29.2 measures (see note N3).

## Walkthroughs (agent reading only the new text)
(a) Fresh upgrade: PENDING (no plan) → VERSION → ASSESS → PLAN writes plan, STOP, user ticks → APPLY → AUDIT log written → CLEANUP keeps plan and appends `Applied: <date>; awaiting confirmation — …` as last line → TELL THE USER warns about overwrites and asks for confirmation; waits. Yes → writes it in the AUDIT log → deletes plan. Order is right (AUDIT before CLEANUP; yes appended after). Nothing new starts before the yes in a new session (rules §2 step 0). Same session: only the open question holds it; no rule forbids a user's different instruction being acted on instead of a yes (N2).
(b) New session, plan ending `Applied:`:
 - Only `00-ai-rules.md` (BEMYAGENT.md deleted): §2 step 0 → "unconfirmed — present it for user approval before any other work". Agent opens the plan, sees the self-describing last line (awaiting confirmation; yes goes in the AUDIT log; then file deleted), asks the user, records, deletes. Never offered "resume" (that text exists only in BEMYAGENT.md). Weak point: "present it for user approval" reads as approving the plan to be applied; the last line disambiguates but does not give the AUDIT log's path (`work/upgrade-YYYY-MM-DD.log`), which the agent must find (N4).
 - BEMYAGENT.md present: PENDING fires first, says which upgrade (first line), sees `Applied:` last line, says it awaits confirmation, STOPs, never offers resume; the "(TELL THE USER)" pointer leads to the ask-yes-record-delete step. No path to work before the yes.
(c) Half-way (no `Applied:` line): BEMYAGENT.md → "incomplete", resume/discard as before. Rules only → "unconfirmed", presented for approval; resume is not named but the agent presents the plan and the user decides. No regression. A plan that is half-way is never mislabelled applied (mark is written only in CLEANUP, after AUDIT).
Paths looked for and not found: new work starting before the yes in a fresh session; an applied plan offered for resume; a plan never deleted (only deleted in TELL THE USER after the yes; a crash between yes and delete just re-asks).

## Contradictions with the rest
- `grep upgrade-plan BEMYAGENT.md`: PENDING, VERSION "same number" (no plan pending → already on x.y.z; with an applied plan PENDING stops first, consistent), PLAN, CLEANUP, TELL THE USER, §2 step 0, §8.6, judge JSON. No other deleter or reader.
- Step 4 item 7 ("delete this file") concerns BEMYAGENT.md itself, not the plan; no conflict. Item 6's prose is unchanged (as Drift required).
- AUDIT log wording: now also receives the yes; AUDIT line itself says only "applied / skipped lists" — acceptable, CLEANUP/TELL name the addition.
- §2 step 0 "unconfirmed" matches the new state; §8.6 matches the judge JSON.
- Repo's own `.gitignore` comment reads "Ephemeral upgrade plan (created during upgrade, deleted after apply)" — stale after this change; not in the diff, outside 29.1's file list (N5).

## Must-fix
None.

## The executor's three doubts
(i) User says NO: real gap, not must-fix. The text gives no exit: PENDING forbids resume and offers no discard for an applied plan; the plan keeps blocking (new sessions, judge) until the user manually deletes it, and nothing says how to restore the overwritten protocol files (the `.bak` files are kept except where the file was unchanged, so a restore path physically exists). Decision 36 is silent. OPEN QUESTION for the user: add one clause in BEMYAGENT.md only (no rules words), e.g. "no → restore from the `.bak` files the AUDIT log lists, then delete the plan"? Or accept that the user simply deletes the plan.
(ii) Old installed judge during the upgrade session: real, and bites exactly the original failure. The turn that asks for confirmation ends with a Stop; if `interactiveMode=false` and the old judge is installed, it sees free tasks and answers continue → agent builds before the yes. The PLAN §7 item is only shown at PLAN and the new hook config may not be live until the harness reloads settings (unknown, can't verify here). Not must-fix for the text (the file can't fix a stale hook); OPEN QUESTION whether the pilot 29.2 should seed this case (old judge installed, free task in `06`) and whether APPLY should put the judge item first. Fits 29.2.
(iii) `.gitignore` ignoring `upgrade-plan.md`: real but narrow, open question. Plan exists only on that machine/checkout: another clone gets the new rules via git but no plan, so the unconfirmed state is invisible there; and a plan in an ignored/untracked file in the main checkout is absent from §8 task worktrees, where a judge or session would not see it. Not committing it is correct (a commit is not a yes), so the cost is accepted by design; recommend a line in Decision 36 "Not known" rather than a rule.

## Notes (not blocking)
N1. Word cost +4 against a ≤10 budget; the rules gain no procedure.
N2. Same-session gap: nothing forbids acting on a non-yes instruction while the plan exists; only §2 step 0 (new sessions) and the judge (unattended) enforce it. Probably acceptable; the user is present.
N3. The judge's read list does not name the plan; consider adding it to the "Read files" list if 29.2 shows a model skipping the check.
N4. Plan's last line could carry the log path to help a rules-only session.
N5. Stale `.gitignore` comment in the repo (see above).
N6. Rules-only session with a half-way plan: resume/discard are not offered (they live in BEMYAGENT.md); pre-existing, unchanged behaviour.
