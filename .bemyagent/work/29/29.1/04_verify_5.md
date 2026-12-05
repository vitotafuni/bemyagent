PASS_WITH_CAVEATS — CDM 1–14 hold and the rules are untouched (+4 words, `cmp` 0), but there are two must-fix. M1 comes from round 7's novelty: the cancel's exemption "the files in .bemyagent/ this protocol does not name" also covers files that APPLY itself moves, deletes or creates, so it partly reopens V2 M1, and the backup is deleted afterwards. M2: the order "outside files first" was dropped in round 6, and no regression table lists it. Each fix is a few words in `BEMYAGENT.md`, with the rules untouched. (If the PM treats a must-fix as FAIL by convention, read FAIL.)

# 29.1 — VERIFY 5 (independent, whole branch 93b05ca..1994530)
**Verifier.** I am a separate agent. I wrote none of 29.1 and did none of VERIFY 1–4.
- I read `00-ai-rules.md` whole first, in one read: 112 lines, §1–§8. Routing row: `06` (Milestone 29.0).
- I read `04_verify.md`, `_2`, `_3`, `_4` and `03_execute.log` [14] and [16]. I checked every row against the text myself.
- All evidence comes from commands I ran in the worktree on `bma/29.1` @ 1994530. The working tree is clean apart from the untracked `04_verify*.md` files.

## CDM criteria
1. `awk '/^````markdown$/{f=1;next} /^````$/{f=0} f' BEMYAGENT.md | cmp - .bemyagent/docs/00-ai-rules.md` → `rc=0`. PASS.
2. Line 1 of both copies is `# AI Rules & TTEV Workflow — BEMYAGENT 3.6.0`. PASS.
3. `grep -c 'Delete \`upgrade-plan.md\`\. ' BEMYAGENT.md` → `0`. `Applied:` appears on lines 13 (PENDING, twice), 23 (CLEANUP: `Applied: <date>; awaiting co…`) and 24 (TELL THE USER), always with the same prefix. PASS.
4. Judge JSON, extracted with `grep -o '{"hooks": {"Stop".*'`: `python3 -I -m json.tool` gives `json_rc=0`. The parsed prompt contains `.bemyagent/upgrade-plan.md`: `True`. `git diff 6ba03f6 HEAD -- BEMYAGENT.md | grep -c '"hooks"'` → 0, so the JSON is unchanged since round 1. PASS.
5. TELL THE USER has "ask the user to confirm the upgrade: only an explicit yes does — a commit is not one" and "Yes or cancel: as the plan's `Applied:` line says". The `Applied:` line has "Yes: log it" and "… delete upgrade-plan.md". PASS.
6. PENDING: "Its last line starts `Applied:` → it awaits yes or cancel (TELL THE USER); never offer to *resume* it." PASS.
7. PLAN section 7: "— already installed with a different prompt: show the new one" (unchanged since 6ba03f6). PASS.
8. Rules block `wc -w`: 2718 at base (the base `00-ai-rules.md` is also 2718) and 2722 now, so **+4** (≤ 10). `git diff 6ba03f6 HEAD -- 00-ai-rules.md` is 0 lines. PASS.
9. I checked each of the 7 commits with `git show --name-only`. They touch only `BEMYAGENT.md`, `00-ai-rules.md`, `05`, `06`, `.gitignore` (65b66d6) and `work/29/29.1/{01,02,03}`.
   - Trailers: `git log -1 --format=%B <c> | grep -icE 'co-authored|claude-session'` → 0 on all 7.
   - Machine traces: `git diff 93b05ca HEAD | grep '^+' | grep -E '/Users|/home|/private|/tmp/|/var/folders|<account>|<domain>|<host>|\.local\b|~/|scratchpad'` → `rc=1`, no match.
   - PASS.
10. APPLY has every required element:
    - the principle ("put back exactly every file the upgrade touches (changed, moved, deleted or created, in `.bemyagent/` or outside it …)")
    - the default (`.bemyagent.bak-YYYYMMDD-HHMM/` plus "a `file.bak-YYYYMMDD-HHMM` of each outside file")
    - "an equivalent that restores the same will do", with no git branch: `grep -c 'git branch' BEMYAGENT.md` finds none in Step 0
    - "Name the backup in the AUDIT log … once taken, before the first change"
    - "a resumed APPLY reuses the one its AUDIT log names"

    The PLAN park line reads "holds <every milestone not done>". PASS as written; see M1 and M2.
11. The `Applied:` line names the log and has these parts:
    - Yes: "log it"
    - Cancel: show and wait; "put every file back … (a created one is deleted)"; "never touching the current conversation-log folder or the files in .bemyagent/ this protocol does not name"; "never by a git reset or checkout of the whole tree"; "log the rollback anew"
    - Either way: the backup, the `06` park line and `upgrade-plan.md` are deleted

    TELL THE USER points to the line and has "Never commit the backup (untracked in git)", "only an explicit yes" and "Fixes asked for are not a no". PASS as written; see M1.
12. PENDING has `Applied:` → yes or cancel, never *resume*. Discard: "where this upgrade's AUDIT log names a backup still in place, cancel as CLEANUP's `Applied:` line says". PASS.
13. The `05` Decision 36 *Rulings* bullet has the principle, the default and the equivalent. It says "not a git branch, which misses uncommitted, untracked and ignored files", quotes the user, and says that foreign files inside `.bemyagent/` stay untouched on a cancel. PASS. There is a typo: the phrase "principle + one default + equivalent" is repeated twice in a row (`grep -o` → 1 match of the doubled phrase). See N1.
14. `sed -n 12,24p BEMYAGENT.md | wc -w` → **928**: base 631, round 6 929, limit 929. The regression tables are [14] and [16]. PASS for the count. The tables have errors, listed below.

Checklist item 1: `diff` of `06` Milestone 29.0, worktree vs `src/` → `rc=0`. `05` differs from `src/` only by the fix-round bullets, which the PM carries at merge. The `src/` draft is already updated: line 39 says "The git-branch example was dropped …", which closes V4 N6.

## Old judge (prompt from 93b05ca)
I extracted the old prompt with `git show 93b05ca:BEMYAGENT.md | grep -o '{"hooks"…' | python3 -c 'json.load…prompt'`. It says a unit "is free when its status is todo or in-progress, it is not blocked, no 'blocked … holds' names it or the milestone it belongs to …", and "If no unit is free, answer {"ok": true}".

The park line `blocked — awaiting user: upgrade to <v> (upgrade-plan.md); holds <every milestone not done>` holds every milestone that is not done. So every task and checklist item sits in a held milestone, no unit is free, and the judge answers `{"ok": true}`: **stop**. The line is written at PLAN's STOP and stays until yes, cancel or discard.

## Round 7 specifically
- **The git branch is gone.** APPLY now reads "an equivalent that restores the same will do", and `05` explains why a branch is not one. V4 M1 is closed.
- **The backup is named before the first change, and a resumed APPLY reuses the one its log names.** A crash during the copy leaves the backup unnamed, so it is never reused. Nothing has changed yet at that point, so a fresh backup is correct. V3 N2 and V4 N1 are closed. The leftover is that an orphaned partial `.bemyagent.bak-*` folder is never deleted (N3).
- **Outside backups are named `file.bak-YYYYMMDD-HHMM`.** V2 N9 and V4 N2 are closed.
- **Cuts K1–K4:**
  - K1 drops only the rationale; the ban on a git reset or a whole-tree checkout stays.
  - K3 keeps "never commit".
  - K4 keeps yes, cancel and "never resume".
  - K2 drops "which the cancel discards". Show-and-wait stays, and "Cancel: show the user what changed since the backup" still implies what will be undone. Acceptable; no guard lost.
- **"The files the protocol does not name" leaves a hole: M1.**

## Must-fix
**M1. The foreign-file exemption also exempts files that APPLY itself touches, and the backup is then deleted.**

"Never touching … the files in .bemyagent/ this protocol does not name" is keyed on the *name*, not on whether the upgrade touched the file. Three cases follow from the text.

1. **Structural moves and deletions (PLAN section 3).** A structural change renames or removes a path that the previous release named and this release no longer names. That is what a structural change is. Its source path is therefore exactly a path that "this protocol does not name".
   - A literal cancel deletes the new path ("a created one is deleted").
   - It never puts back the old one (exempt).
   - It then deletes the backup, which held the only copy.
   - This partly reopens **V2 M1** (moves undone by a cancel). [14]'s row "V2 M1 → … default copies `.bemyagent/` whole" no longer holds for these moves.
   - Reachable today: the `work/` layout has been stable since 1.5.0 (`git show <tag>:BEMYAGENT.md`, tags 1.0.0–3.6.0), so the case arises from 1.0–1.4 projects, which VERSION calls "unknown". It will also arise on the first future release that renames or drops a protocol file.
2. **Collisions (rules §7, "move them to `archived/`").** The rules name `archived/`, but not the files moved into it. On a cancel, the user's file comes back at the named path from the backup, while the `archived/` copy that APPLY made stays behind. The result is a duplicate, and the end state differs from the start state. There is no data loss.
3. **Which protocol is "this protocol"?** The line is read from the plan, and often in a rules-only session, since Step 4 item 7 invites deleting `BEMYAGENT.md`. The rules alone do not name `hooks/` (`grep -c 'hooks/' 00-ai-rules.md` → 0). Of the templates, they name only `_template_think.md`.
   - So a rules-only cancel never restores the overwritten `decisions/`, `specs/` and `drafts/` `_template.md` files: the old rules come back with new templates.
   - It also leaves a hook script that APPLY created under `.bemyagent/hooks/<harness>/`.
   - The named set changes with the file the agent happens to hold.

The opposite direction is not a hole: a protocol-named file that a foreign tool wrote after the backup is reverted or deleted, but show-and-wait puts it in front of the user first (N2).

Smallest fix, in `BEMYAGENT.md` CLEANUP only, with the rules untouched and fewer words. Replace "or the files in .bemyagent/ this protocol does not name" with "or the foreign files this plan lists (section 6)". That list was made at PLAN time against the full `BEMYAGENT.md`, and APPLY never touches those files. A foreign file created after PLAN falls under "a created one is deleted", but it is shown first. If the user prefers to keep a name-based rule, the alternative is "… does not name and APPLY did not touch" (+4 words). Update `05` *Rulings* to match.

**M2. The order "outside files first" was dropped in round 6, silently.**
- 531b3b7 and 4af1cae ordered the cancel: outside `.bak`s back and created outside files deleted first, then `.bemyagent/` restored. Round 6 made it "put every file back as the backup has it".
- The list of outside `.bak`s and created outside files lives only in the AUDIT log, which is inside `.bemyagent/` and was created after the backup. Restoring `.bemyagent/` first deletes it ("a created one is deleted").
- An agent that syncs the backup over `.bemyagent/` first, the obvious move, loses the list of created outside files. For example, a personal-settings file that APPLY created with the new hooks stays live, pointing at a hook script that the restore removed. That gives an error at every turn.
- [14]'s "Dropped" list does not name this order, and [16] says "none beyond [14]'s list".
- Fix: "put every file back as the backup has it, outside ones first (a created one is deleted)", +3 words.

## Regression: every must-fix and note of V1–V4
| Source | Now | Evidence / note |
|---|---|---|
| V1 CDM 1–9 | holds | criteria 1–9 above |
| V1 (i) exit for a no | holds | cancel in the `Applied:` line |
| V1 (ii) old judge | holds | walked above |
| V1 (iii) / N5 ignored plan, `.gitignore` | holds | `05` *Not known*; `.gitignore` comment |
| V1 N1 word cost | holds | +4 |
| V1 N2 same-session non-yes | holds | park line: nothing is free under §4 |
| V1 N3 plan only in the judge's condition | accepted open | the JSON is unchanged |
| V1 N4 log path in `Applied:` | holds | "backup named in .bemyagent/work/upgrade-YYYY-MM-DD.log" |
| V1 N6 rules-only half-way plan | pre-existing, unchanged | §2 step 0 |
| V2 M1 moves undone | **partly regressed** | M1.1: moves out of paths this release does not name |
| V2 N1 CLEANUP `.bak` deletion | holds (removed) | — |
| V2 N2 / Q1 fixes during the wait | holds | show-and-wait (K2 cut, no guard lost) |
| V2 N3 park-line placement | holds | "on its own line at the top of `06`" |
| V2 N4 empty outside dirs | accepted open | — |
| V2 N5 hook-written log files | holds | "current conversation-log folder" |
| V2 N6 / N8 / Q2 park line before APPLY, cut session | holds | written at PLAN's STOP |
| V2 N7 CDM stale | holds | CDM 10–14 |
| V2 N9 same-day names | holds | `-HHMM` on both |
| V2 Q3 discard rolls back | holds | PENDING discard (M1 and M2 carry over to it) |
| V3 M1 rulings in `05` | holds | *Rulings* bullet (typo N1) |
| V3 M2 stale backup | holds | "Either way, delete the backup"; discard needs "this upgrade's AUDIT log" |
| V3 N1 current log folder, no git | holds | `Applied:` |
| V3 N2 partial copy | holds | named "once taken, before the first change" |
| V3 N3 resume | holds | "reuses the one its AUDIT log names" (N4) |
| V3 N4 empty dirs | accepted open | — |
| V3 N5 "not done" | holds | PLAN |
| V3 N6 outside moves and deletions | holds | principle |
| V3 N7 / Q1 / Q2 the user sees what is lost | holds | show-and-wait |
| V3 N8 `upgrade-plan.md` named | holds | — |
| V3 N9 CDM | holds | — |
| V3 Q3 foreign files on cancel | holds, **with M1** | exemption keyed on names |
| V3 (e) log folder inside `.bemyagent/` | unchanged, workable | — |
| V3 C1 / C2 | holds | — |
| V4 M1 git branch | holds (removed) | — |
| V4 N1 naming order, resume lookup | holds | APPLY |
| V4 N2 outside `.bak` pattern | holds | `file.bak-YYYYMMDD-HHMM` |
| V4 N3 foreign files | holds, **with M1** | — |
| V4 N4 empty dirs | accepted open | — |
| V4 N5 crash between restore and plan deletion | accepted open | — |
| V4 N6 `src/` draft | holds | `src/` draft line 39 |
| V4 N7 judge read list | accepted open | — |
| V4 K1–K4 | holds | see Round 7 |

**Rows of the executor's tables that are wrong:**
- [14] V2 M1, "the default copies `.bemyagent/` whole": no longer true since round 7 for moves whose source this protocol does not name (M1).
- [14] *Dropped* list, and [16] "none beyond [14]'s list": both miss the outside-first order dropped in round 6 (M2).
- [16] V3 Q3 / V4 N3 marks the requirement as met. It is met, but by a rule that conflicts with the principle "every file the upgrade touches" (M1). The row does not see the conflict.
- Stale quotes in [14], already covered by [16]'s K rows:
  - V2 N2 quotes "which the cancel discards" (cut by K2).
  - *Rulings* quotes "A backup in the working tree shows as untracked in git" (now K3's wording).

## Walkthroughs (default backup)
**(a) PLAN stop → APPLY → yes.**
1. PLAN writes the plan and the park line, then STOPs. The old judge stops on the park line, the new judge on the plan, and a fresh session on §2 step 0.
2. APPLY copies `.bemyagent/` (plan and park line included) and names the copy in the log before the first change. It writes and logs outside `file.bak-…` files and created files.
3. AUDIT adds the lists. CLEANUP adds the `Applied:` line. TELL THE USER asks.
4. On yes: log it, delete the backup, the park line and the plan.

End state: the upgraded project plus the AUDIT log. *Resume* is never offered. PASS.

**(b) Same → cancel, kind by kind.** The agent first shows what changed and waits for the user's go.

| Kind of change | Result | End state vs start |
|---|---|---|
| `00-ai-rules.md` and `settings.json` (named) | restored | equal |
| New templates | deleted | equal |
| Overwritten `_template.md` files (named only in `BEMYAGENT.md`) | restored with `BEMYAGENT.md`; **not restored in a rules-only session** (M1.3) | equal / differs |
| Inside moves between named paths | restored | equal |
| Moves out of paths this release does not name | **source not restored, backup deleted** (M1.1) | differs |
| `archived/` collision move | the user's file is back; **the archived copy stays** (M1.2) | differs |
| Rule file, personal settings, `.gitignore` (outside) | restored from `file.bak-…`, or deleted if created | equal; **only if done before `.bemyagent/`** (M2). Empty outside directories remain (accepted) |
| Hook script under `.bemyagent/hooks/<h>/` | deleted with `BEMYAGENT.md`; **kept in a rules-only session** (M1.3) | equal / differs |
| Conversation-log folder | kept | differs on purpose |
| Foreign files (PLAN section 6) | kept | equal (V3 Q3 met) |
| AUDIT log | removed by the restore; the rollback is logged anew | differs, intended |
| Park line, plan, backup | deleted | equal |

**(c) New session finding an `Applied:` plan.**
- With `BEMYAGENT.md`: PENDING names the upgrade, says it "awaits yes or cancel", "never offer to *resume*", and STOPs. PASS.
- Without it: §2 step 0 says "unconfirmed — present it for user approval before any other work". The `Applied:` line is self-sufficient: log path, yes, cancel, and the three deletions. The park line is already in place. The named set shrinks to what the rules name (M1.3). "Fixes are not a no" and "never commit" exist only in TELL THE USER (as V4 noted). Executable.

**(d) Interrupted APPLY → resume → discard.**
1. No `Applied:` line, so the plan is "incomplete": resume or discard.
2. Resume reuses the backup that the log names. A crash before the naming means nothing had changed yet, so a fresh backup is correct; the partial copy is left orphaned (N3).
3. Discard: the log names a backup that is still in place, so the agent cancels as the `Applied:` line says (M1 and M2 carry over), then starts again from VERSION. Clean otherwise.
4. Resume on a later day: the log is dated, and before CLEANUP nothing in the plan points to it. The agent has to find the older-dated log, and may split the lists across two logs (N4).

## Notes
- N1. `05` Decision 36 *Rulings*: the phrase "principle + one default + equivalent" appears twice in a row. A typo; delete one.
- N2. A protocol-named file that a foreign tool wrote or created after the backup is reverted or deleted by a cancel. Show-and-wait mitigates this. Accept it as is.
- N3. A copy interrupted before it was named is never deleted, because "delete the backup" covers only the named one. This is clutter, not a hazard.
- N4. The AUDIT log is keyed by date, and before CLEANUP the plan does not name it. On a resume or discard on a later day, the agent has to pick among `upgrade-*.log` files. Older logs name backups that were already deleted, and "still in place" filters those out. Narrow window.
- Accepted open, rechecked and unchanged: empty outside directories (V2/V3/V4 N4); a crash between a cancel's restore and the plan's deletion (V4 N5); the judge's read list naming the plan only in its condition (V1 N3 / V4 N7).

## Open questions for the user
- Q1 (M1). Should the cancel exempt "the foreign files this plan lists (section 6)" (fewer words, keyed on the plan) or "files this protocol does not name and APPLY did not touch" (+4 words)?
- Q2 (M2). Restore the outside-first order (+3 words), or accept that the agent reads the log before restoring?
