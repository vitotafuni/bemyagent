Delivers: a project's `settings.json` carries `autoPush: false` by default, and the rules say that nothing is pushed or opened as a PR unless it is `true`.

## Checklist
- [ ] Executor (Sonnet) in `../bemyagent-task-25.2.1`, branch `bma/25.2.1` from `main`
- [ ] Verifier (Opus, who did not write it) → `04_verify.md`

## ✅ Validation
1. `"autoPush": false` in the settings template, right after `autoCommit`. `autoPush` appears in the Step 4 explanation line.
2. §4 *Git*: one sentence covering push of branches and tags and pull requests: `true` → may do it, `false` → propose it, never do it.
3. `00-ai-rules.md` is still an exact substring of `BEMYAGENT.md` (command: extract the rules block and `cmp`).
4. No other line changes. The title number is unchanged.
