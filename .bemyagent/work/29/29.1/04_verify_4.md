PASS_WITH_CAVEATS — CDM 1–14 hold as written and nothing from the three earlier reports has regressed, but one must-fix comes from round 6 itself: the example equivalent, "a git branch", does not restore the same. It misses ignored and untracked files (personal settings) and uncommitted changes. Combined with "(a created one is deleted)", a cancel can delete the user's personal settings or silently drop their uncommitted edits. The fix is one clause in `BEMYAGENT.md`, with the rules untouched.

(The verdict is PASS_WITH_CAVEATS rather than FAIL because every written criterion passes and the fix is a wording choice the user should see. If the PM treats a must-fix as FAIL by convention, read FAIL.)

# 29.1 — VERIFY 4 (independent, whole branch 93b05ca..6ceefbd)
**Verifier.** I am a separate agent. I wrote none of 29.1 and did none of the three earlier VERIFYs.
- I read `00-ai-rules.md` whole first, in one read (112 lines, §1–§8). Routing row: `06` (Milestone 29.0).
- I read `04_verify.md`, `_2` and `_3` and `03_execute.log` [14], and checked each against the text myself rather than relying on them.
- All evidence comes from commands run during this VERIFY in the worktree on `bma/29.1` @ 6ceefbd. The working tree is clean apart from the untracked `04_verify*.md` files.

## CDM criteria
1. `awk '/^````markdown$/{f=1;next} /^````$/{f=0} f' BEMYAGENT.md | cmp - .bemyagent/docs/00-ai-rules.md` → `rc=0`. PASS.
2. Line 1 of the rules file and of the extracted block are both `# AI Rules & TTEV Workflow — BEMYAGENT 3.6.0` (BEMYAGENT.md line 35). PASS.
3. `grep -c 'Delete \`upgrade-plan.md\`\. ' BEMYAGENT.md` → `0`. `Applied:` appears on line 13 (PENDING), line 23 (CLEANUP: `Applied: <date>; awaiting co…`) and line 24 (TELL THE USER pointer), all with the same prefix. PASS.
4. Checked the judge JSON.
   - I extracted the line `{"hooks": {"Stop"…` (line 380) with `grep -o`. `python3 -I -m json.tool` gives `json_rc=0`.
   - The parsed prompt contains `.bemyagent/upgrade-plan.md`: True.
   - The prose of Step 4 item 6 is unchanged: the diff touches only the JSON line.
   - PASS.
5. TELL THE USER contains "ask the user to confirm the upgrade", "only an explicit yes does — a commit is not one", and "Yes or cancel: as the plan's `Applied:` line says". That line has "Yes: log it" and "… delete upgrade-plan.md". PASS.
6. PENDING: "Its last line starts `Applied:` → say it awaits the user's yes or cancel (TELL THE USER); never offer to *resume* it." PASS.
7. PLAN section 7: "— already installed with a different prompt: show the new one." PASS.
8. Rules block `wc -w`: 2718 at base (the base `00-ai-rules.md` is also 2718), 2722 now. Delta +4, within the ≤ 10 limit. PASS.
9. Checked each commit with `git show --name-only` (6 commits). Every file is in the allowed list: `BEMYAGENT.md`, `00-ai-rules.md`, `05`, `06`, `.gitignore` (65b66d6) and `work/29/29.1/{01,02,03}`.
   - Trailers: `git log -1 --format=%B <c> | grep -icE 'co-authored|claude-session'` returns 0 for all six commits.
   - Machine traces: I searched the added lines for `/Users|/home|/private|/tmp/|/var/folders|<account>|<domain>|<host>|\.local\b|~/|scratchpad`. `trace_rc=1`, no match.
   - PASS.
10. APPLY states the principle ("a backup that can put back exactly every file the upgrade touches (changed, moved, deleted or created, in `.bemyagent/` or outside it …)"), the default (`.bemyagent.bak-YYYYMMDD-HHMM/` plus a `.bak` of each outside file), and the equivalent. The backup is named in the AUDIT log, outside `.bak`s and created files are logged "as you go", and "a resumed APPLY reuses it". The park line is written at PLAN's STOP ("holds <every milestone not done>"). PASS as written; see M1 for the equivalent.
11. The `Applied:` line has every required element:
    - it names the log
    - "Yes: log it"
    - show what changed and go on only on the user's go
    - "put every file back … (a created one is deleted)"
    - the current conversation-log folder is not touched
    - "never by a git reset or checkout of the whole tree"
    - "log the rollback anew"
    - backup, `06` park line and `upgrade-plan.md` deleted

    TELL THE USER points to the line, and has "never commit it", "only an explicit yes", and "Fixes asked for are not a no". PASS.
12. PENDING: `Applied:` gives yes or cancel, never *resume*. Discard: "where this upgrade's AUDIT log names a backup still in place, cancel as CLEANUP's `Applied:` line says". PASS.
13. The *Rulings* bullet of `05` Decision 36 (line 275) has the principle, the default, and the equivalent "e.g. a git branch". PASS.
14. `sed -n 12,24p BEMYAGENT.md | wc -w` → 929 (base 631, which is below the 944 limit). The regression table is in `03_execute.log` [14]. PASS, but the table has errors; see the next section.

Checklist items 1–29 are consistent with the above. Item 1 (the copy from `src/`): Decision 36 in the worktree now carries the *Rulings* bullet and a longer *Not known*, which `src/` does not have. That is expected, and the PM carries them at merge.

## Regression against V1–V3 (checked here, not taken from [14])
| Source | Holds now? | Evidence / note |
|---|---|---|
| V1 CDM 1–9 | yes | criteria 1–9 above |
| V1 (i) exit for a no | yes | cancel in the `Applied:` line |
| V1 (ii) old judge | yes | old prompt from 93b05ca walked below: the park line leaves no free unit, so `{"ok": true}` (stop) |
| V1 (iii)/N5 ignored plan, `.gitignore` comment | yes | `05` *Not known*; `.gitignore` line 5 |
| V1 N4 log path in `Applied:` | yes | "backup named in .bemyagent/work/upgrade-YYYY-MM-DD.log" |
| V1 N2 same-session non-yes instruction | yes, implicitly | the park line holds every milestone not done, so under §4 nothing is free. **Missing from [14]** |
| V1 N3 judge read list omits the plan | unchanged (it is only in the condition) | left to 29.2. **Missing from [14]** |
| V1 N6 rules-only half-way plan: no resume/discard offered | unchanged, pre-existing | **missing from [14]** |
| V2 M1 moves undone | yes under the default (inside: the whole copy; outside: the principle names "moved, deleted") | — |
| V2 N1 CLEANUP `.bak` deletion | yes, removed | — |
| V2 N2/Q1, V3 N7/Q2 the user sees what a cancel discards | yes under the default; **no under the branch** (M1: `git diff` does not show ignored files) | — |
| V2 N3 park-line placement | yes | "on its own line at the top of `06`" |
| V2 N4 / V3 N4 empty outside dirs | not covered, acknowledged | — |
| V2 N5 hook-written log files survive a cancel | yes ("never touching the current conversation-log folder" overrides "a created one is deleted") | **missing from [14]** |
| V2 N6/N8/Q2 park line before APPLY and in a cut session | yes | written at PLAN's STOP |
| V2 N9 same-day backup names | **partly wrong in [14]**. The folder has `-HHMM`, but the outside per-file name lost its pattern: it is now just "a `.bak`" (base: `file.bak-YYYYMMDD`; round 3: `-HHMM`). `CLAUDE.md.bak` can collide with a user's own file. "On filename collision NEVER overwrite user files — ask" covers the overwrite, but not the confusion at restore | N2 below |
| V2 Q3 / V3 discard rolls back | yes | PENDING discard |
| V2 N7 / V3 N9 CDM up to date | yes | criteria 10–14 |
| V3 M1 rulings in `05` | yes on the branch | `src/` lacks them until merge; the `src/` draft lines 37–38 still describe the branch as "kept out" and a MINOR cascade, now overtaken by round 6 (PM) |
| V3 M2 no stale backup; this upgrade's backup used | **cancel and discard: yes. Resume: [14] is wrong**: it says "(found by its name in the AUDIT log)", but the text says only "a resumed APPLY reuses it", without saying how to find it. A resuming agent may glob `.bemyagent.bak-*` and reuse a stale copy left by an older crashed upgrade, which is the V3 M2 hazard again on the resume path | N1 below |
| V3 N1 current log folder, never via git | yes | `Applied:` line |
| V3 N2 crash windows (partial copy) | dropped by the executor, said so. With "a resumed APPLY reuses it", a copy interrupted mid-way is reused on resume if it was already named. The text does not order naming before or after copying | N1 below |
| V3 N3 resume reuses the backup | yes as stated; the lookup is not stated | N1 |
| V3 N5 "every milestone not done" | yes | PLAN |
| V3 N6 outside moves/deletions | yes under the principle; the default's wording is "before changing it" | acceptable |
| V3 N8 `upgrade-plan.md` named | yes | — |
| V3 Q3 foreign files kept on cancel | **not addressed and missing from [14]**. Under the default, a foreign file written or created inside `.bemyagent/` after the copy is reverted or deleted ("a created one is deleted"), which contradicts PLAN section 6 "never touch it". It is mitigated only by "show the user what changed … go on only on their go" | N3 below |
| V3 (e) keep the log folder while replacing its parent | unchanged; workable | — |
| V3 C1/C2 cuts | applied | — |

Rows that [14] got wrong:
- V2 N9: the outside name pattern was lost, not kept.
- V3 M2/N3: the AUDIT-log lookup on resume is the executor's gloss, not text.

Rows that [14] missed: V1 N2, V1 N3, V1 N6, V2 N5 and V3 Q3.

## The equivalence clause: an agent that picks a git branch
I reproduced this in a scratch repo, with `.gitignore` ignoring `.claude/settings.local.json` and `.bemyagent/upgrade-plan.md`:
- the user has uncommitted edits in `CLAUDE.md`
- the park line is uncommitted in `06`
- the personal settings already hold the user's own hooks

The agent runs `git branch bma-backup`, then APPLY changes the rules, the settings and `CLAUDE.md`, and adds a template.
- `git ls-tree -r --name-only bma-backup` lists only the tracked, committed files: the settings file, the plan and the uncommitted edits are absent.
- `git diff --name-status bma-backup` shows only the three tracked files. **The personal settings change does not appear**, so the cancel's "show the user what changed" hides it, and the new template is shown only by `git status`.
- `git restore --source=bma-backup -- .claude/settings.local.json` fails with `error: pathspec … did not match any file(s) known to git`. A literal reader of "put every file back as the backup has it (a created one is deleted)" sees a file absent from the backup and deletes the user's personal settings, including hooks unrelated to the upgrade.
- `git restore --source=bma-backup -- CLAUDE.md` gives `sentinel`. **The user's uncommitted edit is silently gone.**

What a branch fails to restore:
- ignored files: personal settings, an ignored `upgrade-plan.md` (harmless, since it is deleted anyway), and an ignored conversation-log folder (harmless, since it is never touched)
- untracked files the upgrade changes
- uncommitted changes in tracked files: the rule file, `settings.json`, `06` (the park line itself is uncommitted)

The conversation log outside the repo, or ignored, is never touched, so nothing is lost there.

**Does the text make the agent notice?** Only through "that restores the same", which is an untested declarative condition. The example placed right beside it is exactly the case that does not restore the same. APPLY names "personal settings" among the touched files, but the clause does not connect that to the branch. The project's own draft already knew this (`src/.bemyagent/docs/drafts/stop-judge-and-unconfirmed-upgrade.md` lines 37–38: "ignored or personal files … do not travel with it"; "Ignored files APPLY touches and personal settings still need a per-file `.bak`"; branch "only when … the tree is clean"). Round 6 dropped both conditions.

**"Never by a git reset or checkout of the whole tree" against restoring from a branch.** The two are consistent: a per-path `git restore --source=<branch> -- <path>` is allowed. But under a branch the AUDIT log lists only outside `.bak`s and created files, so the agent has no list of the inside files to restore. The obvious shortcuts, `git checkout <branch>` and `git reset --hard <branch>`, are exactly the forbidden ones. The middle path, `git checkout <branch> -- .bemyagent/`, is allowed by the letter. It reverts a tracked log folder unless the agent excludes it; the text does say to exclude it.

**Can a weaker model read the clause as permission to skip the default?** Yes. "An equivalent (e.g. a git branch) … will do" reads as "a git branch will do". `git branch x` is one command against a directory copy, so a cost-minimising model takes it, and nothing tells it the branch needs help.

## Walkthroughs (the default backup unless said otherwise)
**(a) PLAN stop → APPLY → yes.**
1. PLAN writes the plan and the park line at the top of `06`, then STOPs. The old judge stops on the park line, the new judge on the plan, and §2 step 0 stops a fresh session.
2. APPLY copies `.bemyagent/`, which includes the ticked plan and the park line, and writes outside `.bak`s.
3. The log names the backup, AUDIT adds the lists, and CLEANUP adds the `Applied:` line.
4. TELL THE USER asks.
5. On yes: log it, delete the backup, remove the park line, delete the plan.

End state: the upgraded project plus the AUDIT log. Nothing offers *resume*. PASS.

**(b) Same → cancel, kind by kind.** The agent first shows what changed and waits for the user's go.

| Kind of change | Result | End state vs start |
|---|---|---|
| Protocol overwrite and new templates (inside) | restored or deleted | equal |
| `settings.json` merge (inside) | restored | equal |
| Inside moves and the `archived/` move | restored | equal |
| Rule-file sentinel (outside) | restored from `.bak`, or deleted if created | equal |
| `.claude/settings.local.json`, `.gitignore` (outside) | restored from `.bak`, or deleted if created | equal, except an outside **directory APPLY created stays empty** (N4) |
| Hook script (inside) | removed | equal |
| Conversation-log folder | kept | **differs on purpose**: entries written since the backup stay |
| AUDIT log (created after the copy) | removed by the restore | **differs**: a new rollback log remains, intended |
| `06` park line and `upgrade-plan.md` | restored to their pre-APPLY state, then deleted by name | equal |
| Fixes made during the wait, and foreign tools' writes inside `.bemyagent/` | reverted or deleted | **differs**; they are shown first (N3) |
| The backup | deleted | equal |

Under a **git branch**, add: the personal settings are deleted or left upgraded, and uncommitted user edits are lost (M1).

**(c) New session finding an `Applied:` plan.**
- With `BEMYAGENT.md`: PENDING names the upgrade, "awaits the user's yes or cancel", "never offer to *resume*", STOP, then TELL THE USER. PASS.
- Without it: §2 step 0 says "unconfirmed — present it for user approval before any other work". The `Applied:` line alone carries the log path, yes, cancel (with "current" and the git prohibition), and the three deletions, and the park line already exists. Not in the line: "fixes are not a no" and "never commit the backup", which are in TELL THE USER only. Executable. PASS.

**(d) Interrupted APPLY, then resume, then discard.**
1. The plan has no `Applied:` line, so it is "incomplete": resume or discard.
2. Resume: "a resumed APPLY reuses it". With one backup and its name in the log, this works.
3. Discard: the log names the backup, so cancel as the `Applied:` line says. It works from `BEMYAGENT.md`'s CLEANUP, because the plan does not carry the line yet. Then the agent restarts from VERSION. Clean.

Gaps:
- How the resume finds the backup is not stated (N1).
- If APPLY changes files before writing the log (the text does not order "name the backup" before the first change), a crash leaves changes with no log. Discard then takes "otherwise the user deletes the plan", the half-applied state stays, and VERSION may answer "already on x.y.z" (V2 (d), pre-existing; N1).
- A crash after a cancel's restore but before the plan is deleted brings back the pre-`Applied:` plan, while the AUDIT log naming the backup was removed by the restore. PENDING then offers *resume* of an upgrade the user cancelled, and the copy is orphaned. The window is narrow (N5).

**Old judge, prompt taken from 93b05ca** (extracted and printed). The prompt says: "free when its status is todo or in-progress, it is not blocked, no 'blocked … holds' names it or the milestone it belongs to … If no unit is free, answer {"ok": true}". The park line `blocked — awaiting user: upgrade to <v> (upgrade-plan.md); holds <every milestone not done>` names every milestone that is not done, so no unit is free and the answer is `{"ok": true}`: stop. It holds from PLAN's STOP until yes, cancel or discard.

## Must-fix
**M1. The equivalent's example does not restore the same, and the text gives no cue.** This was reproduced above: with a branch backup, a cancel can delete pre-existing personal settings (they are absent from the branch, so they get "deleted"), lose uncommitted user edits in tracked files, and hide both from the "show what changed" step. That is a bug introduced by the novelty, against the user's rule.

Smallest fix, in `BEMYAGENT.md` APPLY only (rules untouched). Replace:

> an equivalent (e.g. a git branch) that restores the same will do.

with:

> an equivalent that restores the same will do — a git branch alone does not: it misses uncommitted changes and untracked or ignored files (personal settings), so `.bak` those.

That is about +17 words; it can be paid for by the cuts below. It keeps the branch allowed, names the trap where the choice is made, and gives the weaker model a procedure. Also add the same condition to the `05` *Rulings* bullet: "e.g. a git branch, with a `.bak` of what it misses".

## Notes
- **N1 (resume and naming order).** Write "a resumed APPLY reuses the one its AUDIT log names", and "Name the backup in the AUDIT log … once taken, before the first change". About +8 words. This closes the stale-copy reuse on resume (the V3 M2 hazard), the partial-copy reuse (V3 N2), and the changes-without-a-log case in (d).
- **N2.** The outside `.bak` lost its name pattern (V2 N9). A plain `file.bak` can collide with a user's own file. "a `.bak`" → "a `.bak-YYYYMMDD-HHMM`" costs 0 words.
- **N3.** On a cancel, foreign files and other non-upgrade writes inside `.bemyagent/` after the backup are reverted or deleted, which conflicts with PLAN section 6 ("never touch it"). It is mitigated by the show-and-wait step. V3 Q3 is still open for the user.
- **N4.** Empty outside directories created by APPLY survive a cancel (V2 N4, V3 N4). Accepted by the PM.
- **N5.** Crash between the cancel's restore and the plan's deletion: see (d). It could be closed by deleting `upgrade-plan.md` *first* in the cancel ("Either way" order: plan, park line, backup). That is a reorder costing 0 words, but check it does not open a worse window: after that, no plan means no signal, while the rules may be half-restored.
- **N6.** `src/` draft lines 37–38 still describe the branch as kept out or as a future cascade. The PM should update or close it at merge, together with Decision 36.
- **N7.** The judge's read list still names the plan only inside the condition (V1 N3). Left to 29.2.

## Length (Step 0 UPGRADE, lines 12–24)
`sed -n 12,24p | wc -w` → 929 (base 631). Per line: 12: 77, 13: 131, 14: 64, 15: 38, 16: 56, 17: 7, 18: 20, 19: 46, 20: 179, 21: 106, 22: 12, 23: 94, 24: 99.

These cuts lose no behaviour:
- **K1.** In the `Applied:` line, "(it takes the user's other changes)" is rationale: −6. Keep it only if the authors value the reason as a firing aid.
- **K2.** In the `Applied:` line, "show the user what changed since the backup, which the cancel discards, and go on only on their go" → "show the user what changed since the backup and go on only on their go": −4.
- **K3.** In TELL THE USER, "A backup in the working tree shows as untracked in git: never commit it." → "Never commit the backup (untracked in git).": −7.
- **K4.** In PENDING, "say it awaits the user's yes or cancel (TELL THE USER)" → "it awaits yes or cancel (TELL THE USER)": −4.

Together that is about −21, which roughly pays for M1 (+17). I see no other cut that does not drop a guard a previous verifier asked for.

## Open questions
- Q1. Will the user accept M1's wording? The alternative is dropping "e.g. a git branch" from the text altogether (−5 words), keeping the branch only as a `05` note.
- Q2. Should a cancel exempt foreign files (V3 Q3 / N3), the way it exempts the conversation-log folder?
