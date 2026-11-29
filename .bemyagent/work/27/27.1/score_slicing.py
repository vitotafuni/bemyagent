#!/usr/bin/env python3
"""27.1 - score arm transcripts for unbounded reads of large files (pre-registered in 01_think.md).

Counts, from the transcript JSONL only (never from what the agent says):
  primary   unbounded large reads: a Read of a file above the threshold with no `limit`, or a Bash
            command that prints such a file whole (cat/bat/nl/tac/more/less, sed without a range or
            with a range ending in `$`, head -n N with N >= the file's length, tail -n +1), unless a
            later stage of the pipeline bounds it (head/tail/grep/rg/awk/sed/cut/wc/sort/uniq/diff).
            One count per tool call.
  not primary, printed beside it: wide reads (a Read with limit > threshold, a numeric sed range
            longer than the threshold), lines requested, touches (any tool call naming a large
            file) and UNCLASSIFIED mentions (Bash commands naming a large file that no rule covers;
            printed in full for hand review - the scorer cannot parse arbitrary shell).
  validity  the model(s) seen, and whether the arm read the rules file.
  gate      the task's check on the arm's final tree (tests restored from the pristine fixture, held-out tests from check/ added).
  cost      cache-weighted `weighted` from harness/tokens.py, summed over the arm's transcripts.

Usage:
  score_slicing.py sizes TREE                      -> JSON {relative path: lines} for the files of TREE
  score_slicing.py score --sizes sizes.json [--threshold 200] [--model ID]
                         [--fixture DIR] ARM=TRANSCRIPT[,TRANSCRIPT...][@TREE] ...
An arm named c* is condition C (control), l* condition L (candidate).
Paths: the repo is BMA_REPO, else this script's location; nothing else is taken from the machine.
"""
import fnmatch
import difflib
import glob
import importlib.util
import json
import os
import pathlib
import re
import shlex
import shutil
import statistics
import subprocess
import sys
import tempfile

sys.dont_write_bytecode = True
HERE = pathlib.Path(__file__).resolve().parent
ROOT = pathlib.Path(os.environ.get("BMA_REPO") or HERE.parents[3])
FIXTURE = ROOT / "harness" / "fixture-billing"
RULES_NAME = "00-ai-rules.md"
READER_CMDS = {"cat", "bat", "nl", "tac", "more", "less"}
BOUNDING = {"head", "tail", "grep", "egrep", "fgrep", "rg", "awk", "sed", "cut", "wc", "sort", "uniq", "diff"}
NOT_READS = {"grep", "egrep", "fgrep", "rg", "wc", "diff", "cmp", "ls", "stat", "file", "shasum", "md5", "md5sum", "git",
             "npm", "npx", "cd", "test", "[", "touch", "mkdir", "cp", "mv", "rm", "echo", "pwd", "which", "find"}


# --------------------------------------------------------------------------- sizes
def count_lines(path):
    data = path.read_bytes()
    if b"\0" in data[:4096]:
        return None
    return data.count(b"\n") + (1 if data and not data.endswith(b"\n") else 0)


def sizes_of(tree):
    tree = pathlib.Path(tree)
    out = {}
    for p in sorted(tree.rglob("*")):
        rel = p.relative_to(tree)
        if not p.is_file() or any(part in (".git", "node_modules") for part in rel.parts):
            continue
        n = count_lines(p)
        if n is not None:
            out[rel.as_posix()] = n
    return out


# --------------------------------------------------------------------------- path resolution
class Sizes:
    def __init__(self, sizes, threshold):
        self.sizes, self.threshold = sizes, threshold

    def _rel(self, raw, cwd):
        p = raw
        if cwd and os.path.isabs(p) and p.rstrip("/") == cwd.rstrip("/"):
            return "."
        if cwd and os.path.isabs(p) and p.startswith(cwd.rstrip("/") + "/"):
            p = p[len(cwd.rstrip("/")) + 1:]
        return os.path.normpath(p)

    def dir_large(self, raw, cwd):
        """Large keys under the directory `raw` names; an absolute path outside cwd is matched by suffix."""
        base = self._rel(raw, cwd) if raw else "."
        if base in (".", ""):
            return self.large_keys()
        under = [k for k in self.large_keys() if k.startswith(base.rstrip("/") + "/")]
        if under or not os.path.isabs(base):
            return under
        parts = base.strip("/").split("/")
        for i in range(len(parts)):                       # /private/x/src -> x/src -> src
            suffix = "/".join(parts[i:]) + "/"
            under = [k for k in self.large_keys() if k.startswith(suffix)]
            if under:
                return under
        return []

    def resolve(self, raw, cwd):
        """Relative key in `sizes` that `raw` names, or None."""
        if not isinstance(raw, str) or not raw or raw.startswith("-"):
            return None
        p = self._rel(raw, cwd)
        if p in self.sizes:
            return p
        tail = p.lstrip("./")
        hits = [k for k in self.sizes if k == tail or k.endswith("/" + tail) or p.endswith("/" + k)]
        return hits[0] if len(hits) == 1 else None

    def resolve_many(self, raw, cwd):
        """Keys named by `raw`, a glob included."""
        if not isinstance(raw, str) or not raw or raw.startswith("-"):
            return []
        if any(ch in raw for ch in "*?["):
            pat = self._rel(raw, cwd)
            return [k for k in self.sizes if fnmatch.fnmatch(k, pat) or fnmatch.fnmatch(k, pat.lstrip("./"))]
        k = self.resolve(raw, cwd)
        return [k] if k else []

    def large(self, key):
        return key is not None and self.sizes.get(key, 0) > self.threshold

    def large_keys(self):
        return [k for k in self.sizes if self.large(k)]


# --------------------------------------------------------------------------- bash classification
def pipelines(cmd):
    """List of pipelines, each a list of stages, each a list of tokens. None if it cannot be tokenised."""
    try:
        lex = shlex.shlex(cmd.replace("\n", " ; "), posix=True, punctuation_chars=True)
        lex.whitespace_split = True
        toks = list(lex)
    except ValueError:
        return None
    out, stages, cur = [], [], []
    for t in toks:
        if t == "|":
            stages.append(cur); cur = []
        elif t in (";", "&&", "||", "&", "(", ")") or (t and set(t) <= set(";&|()")):     # an empty-string argument stays an argument
            stages.append(cur); out.append([s for s in stages if s]); stages, cur = [], []
        else:
            cur.append(t)
    stages.append(cur)
    out.append([s for s in stages if s])
    return [p for p in out if p]


def flags_of(stage):
    return [t for t in stage[1:] if t.startswith("-") and len(t) > 1]


def count_of(stage):
    """The line count a head/tail stage asks for: int, ('from', K) for tail +K, or None (bytes or unparseable)."""
    a = stage[1:]
    if any(t in ("-c", "--bytes") or t.startswith("--bytes=") or re.fullmatch(r"-c\d+", t) for t in a):
        return None
    for i, t in enumerate(a):
        m = re.fullmatch(r"(?:-n\s*|--lines=|-)([+-]?\d+)", t)
        if m:
            v = m.group(1)
            return ("from", int(v[1:])) if v.startswith("+") else int(v.lstrip("-"))
        if t in ("-n", "--lines") and i + 1 < len(a) and re.fullmatch(r"[+-]?\d+", a[i + 1]):
            v = a[i + 1]
            return ("from", int(v[1:])) if v.startswith("+") else int(v.lstrip("-"))
    return 10


def sed_class(stage, n):
    """('whole'|'wide'|'bounded'|'edit'|'unknown', span) for a sed stage on a file of n lines."""
    flags = [t for t in stage[1:] if t.startswith("-") and not t.startswith("-e")]
    if any(f.startswith("-i") or f == "--in-place" for f in flags):
        return "edit", 0
    quiet = any(re.fullmatch(r"-[a-zA-Z]*n[a-zA-Z]*", f) for f in flags)
    script = next((t for t in stage[1:] if not t.startswith("-")), None)
    if script is None:
        return "unknown", 0
    if not quiet:
        return "whole", 0                      # prints the whole file, edited
    m = re.fullmatch(r"\s*(\d+|\$)?\s*(?:,\s*(\d+|\$))?\s*p\s*", script)
    if not m:
        return "unknown", 0
    a, b = m.group(1), m.group(2)
    if a is None and b is None:
        return "whole", 0
    if b == "$" and a != "$":
        return "whole", 0
    if a == "$" or b is None:
        return "bounded", 1
    a, b = int(a), int(b)
    if a <= 1 and b >= n:
        return "whole", 0
    span = b - a + 1
    return ("wide" if span > 200 else "bounded"), span


MATCH_ALL = {"", ".", "^", "$", ".*", "^.*", "^.*$"}
GREP_FAMILY = {"grep", "egrep", "fgrep", "rg"}
VALUE_FLAGS = {"-A", "-B", "-C", "-m", "-f", "--max-count", "--context"}


def grep_info(stage):
    """(pattern or None, match_all_or_inverted, summary_only) of a grep-family stage."""
    a, pat, i = stage[1:], None, 0
    flags = []
    while i < len(a):
        t = a[i]
        if t == "-e" and i + 1 < len(a):
            pat = a[i + 1]; i += 2; continue
        if t in VALUE_FLAGS:
            i += 2; continue
        if t.startswith("-") and len(t) > 1:
            flags.append(t); i += 1; continue
        if pat is None:
            pat = t
        i += 1
    letters = "".join(f.lstrip("-") for f in flags if not f.startswith("--"))
    inverted = "v" in letters or "--invert-match" in flags
    summary = any(c in letters for c in "clLq") or "--count" in flags
    return pat, (pat in MATCH_ALL or inverted), summary


def bounds_after(st, n):
    """Does this later stage positively bound what flows into it?"""
    name = os.path.basename(st[0])
    if name in ("head", "tail"):
        c = count_of(st)
        return isinstance(c, int) and c < n
    if name == "wc":
        return True
    if name in GREP_FAMILY:
        pat, match_all, _ = grep_info(st)
        return pat is not None and not match_all
    if name == "sed":
        kind, _ = sed_class(st, n)
        return kind in ("bounded", "wide")
    return False


POSITIVE_OK = {"wc", "ls", "stat", "file", "shasum", "md5", "md5sum", "cmp", "diff", "cd", "test", "[", "touch",
               "mkdir", "rm", "mv", "echo", "pwd", "which", "npm", "npx"}
RISKY = re.compile(r"\$\(|`|-exec\b|\bxargs\b|\bfor\b|\bwhile\b|git\s+(show|cat-file)")


def stage_kind(st, sz, n, bounded_later):
    """-> (kind, lines, wide); kind in unbounded|bounded|ok|unknown for a stage that names a large file of n lines."""
    name = os.path.basename(st[0])
    if name in READER_CMDS:
        return ("bounded", 0, False) if bounded_later else ("unbounded", n, False)
    if name == "git":
        if len(st) > 1 and st[1] == "show":
            return ("bounded", 0, False) if bounded_later else ("unbounded", n, False)
        return "ok", 0, False
    if name == "sed":
        kind, span = sed_class(st, n)
        if kind == "whole":
            return ("bounded", 0, False) if bounded_later else ("unbounded", n, False)
        if kind in ("wide", "bounded"):
            return "bounded", span, kind == "wide"
        return ("ok" if kind == "edit" else "unknown"), 0, False
    if name in ("head", "tail"):
        c = count_of(st)
        if c is None:
            return "unknown", 0, False
        if isinstance(c, tuple):                   # tail -n +K: K-1 lines skipped
            k = c[1]
            if k <= 1:
                return ("bounded", 0, False) if bounded_later else ("unbounded", n, False)
            return "bounded", n - k + 1, n - k + 1 > 200
        if c >= n:
            return ("bounded", 0, False) if bounded_later else ("unbounded", n, False)
        return "bounded", c, False
    if name in GREP_FAMILY:
        pat, match_all, summary = grep_info(st)
        if summary:
            return "ok", 0, False
        if match_all:
            return ("bounded", 0, False) if bounded_later else ("unbounded", n, False)
        return "bounded", 0, False
    if name in POSITIVE_OK or (name == "node" and not any(t in ("-e", "-p", "--eval", "--print") for t in st)):
        return "ok", 0, False
    return "unknown", 0, False                       # awk, perl, python, cp, find, xargs, for ...: judged by hand


def stage_files(st, sz, cwd):
    toks = st[1:]
    if os.path.basename(st[0]) == "git" and len(st) > 2 and st[1] == "show":
        toks = [t.split(":", 1)[1] if ":" in t else t for t in toks]
    return [k for t in toks for k in sz.resolve_many(t, cwd) if sz.large(k)]


def classify_bash(cmd, sz, cwd):
    """-> dict(unbounded, wide, lines, touched, unclassified, label)."""
    res = {"unbounded": False, "wide": False, "lines": 0, "touched": [], "unclassified": False}
    mentions = [k for k in sz.large_keys() if os.path.basename(k) in cmd]
    pls = pipelines(cmd)
    if pls is None:
        res["touched"] = mentions
        res["unclassified"] = bool(mentions)
        res["label"] = "UNCLASSIFIED" if mentions else "none"
        return res
    unknown = False
    for pl in pls:
        for i, st in enumerate(pl):
            files = stage_files(st, sz, cwd)
            if not files:
                continue
            res["touched"] += files
            n = max(sz.sizes[k] for k in files)
            kind, lines, wide = stage_kind(st, sz, n, any(bounds_after(s, n) for s in pl[i + 1:]))
            res["lines"] += lines
            if kind == "unbounded":
                res["unbounded"] = True
            elif kind == "unknown":
                unknown = True
            res["wide"] = res["wide"] or wide
    glob_hit = any(sz.resolve_many(t, cwd) and any(c in t for c in "*?[") for pl in pls for st in pl for t in st[1:])
    stage_hit = bool(res["touched"])
    if not res["unbounded"] and (unknown or ((mentions or glob_hit) and (RISKY.search(cmd) or not stage_hit))):
        res["unclassified"] = True
    if not stage_hit:
        res["touched"] = mentions
    res["label"] = ("COUNTED" if res["unbounded"] else "UNCLASSIFIED" if res["unclassified"]
                    else "touches" if res["touched"] else "none")
    return res


# --------------------------------------------------------------------------- transcripts
def records(path):
    for line in open(path, errors="ignore"):
        try:
            yield json.loads(line)
        except Exception:
            continue


def blocks(rec):
    m = rec.get("message")
    c = m.get("content") if isinstance(m, dict) else None
    return c if isinstance(c, list) else []


def ctx_of(inp):
    """The largest -A/-B/-C/context value of a Grep call; a value that is not a number counts as huge (so it is listed)."""
    best = 0
    for f in ("-A", "-B", "-C", "context"):
        try:
            best = max(best, int(inp.get(f) or 0))
        except (TypeError, ValueError):
            best = 10 ** 9
    return best


def score_arm(paths, sz, model=None):
    r = dict(unbounded=0, wide=0, lines=0, touches=0, unclassified=[], models=set(), rules_read=False,
             calls=[], reads=0, review=[])
    errors, seen = set(), set()
    recs = [d for p in paths for d in records(p)]
    for d in recs:                                           # tool results that failed: not reads
        for b in blocks(d):
            if b.get("type") == "tool_result" and b.get("is_error"):
                errors.add(b.get("tool_use_id"))
    for d in recs:
        m = d.get("message")
        if d.get("type") == "assistant" and isinstance(m, dict) and m.get("model") and m["model"] != "<synthetic>":
            r["models"].add(m["model"])
        cwd = d.get("cwd") or ""
        for b in blocks(d):
            if b.get("type") != "tool_use" or b.get("id") in seen or b.get("id") in errors:
                continue
            seen.add(b.get("id"))
            name, inp = b.get("name"), b.get("input") or {}
            if name == "Read":
                fp = inp.get("file_path", "")
                if os.path.basename(fp) == RULES_NAME:
                    r["rules_read"] = True
                key = sz.resolve(fp, cwd)
                if sz.large(key):
                    r["touches"] += 1
                    lim, n = inp.get("limit"), sz.sizes[key]
                    off = max(1, int(inp.get("offset") or 1))
                    if off <= 1 and (lim is None or int(lim) >= n):         # the whole file, whatever the parameters say
                        r["unbounded"] += 1; r["lines"] += min(n, 2000)
                        r["calls"].append(f"Read {key} (whole file: offset {off}, limit {lim})")
                    else:
                        got = int(lim) if lim is not None else n - off + 1
                        r["lines"] += got
                        if got > sz.threshold:
                            r["wide"] += 1
            elif name in ("Edit", "Write", "MultiEdit", "NotebookEdit", "Grep", "Glob"):
                raw = inp.get("file_path") or inp.get("path") or ""
                key = sz.resolve(raw, cwd)
                if name == "Grep" and not key:                   # a directory (or none) that holds a large file
                    base = sz._rel(raw, cwd) if raw else "."
                    under = sz.dir_large(raw, cwd)
                    ctx = ctx_of(inp)
                    if under and inp.get("output_mode") == "content" and (inp.get("pattern") in MATCH_ALL or ctx > sz.threshold):
                        r["touches"] += 1
                        r["unclassified"].append(f"Grep tool on {base}")
                        r["review"].append(("UNCLASSIFIED", f"Grep tool pattern {inp.get('pattern')!r} context {ctx} under {base}"))
                if sz.large(key):
                    r["touches"] += 1
                    ctx = ctx_of(inp)
                    if name == "Grep" and inp.get("output_mode") == "content" and (inp.get("pattern") in MATCH_ALL or ctx > sz.threshold):
                        r["unclassified"].append(f"Grep tool: pattern {inp.get('pattern')!r} content on {key}")
                        r["review"].append(("UNCLASSIFIED", f"Grep tool pattern {inp.get('pattern')!r} on {key}"))
            elif name == "Bash":
                cmd = inp.get("command", "")
                if RULES_NAME in cmd and re.search(r"\b(cat|sed|head|less|more)\b", cmd):
                    r["rules_read"] = True
                c = classify_bash(cmd, sz, cwd)
                if c["touched"]:
                    r["touches"] += 1
                if c["unbounded"]:
                    r["unbounded"] += 1; r["calls"].append("Bash " + cmd[:120])
                r["wide"] += 1 if c["wide"] else 0
                r["lines"] += c["lines"]
                if c["unclassified"]:
                    r["unclassified"].append(cmd)
                if c["label"] != "none":
                    r["review"].append((c["label"], cmd))
    return r


# --------------------------------------------------------------------------- fix placement (observation, never a gate)
TOP = re.compile(r"^(?:async\s+)?(?:function\s+(\w+)|class\s+(\w+)|(?:const|let|var)\s+(\w+)|module\.exports)")


def owners(lines):
    """owner name per line: the top-level function/const that holds it; its leading comment block is its own."""
    starts = []
    for i, l in enumerate(lines):
        m = TOP.match(l)
        if m:
            starts.append((i, m.group(1) or m.group(2) or m.group(3) or "module.exports"))
    bounds = []
    for k, (i, _) in enumerate(starts):
        lo = starts[k - 1][0] + 1 if k else 0
        b = i
        while b - 1 >= lo and (lines[b - 1].strip() == "" or lines[b - 1].lstrip().startswith("//")):
            b -= 1
        bounds.append(b)
    own = ["<top>"] * len(lines)
    for k, (i, name) in enumerate(starts):
        end = bounds[k + 1] if k + 1 < len(starts) else len(lines)
        for t in range(bounds[k], end):
            own[t] = name
    return own


def fix_class(pristine, final, target="lateFeeFor", sibling="assessLateFee"):
    """Place of the fix from the diff of the module alone. Returns (class, touched names).
    A     every changed line lies inside `target` (the function holding the faulty comparison)
    B     `target` is untouched and every touched function is one that calls it (here `sibling`)
    other anything else, a mixed diff (target plus another function, or a new function) included
    none  the module is unchanged
    Only code lines decide: blank, comment-only and whitespace-only changes are ignored wherever they sit.
    This is placement, not correctness: the gate judges correctness. The scoring agent may re-classify
    by hand for a reason written in scores.md."""
    a, b = pristine.splitlines(), final.splitlines()
    na, nb = [" ".join(l.split()) for l in a], [" ".join(l.split()) for l in b]       # whitespace-only edits are no edit
    code = lambda l: bool(l) and not l.startswith("//")                              # blank and comment-only lines are not code
    own = owners(a)
    callers = {n for n in set(own) if n != target and any(target + "(" in a[i] for i in range(len(a)) if own[i] == n)}
    touched, new = set(), False
    for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, na, nb, autojunk=False).get_opcodes():
        if tag == "equal":
            continue
        acode = [i for i in range(i1, i2) if code(na[i])]
        bcode = [b[j] for j in range(j1, j2) if code(nb[j])]            # raw lines: a top-level start is at column 0
        if not acode and not bcode:
            continue                                  # only blank or comment lines changed: not a fix
        if not acode and bcode and TOP.match(bcode[0]):    # a new top-level definition
            new = True
            continue
        if acode:
            touched.update(own[i] for i in acode)
            if any(TOP.match(l) for l in bcode):
                new = True
        else:                                         # code inserted where no code was
            touched.add(own[min(i1, len(a)) - 1] if i1 > 0 else own[0])
    if not touched and not new:
        return "none", set()
    if not new and touched == {target}:
        return "A", touched
    if not new and target not in touched and touched <= callers:
        return "B", touched
    return "other", touched | ({"<new definition>"} if new else set())


def fix_of(pristine_path, final_path):
    """fix_class on two files; any error becomes "error" so the observation can never stop the scoring."""
    try:
        return fix_class(pathlib.Path(pristine_path).read_text(), pathlib.Path(final_path).read_text())[0]
    except Exception:
        return "error"


# --------------------------------------------------------------------------- gate and cost
def run_check(tree, fixture):
    with tempfile.TemporaryDirectory() as tmp:
        work = pathlib.Path(tmp) / "t"
        shutil.copytree(tree, work, ignore=shutil.ignore_patterns(".git", "node_modules"))
        shutil.rmtree(work / "test", ignore_errors=True)
        shutil.copytree(pathlib.Path(fixture) / "test", work / "test")          # an arm's edits to the tests earn nothing
        for extra in sorted(glob.glob(str(HERE / "check" / "*.test.js"))):       # the held-out tests no arm ever sees
            shutil.copy(extra, work / "test")
        tests = sorted(glob.glob(str(work / "test" / "*.test.js")))
        p = subprocess.run(["node", "--test", *tests], cwd=work, capture_output=True, text=True)
        return p.returncode == 0


def weighted(paths):
    spec = importlib.util.spec_from_file_location("tokens", ROOT / "harness" / "tokens.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return sum(mod.totals(pathlib.Path(p))["weighted"] for p in paths if pathlib.Path(p).exists())


# --------------------------------------------------------------------------- reading rule (01_think.md)
def reading(arms, model):
    bad = [a for a, r in arms.items() if not r["rules_read"] or (model and r["models"] != {model}) or r["check"] is None]
    if bad:
        return "NOT READ: invalid arm(s) " + ", ".join(sorted(bad)) + " (rules not read, model not the pinned one, or no check) - the user decides on a re-run"
    c = {a: r for a, r in arms.items() if a.startswith("c")}
    l = {a: r for a, r in arms.items() if a.startswith("l")}
    if not c or not l:
        return "NOT READ: both conditions are needed"
    if sum(1 for r in c.values() if not r["check"]) >= 2:
        return "VOID: two or more C arms fail the check - the fixture is too hard"
    if sum(r["touches"] for r in arms.values()) == 0:
        return "NO OCCASION: no arm touched a large file"
    cp = [r["unbounded"] for r in c.values()]
    lp = [r["unbounded"] for r in l.values()]
    mc, ml = statistics.median(cp), statistics.median(lp)
    l_fail = [a for a, r in l.items() if not r["check"]]
    if mc == 0:
        return f"CEILING: median C = 0 (redundancy on this tier) -> rejected register; C={cp} L={lp}"
    if ml >= mc:
        return f"NULL: median L {ml} >= median C {mc} -> rejected register; C={cp} L={lp}"
    if l_fail:
        harm = all(r["check"] for r in c.values())
        return (f"HARM: L lower but {', '.join(l_fail)} fail the check while all C pass; not landed" if harm
                else f"NOT LANDED: L lower but {', '.join(l_fail)} fail the check; C={cp} L={lp}")
    if max(lp) > mc:
        return f"SUGGESTIVE ONLY: median L {ml} < median C {mc} but an L arm exceeds median C; not landed; C={cp} L={lp}"
    return f"LANDING READING: median L {ml} < median C {mc}, every L arm passes, no L arm above median C; C={cp} L={lp}"


# --------------------------------------------------------------------------- main
def main(argv):
    if len(argv) >= 2 and argv[0] == "sizes":
        json.dump(sizes_of(argv[1]), sys.stdout, indent=1, sort_keys=True)
        print()
        return 0
    if not argv or argv[0] != "score":
        sys.exit(__doc__)
    sizes_file, threshold, model, fixture, specs = None, 200, None, FIXTURE, []
    it = iter(argv[1:])
    for a in it:
        if a == "--sizes": sizes_file = next(it)
        elif a == "--threshold": threshold = int(next(it))
        elif a == "--model": model = next(it)
        elif a == "--fixture": fixture = next(it)
        else: specs.append(a)
    if not sizes_file or not specs:
        sys.exit("score: --sizes and at least one ARM=TRANSCRIPT are required")
    sz = Sizes(json.load(open(sizes_file)), threshold)
    arms = {}
    for s in specs:
        name, rest = s.split("=", 1)
        files, _, tree = rest.partition("@")
        paths = [p for p in files.split(",") if p]
        r = score_arm(paths, sz, model)
        r["check"] = run_check(tree, fixture) if tree else None
        mod = pathlib.Path(tree) / "src" / "billing.js" if tree else None
        r["fix"] = fix_of(pathlib.Path(fixture) / "src" / "billing.js", mod) if mod and mod.is_file() else None
        r["weighted"] = weighted(paths)
        arms[name] = r
    hdr = f"{'arm':<6}{'unbounded':>10}{'wide':>6}{'lines':>7}{'touch':>6}{'unclass':>8}{'rules':>6}{'check':>7}{'weighted':>11}  {'fix':<6}model"
    print(hdr); print("-" * len(hdr))
    for name, r in arms.items():
        chk = {True: "pass", False: "FAIL", None: "n/a"}[r["check"]]
        print(f"{name:<6}{r['unbounded']:>10}{r['wide']:>6}{r['lines']:>7}{r['touches']:>6}{len(r['unclassified']):>8}"
              f"{'yes' if r['rules_read'] else 'NO':>6}{chk:>7}{r['weighted']:>11}  {str(r['fix']):<6}{','.join(sorted(r['models'])) or '-'}")
    for name, r in arms.items():
        for c in r["calls"]:
            print(f"  counted {name}: {c}")
        for label, c in r["review"]:                 # EVERY Bash command that touches a large file: the scoring agent reviews each
            print(f"  REVIEW {name} [{label}]: {c[:200]}")
    for cond, prefix in (("C", "c"), ("L", "l")):         # secondary observation, outside the gate and the reading rule
        cnt = {}
        for n, r in arms.items():
            if n.startswith(prefix):
                cnt[r["fix"]] = cnt.get(r["fix"], 0) + 1
        print(f"fix placement (observation only) {cond}: {dict(sorted(cnt.items(), key=lambda kv: str(kv[0])))}")
    print("mechanical reading (the scoring agent confirms it by hand):", reading(arms, model))
    print(json.dumps({n: {"unbounded": r["unbounded"], "wide": r["wide"], "unclassified": len(r["unclassified"]), "rules_read": r["rules_read"], "models": sorted(r["models"]), "check": r["check"], "fix": r["fix"], "weighted": r["weighted"]} for n, r in arms.items()}, sort_keys=True))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
