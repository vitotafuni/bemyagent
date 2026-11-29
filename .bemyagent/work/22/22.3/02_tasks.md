# 22.3 — TASK

**Delivers:** a visitor of bemyagent.md sees a *Releases* list under the README, newest first, one line per git tag (`<tag> · <date> — <subject>`), and a new tag adds its line with nobody editing anything.

## Checklist
| # | Step | Status |
|---|---|---|
| 1 | `pages.yml`: in the build step, read the tags (`for-each-ref --sort=-version:refname`, tab-separated tag, short date, subject), strip the tag-name prefix, escape HTML, pass the `<li>` lines to pandoc as `--variable releases` | todo |
| 2 | `site/template.html`: `$if(releases)$` section after `$body$` (h2 *Releases*, a list), small CSS in the template's tokens; 390 px safe | todo |
| 3 | Local run of the same commands + pandoc (container); HTML shown in `03_execute.log`; build without the variable equals the old page; 390 px measure | todo |
| 4 | Not done here by order: commit, push, workflow run, `03`/`05`/`06`, `04_verify.md` | n/a |

## CDM
- ✅ **Validation**: (a) the workflow's tag-reading lines run in the repo and give one line per tag (22), newest version first; (b) a page built by the workflow's own step text through pandoc contains a *Releases* section after the README body and before the footer, with the tag, date and subject of the first three tags as the commands print them, a subject with `&`/`<` escaped; (c) without the variable the page is identical to one from the template before the change; (d) at 390 px no horizontal overflow; (e) `pages.yml` parses as YAML and keeps `branches`, `tags`, `paths`, `workflow_dispatch`; (f) no machine path in the changed files. Not decidable before a push: the run on GitHub, apt's pandoc build.
