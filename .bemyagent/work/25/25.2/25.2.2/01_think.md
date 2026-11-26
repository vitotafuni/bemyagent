## Context
- The user's problem (spec `autonomous-pm`): the agent ends the session at the first question for the user. §4 THINK says *"2+ items unknown → STOP and ask the user"*, which stops the session when only the unit needs to stop. This leaf writes the clause on a branch. It lands with Milestone 25.

### Context Saturation Check
- [x] Target files — `BEMYAGENT.md` §4 THINK and/or TASK lines, and the same lines in `00-ai-rules.md` (exact substring)
- [x] Expected behavior — spec §(3): park the **smallest unit** that needs the answer as `blocked — awaiting user: <question>; holds <units>`, continue with any unit that does not depend on it, and ask all open questions together when none is left
- [x] Constraints — `interactiveMode=true`: the user is present, so ask at once (the existing STOP); the park-and-continue behaviour applies to `false`. Surgical, at most 2 added lines per file
- [x] Dependencies — parallel with 25.2.1 (same two files, §4 *Git*)

## Approaches Considered
- A: extend the THINK sentence, plus the existing TASK sentence that already marks `blocked` in `06`. Chosen: it reuses the words already there.
- B: a new paragraph in §4. Rejected: more tokens at every restore (Critical Review Protocol).

## Selected Approach & Risks
- Risk: an agent reads "continue" as "guess the answer". Mitigation: the text says the blocked unit is not touched.
- Risk: "smallest unit" is vague. Mitigation: name the three levels: checklist item, task, milestone.

## Verification Plan
- Independent verifier; substring identity by command.
