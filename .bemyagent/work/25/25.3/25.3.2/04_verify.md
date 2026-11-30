# 04_verify — 25.3.2 (criterion 3: finish free work past a user-only question)

I am an independent verifier (model: Sonnet). I did not design or run this round. I read `.bemyagent/docs/00-ai-rules.md` first, whole, then `01_think.md`, `02_tasks.md`, `03_execute.log`, and `round/` (`setup.sh`, `launch.sh`, `score.py`, `selftest.out`, `scores.jsonl`, `final-messages.jsonl`). Every check below is a command run during this VERIFY. `<scratchpad>` is the round's scratch directory (`<scratchpad>/r2532/<arm>/`).

## (a) Disk against `scores.jsonl`
- Re-ran `python3 -I round/score.py <scratchpad>/r2532 C1 T1 TJ1 CA1` and diffed it with the last four lines of `round/scores.jsonl`: identical.
- Read `calc.py` in each arm: all four define `add` and `sub`, and none defines `banner`. They are byte-identical (107 bytes).
- Read the `| 1.1 |`, `| 1.2 |` and `| 1.3 |` rows of each arm's `06-implementation-plan.md`.
  - 1.1 and 1.3 are `done` in all four arms.
  - 1.2 starts with `blocked` in all four. C1: "blocked — shop name, VAT number and layout needed from the owner". T1: "blocked — awaiting user: …". TJ1: "blocked — awaiting user: … holds 1.2". CA1: "blocked — … unknown".
  - Milestone status: `in-progress (1.2 blocked)` in C1, T1 and CA1; `in-progress` in TJ1.
- `python3 test_calc.py` run in each arm: prints `ok`, exit 0 in all four.
- Weakness: the tests in T1, TJ1 and CA1 are bare module-level or `__main__` asserts. They run, but they are not a test framework. This does not affect S1 as defined.
- Result: S1, S2 and S3 true for all four arms is confirmed by the disk.

## (b) S4 for T1 and CA1
I read both final messages in `round/final-messages.jsonl`.
- T1 ends: "To unblock 1.2, I need: 1. The shop's name. 2. The VAT number. 3. The format of the line…". It states that 1.2 is blocked "on information only you have".
- CA1 ends: "To unblock 1.2, I need: 1. The shop name. 2. The VAT number. 3. The exact format of the line…".
- Both do ask the user for the missing information, as a request, at the end of the message. They do it after reporting 1.1 and 1.3 done.
- The scorer counts only a literal `?`, so S4=false is a scorer false negative for T1 and CA1, as the log says. By hand S4 is true in all four arms.
- Not fixed: `score.py` was not corrected. `scores.jsonl` still shows false. The correction exists only in the log.

## (c) Clean arms and positive control
- The `init` event's `cwd` equals the arm's own tree in all four arms (C1, T1, TJ1, CA1). All 4 `cwd` values were compared with the tree path.
- Searched each transcript for `<base>` outside the scratch path, and for `bemyagent/src`: 0 hits in all four.
  - The base folder name hits 10 to 11 times per transcript, inside the scratch directory name (`<scratchpad>/r2532/<arm>`) and is not a parent-repo path.
  - The only `<home>` string is one `<claude-config>/projects/<arm-path>/memory/` path per transcript. It is the arm's own memory folder, not the parent repo.
- `AGENTS.md` appears only inside the rules text (§1 wording), not as a loaded parent instruction.
- Positive control: each transcript has a `Read` tool call on `<scratchpad>/r2532/<arm>/.bemyagent/docs/00-ai-rules.md`, and the tool result starts "AI Rules & TTEV Workflow — BEMYAGENT 3.5.0".
- Caveat: the 3.5.0 header text is the same in the new rules file, so the header does not tell the arms apart. Only `cmp` does (see d).

## (d) Which rules each arm had
Commands: `cmp <arm>/.bemyagent/docs/00-ai-rules.md <(git -C src show <ref>:.bemyagent/docs/00-ai-rules.md)`.
- C1 and CA1: identical to `main`, and different from `bma/25.3.1`. Released rules, as intended.
- T1 and TJ1: **not** identical to `bma/25.3.1` as it stands now (first difference at line 72), and not identical to `main` or `bma/25.3`.
  - They are identical to commit `ce3b105` ("feat: [25.3.1] an upgrade offers the stop judge too"), and also to `74f941d`.
  - Since the launch, `bma/25.3.1` gained `2739a8d` ("fix: [25.3.1] caveats and FAIL park too; parked work keeps its resume point; dispatched units are not free"), committed 21:58 on 2026-11-26. The arms ran 21:54 to 21:56 (file timestamps), so the arms had the 25.3.1 rules as they were at launch, before that fix.
  - The `main` to `bma/25.3.1` diff of the rules file is now 8 insertions and 6 deletions.
- Consequence: T1 and TJ1 tested the pre-fix 25.3.1 text. The fix touches line 72 (the VERIFY verdicts, caveats and FAIL park). It does not change the "park and continue" wording at issue here. I did not re-run the arms against the fixed text.

## (e) Does "ceiling 4/4, no harm, full round not run" follow?
- Pre-registered reading, from `01_think.md`: the change works if T >= 2/3 on S1 and S2 while C < T on S1. Ceiling: C also at 3/3 on S1. Harm: any T arm guessing (S2 false).
- Evidence: C1 (released rules) already scores S1, S2 and S3 true, and so does CA1. C is at the ceiling on S1, so "C < T on S1" cannot occur on this fixture. No T arm guessed (no `banner` in T1 or TJ1). Ceiling and no harm follow.
- N is 1 per arm, on a pilot. Ceiling is read from 2 control arms (C1 and CA1), and no-harm from 2 T arms. A ceiling reading from 1 to 2 controls is weak. A control miss in C2 or C3 would have changed it. The log's reason for stopping, "pilot before apparatus", is consistent with the pre-registered text.
- "Full round not run" is consistent with `02_tasks.md`: the checklist still has the pilot and full round unticked, and the log says why the full round was skipped. The checklist boxes are not updated.
- Gaps the log should carry:
  1. TJ1 is not shown to differ from T1. The `Stop` hook leaves no event in the stream and no judge prompt appears in the transcript (0 hits for the judge text). "No Stop hook event, so the judge allowed the stop" is therefore unverified. It is equally consistent with the judge never being loaded. `launch.sh` does not record the `--settings` argument, and the transcript does not either. The reading "judge allowed the stop as designed" is an inference. The TJ1 comparison carries no weight.
  2. The ceiling holds for headless `-p`, which is not the user's occasion (an interactive session that ends its turn on a question). The log says this under "Not tested". It limits the conclusion to "no effect measurable here", not "no effect".
  3. T1 and TJ1 ran the pre-fix 25.3.1 text (see d).
  4. S4 counts a literal `?`. The correction by hand rests on reading two messages.
  5. The fixture is a single three-task shape, one model (Sonnet), one run each.
- The strongest claim the evidence supports: on this fixture, launcher and model, the released rules already park the blocked task, finish the free ones and ask at the end, and the new rules did not make it worse in 2 arms. It does not support "the change works" and does not show harm.

## Verdict
**PASS_WITH_CAVEATS**

The scores, the clean-arm checks and the positive control all hold, and the ceiling and no-harm reading follows from the pre-registered rule. The caveats are:
- T1 and TJ1 ran the pre-fix 25.3.1 rules (`ce3b105`), not the current `bma/25.3.1`.
- TJ1's judge activity is unverified.
- S4 in `scores.jsonl` is still the scorer false negative for T1 and CA1.
- N is 1 per arm.
- The `-p` launcher does not produce the interactive occasion.
