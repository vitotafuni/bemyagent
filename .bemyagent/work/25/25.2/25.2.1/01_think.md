## Context
- `05` Decision 29: a second key `autoPush` (default `false`) governs everything others can see: push of branches and tags, and pull requests. Today the protocol says nothing about push. This leaf writes the key into the protocol text on a branch. It does not land: it lands with Milestone 25 after 25.3's measurement.

### Context Saturation Check
- [x] Target files — `BEMYAGENT.md`: the settings template (Step 2/3 JSON block), the Step 4 *Explain `settings.json`* line, and §4 *Git*. `00-ai-rules.md` is the extracted copy of the rules and must stay an exact substring of `BEMYAGENT.md`, so §4 *Git* changes in both files identically.
- [x] Expected behavior — Decision 29
- [x] Constraints — surgical; the title number stays `3.5.0` (it is set at landing); nothing else in §4
- [x] Dependencies — runs in parallel with 25.2.2, which edits §4 THINK/TASK in the same two files

## Approaches Considered
- A: the key plus one sentence in §4 *Git*: `autoPush=true` → push the task's branch/tags or open a PR when the project's practice calls for it; `false` → never push, propose it. Chosen.
- B: one fixed rule with no key ("never push"). Rejected by the user's ruling: unattended runs may want PRs.

## Selected Approach & Risks
- Risk: the two copies of §4 drift apart. Mitigation: a criterion checked with a command.
- Risk: a merge conflict with 25.2.2. Accepted on purpose: that is what 25.2 tests.

## Verification Plan
- Independent verifier on the diff; the substring identity checked by a command.
