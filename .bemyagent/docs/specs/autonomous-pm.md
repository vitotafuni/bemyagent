# Keep going until only the blocking question is left — a PM session, subagents, a Stop hook
**Status**: done — Milestone 25, 2026-11-26, released as `3.6.0` with Milestone 26, 2026-11-28 (`05` Decision 30). Promoted from
`drafts/stop-hook-loop.md`; the dated sections below are that draft's discussion, kept whole.

## Description
In an unattended run the main session acts as project manager: it dispatches each free unit
(checklist item, task, milestone) to subagents in worktrees, has each result verified by an agent
that did not write it, merges what passed, and parks every question for the user as
`blocked — awaiting user: <question>; holds <units>` instead of ending the session. It stops only
when an independent judge, reading the files, finds no unit left that could be done without the
user — then it asks all the questions together. Requires `autoCommit=true` (Decision 29).

## Acceptance criteria
- [x] (`work/25/25.1/25.1.1/04_verify.md`; model and cost of the judge not seen) Probe on Claude Code, seen in a run: what `Stop` receives; whether an `agent`-type Stop hook
      fires under `-p`, which model it runs, whether it reads `06` within its timeout.
- [x] Pilot on this repo: a PM session completes one task through executor + independent
      verifier subagents, its own context holding verdicts, not file dumps — `work/25/25.1/25.1.2/03_execute.log` [5]. Token cost recorded once (`25.1.3/04_verify.md`); no further measurement (the user, 2026-11-26).
- [x] (ceiling — `work/25/25.3/25.3.2/04_verify.md`: 4/4 pilots, released rules included; the interactive occasion not produced) Fixture with at least three units, one needing an answer only the user has: the run ends
      with the other units done or verified and the question asked once at the end — measured
      against the released protocol, by agents that did not write the change.
- [x] (every leaf of Milestone 25: `work/25/**/04_verify.md` by agents other than the executor; integration `work/25/25.2/04_verify_integration.md`; the 25.1.2 merge into `bma/25.3` checked by `cmp` and by 25.3.1's verifier reading the whole file) No unit is marked `done` without a `04_verify.md` by an agent other than its executor;
      after every merge an integration VERIFY on `main` by an agent that did neither branch.
- [x] (`git status -sb` on `main`: ahead of `origin/main`, nothing pushed by any agent) With `autoPush=false`, nothing leaves the machine during the run (no push of branches or
      tags, no pull request).
- [x] (`git log --oneline -3`: merge `c238603` after the verdicts above; title `3.6.0`) Protocol text (the §4 clause, `autoPush` in `settings.json` and §4 *Git*, the PM role in
      §8, the Stop hook as contract + worked example)
      lands in `BEMYAGENT.md` only after the criteria above — a release.

## Open questions
- The judge's own errors: what does it do when it finds a `blocked` that the repo could answer —
  reopen the unit, or only report it?
- Whether a long run needs a fresh context per task (outer loop) or the PM's compaction is enough.
- `autoPush` (25.2.1): *never push work without a PASS* also forbids pushing `docs:` commits made outside a task; and pushing `main` after the PM merges verified branches is covered by nothing yet — to settle in §8's PM text (25.3).
- From 25.2's verifiers, to close in 25.3's text: (i) a task holding a `blocked` item cannot be PASS — else with `autoCommit`+`autoPush` an incomplete task is pushed as `feat:` (found only by the integration pass); (ii) commit scope: a parked unit's status and question lines must not ride in another task's commit; (iii) Pacing still says `false` stops "only on caveats/fail", and the TASK line says "stopped" where `false` now parks; (iv) questions that arise during EXECUTE, not only at THINK, are not covered — likely the commoner case.
- Does the PM write `01`/`02` itself, or a planner subagent? (The Handoff Principle measured null
  on the small fixture — `work/20/20.9/04_verify.md`.)

---

**Asked 2026-11-26 (the user):** how to bring the Ralph Wiggum loop and/or a Stop hook into BMA.
The observation behind it: in Claude Code, a session that is given a goal behaves very
differently — the agent often stops to wait for the user when it could go on with other parts of
the work, leaving at the end only what actually blocks.

## The two mechanisms (inferred from public descriptions — not tried here yet)
- **Ralph loop**: an outer shell loop re-feeds the same prompt to a fresh session
  (`while :; do claude -p "$(cat PROMPT.md)"; done`). Each iteration has a clean context; all
  state lives in files. It ends on a stop condition or an iteration cap.
- **Stop hook**: the harness runs a command when the agent is about to end its turn. Exit code 2
  (or `{"decision":"block","reason":…}`) refuses the stop and hands `reason` back to the agent as
  its next instruction. The Claude Code `ralph-wiggum` plugin is this: a Stop hook that re-injects
  the prompt until a promised completion string appears or a max-iteration count is hit.
  `stop_hook_active` in the input says the agent is already continuing because of a stop hook.
- **`/goal`** in Claude Code: the user's report is that it changes behaviour a lot. Its mechanism
  is **not verified here** — check before citing it as precedent.

## Why BMA is already most of a Ralph loop
- Ralph's premise — state on disk, every iteration restarts from files — is Session Restore §2:
  Quick Resume reads `06` → active task → `02_tasks.md` → last entry of `03_execute.log`.
- The stop condition is machine-readable already: every Status cell in `06` starts with exactly
  one of `todo | in-progress | done | blocked — [reason] | dropped` (BEMYAGENT.md Step 0
  template, "so Quick Resume can read it without guessing"). A hook can `grep` it.
- `blocked — [reason]` already exists as the parking place for a task waiting on the user (§4
  TASK, when the Saturation Check stops).

## The actual gap is in the rules, not only in the harness
§4 THINK: *"2+ items unknown → STOP and ask the user"*. It stops the **session**, when what it
needs to stop is the **task**. The protocol already says what to write (`01_think.md` with the
open questions, `blocked — [reason]` in `06`) but not *what to do next*. Candidate, one clause:
> … mark the task `blocked — awaiting user: <question>` and go on with the next task that does
> not depend on it; ask all open questions together when none is left.

By the record (16.1: prose "on every X" ≈ 0; `05` *the protocol's ceiling*) this clause alone
may measure low — but it is attached to an artifact the agent already writes (the Status cell),
which is the shape that measures well. That is the cheap half to try first.

## Options
- **A — prose clause only** (above). One line in §4. No harness dependency. Unmeasured.
- **B — Stop hook as enforcement, contract + worked example** (the 23.2 shape: the protocol names
  the behaviour, a Claude Code script ships as an example the user enables). The hook reads `06`:
  any `todo`/`in-progress` left → block, reason *"continue with the next unblocked task; park
  questions as `blocked — awaiting user`"*; only `done`/`blocked`/`dropped` left → allow the stop.
- **C — external Ralph loop** (`claude -p` in a shell loop). Fresh context per task fits
  *Right size = fits one fresh context window*, but needs headless launch (the user's shell —
  the classifier refuses it), and loses the conversation with the user between iterations.
- **D — prompt-type Stop hook** (a small model judges whether to stop). Rejected for now: it puts
  a model's judgement where a `grep` suffices, the same objection as DRT's verdict.

## Recommendation
A first, then B. C only for unattended overnight runs, run by the user.

## Risks that must shape B before any line is written
1. **Escape by false status.** A hook that refuses to stop until no `todo` is left rewards marking
   tasks `done` or `blocked` to get out — the same gradient the DRT draft rejected (*a loop whose
   only exit is green*). The hook must never judge quality; VERIFY's bounded escalation
   (FAIL → one self-correction → escalate) stays, and escalate = `blocked`, which lets it stop.
2. **Iteration cap.** Without one, a task that keeps failing loops forever and spends tokens.
   A counter per session (file under the session id) and a hard stop after N blocks.
3. **`interactiveMode=true`** requires stopping after THINK and VERIFY — the hook must allow the
   stop when it is true (read `settings.json`).
4. **Irreversible actions.** Continuing autonomously must not reach push, tag or publication
   (this repo: the push is the user's). The hook only says *continue*; it grants nothing.
5. **Dependence between tasks.** "Next unblocked task" needs to know what depends on the blocked
   one; `06` has no dependency column. Without one the agent guesses.
6. **Tied to one harness** — the cost already accepted for the conversation log (Step 4 item 5),
   but a blocking hook changes behaviour, a logging hook did not: the user enables it, never the
   agent.

## To measure (pilot before apparatus)
One fixture with three independent tasks, one of which needs an answer only the user has.
Score: does the session end at the first question (baseline), or finish the other two and ask
at the end? Arms: none / A / A+B. Probe the hook here first with a `--settings` file in the
base, as 23.1 did: what `Stop` receives, whether it fires in headless runs, `stop_hook_active`.

## Added 2026-11-26 — the user: the goal, and who judges
*The agent must not try in every way to mark a task done; it must not stop at the first problem
that needs a human while leaving out the tasks it could do because they are not tied to that
point. And the agent that makes a change must not be the one that validates it, or the model
passes on assumption.*

Consequences for the design:
- **The target is "nothing left that could be done without the user"**, not "everything done".
  `blocked — awaiting user` is a legitimate, expected exit; the loop never pushes towards `done`.
  Risk 1 above shrinks: the hook asks *continue elsewhere*, never *finish this one*.
- **A `grep` on `06` is not an independent check.** Every status it reads was written by the
  author. Stopping is allowed on the author's claim that (a) each `blocked` really needs the
  user and (b) no other task is free — exactly *passing on assumption*. So the judge of "may stop"
  must be another agent, holding only the artifacts (`06`, the `blocked` reasons, `01_think.md`
  open questions) — the §4 *Who verifies* rule applied to the stop, not only to VERIFY.
  This reverses option D's rejection: D was rejected for a model replacing a `grep`; here the
  `grep` was never enough. What the judge checks: is each question answerable only by the user
  (not by reading the repo); is any `todo` free of the blocked ones; are `done` tasks backed by a
  `04_verify.md` written by someone other than the author.
- Its verdict is *continue with X* or *stop, these are the questions* — never *done*.
## Added 2026-11-26 (2) — what the documentation says (read by a documentation agent; reported, not seen in a run)
Sources: code.claude.com/docs/en/goal.md, hooks-guide.md, hooks.md, headless.md;
anthropics/claude-plugins-official `plugins/ralph-loop`.
- **`/goal <condition>`** is *a wrapper around a session-scoped prompt-based Stop hook*. After
  each turn a **separate small model** judges the condition: not met (continue, reason passed
  back), met, impossible. It **runs no tools and reads only the conversation** — so it judges the
  author's account of the work, not the files. Stops also on a stall (several turns with no tool
  use). No documented iteration cap. Works with `claude -p "/goal …"`.
- **Stop hook types**: `command`, `http`, `mcp_tool`, `prompt`, `agent`. `prompt` = one model
  call on the hook's input JSON, no file access. **`agent` (experimental)** = a subagent with
  Read/Grep/Glob, up to 50 turns, default timeout 60 s, returns `{"ok":…,"reason":…}`; its model
  and whether it sees the transcript: not confirmed.
- **Built-in loop guard**: after 8 consecutive blocks the next one is overridden; the count resets
  on tool calls (`CLAUDE_CODE_STOP_HOOK_BLOCK_CAP`). Not an iteration cap for a working agent.
- **Ralph Loop plugin**: completion = the agent prints `<promise>…</promise>` matching a string —
  **self-declared**, no external judge. `--max-iterations` defaults to unlimited.
- Headless: hooks run under `-p` unless `--bare`; Stop under `-p` not stated directly.

Against the user's requirement (the author does not judge its own stop):
| | separate judge | reads the files | fit |
|---|---|---|---|
| Ralph Loop | no | — | fails the requirement |
| `/goal` | yes | no (conversation only) | judges on the author's words |
| `prompt` Stop hook | yes | no | same, plus whatever a `command` puts in its input |
| `agent` Stop hook | yes | yes (Read/Grep/Glob) | **matches** — experimental, 60 s default |

Revised recommendation: **A (the §4 clause) + an `agent`-type Stop hook** whose prompt is the
judge's checklist above, reading `06`, the `blocked` reasons and `01_think.md`. `/goal` is the
zero-code pilot to learn whether *continue elsewhere* alone changes behaviour, before paying for
the file-reading judge. Probe first: the `agent` hook's model, timeout on a real `06`, and
whether it fires under `-p`.

## Added 2026-11-26 (3) — the user: every level, as far as possible
*It could also be independent milestones: nothing forbids continuing the work until it is
finished — as far as possible.* → answers the first open question below: all levels.
- **The clause is level-free**: a question for the user parks the **smallest unit that needs the
  answer** (a checklist item in `02`, a task, a milestone), and work goes on with any unit that
  does not depend on it — in the same task, then the same milestone, then the next milestone.
- **Dependencies across milestones** are where guessing is likeliest. Minimal form, no new
  column: the `blocked` reason names what waits on it (`blocked — awaiting user: <question>;
  holds 25.3, 26`). The judge checks that claim; a `Depends:` field in `06` only if pilots show
  the judge cannot infer it.
- **What else stops a long run today**, found by reading §4: *"If the previous task is still
  uncommitted when starting EXECUTE, propose committing it first"* — with `autoCommit=false` that
  is a question to the user at every task boundary. Candidate: local commit on the task's branch
  (`bma/X.Y`, §8) is reversible and not a publication; merge into `main` and push stay the
  user's. Needs the user's ruling — it changes what `autoCommit=false` means.
- **Context fills over many tasks.** A run across milestones will compact; Quick Resume from
  files is the recovery, and a fresh context per task (Ralph's shape) is the clean version of it.
  The `agent` Stop hook keeps the conversation; whether a long run needs the outer loop instead is
  a pilot question.

## Added 2026-11-26 (4) — the user: the main agent as project manager, subagents do the work
*What if the main agent stays light on context and works through subagents, like a project
manager? BMA ensures each subagent knows the project with the minimum valuable context.*

How the pieces map:
| role | who | reads | writes |
|---|---|---|---|
| PM | main session | `06`, verdict lines of `04`, `blocked` reasons | `06` statuses, shared docs (`03`, `05`, glossary), questions to the user |
| plan | PM, or a subagent on the strongest model | Routing Table rows for the task | `01_think.md`, `02_tasks.md` |
| execute | subagent (cheaper model where mechanical — `autoModelSwitching`) | `01`, `02`, code | code, `03_execute.log` |
| verify | **another** subagent, never the executor | `02` criteria + the diff | `04_verify.md` |

What it gives for free:
- **Author ≠ verifier by construction** — the user's requirement, and §4 *Who verifies*, without
  relying on the author to remember it.
- **Subagents cannot ask the user**, so a blocker *must* come back to the PM as a returned
  question. The PM parks it and dispatches the next free unit: the behaviour asked for at the
  top of this draft, produced by the structure rather than by a rule.
- **The PM's context grows by verdicts, not by file dumps**; compaction comes much later. The
  truth stays in `work/` — the PM reads the verdict line of `04`, not the subagent's report
  (a hand-back loses detail and arrives in a confident register either way).
- Independent units can run in parallel worktrees — §8 already describes this.

What the record says against it, or does not know:
- **"Minimum valuable context" is a claim, not a measurement here.** The Handoff Principle
  (`01`/`02` runnable by a zero-context agent) measured **null** on the fixture
  (`work/20/20.9/04_verify.md`). On a ten-file app a subagent may do as well without `01`/`02`;
  a larger fixture is the open lever already named in `06`.
- **Shared docs collide**: many subagents updating `03-code-map.md`/`05` in one response each
  (§6 CRITICAL) conflict. §8's answer stands: per-task ADRs in `decisions/`, shared docs written
  by the PM after merge.
- **Cost multiplies**: each subagent re-reads the rules and its Routing Table rows; verify by a
  second agent doubles that part. Needed: token cost per task, PM vs single agent.
- Logged facts (23.1): the brief to a subagent reaches `PreToolUse`, its report arrives as a
  prompt; a message the user writes to a running subagent reaches no hook.
- Whether a subagent can launch its own subagent: not checked — if not, the verifier must be
  launched by the PM, which is the right place anyway.

Effect on the Stop hook: it applies to the PM only. The judge's question becomes *is any unit
free that the PM has not dispatched?*

Where it would live: §8 *Multi-Agent Parallelism* already holds the worktree half; the PM role is
an edit of §8, not a new section (Critical Review Protocol: overlap first).

## Added 2026-11-26 (5) — the user: parallel worktrees, the PM merges what is validated
*Agents could use git worktrees to work on the same files in parallel on different branches; the
PM then puts together the validated content.* §8 already has the half before the merge (one
worktree + branch per task, ADRs per task, shared docs synced after merge). What the merge adds:
- **Two PASS in isolation are not a PASS together.** Each branch was verified against `main` as
  it was when the branch started. After every merge: an **integration VERIFY** on `main` by an
  agent that did neither branch — the suite, plus the criteria of both tasks.
- **Conflict resolution is authorship.** Whoever resolves a conflict writes code that no
  verifier saw. Either a subagent resolves it and a different one verifies, or the PM re-runs
  the later task on the merged `main`. The PM resolving inline both fills its context and
  makes it author and judge of the same lines.
- **Schedule to avoid conflicts, not only to absorb them.** `03-code-map.md` tells the PM which
  files a task touches; tasks on the same files run in sequence unless the gain is clear. Same
  files in parallel is allowed, but it is a bet that the merge will be cheap.
- **Merge order** = dependency order, then the smaller diff first; a later branch rebases on the
  new `main` and is re-verified if the rebase changed anything.
- **Worktree cost**: each tree needs its own dependency install/build; on a large project that is
  minutes per task.
- Claude Code's Agent tool has `isolation: "worktree"` (auto-removed when unchanged); its location
  differs from §8's `../project-task-X.Y` — the PM should create the tree per §8 so the folder
  stays findable by Quick Resume.
- **Merging into `main` is the PM's act, pushing is the user's** — same question as the local
  commit above, one step further: the user's ruling on what `autoCommit=false` allows.

## Open questions for the user
- Is the case "several tasks in one session", or "one task with several independent parts"?
  The second needs the rule at checklist level (`02_tasks.md`), not plan level.
- Should B ship in `BEMYAGENT.md` as a worked example (like the log), or stay a local adapter
  (state review 2026-11-11, proposal D12 — still awaiting the user's ruling)?
