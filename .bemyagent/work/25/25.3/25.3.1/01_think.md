## Context
- The text that closes Milestone 25 (spec `autonomous-pm`), on `bma/25.3`. That branch already holds 25.1.2 (the pending upgrade plan), 25.2.1 (`autoPush`) and 25.2.2 (park at THINK). This leaf closes the caveats the 25.2 verifiers listed in the spec, writes the PM role into §8, and adds the stop judge as a contract plus a worked example.
- The user, 2026-11-26: a subagent that has not bootstrapped the protocol can falsify a verification by assuming things. So the PM role must say that every subagent's brief opens with reading the rules whole and its Routing Table rows. Token cost: settled, nothing to measure.

### Context Saturation Check
- [x] Target files — `BEMYAGENT.md` §4 (THINK, TASK, Pacing, Git), §8, Step 4; `00-ai-rules.md` (exact substring); the THINK template if its note changes
- [x] Expected behavior — spec, dated sections (3)–(5) and the "From 25.2's verifiers" open question
- [x] Constraints — Critical Review Protocol: surgical edits to existing lines first, new lines only where no line fits; the title number stays `3.5.0` until landing
- [x] Dependencies — 25.1.1 showed an `agent`-type Stop hook working headless (its JSON shape is in the base probe's settings, reproduced below)

## Approaches Considered
- A: put the park rule in **Pacing**, the one line that already governs `false` across all phases, and point THINK at it. That covers questions at EXECUTE and VERIFY too, and removes "stop only on caveats/fail" as a contradiction. Chosen.
- B: repeat the park rule in THINK, EXECUTE and VERIFY. Rejected: three copies drift.
- PM role: one new item in §8 rather than a new section.
- Stop judge: the contract is in §8 (what it reads, what it may answer). The Claude Code worked example is an optional Step 4 item, offered only when `interactiveMode=false`, enabled only on the user's yes, in personal settings (the conversation-log precedent, item 5).

## Selected Approach & Risks
1. **Pacing**: `false` = SEAMLESS — a question for the user, at any phase, parks the smallest unit that needs it (the wording now in THINK); work continues on free units; stop when no free unit is left (questions together), or on caveats/fail.
2. **THINK**: `false` → park per Pacing (shortened, no duplicate).
3. **TASK**: "If the Saturation Check stopped this task" → also covers parked.
4. **Git**: a task holding a `blocked` item is not PASS; a commit holds only its own task's files (a parked unit's lines are not carried in another task's commit).
5. **§8**: a PM item. The main session dispatches units and keeps only verdicts. Every brief opens with: read this file whole and the Routing Table rows for the unit. Executor ≠ verifier. A subagent's question comes back to the PM, which parks it. Verified branches merge into an integration branch, then a VERIFY by an agent that did neither. `main` and push follow `autoCommit`/`autoPush`. Plus the stop-judge contract: it reads `06`, the `blocked` reasons and the open questions, never the conversation; it answers *continue with <unit>* or *stop*, never *done*.
6. **Step 4**: an optional item offering the judge for Claude Code (the JSON below, prompt adapted to the real `06`).
- Pre-mortem: (1) too many added lines → each must replace or extend an existing line where it can; target ≤ 15 added lines in the rules; (2) the two rule copies drift → `cmp` criterion; (3) the judge's prompt is too toy-like for a real `06` → it must say what "free" means (no `holds` pointing at it, not blocked).
- Estimated cost: medium. Executor and verifier are both Opus: the text is protocol design, not mechanical (memory: verifier by fit). They are different agent instances.

Probe JSON (25.1.1, worked headless):
`{"type":"agent","timeout":120,"prompt":"…Read .bemyagent/docs/06-implementation-plan.md… answer {\"ok\": false, \"reason\": \"…\"} or {\"ok\": true}. Hook input: $ARGUMENTS"}` under `hooks.Stop[].hooks[]`.

## Verification Plan
- Independent Opus verifier, bootstrapped (rules whole + spec), against the criteria in `02_tasks.md`.
