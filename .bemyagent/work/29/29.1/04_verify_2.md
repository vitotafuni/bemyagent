FAIL — CDM items 1–15 all hold, but one must-fix against the user's ruling "a cancel puts EVERY file back": the structural moves APPLY makes (PLAN section 3) are neither listed by AUDIT nor undone by the rollback.

# 29.1 — VERIFY 2 (independent, whole branch 93b05ca..c6f7a67)
Verifier: a separate agent that wrote none of 29.1 and did not do the first VERIFY. Read `00-ai-rules.md` whole first (one read, 112 lines, §1–§8). Routing row: `06` (Milestone 29.0). Evidence comes from commands run during this VERIFY in the worktree on `bma/29.1` @ c6f7a67. `04_verify.md` (first verifier, 6ba03f6 only) was read but not relied on.

## CDM criteria (02_tasks.md)
1. Rules copies: `awk '/^````markdown$/{f=1;next} /^````$/{f=0} f' BEMYAGENT.md | cmp - .bemyagent/docs/00-ai-rules.md` → exit 0. PASS.
2. Title: line 1 of both = `# AI Rules & TTEV Workflow — BEMYAGENT 3.6.0`. PASS.
3. `grep -c 'Delete \`upgrade-plan.md\`\. ' BEMYAGENT.md` → 0. `grep -n Applied BEMYAGENT.md` → line 13 (PENDING: "last line starts `Applied:`") and line 23 (CLEANUP: "`Applied: <date>; …`"); same prefix. PASS.
4. Judge JSON: extracted the `{"hooks": {"Stop"…` line, `json.load` → OK; prompt contains `upgrade-plan.md` → True ("If interactiveMode is true, or .bemyagent/upgrade-plan.md exists, answer {"ok": true}"). PASS.
5. TELL THE USER (line 24): "ask the user to confirm", "a commit is not one", "write it in the AUDIT log", "then delete `upgrade-plan.md`". PASS.
6. PENDING (line 13): `Applied:` → "the user confirms or cancels — never offer to *resume* it"; otherwise resume/discard. PASS.
7. PLAN section 7 (line 20): "already installed with a different prompt: show the new one". PASS.
8. Words: base block `wc -w` 2718 (base `00-ai-rules.md` also 2718), now 2722 → +4 (≤ 10). PASS.
9. `git diff --stat 93b05ca HEAD`: `00-ai-rules.md`, `05`, `06`, `work/29/29.1/{01,02,03}`, `BEMYAGENT.md`, `.gitignore`. `.gitignore` is outside criterion 9's list but authorised by item 14 (criterion 9 not updated — note N7). Trace grep on added lines (`/Users|/home|/private|<account>|<domain>|\.local|<host>|~/`) → no match (rc 1). `git log --format=%B 93b05ca..HEAD | grep -icE 'co-authored|claude-session'` → 0. PASS.
10. AUDIT (line 22): "the files APPLY created, the `.bak` files it wrote". PASS.
11. TELL THE USER: cancel → "put every `.bak` back and delete every file APPLY created … never through git"; logged; park line removed; plan deleted. "Fixes asked for are not a no: make them, the plan still awaiting, and ask again." PENDING: "confirms or cancels". PASS as written (scope gap: M1).
12. TELL THE USER: "`blocked — awaiting user: confirm the upgrade to <this file's version>; holds <every open milestone>`"; removed with yes or cancel; in `BEMYAGENT.md` only (rules diff = the two §2/§8.6 lines only). PASS.
13. `Applied:` line names `.bemyagent/work/upgrade-YYYY-MM-DD.log`. PASS.
14. `05` Decision 36 *Not known* has the ignored-plan sentence; `.gitignore` comment: "kept until the user confirms or cancels it; local to this checkout". PASS.
15. Rules this round: `cmp` exit 0, `wc -w` 2722 (unchanged since 6ba03f6; c6f7a67 and 65b66d6 touch no rules file per `git show --stat`). PASS.
Item 1 (copy from `src/`): `06` Milestone 29.0 identical to `src/` (diff rc 0); `05` Decision 36 differs from `src/` only by item 14's added sentence — expected; `src/` gets it at merge.

## Old judge vs the park line (prompt taken from 93b05ca)
Old prompt: "A unit (milestone, task, checklist item) is free when its status is todo or in-progress, it is not blocked, no 'blocked … holds' names it or the milestone it belongs to … If no unit is free, answer {"ok": true}." The park line `blocked — awaiting user: confirm the upgrade to 3.6.x; holds <every open milestone>` is a 'blocked … holds' naming every open milestone → every milestone is held, every task and checklist item belongs to a held milestone → no free unit → `{"ok": true}` = stop. The old judge reads `06`, so it sees the line wherever it sits. Holds, provided the line is written before the turn that asks ends (TELL THE USER does both in one step).

## Walkthroughs (agent reading only the new text)
(a) Fresh upgrade → yes: PENDING (none) → VERSION → ASSESS → PLAN, STOP (ticks) → APPLY (back up every file before any change) → AUDIT (lists, created files, `.bak`s) → CLEANUP (plan kept, `Applied:` line; `.bak`s of unchanged files deleted) → TELL THE USER (warning, ask, park line in `06`) → turn ends: old judge stops on the park line, new judge on the plan, a new session on §2 step 0. Yes → log, park line removed, plan deleted. No new work before the yes; no "resume" anywhere on this path.
(b) Fresh upgrade → cancel. Each change APPLY can make:
 - Protocol overwrite (`00-ai-rules.md`, templates, dir-level copy): existing files backed up → restored; new templates → listed as created → deleted. Undone.
 - `settings.json` additive merge / remaps: named explicitly in the backup sentence → restored. Undone.
 - Self-registration (sentinel append, "make the others point at it"): "your tool's rule file included" + "any way" → backed up; a rule file created → deleted. Undone.
 - Hooks (Step 4 items 5–6: `.claude/settings.local.json`, hook script under `.bemyagent/hooks/`, `.gitignore` check): existing settings / `.gitignore` backed up; script created → deleted. Undone. Log files the hook wrote meanwhile stay (§3: never delete them) — correct, see N5.
 - New directories: only "files" are deleted → empty directories APPLY created remain (N4).
 - Structural moves (PLAN section 3; §7 "move them to `archived/`"): NOT undone reliably → **M1**.
 - `06` park line: written after APPLY, not backed up; removed by name. If APPLY also changed `06` (a ticked section-4 suggestion), its `.bak` predates the park line, so restoring it removes the line too. Consistent.
 - CLEANUP's ".bak deleted where the file it backs up is unchanged": read as "the file is identical to its backup" (APPLY's change was a no-op, e.g. a template identical across releases), deleting it loses nothing a rollback needs — the file is already as it was. So it cannot remove a needed backup under that reading. Two frictions: the AUDIT log lists every `.bak` written, some then deleted, so a rollback "as that log lists" meets missing `.bak`s; and "unchanged" was written in 3.2.2 (15.2: "`.bak` retained for changed files", about user customisations) — an agent reading it as "not customised by the user" would delete the backup of an overwritten, uncustomised `00-ai-rules.md`, and the cancel could not restore the old rules. See N1.
(c) New session finding an `Applied:` plan:
 - Rules only (`BEMYAGENT.md` deleted per Step 4 item 7): §2 step 0 → "unconfirmed — present it for user approval before any other work"; the plan's last line says yes/cancel → log path → rollback per log → park line and plan deleted. Executable without `BEMYAGENT.md`. "Fixes are not a no" is not in the line (minor).
 - With `BEMYAGENT.md`: PENDING → names the upgrade, "applied … confirms or cancels — never offer to *resume*", STOP; then TELL THE USER. If the session was cut before the park line was written, PENDING does not say to write it (N6).
(d) Upgrade interrupted half-way: no `Applied:` line → PENDING "incomplete", resume/discard as before. Discard leaves APPLY's partial changes and `.bak`s in place with no AUDIT list; restarting from VERSION may then find the new rules title and `cmp`-equal rules, no plan → "already on x.y.z — nothing to upgrade", with templates/settings half-applied. Pre-existing (not introduced by 29.1), but now at odds with the cancel guarantee — open question Q3.
Contradictions checked: PLAN section 4 / TELL THE USER "project files … never overwritten" vs the park line in `06`: the line is an addition made the §4 *Pacing* way, temporary, removed by name — not an overwrite; consistent, though a reader may sense tension (N3). VERSION "same number … no `upgrade-plan.md` pending": PENDING stops first on an applied plan; consistent. §8.6 matches the judge JSON.

## Must-fix
**M1. Structural moves are not reversible by a cancel.** APPLY does "Atomic dir-level copy/move"; PLAN section 3 (structural changes) and §7 (move colliding user files to `archived/`) move files. AUDIT lists only created files and `.bak`s; the rollback only puts `.bak`s back and deletes created files. With a dir-level move, a `.bak` written beside a file travels with the directory, so "put every `.bak` back" restores it at the new path, and the old path stays empty; whether moved files count as "created" is not said. The user's ruling — every file back exactly as it was — fails for this kind of change. Smallest fix (`BEMYAGENT.md` only, rules untouched): AUDIT also lists "the moves (`old → new`)", and the cancel "moves them back" before putting the `.bak`s back.

## Notes (not blocking)
- N1. CLEANUP's `.bak` sentence is now load-bearing for the rollback; tighten "unchanged" to "identical to its `.bak`" (≈3 words) and have the AUDIT list mark the deleted ones, so a rollback does not look for them.
- N2. Fixes made while awaiting (TELL THE USER) are not backed up or listed; a later cancel undoes them only where they touched files APPLY had backed up. Q1.
- N3. Where the park line goes in `06` is not said. If an agent writes it into a milestone's Status cell, "remove the park line" loses that cell's previous text. "At the top of `06`" would settle it.
- N4. Directories APPLY created survive a cancel (only files are deleted).
- N5. Conversation-log files written by a hook installed in APPLY survive a cancel — correct under §3, but "every file back" is then not literal; worth one word in the plan item or accepted silently.
- N6. A session cut between CLEANUP and the park line: PENDING / §2 step 0 still stop a new session, but nothing re-writes the park line for an old judge in a later unattended run.
- N7. CDM criterion 9's file list and the *Drift* line ("`.bak` handling changes") predate the fix rounds; both were overtaken by the user's rulings (item 14, APPLY backups). Stale, not wrong.
- N8. Before APPLY (PLAN's STOP awaiting ticks, or PENDING's STOP on a half-way plan) no park line exists: an old installed judge with `interactiveMode=false` sees free units and sends the agent on. The new judge stops (plan exists). Outside Decision 36's "after an upgrade", but the user's verdict was "nothing new starts while a rules change is unconfirmed". Q2.
- N9. A same-day second upgrade reuses `file.bak-YYYYMMDD` names; `.bak`s kept after a yes would be overwritten. Pre-existing.

## Open questions for the user
- Q1. Should a cancel also undo fixes made during the wait (back them up / list them in AUDIT), or are they the user's and kept?
- Q2. Park the question in `06` at PLAN's STOP too (protects against an old judge before APPLY), or leave it to 29.2's pilot?
- Q3. Should *discard* of a half-way plan roll back what APPLY already did, like a cancel? Out of 29.1's scope as briefed.
