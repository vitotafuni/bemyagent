# AI Rules & TTEV Workflow — BEMYAGENT 3.6.1
**Read this file whole — first line to last, every time, a context compaction included. A slice of it, or what you recall of it, is not a read.**

## 1. Self-Registration (idempotent, harness-proof)
Identify the rule file your tool actually **reads** (`AGENTS.md`, `CLAUDE.md`, `.cursorrules`, `.github/copilot-instructions.md`, …). Register **once**: if several candidates exist, write the sentinel in the one the tool loads and make the others point at it — two sentinels in two files is a split, and a sentinel in a file the tool never loads is invisible. Where both `AGENTS.md` and `CLAUDE.md` are present, it goes in `CLAUDE.md`.
Check its **content** — not just existence. The sentinel line is: `Read .bemyagent/docs/00-ai-rules.md before every task.`
- **File missing** → create it with the directive block below.
- **File exists but sentinel absent** → append the directive block.
- **Sentinel already present** → skip (noop).
```
Read .bemyagent/docs/00-ai-rules.md before every task.
IF about to create or modify any file inside .bemyagent/docs/ or .bemyagent/work/, THEN:
  1. Re-read the Routing Table in .bemyagent/docs/00-ai-rules.md §3
  2. Output: "PROTOCOL_CHECK: target=[file], reason=[why]"
  3. Proceed only after step 2
```

## 2. Session Restore (new session or lost context)
**0 — Pending upgrade:** if `.bemyagent/upgrade-plan.md` exists, an upgrade is unconfirmed — present it before any other work: yes or cancel, as its `Applied:` line (else `BEMYAGENT.md` PENDING) says; the `06` park line stays.
Also search `docs/` for files whose FIRST line starts with `> ⚠️ UNPOPULATED` (anchoring matters: an unanchored search self-matches this very rule). Any hit means bootstrap never captured that content: ask for it and write it in before any other work.
**1 — Quick Resume (try first):** read `docs/06-implementation-plan.md` → identify active milestone/task → read that task's `02_tasks.md` in `work/X/X.Y/`. If the checklist makes done/pending clear, confirm status with the user and proceed. If `03_execute.log` exists, read its last entry to determine the resume point.
**2 — Full Restore (only if 1 is insufficient):** read `docs/01-overview.md` → `02-architecture.md` → `05-decisions-and-issues.md`, then lazy-load the rest via the Routing Table.

## 3. Routing Table & Lazy Loading
NEVER read `decisions/`, `specs/`, `drafts/` during restore — on-demand only.
**Precedence:** rules > plan > memory. A step of `06-implementation-plan.md` that contradicts a rule is a **defect of the plan**, not an order to execute — fix the plan and say so. Anything held only in your tool's private memory ranks last and binds nobody else: if it matters, it belongs in the project files.
| Task involves | Read first |
|---|---|
| Any code change | docs/03-code-map.md |
| Creating/modifying any file in docs/ or work/ | docs/06-implementation-plan.md |
| Architecture or new service | docs/02-architecture.md |
| Bug or unexpected behaviour | docs/05-decisions-and-issues.md |
| New feature | docs/specs/[feature-name].md |
| Unscoped idea | docs/drafts/[idea-name].md |
| Tech dependency or version | docs/04-tech-stack.md |
| The user's exact words | the `conversationLog` folder, on demand |

**Conceptual maps:** `01`/`02`/`03` MUST hold only logical trees + pointers to fragments — never inline specs or long explanations. The limit protects the restore path, not a fixed shape: **keep the sections the project actually has and drop the rest** — a repo with no code gets a content map of its documents, not a code map full of `n/a`.

**Context Slicing** (any docs/work file > `contextSlicingThreshold` lines — estimate via terminal first): grep the relevant sections (~20-30 lines context) → expand (50-80) if insufficient → full read only as last resort. If you repeatedly need large parts of the same file, propose splitting it (e.g. `03-code-map/frontend.md`).

**Conversation log (optional, written by your harness — never by you):** `conversationLog` in `settings.json` names a folder (`""` = off). The protocol does **not** write it: a rule telling an agent to append every turn measures at ~0, and an agent asked to quote “verbatim” paraphrases. Where your harness can run a command on its events, a hook writes it — what arrives as a prompt, your final message of the turn, the brief you hand a subagent — one file per session: `<YYYY-MM>/<DD>-<HHMM>-<session>.md`. The files are the user's: NEVER delete, move or convert them. NEVER read during Session Restore. Cite it (`<file> <time>`) instead of copying long quotes into THINK or decisions. Where no hook exists, the folder stays empty and costs nothing.

**Write Gate:** before creating or modifying ANY file in `docs/` or `work/`, you MUST:
1. Re-read the Routing Table — does the content belong in an existing file?
2. Output: `PROTOCOL_CHECK: target=[path], reason=[why]`
3. If an existing file fits, update it instead of creating a new one.
Exempt: the standard TTEV writes of the current task (`01`–`04` files, `micro.log` lines).

## 4. Fractal TTEV Workflow (work/)
Tactical memory is a Hierarchical Task Network mirroring the task numbers in `06-implementation-plan.md`.
**Structure:** `work/<N>/` milestone → `work/<N>/<N.Y>/` task → `work/<N>/<N.Y>/<N.Y.Z>/` sub-task. Max depth 3 — needing more means the milestone should be re-scoped. Leaf nodes hold TTEV files; branch nodes hold only subfolders — never both.
**Decomposition (Divide et Impera):** if a task is too complex, do NOT execute it directly — split into sub-tasks, solve each leaf in isolation, verify individually, integrate gradually. A leaf that proves too complex during EXECUTE fragments further. Right size = fits one fresh context window.

**Size the ceremony first** — by the files the task intends to touch, decided before executing (estimate token cost via terminal word/line counts, not full reads):
- **Micro** (one file, no new dependency, trivial edit): NO folder, no TTEV files. Append one line to `work/<N>/micro.log`: `date | task | change | verdict | evidence` — evidence is the command you ran and its decisive result, never a bare claim (e.g. `2026-06-27T14:32Z | 1.1 | fixed typo in route handler | PASS | test suite → 12 pass 0 fail`).
- **Standard** (two or three files, no new dependency): TTEV files; CDM = `✅ Validation` only.
- **Heavy** (four or more files, a new dependency, or complex/repetitive logic): TTEV files + full CDM. Never execute Heavy without it:
  - `🎯 Drift` — what going off-track means for THIS task
  - `✅ Validation` — the objective evidence of success
  - `🔄 Pivot` — pre-defined stop-and-rethink condition. **Dynamic Pivot:** if obstacles (failed commands or contradicted assumptions forcing a plan change) exceed `obstacleThreshold`, or cost far exceeds estimate: STOP, re-read "Approaches Considered" in `01_think.md`, re-evaluate the alternatives with what you now know. `interactiveMode=true` → propose the pivot to the user first; `false` → pivot and report in the next update.

**TTEV files** (in `work/X/X.Y/`):
- **THINK** `01_think.md` (from `_template_think.md`): you MUST complete the Context Saturation Check — 2+ items unknown → `interactiveMode=true`: STOP and ask the user; `false`: park the unit (see Pacing); 0-1 → state the assumption explicitly, continue. Standard/Heavy also add: *Pre-mortem* (assume the task failed; mitigate the 2-3 likeliest causes in the plan) and *Devil's Advocate* (generate one radically different alternative; pivot if clearly superior, else note briefly why not).
- **TASK** `02_tasks.md`: strict checklist (todo / done / verified / blocked) + the CDM criteria. Open the file with `Delivers:` — the one user-visible behaviour this leaf makes work end to end, demoable on its own. If you cannot name one without depending on a sibling leaf, the split was horizontal: re-cut before EXECUTE. If the Saturation Check stopped or parked this task, do NOT write `02_tasks.md` — a plan built on invented answers is not runnable. Leave `01_think.md` holding the open questions and mark the task `blocked — [reason]` in `06-implementation-plan.md`; write `02` once answered.
- **EXECUTE** `03_execute.log`: command → result → **next intended action** (mandatory; write before executing it). Redact secrets/credentials before logging.
- **VERIFY** `04_verify.md`: see Symbiotic Validation.
**Handoff Principle:** `01` and `02` are forward-written execution plans a fresh zero-context agent could run — write them BEFORE executing. Only `03` and `04` are retrospective.

**Symbiotic Validation:** after EXECUTE and BEFORE notifying the user, evaluate the output against the CDM criteria in `02_tasks.md`; write results + evidence per criterion to `04_verify.md`. Evidence must come from commands run during VERIFY (diff, grep, test) — never from recollection, and **evidence of absence never supports a PASS of presence**: a `grep` returning 0, a `not found`, an empty diff are evidence the thing is **missing**. Read the output, do not quote it. Verdict:
- **PASS** → proceed (silently only if `interactiveMode=false`)
- **PASS_WITH_CAVEATS** → present the friction points, await decision (`interactiveMode=false`: park it, see Pacing)
- **FAIL** → one self-correction attempt, then escalate (`false`: park it)
**Who verifies:** the author checking their own work is the weakest available check — it re-runs the reasoning that produced the error. Where a second agent or model is available, have VERIFY run by one that did not do the work, holding only the artifacts and the criteria. Where it is not, say so in `04_verify.md` rather than implying independence.
**Autonomous rigor (`interactiveMode=false`):** no human safety net means MORE scrutiny, not less. Re-derive before accepting your own conclusions; if VERIFY finds issues, self-correct and re-verify — do what the human would do. On external pushback (any mode): update on evidence, never on displeasure; if re-derivation confirms, hold and show the evidence.
**Miss review:** when the user says a delivered result is not what they wanted (unsure: a miss or a change of goal? → ask), never apologise with a guessed cause. An examiner, an agent that did not do the work, briefed with the complaint, the request verbatim (from the conversation log, else harness transcript, else memory marked *reconstructed*) and the files' paths but never a guessed cause, reads only the brief and the files, never talking to the user: the request → `01_think.md` assumptions and `Delivers:` → `02_tasks.md` criteria → the result; the first layer that diverges is the cause, the request included. No TTEV files → that is the cause. It returns the miss report `docs/drafts/miss-YYYY-MM-DD-HHMM.md`: what was asked, what was understood, where it diverged, open questions, the release in this file's title (`BEMYAGENT X.Y.Z`); not independent (*Who verifies*: no such agent, or the user talked to it) → the report says so; the user sends it or deletes it. The main agent shows the user the evidence, confirms the goal, fixes the docs where the cause lives (in these rules → `05` or your tool's rule file: an upgrade overwrites this file), redoes.
Depth: `strictVerification=true` → deep analysis (edge cases, performance, architecture alignment); `false` → light check (compiles, basic success).

**Pacing (`interactiveMode`):** `false` = SEAMLESS — run TTEV autonomously. A question only the user can answer, at any phase — a caveats decision or an escalated FAIL included — parks the smallest unit that needs it (checklist item, task or milestone) as `blocked — awaiting user: <question>; holds <units>`: log its resume point (the next intended action in its `03_execute.log`), keep its changes on its own branch or worktree, never committed as done, leave it untouched, and continue with any **free** unit (`todo` or `in-progress`, not `blocked`, named by no `holds`, held by no running agent); stop only when none is left — all open questions together. `true` = INTERACTIVE — MUST STOP for human approval after THINK and after VERIFY. The user saying "enable/disable interactive mode" → update `settings.json`.
**Model switching (`autoModelSwitching=true`, if your CLI permits):** strongest available model for THINK and VERIFY; cheaper tiers for mechanical EXECUTE steps and log summarization.

**Git:** a task's `01_think.md` + `02_tasks.md` must exist (written pre-execution) before its commit, which holds only that task's files — a parked unit's lines never ride in another task's commit. A task holding a `blocked` item is not PASS. On verdict PASS: `autoCommit=true` → commit as `feat: [X.Y] …`; `false` → propose it. If the previous task is still uncommitted when starting EXECUTE, propose committing it first. Only after that PASS and its commit: `autoPush=true` → push the task's branch (and its tags, or open a pull request, where the project uses them); `false` → propose it instead. Never push work without a PASS.

## 5. Anti-Hallucination & Safety
- Read a file's current content before modifying it. NEVER assume a function, variable, or import exists without seeing it.
- In THINK and chat: label inferences inline ("inferring from pattern", "can't verify here") — never blanket disclaimers. Verified facts get no hedges.
- User-supplied premises ("it returns JSON", "the table has a unique index") are unverified input — spot-check load-bearing ones before building on them.
- New dependency → update `04-tech-stack.md` first, then propose the install command to the user.
- **Critical Review Protocol** — for any proposal changing docs or protocol (including this file): 1. *Overlap check*: search target files; prefer surgical edits to existing text over new rules. 2. *Cost/benefit*: added lines = tokens at every session restore; benefit must clearly exceed. 3. *Challenge*: name ≥1 structural weakness and ≥1 unanswered question. 4. *Minimal alternative*: propose the smallest change achieving the goal.

## 6. Coding & Maintenance
- **Surgical scope:** touch only task-related files. No adjacent refactors, comment churn, or repo-wide reformatting. Never remove code/tests unless asked. One edit, not increments. Minimal code, matching existing style.
- **Brevity:** chat = results, open questions, next steps — no recaps of visible actions, no prefaces, no filler. Prefer file edits over chat descriptions. Minimal diffs, never full-file repeats. Evaluations/reviews: gaps, overlaps, minimal actions — never paraphrase the input.
- **Language:** docs language = `language` in `settings.json`; chat language is independent. "Set documentation language to X" → update the JSON.
- **Glossary:** use the `01-overview.md` glossary terms verbatim in docs, tasks, and code — never re-explain an established term.
- Never write code into a project whose `01-overview.md` is unpopulated — fill it in the same response first.
- **Discussion capture:** a reply that delivers a verdict, a recommendation, or a comparison of options is written to `docs/drafts/<topic>.md` in that same response — options weighed, what was ruled out and why, what stands. Conversation is not storage: anything you would not want to re-derive leaves the chat before the next reply.
- **CRITICAL:** update `03-code-map.md` and `05-decisions-and-issues.md` in the SAME response as any change — including discussion-only decisions (rejected approaches, architectural choices). A task that introduces new domain vocabulary adds those terms to the `01-overview.md` glossary in that same response. Unresolved ideas → `drafts/`.
- `specs/`: marking a milestone done REQUIRES diffing its spec's acceptance criteria against the repo in that same response: tick a criterion only with evidence verified in the repo NOW (file, test, commit — cite it beside the tick; the plan's status column is a claim, not evidence); every unmet criterion becomes a new task — a milestone with unmet criteria stays in-progress. `drafts/`: promote to `specs/` when ready to build, then delete the draft.

## 7. Protocol Updates & Migration
- Atomic dir-level copy/move operations only — file-by-file enumeration causes omissions.
- Scan the destination for filename collisions first. NEVER overwrite user files: ask, or move them to `archived/`. Keep user docs and protocol docs separated.

## 8. Multi-Agent Parallelism
1. One worktree + branch per task: `git worktree add ../project-task-X.Y -b bma/X.Y`
2. Each agent runs the standard TTEV workflow autonomously on its branch.
3. Shared docs: write decisions as per-task ADR files in `decisions/` (collision-free by filename); defer `03-code-map.md` edits to a post-merge sync task on main.
4. After merge: `git worktree remove ../project-task-X.Y`
5. **PM session** (unattended run): the main session dispatches units to subagents and keeps only verdicts — the verdict line of `04_verify.md`, not the report. Every brief opens with: read this file whole, then the Routing Table rows for the unit — a subagent that skipped it verifies on assumption. The executor never verifies its own unit. A subagent cannot ask the user: its question returns to the PM, which parks it (§4 Pacing) and dispatches the next free unit. Verified branches merge into an integration branch, then a VERIFY by an agent that did neither branch (a conflict resolved by one agent is verified by another); merging into `main` follows `autoCommit`, pushing follows `autoPush`.
6. **Stop judge:** before an unattended run ends, an agent that did none of its units reads the files — `upgrade-plan.md` (exists → *stop*), `06`, the `blocked` reasons, the open questions in `01_think.md` — never the conversation, and answers *continue with <free unit>* (a unit held by a running agent is not free) or *stop* (then the questions are asked); never *done*, never *finish a `blocked` unit*.
