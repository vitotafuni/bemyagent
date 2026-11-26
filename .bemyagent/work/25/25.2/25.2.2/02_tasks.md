Delivers: with `interactiveMode=false`, an agent that needs the user parks only the unit that needs the answer and goes on with the rest, asking all the questions together at the end.

## Checklist
- [ ] Executor (Sonnet) in `../bemyagent-task-25.2.2`, branch `bma/25.2.2` from `main`
- [ ] Verifier (Opus, who did not write it) → `04_verify.md`

## ✅ Validation
1. The clause names: the status `blocked — awaiting user: <question>; holds <units>`; the three levels (checklist item / task / milestone); continue with units that do not depend on it; do not touch the blocked unit; ask all the questions together when nothing free is left.
2. `interactiveMode=true` keeps asking at once.
3. `00-ai-rules.md` is still an exact substring of `BEMYAGENT.md`.
4. At most 2 added lines per file. No other lines change. The title number is unchanged.

## Amendment 1 — 2026-11-26, PM, after the independent verifier (before any fix)
Criterion 4 was too tight. Two lines outside THINK must follow the change, or the protocol contradicts itself: the TASK line's checklist states (`todo / done / verified`) gain `blocked`; the THINK template's note (`BEMYAGENT.md` template + the project copy `.bemyagent/work/_template_think.md`) gets the same park-and-continue wording. New criterion 4: only these lines change, in every file that holds them, and the title is unchanged.
