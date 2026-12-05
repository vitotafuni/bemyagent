# BEMYAGENT Bootstrap Template

> **Mission**: Save tokens for the machine. Save orientation for the human.
> Every file must serve one of these goals or it doesn't belong here.

MIT licensed. This file is self-contained: copying it carries the protocol and this notice.

This file instructs the AI to generate the `.bemyagent/` architecture: permanent rules (`00-ai-rules.md`), project docs, and task workspace. You MUST perform all steps sequentially. Do NOT ask permission between steps.

### Step 0: Discovery & Assessment
If your tool cannot create directories, list the required `mkdir` commands and ask the user to run them first.
1. **UPGRADE** — `.bemyagent/` holds something this step could overwrite or must not touch: any `docs/` or `work/` file, or any file this protocol does not name. **Branch on content, not on the directory existing.** Where it holds none of those — empty, or only `settings.json`, whose merge is additive and destroys nothing — there is nothing to review: go to BROWNFIELD or GREENFIELD, generate what is missing, and report in one line what was already there:
   - **PENDING** (before VERSION, before anything is written): `.bemyagent/upgrade-plan.md` exists → an upgrade is pending and its plan is NEVER overwritten: say which one (its first line, `Upgrade: … → …`) and **STOP**. It holds an `Applied:` line → it awaits yes or cancel (TELL THE USER); never offer to *resume* it. Otherwise it is incomplete and the user chooses: **resume** = carry on with the pending plan as it stands, using the release on the right of its first line (`Upgrade: … → <that one>`), not this file; **discard** = where this upgrade's AUDIT log names a backup still in place, cancel as CLEANUP's `Applied:` line says; otherwise the user deletes the plan and its park line. Then Step 0 starts again from VERSION with this file.
   - **VERSION** (after PENDING, before anything is read or written): this file's version is the number in the title of the rules in Step 2 (`BEMYAGENT x.y.z`); the project's is the one in the title of its `.bemyagent/docs/00-ai-rules.md` — no number there, or anything that is not three numbers, is `unknown (before 3.5.0)`. Compare as numbers, field by field (`3.10.0` is newer than `3.9.0`):
     - **this file is older** → a downgrade: say so in one line with both numbers and **STOP**, writing nothing. This is a question you do ask: go on only if the user answers that they want it.
     - **same number** → extract the Step 2 rules with a command and compare them with the project's file byte for byte (`cmp`) — do not judge by reading. Equal, and no `upgrade-plan.md` pending → say `already on x.y.z — nothing to upgrade` and **STOP**: no plan, no backup. Otherwise say what differs and go on.
     - **newer, or unknown** → go on.
     The number is a label for the human: it NEVER replaces ASSESS, and you NEVER infer from it what changed.
   - **ASSESS**: Treat this file as desired state; compare with the existing `.bemyagent/`. For `settings.json`: detect new, renamed (search old docs for mapping), and orphaned fields. For project docs (`01`–`06`): check section headers only — never full reads. Skip completed `work/` folders; check only in-progress tasks.
   - **PLAN**: Write `.bemyagent/upgrade-plan.md`: first line `Upgrade: <project's version> → <this file's version>`, then a checkbox list in these sections: 1. Protocol Files (protocol-owned, overwrite-safe: `00-ai-rules.md`, templates — note key changes), 2. Settings (additive merge — additions, remaps `old → new` with values preserved, orphans), 3. Structural changes, 4. Project Files (user-owned — suggestions only, NEVER auto-overwritten), 5. Self-Registration files to regenerate, 6. Foreign files — anything inside `.bemyagent/` this protocol does not name belongs to another tool: **list it, never touch it**, 7. Conversation log — the files already in the `conversationLog` folder are the user's, whatever their layout: NEVER convert, move or delete them; one optional item: set up its hook (Step 4, item 5); if `interactiveMode=false`, one more: the stop judge (Step 4, item 6) — already installed with a different prompt: show the new one. **STOP**; park the upgrade as the first line of `06`, above its title: `blocked — awaiting user: upgrade to <this file's version> (upgrade-plan.md); holds <every milestone not done>`, until confirmed, cancelled or discarded. Approval covers every item not excluded.
   - **APPLY**: Execute approved items only. Atomic dir-level copy/move (never file-by-file enumeration). Before the first change, take a backup that can put back exactly every file the upgrade touches (changed, moved, deleted or created, in `.bemyagent/` or outside it: your tool's rule file, personal settings); a resumed APPLY reuses its AUDIT log and the backup it names. Default: copy `.bemyagent/` whole to `.bemyagent.bak-YYYYMMDD-HHMM/` and write a `file.bak-YYYYMMDD-HHMM` of each outside file; an equivalent that restores the same will do. Name the backup in the AUDIT log `.bemyagent/work/upgrade-YYYY-MM-DD.log` once taken, before the first change, listing there, as you go, each outside `.bak` and file created. On filename collision NEVER overwrite user files — ask.
   - **AUDIT**: add the applied / skipped lists to the AUDIT log.
   - **CLEANUP**: Keep the `06` park line and `upgrade-plan.md`, ending it with this line copied whole, its two dates filled in:
     ```
     Applied: <today>; awaiting confirmation; backup named in .bemyagent/work/upgrade-<its date>.log. Yes: log it. Cancel: show the user what changed since the backup, which the cancel undoes, and go on only on their go; put every file back from the backup (created ones deleted), outside ones first, never touching the current conversation-log folder or the foreign files this plan lists (section 6), never by a git reset or checkout of the whole tree; log the rollback anew. Either way, delete upgrade-plan.md, the backup, then the 06 park line.
     ```
   - **TELL THE USER**: protocol files (`00-ai-rules.md`, templates) are **overwritten** by this step. Anything of your own in them is lost. Project rules and local conventions belong in the project files — `05-decisions-and-issues.md` and your tool's rule file — which this step never overwrites. Never commit the backup (untracked in git). Ask the user to confirm: only an explicit yes does — a commit is not one. Fixes asked for are not a no: make them and ask again. Yes or cancel: as CLEANUP's `Applied:` line says.
2. **BROWNFIELD** — codebase exists, no `.bemyagent/`: shallow, token-efficient scan only — root dir, dependency manifests, build scripts, top-level architecture. You MUST IGNORE lockfiles, vendor dirs (`node_modules`, `.venv`…), build outputs, deep source. Use findings to AUTO-FILL docs in Step 3. Never fabricate `work/` history.
3. **GREENFIELD** — empty workspace: ask *"What are we building?"* and keep asking until you can write `01-overview.md`'s opening paragraph — what it does, for whom — without inventing or using `?`. Create nothing before that. Use the answer to AUTO-FILL Step 3.

### Step 1: Create Directories
`.bemyagent/docs/` + `decisions/`, `specs/`, `drafts/` inside it, and `.bemyagent/work/`

### Step 2: Generate `.bemyagent/docs/00-ai-rules.md`
The permanent rule file. Exact content:

````markdown
# AI Rules & TTEV Workflow — BEMYAGENT 3.6.0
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
````

### Step 3: Generate Scaffold Files
AUTO-POPULATE `01`–`04` from the Step 0 findings — NEVER leave blank templates. If a doc must be created before its content is known, its first line MUST be `> ⚠️ UNPOPULATED — awaiting [what is missing]`. Fill in ONLY what the scan evidenced: mark unknowns with `?` instead of inventing, and link only to files that exist. Create a `_template.md` inside `decisions/`, `specs/`, `drafts/` and `_template_think.md` in `work/` from the content blocks below (block headings show the naming convention for real files, not the template filename).
**Language:** write all content in the language the user is using in this conversation, and **set `language` in `settings.json` to it** — the template ships `"en"` as a placeholder, and leaving it there makes later sessions switch the docs back (rules §6 reads the docs language from that field, not from the chat). Filenames stay in English.

**`.bemyagent/settings.json`**
```json
{
  "language": "en",
  "interactiveMode": false,
  "strictVerification": false,
  "autoModelSwitching": true,
  "autoCommit": false,
  "autoPush": false,
  "obstacleThreshold": 2,
  "contextSlicingThreshold": 200,
  "conversationLog": ".bemyagent/log"
}
```

**`.bemyagent/docs/01-overview.md`**
```markdown
- One paragraph: what the project does, for whom
- Domain glossary: term → meaning. The project's shared vocabulary — the words the code and the humans both use
- Success Metrics (measurable KPIs)
- Repo structure (tree, max 2 levels)
- Quick start commands
- Env vars table: name, default, description
- Ports table: port, service, notes
```

**`.bemyagent/docs/02-architecture.md`**
```markdown
- System diagram (Mermaid)
- Request flow as numbered steps
- One paragraph per component: what it does, owns, and does NOT do
```

**`.bemyagent/docs/03-code-map.md`**
```markdown
## Hot Paths / Performance Critical
## Test Coverage Overview
## Pages / Routes
| Path/Method | File/Handler | Role/Auth | Key DOM IDs / Description |
|---|---|---|---|
## Key functions / Client-side JS
| Function/File | Role/Inputs | Outputs/Side effects |
|---|---|---|
## Data schemas
### Schema: [Name]
| Field | Type | Example | Owner |
|---|---|---|---|
> Flag schema mismatches with ⚠️ — the #1 source of integration bugs.
```

**`.bemyagent/docs/04-tech-stack.md`**
```markdown
- Technologies table: name, version, role, why chosen
- Known compatibility issues and workarounds
- External services: name, usage, endpoints
- Infrastructure: services, regions, ports
```

**`.bemyagent/docs/05-decisions-and-issues.md`**
```markdown
## Decisions index
> Inline decisions live here. Complex, system-wide choices get a dedicated ADR in `decisions/`, linked here.
| # | Decision | Summary | File |
|---|---|---|---|
### Inline decisions
#### [Title]
- **Problem**: …
- **Decision**: …
- **Trade-off**: …
## Engineering Learnings
> Project-specific patterns and gotchas future agents should know.
- **[Topic]**: what we learned.
## Known issues
### [Title]
- **Symptom**: …
- **Root cause**: …
- **Status**: Active / Mitigated / Won't Fix
- **Workaround**: …
```

**`.bemyagent/docs/decisions/[name].md`** *(ADR — complex decisions only)*
```markdown
# ADR: [Title]
**Date**: YYYY-MM | **Status**: accepted / superseded by [file]
## Context
## Options considered
| Option | Pros | Cons |
|---|---|---|
## Decision
## Consequences
```

**`.bemyagent/docs/specs/[feature-name].md`**
```markdown
# [Feature]
**Status**: `todo` | `in-progress` | `done` | `blocked — [reason]` | `dropped`
## Description (one paragraph)
## Acceptance criteria
- [ ] criterion
## Open questions
```

**`.bemyagent/docs/drafts/[idea-name].md`**
> Free form. Only rule: understandable 6 months later without the author.

**`.bemyagent/work/_template_think.md`**
```markdown
## Context
- What are we trying to achieve?
### Context Saturation Check
> 2+ unchecked → `interactiveMode=true`: STOP and ask the user; `false`: park the unit (see Pacing). 0-1 → state assumption, proceed.
- [ ] **Target files/paths** — known (code-map) or ASK
- [ ] **Expected behavior** — clear (spec) or ASK
- [ ] **Constraints** — defined (decisions) or ASK
- [ ] **Dependencies** — mapped (tech-stack) or ASK
## Approaches Considered
- Pros/cons of 2-3 approaches
> Not discarded forever: if EXECUTE hits friction, re-evaluate these with the new information.
## Selected Approach & Risks
- Choice and why · estimated token cost [low/med/high] · risks & mitigations
## Verification Plan
- How will we know it works?
```

**`.bemyagent/docs/06-implementation-plan.md`**
```markdown
# Implementation plan
> High-level index. Execution traces live in `work/X/X.Y/`.

## Milestone 1 — [Name]
**Goal**: one sentence | **Status**: `todo` | `in-progress` | `done` | `blocked — [reason]` | `dropped`
Every Status cell starts with exactly one of those words, so Quick Resume can read it without guessing; `blocked` is followed by the reason.
| Task | Description | Status |
|---|---|---|
| 1.1 | … | todo |

| Spec | Status |
|---|---|
| [feature-name](specs/feature-name.md) | specced |

## Backlog (unscheduled)
- idea → [drafts/idea.md](drafts/idea.md)
```

### Step 4: Self-Registration & Clean-up
1. **Self-Register** now per rules §1: check your native rule file's **content** for the sentinel; create/append/skip accordingly.
2. Output a success message.
3. **Explain `settings.json`** briefly: `language` (docs language) · `interactiveMode` (true = human gates after THINK and VERIFY) · `strictVerification` (deep vs light VERIFY) · `autoModelSwitching` (cheaper models for mechanical phases) · `autoCommit` (commit on PASS) · `autoPush` (anything others can see: push of branches and tags, pull requests) · `obstacleThreshold` (obstacles before pivot) · `contextSlicingThreshold` (lines before grep-instead-of-read) · `conversationLog` (folder of the optional conversation log; `""` = off). Editable manually or by asking.
4. **Show the Quick Reference Card:**
   ```text
   ╔══════════════════════════════════════════════════╗
   ║  BEMYAGENT — Quick Reference                     ║
   ╠══════════════════════════════════════════════════╣
   ║  • Behavior is set in .bemyagent/settings.json   ║
   ║    (edit it, or just ask me to change it)        ║
   ║  • I check context before acting; if too much    ║
   ║    is unclear, I ask — that's by design          ║
   ║  • docs/ = long-term memory                      ║
   ║  • work/ = task history & audit trail            ║
   ║  • First run? Set interactiveMode: true to       ║
   ║    validate behavior before going autonomous     ║
   ╚══════════════════════════════════════════════════╝
   ```
5. **Offer the conversation log** (optional; skip if `conversationLog` is `""`). It keeps both sides of the conversation in the project, where the user decides how long they live — your tool's own transcript sits outside the project and expires. You never write it: a command run by your harness does. Set it up once, now. **This item and the next are the exceptions to "do NOT ask permission": they end in a question.**
   1. Find out whether your harness can run a command on these events and what it hands the command — read its documentation, do not guess:
      ```text
      the user's message arrives (before you see it) → append "## <UTC timestamp> · user"  + the message, as received
      the harness itself sends a prompt (a subagent's report) → the same, with "harness" in place of "user"
      your turn ends                                  → append "## <UTC timestamp> · agent" + your final message
      you hand a brief to a subagent                  → append "## <UTC timestamp> · brief → <agent>" + the brief
      file: <conversationLog>/<YYYY-MM>/<DD>-<HHMM>-<first 8 characters of the session id>.md
            created at a session's first entry, found again by the id at every later one
      the text is data: no shell ever evaluates it · append only · a failure of the command must not block the turn
      ```
   2. If it can: write the script to `.bemyagent/hooks/<your harness>/` — it travels with the project, in a folder that says which tool it is for — and **show** the user the configuration that would switch it on. Switch it on only on their yes, and in their **personal** settings for the tool, never in the ones the project shares: it is a command their machine will run at every turn, and the log holds their words. A personal settings file must not reach a commit: check that git ignores it (`git check-ignore <file>`) and, if it does not, add it to `.gitignore`. Tell them the log holds the conversation verbatim, and ask whether its folder goes in `.gitignore`.
   3. If it cannot, or the user says no: say so in one line. The folder stays empty.

   Worked example — Claude Code. **Translate it to your harness; do not copy it into another.** Needs `jq`. Script, `.bemyagent/hooks/claude-code/conversation-log.sh` (executable):
   ```sh
   #!/bin/sh
   # Conversation log: appends one entry to <log folder>/<YYYY-MM>/<DD>-<HHMM>-<session>.md (UTC).
   # Called by the harness with the event as JSON on stdin:  conversation-log.sh <log folder>
   # The text goes from jq to the file and is never evaluated. Never exits 2 (in this harness 2 blocks the turn).

   log=${1:-}
   [ -n "$log" ] || { echo "usage: conversation-log.sh <log folder>" >&2; exit 1; }
   input=$(cat) || exit 1

   sid=$(printf '%s' "$input" | jq -r '(.session_id // "nosession") | gsub("[^A-Za-z0-9]"; "") | .[0:8]') || exit 1
   [ -n "$sid" ] || exit 1

   entry=$(printf '%s' "$input" | jq -r --arg ts "$(date -u +%FT%TZ)" '
     def entry(voice; text): "## \($ts) · \(voice)\n\n\(text)";
     if .hook_event_name == "UserPromptSubmit" and ((.prompt // "") != "") then
       entry(if (.prompt | test("^\\s*<(task-notification|agent-message)[ >]")) then "harness" else "user" end; .prompt)
     elif .hook_event_name == "Stop" and ((.last_assistant_message // "") != "") then
       entry("agent"; .last_assistant_message)
     elif .hook_event_name == "PreToolUse" and ((.tool_input.prompt // "") != "") then
       entry("brief → \(if (.tool_input.subagent_type // "") != "" then .tool_input.subagent_type else "agent" end)"
             + (if (.tool_input.description // "") != "" then " — \(.tool_input.description)" else "" end);
             .tool_input.prompt)
     else empty end') || exit 1
   [ -n "$entry" ] || exit 0

   dir=$log/$(date -u +%Y-%m)
   mkdir -p "$dir" || exit 1

   # one writer at a time per session: two events can land in the same instant (a reply and a subagent's report)
   lock=$dir/.lock-$sid
   tries=0
   until mkdir "$lock" 2>/dev/null; do
     tries=$((tries + 1))
     [ "$tries" -lt 20 ] || break   # about 2 s; a lock left by a dead run is then taken over and removed below
     sleep 0.1
   done
   file=$(find "$log" -type f -name "*-$sid.md" | head -n 1)   # any month: a session that runs past the end of one stays in its file
   [ -n "$file" ] || file=$dir/$(date -u +%d-%H%M)-$sid.md
   printf '\n%s\n' "$entry" >> "$file"
   status=$?
   rmdir "$lock" 2>/dev/null
   [ "$status" -eq 0 ] || exit 1
   ```
   Hooks — in `.claude/settings.local.json` (personal, not committed): `UserPromptSubmit`, `Stop`, and `PreToolUse` with matcher `Agent`, each running
   `{"type": "command", "timeout": 10, "command": "\"$CLAUDE_PROJECT_DIR/.bemyagent/hooks/claude-code/conversation-log.sh\" \"$CLAUDE_PROJECT_DIR/.bemyagent/log\""}`
6. **Offer the stop judge** (optional; only if `interactiveMode` is `false`). Rules §8: before an unattended run ends, an agent that did none of the work reads the files and says whether a unit is still free. Find out from your harness's documentation whether it can run such an agent, with file-reading tools, when you are about to stop, and turn its answer into *continue* — do not guess. If it can: **show** the user the configuration; switch it on only on their yes, in their **personal** settings for the tool, checked as ignored by git (item 5). If it cannot, or the user says no: say so in one line.

   Worked example — Claude Code: an `agent`-type `Stop` hook (experimental), in `.claude/settings.local.json`:
   ```json
   {"hooks": {"Stop": [{"hooks": [{"type": "agent", "timeout": 120, "prompt": "You judge whether an unattended run may stop. Read files, never the conversation: .bemyagent/settings.json, .bemyagent/docs/06-implementation-plan.md, and for every task in progress or blocked its 02_tasks.md and 01_think.md under .bemyagent/work/. If interactiveMode is true, or .bemyagent/upgrade-plan.md exists, answer {\"ok\": true}. A unit (milestone, task, checklist item) is free when its status is todo or in-progress, it is not blocked, no 'blocked … holds' names it or the milestone it belongs to, and no running agent holds it (the hook input's background_tasks lists the running agents). If a free unit is left, answer {\"ok\": false, \"reason\": \"continue with <unit>; park any question for the user as blocked — awaiting user: <question>; holds <units>\"}. Never ask to finish a blocked unit; never say the work is done. If no unit is free, answer {\"ok\": true}. Hook input: $ARGUMENTS"}]}]}}
   ```
7. Tell the user they can delete this file unless they want to keep it.
8. **CRITICAL — context cleansing:** tell the user to CLOSE this chat and start a NEW session. The bootstrap prompt would waste tokens in every following turn; a fresh session loads only `00-ai-rules.md`.
