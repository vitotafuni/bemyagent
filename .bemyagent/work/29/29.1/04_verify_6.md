PASS_WITH_CAVEATS — CDM 1–14 hold, the rules are unchanged since 6ba03f6 (+4 words, `cmp` 0), and round 8 closes V5 M1 and M2 without regressing anything from V1–V5. There is no must-fix. Caveats:
- One open question for the user: a foreign file that appears after PLAN is not in section 6, so a cancel reverts or deletes it, and the only thing between it and deletion is the show step.
- [18] overclaims one row (V5 N4) and leaves out one accepted item (V5 N2).

# 29.1 — VERIFY 6 (independent, whole branch 93b05ca..4ba0bad)
**Verifier.** I am a separate agent. I wrote none of 29.1 and did none of VERIFY 1–5.
- I read `00-ai-rules.md` alone and whole, in one read (112 lines, §1–§8). Routing row: `06` (Milestone 29.0).
- I read `04_verify.md` through `_5` and `03_execute.log` [14], [16] and [18], and checked every row against the current text myself.
- All evidence comes from commands run during this VERIFY in the worktree on `bma/29.1` @ 4ba0bad. The worktree is clean apart from the untracked `04_verify*.md` files.

## CDM criteria
1. `awk '/^````markdown$/{f=1;next} /^````$/{f=0} f' BEMYAGENT.md | cmp - .bemyagent/docs/00-ai-rules.md` → `rc=0`. PASS.
2. `head -1` of both copies → `# AI Rules & TTEV Workflow — BEMYAGENT 3.6.0`. PASS.
3. `grep -c 'Delete \`upgrade-plan.md\`\. ' BEMYAGENT.md` → `0`. `Applied:` appears on line 13 (PENDING, twice), line 23 (CLEANUP: `Applied: <date>`) and line 24 (TELL THE USER), always with the same prefix. PASS.
4. Checked the judge JSON:
   - `grep -o '{"hooks": {"Stop".*' BEMYAGENT.md` | `python3 -I -m json.tool` → `json_rc=0`.
   - The parsed prompt contains `.bemyagent/upgrade-plan.md`: `True`.
   - `git diff 6ba03f6 HEAD -- BEMYAGENT.md | grep -c '"hooks"'` → 0, so the JSON is unchanged since round 1.
   - PASS.
5. TELL THE USER asks for confirmation: "only an explicit yes does — a commit is not one". It says "Yes or cancel: as the plan's `Applied:` line says". That line has "Yes: log it" (in the log it names) and "… delete upgrade-plan.md". PASS.
6. PENDING: "Its last line starts `Applied:` → it awaits yes or cancel (TELL THE USER); never offer to *resume* it." PASS.
7. PLAN section 7: "— already installed with a different prompt: show the new one." PASS.
8. Rules block `wc -w`: 2718 at base (the base `00-ai-rules.md` is also 2718), 2722 now, so **+4**. `git diff 6ba03f6 HEAD -- .bemyagent/docs/00-ai-rules.md | wc -l` → 0. PASS.
9. Checked all 8 commits with `git show --name-only`. The only files touched are `BEMYAGENT.md`, `00-ai-rules.md`, `05`, `06`, `.gitignore` (65b66d6) and `work/29/29.1/{01,02,03}`.
   - Trailers: `git log -1 --format=%B <c> | grep -icE 'co-authored|claude-session'` → 0 on every commit.
   - Machine traces: `git diff 93b05ca HEAD | grep '^+' | grep -E '/Users|/home|/private|/tmp/|/var/folders|<account>|<domain>|<host>|\.local\b|~/|scratchpad'` → `rc=1`, no match.
   - The commit metadata carries the configured author name. That is not added content, and I did not judge it.
   - PASS.
10. APPLY:
    - The principle: "put back exactly every file the upgrade touches (changed, moved, deleted or created, in `.bemyagent/` or outside it …)".
    - The default: `.bemyagent.bak-YYYYMMDD-HHMM/` plus "a `file.bak-YYYYMMDD-HHMM` of each outside file".
    - "an equivalent that restores the same will do", with no git branch.
    - "Name the backup in the AUDIT log … once taken, before the first change, listing there, as you go, each outside .bak and file created".
    - "a resumed APPLY reuses the one its AUDIT log names".

    PLAN's STOP writes the park line "holds <every milestone not done>". PASS.
11. The `Applied:` line, quoted: "backup named in .bemyagent/work/upgrade-<its date>.log. Yes: log it. Cancel: show the user what changed since the backup and go on only on their go; put every file back as the backup has it, outside ones first (created ones deleted), never touching the current conversation-log folder or the foreign files this plan lists (section 6), never by a git reset or checkout of the whole tree; log the rollback anew. Either way, delete the backup, remove the 06 park line and delete upgrade-plan.md." TELL THE USER points to it, and has "Never commit the backup (untracked in git)", "only an explicit yes" and "Fixes asked for are not a no". PASS.
12. PENDING `Applied:` → yes or cancel, never *resume*. Discard: "where this upgrade's AUDIT log names a backup still in place, cancel as CLEANUP's `Applied:` line says". PASS.
13. `05` Decision 36 *Rulings* has:
    - the principle, the default and the equivalent; the branch is not one (it misses uncommitted, untracked and ignored files), with the user's words
    - "restores outside files first (their list lives in the AUDIT log, inside `.bemyagent/`)"
    - the foreign files the plan lists left untouched, with the reason

    The doubled phrase is gone (`grep -o 'principle + one default + equivalent' | wc -l` → 1). PASS.
14. `sed -n 12,24p BEMYAGENT.md | wc -w` → **928** (base 631, round 7 928, limit 929). The regression tables are [14], [16] and [18]. PASS for the letter of the criterion; see the table section for the rows that are wrong.

Checklist item 1, re-checked:
- `diff src/…/06 worktree/…/06` → rc 0.
- `05` differs from `src/` only by the *Rulings* bullet, which is expected; the PM carries it at merge.
- No other file in the repo contradicts the new flow: I grepped `upgrade-plan|\.bak-|upgrade plan` outside `work/`. The README's upgrade paragraph (lines 31 and 76) does not mention the confirmation step. It is not wrong, but it is worth a word at landing (29.3).

## Old judge (prompt taken from 93b05ca)
I extracted the prompt with `git show 93b05ca:BEMYAGENT.md | grep -o … | python3 -c json.load` and printed it. It says a unit is free "when its status is todo or in-progress, it is not blocked, no 'blocked … holds' names it or the milestone it belongs to …", and "If no unit is free, answer {"ok": true}".

The park line `blocked — awaiting user: upgrade to <v> (upgrade-plan.md); holds <every milestone not done>` holds every milestone that is not done. So every task and checklist item sits in a held milestone, no unit is free, and the judge answers `{"ok": true}`: **stop**. The line is present from PLAN's STOP until yes, cancel or discard. The new prompt also stops on the plan's existence. The old prompt differs from the new one only in that clause: `diff` of the two JSON lines → 1 changed line.

## Round 8 specifically
- **Exemption keyed on the plan's section 6 list.**
  - V5 M1.1 is closed: moves out of paths this release no longer names are restored, because the source is no longer exempt by name.
  - V5 M1.2 is closed: the `archived/` copy was created by APPLY, so it is deleted.
  - V5 M1.3 is closed: the set no longer depends on which protocol file the session holds, because the plan the agent is reading carries the list.
  - A listed foreign *directory* (for example `othertool/`) also spares new files the tool writes inside it.
- **"Outside ones first".** I tried the default flow in a scratch project:
  - `ls .bemyagent.bak-*/work/ | wc -l` → 0, so the AUDIT log is **not** inside the backup. It is created after it.
  - `diff -rq backup .bemyagent` lists `Only in .bemyagent/work: upgrade-2026-12-01.log`, so a restore of `.bemyagent/` deletes it as a created file.
  - Restoring the outside files first, while the log still exists, is therefore what makes the list usable. It works as written.
  - The log *is* in the backup only when a same-day log already existed before APPLY (an earlier upgrade, or a cancelled attempt's "rollback anew" log). In that case the restore reverts it to its old content, which does not list this attempt's outside files. With outside-first, they are already handled by then, so this still works. Without the order it would not, which confirms V5 M2's fix is load-bearing.
- **"`upgrade-<its date>.log`".** "its" can be read as the backup's date or the log's own date. The log is named "once taken, before the first change", and a resumed APPLY reuses both, so the two dates coincide (except across midnight between copying and naming). Harmless.
- **"listing there, as you go".** On a resume, "there" is the log that names the reused backup, which keeps one log per upgrade. A careless resume on a later day could open `upgrade-<today>.log` instead (N3).

## Question 2 of the brief: new holes
- **A foreign file NOT in section 6** (it appeared after PLAN was written). I tried both cases in the scratch project. A cancel either reverts it or deletes it.
  - **It appeared before the backup:** it is in the backup. If unchanged since, the restore is a no-op. If the tool changed it since, the restore reverts it.
  - **It appeared after the backup** (for example `.bemyagent/othertool2.json`): `diff -rq` shows `Only in .bemyagent: othertool2.json` next to `Only in .bemyagent: hooks` (APPLY's own creation). The two look the same, so "created ones deleted" **deletes** it.
  - The only guard is "show the user what changed since the backup and go on only on their go". Round 7's K2 cut "which the cancel discards", so the show step no longer tells the user that what they see will be undone.
  - This is the same class as V5 N2 (a protocol-named file a foreign tool wrote, which the PM accepted), but it is a **new case** created by round 8's narrowing: round 7's name-based rule spared it. `05` records why the name-based rule was dropped, but not this consequence.
  - Not a must-fix: no silent loss, the user is shown it first, and the alternatives either reopen V5 M1 or cannot tell APPLY's inside writes from a foreign tool's.
  - → **Q1**.
- **Outside-first when the AUDIT log is the only list and sits inside `.bemyagent/`:** works, as shown above. One leftover: "Either way, delete the backup" needs the outside `.bak` names, and those were listed only in the log, which the restore just removed.
  - An agent that restores by *moving* each `.bak` back consumes them.
  - One that *copies* has to remember the names from context. In-session it does.
  - After a crash between the two steps, the outside `.bak`s are orphaned, which is the accepted crash window (V4 N5).
  - → N1.
- **A listed foreign file inside a directory APPLY moves whole** (an atomic dir-level structural move, PLAN section 3): APPLY has touched it despite "never touch it".
  - On a cancel the moved directory is "created", so it is deleted, but the foreign file inside it is exempt and stays.
  - The old directory comes back from the backup *without* that file, which is exempt too.
  - The file ends up stranded at the new path. It is not lost.
  - [18]'s premise "files APPLY never touches" does not hold for this case. It is rare: the `work/` layout has been stable since 1.5.0 (V5).
  - → N2.
- **A file of an old release listed in section 6:** section 6's literal test is "anything inside `.bemyagent/` this protocol does not name", and an old-release path fits it. If the planner lists such a path in section 6 *and* moves it under section 3, the cancel spares it and V5 M1.1 returns for that file. That is a contradiction inside the agent's own plan, so it is unlikely. → N2.

## Regression: every must-fix and note of V1–V5 (checked against the text now)
| Source | Now | Evidence / note |
|---|---|---|
| V1 CDM 1–9, N1 | holds | criteria 1–9, +4 words |
| V1 (i) exit for a no | holds | cancel in `Applied:` |
| V1 (ii) old judge | holds | walked above |
| V1 (iii) / N5 ignored plan, `.gitignore` | holds | `05` *Not known*; `.gitignore` line 5 |
| V1 N2 same-session non-yes | holds | park line: nothing is free under §4 |
| V1 N3 judge read list | accepted open | JSON unchanged |
| V1 N4 log path in `Applied:` | holds | `upgrade-<its date>.log` |
| V1 N6 rules-only half-way plan | pre-existing, unchanged | §2 step 0 |
| V2 M1 moves undone | **holds again** (reopened in round 7, closed in round 8) | exemption keyed on section 6; caveat N2 |
| V2 N1 `.bak` "unchanged" deletion | holds (removed) | — |
| V2 N2 / Q1 fixes during the wait | holds | show-and-wait |
| V2 N3 park-line placement | holds | "on its own line at the top of `06`" |
| V2 N4 empty outside dirs | accepted open | — |
| V2 N5 hook-written log files | holds | "current conversation-log folder" |
| V2 N6 / N8 / Q2 park line early | holds | PLAN's STOP |
| V2 N7 CDM | holds | CDM 10–14 |
| V2 N9 backup names | holds | `-HHMM` on both |
| V2 Q3 discard rolls back | holds | PENDING discard |
| V3 M1 rulings in `05` | holds | *Rulings* bullet (on the branch; `src/` gets it at merge) |
| V3 M2 stale backup | holds | "Either way, delete the backup"; "this upgrade's AUDIT log" |
| V3 N1 current log folder, no git | holds | `Applied:` |
| V3 N2 partial copy | holds; the orphan is accepted open (V5 N3) | naming "once taken, before the first change" |
| V3 N3 resume | holds | "reuses the one its AUDIT log names" |
| V3 N4 empty dirs | accepted open | — |
| V3 N5 "not done" | holds | PLAN |
| V3 N6 outside moves and deletions | holds | principle; outside "file created" listed |
| V3 N7 / Q1 / Q2 the user sees what is lost | holds, weakened by K2 | see Q1 |
| V3 N8 `upgrade-plan.md` named | holds | — |
| V3 N9 CDM | holds | — |
| V3 Q3 foreign files on cancel | holds for listed files; **unlisted ones are not spared** | Q1 |
| V3 (e) log folder inside `.bemyagent/` | unchanged, workable | **in no executor table** |
| V3 C1 / C2 | holds | — |
| V4 M1 git branch | holds (removed) | `05` gives the reason |
| V4 N1 naming order, resume lookup | holds | APPLY |
| V4 N2 outside `.bak` pattern | holds | `file.bak-YYYYMMDD-HHMM` |
| V4 N3 foreign files | holds (listed) | as V3 Q3 |
| V4 N4 empty dirs | accepted open | — |
| V4 N5 crash between restore and plan deletion | accepted open | — |
| V4 N6 `src/` draft | holds per V5 (in `src/`, not on this branch) | — |
| V4 N7 judge read list | accepted open | — |
| V4 K1–K4 | holds; K2 now matters for Q1 | — |
| V5 M1 (1, 2, 3) | holds | see Round 8 |
| V5 M2 outside first | holds | "outside ones first"; scratch run |
| V5 N1 doubled phrase | holds (removed) | `grep -o … \| wc -l` → 1 |
| V5 N2 protocol-named file written by a foreign tool | accepted open | **missing from [18]'s accepted list** |
| V5 N3 orphaned partial copy | accepted open | — |
| V5 N4 later-day log on resume or discard | **half holds**: after CLEANUP the line names the log; before CLEANUP (resume or discard of a half-way plan) the agent still has to find "this upgrade's AUDIT log" by search | "still in place" filters stale logs; narrow |

**Rows of the executor's tables that are wrong or missing:**
- [18] "V1 N4 / V5 N4 → the `Applied:` line names this upgrade's actual log". This covers V1 N4. It does not cover V5 N4, whose case is a resume or discard *before* CLEANUP, when no `Applied:` line exists yet.
- [18] V2 M1 (corrected) rests on "files APPLY never touches". That premise fails for a foreign file inside a directory APPLY moves whole, and for an old-release file listed in section 6 (N2). The row is right in the common case.
- Missing: V5 N2 is not in [18]'s "still not covered, as accepted" list, though the PM accepted it. V3 (e) appears in none of [14], [16] or [18]. The unlisted-foreign-file consequence of round 8 (Q1) is not named as a trade-off anywhere in [18] or `05`.

## Walkthroughs (default backup; the agent reads only the text)
**(a) PLAN stop → APPLY → yes.**
1. PLAN writes the plan and the park line at the top of `06`, then STOPs. The old judge stops on the park line, the new judge on the plan, and a fresh session on §2 step 0.
2. APPLY copies `.bemyagent/` (plan and park line included) and names the copy in the AUDIT log before the first change. It writes and lists the outside `file.bak-…` files and created files as it goes.
3. AUDIT adds the lists. CLEANUP adds the `Applied:` line. TELL THE USER asks.
4. On yes: log it in the named log; delete the backup (its outside `.bak`s are listed in the log, which still exists); remove the park line; delete the plan.

End state: the upgraded project plus the AUDIT log. *Resume* is never offered. PASS.

**(b) Same → cancel, kind by kind.** The agent first shows `diff -rq` and the log's outside list, then waits for the user's go.

| Kind of change | Result | End state vs start |
|---|---|---|
| Rule file / personal settings / `.gitignore` (outside, `.bak`) | restored first, from the log | equal |
| Outside files created (e.g. `.claude/settings.local.json`) | deleted first | equal; empty outside directories stay (accepted) |
| `00-ai-rules.md`, `settings.json`, templates | restored | equal |
| New templates, hook script | deleted | equal, in a rules-only session too (V5 M1.3 closed) |
| Moves inside, also out of paths this release no longer names | source back, destination deleted | equal (N2 edge aside) |
| `archived/` collision copy | deleted, the user's file back | equal; an empty `archived/` directory can stay if the restore is file by file (same class as the accepted empty directories) |
| Conversation-log folder | kept | differs on purpose |
| Foreign files listed in section 6 (and new files in a listed directory) | untouched | equal to what the tool left |
| Foreign file not listed, new since the backup | **deleted** after being shown | differs (Q1) |
| AUDIT log | removed by the restore; rollback logged anew | differs, intended |
| Park line, plan, backup | deleted | equal to the state before PLAN; outside `.bak` names come from context (N1) |

**(c) New session, `Applied:` plan.**
- With `BEMYAGENT.md`: PENDING names the upgrade, says it "awaits yes or cancel", "never offer to *resume*", STOP, then TELL THE USER. PASS.
- Without it: §2 step 0 says "unconfirmed — present it for user approval before any other work". The `Applied:` line carries the log's actual name, yes, cancel with its order and exemptions, and the three deletions. The exemption list is in the same file. The park line is already in place. "Fixes are not a no" and "never commit" exist only in TELL THE USER (as V4 and V5 noted). Executable. PASS.

**(d) Interrupted APPLY → resume → discard.**
1. No `Applied:` line, so the plan is "incomplete": resume or discard.
2. Resume reuses the backup that its AUDIT log names. A crash before the naming means nothing had changed yet, so a fresh backup is correct; the orphaned partial copy is accepted.
3. Discard: the log names a backup still in place, so the agent cancels as CLEANUP's `Applied:` template says. That template is read from `BEMYAGENT.md`, and the half-way plan supplies section 6. Outside files go first, from the log as it stood at the interruption. Then the park line and the plan are deleted, and Step 0 starts again from VERSION.
4. Gap: an outside file created in the instant before it was listed is missed ("as you go" does not order the listing before the creation). This is a crash window of the accepted kind (N3).

## Must-fix
None.

## Notes
- **N1.** After the `.bemyagent/` restore, the outside `.bak` names needed for "delete the backup" are no longer on disk (the log has gone). Restoring each outside file by moving its `.bak` back avoids this. "put every file back" does not say move or copy. It is harmless in-session; after a crash it leaves orphans (the accepted V4 N5 window).
- **N2.** [18]'s premise "foreign files are ones APPLY never touches" fails in two rare cases:
  - a listed foreign file inside a directory that a structural move takes whole: it is stranded at the new path, not lost
  - an old-release path listed in section 6 and also moved in section 3: V5 M1.1 returns for that file

  Both come from PLAN-time ambiguity: section 6's "this protocol does not name" against section 3. This predates the round, but the cancel now depends on it.
- **N3.** The AUDIT log is per upgrade only by implication ("listing there"; "the AUDIT log"). A resume on a later day that opens `upgrade-<today>.log` splits the outside lists, and the `Applied:` line then names only the first log. That brings back V5 M2's failure for the split part. "Listing there" makes the right reading the natural one, so this is narrow.
- **N4.** Old judge edge: a milestone added to `06` after PLAN's STOP (during the wait) is not in the park line's `holds`. An old judge would find it free; the new judge stops on the plan. Narrow.
- **N5.** The README upgrade paragraph (lines 31 and 76) does not mention the confirmation step or the cancel. It is not contradicted, and it belongs to landing (29.3).
- Accepted open, rechecked and unchanged:
  - empty outside directories
  - a crash between a cancel's restore and the plan's deletion
  - an orphaned unnamed partial copy
  - the judge's read list naming the plan only in its condition
  - a protocol-named file a foreign tool wrote after the backup

## Open questions for the user
- **Q1.** On a cancel, a foreign file that is not in the plan's section 6 (written after PLAN) is reverted or, if new since the backup, deleted. The user is shown it first, but the show step no longer says that a cancel undoes what it shows (K2's cut). Options:
  - (a) accept it, like V5 N2, and record it in `05` *Not known*
  - (b) restore 3 words in the `Applied:` line, "show the user what changed since the backup, which the cancel undoes, and go on only on their go", so the user's go is informed (this covers V5 N2 as well)
  - (c) a stronger exemption that does not reopen V5 M1. I found none that a reader can apply mechanically, because inside `.bemyagent/` an agent cannot tell APPLY's writes from a foreign tool's except through the plan.
