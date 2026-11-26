# 04 — VERIFY 25.1.3: a pending upgrade plan is never overwritten

**Verifier:** independent (model: Opus). I did not write this change. I judged it only from the diff `4d56cc8..bma/25.1.3` and the worktree's `BEMYAGENT.md` (Step 0 › UPGRADE, lines 12–23, and the embedded rules §2 step 0, line 52). I read no other worktree or branch, and nothing under `.bemyagent/work/` except this file.

## Evidence base
- `git diff --stat 4d56cc8 bma/25.1.3` → `BEMYAGENT.md | 2 +-`, `1 file changed, 1 insertion(+), 1 deletion(-)`.
- `git diff -U0 …` → a single hunk, `@@ -19 +19 @@` (Step 0 › UPGRADE › PLAN).
- `git diff --word-diff=plain …` → the only added text is:
  `If .bemyagent/upgrade-plan.md already exists, NEVER overwrite it — it may hold ticked items: say which upgrade is pending (its first line, Upgrade: … → …) and **STOP**; the user decides. VERSION's downgrade STOP comes first; this one comes before anything is written. Otherwise write`
- The embedded rules block spans lines 33–142 (the ```` fences), so the change does not touch the rules text. The `cmp` in VERSION's same-number branch and the version in the rules title are unaffected.

## Criteria

**1. Touches only `BEMYAGENT.md`, inside Step 0 › UPGRADE, adding at most 3 lines: PASS**
The stat shows one file changed. The single hunk is at line 19, the `- **PLAN**:` bullet under `1. **UPGRADE**` (line 12). The line count is unchanged (1 insertion, 1 deletion). The added text is two sentences plus the word `Otherwise`, about 50 words, which is under three lines of prose.

**2. Comes before any write, says the plan is never overwritten, names what to show, STOPs: PASS**
Line 19 opens PLAN with the clause, and the write follows it: `… NEVER overwrite it … say which upgrade is pending (its first line, \`Upgrade: … → …\`) and **STOP**; the user decides. … Otherwise write \`.bemyagent/upgrade-plan.md\`…`. The steps before it do not write. VERSION (line 13) says `before anything is read or written`, its downgrade branch (line 14) says `writing nothing`, and ASSESS (line 18) only compares. The first write in UPGRADE is PLAN's own write, which the clause now guards. APPLY (line 20), AUDIT (line 21) and CLEANUP (line 22) all come after PLAN's STOP. The thing to show is named: the plan's first line. It matches the format PLAN itself writes (`first line \`Upgrade: <project's version> → <this file's version>\``).

**3. No contradiction with VERSION's same-number branch or §2 step 0: PASS**

| Text | Line |
|---|---|
| VERSION same-number: `Equal, and no \`upgrade-plan.md\` pending → say \`already on x.y.z — nothing to upgrade\` and **STOP**: no plan, no backup. Otherwise say what differs and go on.` | 15 |
| New clause: `If \`.bemyagent/upgrade-plan.md\` already exists, NEVER overwrite it … say which upgrade is pending … and **STOP**; the user decides.` | 19 |
| §2 step 0: `if \`.bemyagent/upgrade-plan.md\` exists, an upgrade is incomplete — present it for user approval before any other work.` | 52 |

- Same-number branch: a pending plan is excluded from the "nothing to upgrade" STOP and sent on with "go on". It reaches PLAN, and the new clause STOPs there. The two are complementary: line 15 defers the pending case, and line 19 handles it.
- §2 step 0: both treat a pending plan as something the user must see before anything else proceeds. §2 says "present it for user approval", and the new clause says "say which upgrade is pending … the user decides". The new clause shows less (the first line, not the whole plan), but it does not contradict §2. The two govern different moments: session restore and the bootstrap run.

**4. Counter-case: pending plan + `BEMYAGENT.md` older than the project: PASS**
VERSION fires first. Line 13 says `(first, before anything is read or written)`, and line 14 says `this file is older → a downgrade: say so in one line with both numbers and **STOP**, writing nothing.` The new clause states the order itself: `VERSION's downgrade STOP comes first; this one comes before anything is written.` The order is right. Neither STOP writes, and the downgrade is the more dangerous fact, so the user must answer it first. If the user does want the downgrade, the flow continues to ASSESS and PLAN, where the pending-plan STOP fires before PLAN's write. The text is unambiguous: "first" is anchored to a named STOP, and "this one" refers to the clause's own STOP.

## Defect probes

**D1: a step still claims "first" / "before anything is read or written" in conflict with the new clause: ABSENT**
Line 13 `VERSION (first, before anything is read or written)` sits before the clause, and the clause agrees with it (`VERSION's downgrade STOP comes first`). The clause claims only `before anything is written`, not "before anything is read". That holds, because ASSESS (line 18) reads but does not write. No other step in UPGRADE claims to run first (`grep -n "first\|before anything"` hits in Step 0 are only lines 11, 13, 15 and 19). Line 11 (`ask the user to run them first`) concerns mkdir and is not ordered against PLAN.

**D2: the user's choices after the STOP are undefined, so a path could skip the downgrade STOP: PRESENT**
The clause ends with `and **STOP**; the user decides.` (line 19). The text defines no options (resume, discard) and no re-entry point. The intent asks for exactly this ("the user decides"), so this is not a criterion failure. The unsafe path it leaves open is this:
- Pending plan `Upgrade: 3.4.0 → 3.6.0`, written by a newer file and not yet applied, so the project's `00-ai-rules.md` still says 3.4.0. The agent runs this file, version 3.5.0.
- VERSION compares this file (3.5.0) with the project's rules (3.4.0) and finds it newer, so it goes on (line 16). The downgrade STOP never fires.
- PLAN STOPs and shows `Upgrade: 3.4.0 → 3.6.0`. The user says "go ahead / resume". Nothing tells the agent that it holds 3.5.0, not the plan's target 3.6.0. APPLY (line 20, `Execute checked items only`) would then install 3.5.0 protocol files against a 3.6.0 plan. Relative to what the plan promised, that is a downgrade, and the downgrade STOP has been skipped.
- On "discard", the text never says whether the agent restarts at VERSION or continues to PLAN's write. Continuing is harmless, because VERSION already ran, but the text leaves it open.

**D3: "resume" is offered without naming the file or release to resume with: ABSENT (not applicable)**
No "resume" option is offered (line 19 says only `the user decides`), so this probe's condition is not met. The underlying gap is part of D2: the plan's first line names the target release, but no instruction compares it with this file's version.

## Own counter-case: pending plan + same version + byte-equal rules (crash between APPLY and CLEANUP)
APPLY has overwritten `00-ai-rules.md`, so `cmp` with the Step 2 rules is equal, but CLEANUP never deleted the plan. Line 15: equal, but a plan is pending, so the "nothing to upgrade" STOP is skipped and the agent runs `Otherwise say what differs and go on` even though nothing differs. ASSESS runs, then PLAN's new clause STOPs and shows `Upgrade: x → x.y.z`. Outcome: **correct**. The plan is not overwritten, and the user can choose to run CLEANUP. One wording wrinkle: "say what differs" has nothing to report in this case, so an agent may print an empty diff. This is cosmetic and was there before this change.
A second edge case, noted but out of scope because the text predates this change: line 12 sends `.bemyagent/` holding only `settings.json` plus `upgrade-plan.md` (a protocol-named file outside `docs/`/`work/`) to BROWNFIELD/GREENFIELD. UPGRADE and the new clause are then bypassed. Nothing overwrites the plan, but it goes unmentioned until §2 step 0 catches it at the next session restore.

## Verdict: PASS_WITH_CAVEATS
All four criteria pass. D1 is absent, and D3 is absent because no resume option is offered. D2 is present: once the user decides to resume, nothing makes the agent check that its own version equals the plan's target, so a pending plan written by a newer file can be applied with older content without the downgrade STOP firing.
**Suggested fix (smallest):** add a short clause after `the user decides`: resume only with the file whose version is the plan's target (the version after `→`); on discard, delete the plan and restart at VERSION.

## PM comparison (written by the PM, from the counts in the harness notifications and the verifiers' returns)
| | PM shape (25.1.2) | solo (25.1.3) |
|---|---|---|
| author tokens | 39,194 + 40,306 + 41,243 (3 rounds) | 39,026 (1 round) |
| verifier tokens | 54,361 + 60,493 + 67,013 | 54,645 (one blind check) |
| self-verdict of the author | "contradiction: none" | PASS on 1–4 |
| independent verdict, first look | PASS_WITH_CAVEATS, 1 must-fix (D1) + D2 caveat | PASS_WITH_CAVEATS, 1 must-fix (D2) |
| final state | D1, D2, D3 closed → PASS | D2 open |

Reading (N=1 on each side, so an observation, not a rate): the solo agent is about 7× cheaper and avoided D1 by placing the clause differently. Both authors declared their own work clean, and in both cases an independent verifier found the same class of defect: what the user's choice after the STOP leads to. What bought the correct result was not the PM's dispatching but the **independent verification and the fix loop**. The solo agent plus one blind verifier and one fix round would likely reach the same state at roughly half the PM shape's cost. That is a candidate design for 25.3, not a finding.
