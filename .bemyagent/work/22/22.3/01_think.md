# 22.3 — THINK

## Context
The user (2026-11-29) chose option **B** of `drafts/readme-follows-release.md` (`05` Decision 35): the site build prints a *Releases* section from the git tags, newest first, each line `<tag> · <date> — <subject>`. The pre-tag README notice is the PM's, in `03`; not this task.

Read 2026-11-29: `pages.yml` already checks out with `fetch-depth: 0` (all tags come with it) and reads the latest tag with `git describe`; `site/template.html` has variables `version`, `released`, `$body$` inside `.wrapper`, a footer, CSS tokens (`--accent`, `--text-dim`, a mono `.release` rule). 22 tags, all `N.N.N`. `git for-each-ref --format='%(objecttype)'`: **18 annotated, 4 lightweight** (`1.0.0`, `1.4.0`, `2.0.0`, `2.0.1`).

### Context Saturation Check
- [x] **Target files** — `.github/workflows/pages.yml`, `site/template.html`
- [x] **Expected behaviour** — Decision 35, the brief
- [x] **Constraints** — nothing stored in the repo (spec `site-version.md` criterion 3); template look kept; readable at 390 px
- [ ] **Dependencies** — one unknown: pandoc is not installed on the machine; docker is (22.1 used `pandoc/core:3.1.1`). **Assumption:** same container; CI's apt pandoc may differ slightly, `$if$`/`$var$` is old syntax, low risk.
0-1 unknown: continue.

### The tags, as the page will read them
Lightweight (`1.0.0`, `1.4.0`, `2.0.0`, `2.0.1`) show their commit's subject, and it reads like a commit log, not copy: `docs: add MIT license`, `feat: add §9 Multi-Agent Parallelism with git worktree convention`, `feat: [10.1+10.2] single slim BEMYAGENT.md (-37%), verified lossless + weak-model tested`, `fix: harness-proof self-registration — …`. Annotated ones from 3.0.0 on read as `3.4.0 — Step 0 branches on …`: the subject **starts with the tag name and a dash**, so verbatim the line would say `3.4.0 · 2026-11-17 — 3.4.0 — Step 0…`. Older annotated ones are other shapes (`v1.1.0 — …`, `Release 1.3.0 - …`, `feat: …`, plain). Decision: the build strips a leading `<tag> — ` / `v<tag> — ` (exact prefix of that tag, em dash), nothing else; the rest is shown as written. No rewriting of old tags (history, public).

## Approaches Considered
1. **Shell loop in the build step over `git for-each-ref`, HTML fragment passed to pandoc as `--variable releases=…`, template prints it** (chosen). `--variable` is inserted verbatim (checked in the build, below); `--metadata` would parse the fragment as markdown. HTML-escape `& < >` in subjects.
2. A markdown file generated and appended to the README before pandoc: pandoc does the escaping, but the section then lands in the README stream and cannot sit beside the footer or be styled apart; also tempts someone to commit it.
3. A Lua filter reading git: a new file and a pandoc feature for a ten-line loop.

## Where it sits
**After the README content, inside `.wrapper`, before the footer.** It is page content (22 lines, wants the 780 px column and the `h2` style), not footer small print; at the end it never competes with the README's own order, and a visitor who scrolls past the README finds the history. The footer stays the one-line licence.

## Pre-mortem
- *The build misses tags* (shallow checkout). `fetch-depth: 0` is already there; on a tag-triggered run the checkout holds the same refs. Mitigation: the run prints nothing if there are none, and `git describe` already fails the build first in that case.
- *A subject breaks the HTML* (`&`, `<`, a `|` or tab). Mitigation: `sed` escape; tab-separated fields via `%09`, read with `IFS=$'\t'`; checked with a subject holding `&` and `<` in a throw-away tag in a copy of the repo.
- *Order wrong*: `creatordate` ties (`1.1.1`/`1.2.0` same day) and lightweight dates are commit dates. Mitigation: sort by `-version:refname`, the date is shown only.
- *Wrong at 390 px* (long subjects). Mitigation: line wraps; measured in a 390 px iframe as 22.1 did.

## Devil's Advocate
Link the GitHub *Releases* page and print nothing: no code, never wrong. Rejected by the user in Decision 35 — the page must move by itself with each tag; and `site-version.md` already ruled that line out as not showing the version.

## Selected Approach & Risks
Approach 1. Standard: two files. Risk left: a tag's subject is now public copy (Decision 35, known); an old lightweight tag reads like a commit (the user may want them re-tagged, not done here).

## Verification Plan
Run the exact tag commands in the repo; build with `pandoc/core:3.1.1` using the workflow's own step text; show the Releases HTML in `03`; a no-tag/no-variable build renders without the section and equals the previous page; a 390 px width measurement.
