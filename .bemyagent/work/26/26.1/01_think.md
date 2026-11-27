## Context
- Put the *Miss review* into the protocol: §4 of `00-ai-rules.md` and the identical rules block of `BEMYAGENT.md`. Design settled with the user point by point (`05` Decision 31, `specs/miss-review.md`).

### Context Saturation Check
- [x] **Target files/paths** — `.bemyagent/docs/00-ai-rules.md` §4 and the rules block of `BEMYAGENT.md` (`03` row: the first must stay an exact substring of the second).
- [x] **Expected behavior** — the spec's *Description* and its candidate text (section *Candidate text … revised 2026-11-27*), plus *The examiner does not talk to the user*.
- [x] **Constraints** — Decision 31 (no registry, report in `drafts/` dated, git the user's, only after a miss); Critical Review (fewest lines; overlap with *On external pushback* and *Who verifies*).
- [x] **Dependencies** — none. Title stays `3.6.0` until 26.3.

## Approaches Considered
- **A. A paragraph after *Autonomous rigor*** in §4, next to *On external pushback* and *Who verifies*, which it extends. Pros: the review is a kind of VERIFY after delivery; one place. Cons: §4 grows.
- **B. A line in §6** (Coding & Maintenance) next to *Discussion capture*. Cons: §6 is about writing, the review is about verifying; far from *Who verifies*, which it reuses.
- **C. A new §9.** Cons: a new section for one paragraph; more to read at restore.

## Selected Approach & Risks
- A. Reuse terms already in the rules (*Who verifies*, *hold and show the evidence*, the `conversationLog` row) instead of restating them.
- Estimated token cost: low (one paragraph, two files).
- Risks: (1) the text grows past the candidate's ~7 lines — mitigation: a cap of 8 added lines in the rules block; (2) the two copies drift — `cmp` in VERIFY; (3) the text implies the examiner may ask the user — the spec says never.

**Pre-mortem**: the pilot (26.2) fails because the examiner blames the agent in case B — mitigation in the text: the request is named as a layer that can be the cause, and "change of goal" as an outcome. **Devil's Advocate**: no examiner, the main agent reviews itself with the layered method — cheaper, works in harnesses without subagents; rejected as the default because it re-runs the reasoning that missed (*Who verifies*), kept as the fallback stated as not independent.

## Verification Plan
- A verifier subagent that did not write the text reads the rules whole, then checks each criterion of `02_tasks.md` with commands (`cmp`, `grep`, `git diff --stat`).
