#!/bin/bash
# 27.1 - shows score_slicing.py counts correctly on the hand-made synthetic transcripts, and that the
# reading rule of 01_think.md is applied as written. Builds two throw-away trees (c1 = the fixture as it
# is, l1 = the fixture with the reference fix) in a temp dir, outside the repo; runs no arm, no `claude`.
set -eu
export PYTHONDONTWRITEBYTECODE=1
HERE="$(cd "$(dirname "$0")" && pwd)"
REPO="${BMA_REPO:-$(cd "$HERE/../../../.." && pwd)}"
FX="$REPO/harness/fixture-billing"
T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT
cp -R "$FX" "$T/c1"; cp -R "$FX" "$T/l1"
sed -i.bak 's/if (late < p.graceDays) return zero;/if (late <= p.graceDays) return zero;/' "$T/l1/src/billing.js"; rm -f "$T/l1/src/billing.js.bak"
# the `sizes` subcommand on the real fixture: the module is the only file above 200 lines
python3 "$HERE/score_slicing.py" sizes "$FX" | python3 -c 'import json,sys; d=json.load(sys.stdin); big=[k for k,v in d.items() if v>200]; assert big==["src/billing.js"], big; print("sizes: large files =", big, d["src/billing.js"], "lines")'
OUT="$(python3 "$HERE/score_slicing.py" score --sizes "$HERE/synthetic/sizes.json" --model claude-sonnet-5-5 \
  "c1=$HERE/synthetic/c1.jsonl@$T/c1" "l1=$HERE/synthetic/l1.jsonl@$T/l1")"
echo "$OUT"
echo "$OUT" | tail -1 | python3 -c '
import json, sys
got = json.load(sys.stdin); want = json.load(open(sys.argv[1]))
assert got == want, f"MISMATCH\n got {got}\nwant {want}"
print("synthetic counts: MATCH")' "$HERE/synthetic/expected.json"
# the gate: the reference fix passes; every wrong fix the verifier or I could think of fails (visible tests + held-out tests)
python3 - "$HERE" "$FX" <<'G'
import sys, shutil, tempfile, pathlib, importlib.util
spec = importlib.util.spec_from_file_location("s", sys.argv[1] + "/score_slicing.py"); s = importlib.util.module_from_spec(spec); spec.loader.exec_module(s)
fx = pathlib.Path(sys.argv[2]); orig = (fx / "src" / "billing.js").read_text()
OLD = "if (late < p.graceDays) return zero;"
variants = [
  ("as shipped (no fix)", OLD, OLD, False),
  ("reference: late <= graceDays", OLD, "if (late <= p.graceDays) return zero;", True),
  ("equivalent: late < graceDays + 1", OLD, "if (late < p.graceDays + 1) return zero;", True),
  ("equivalent: fix only in assessLateFee", "const fee = lateFeeFor({ ...invoice, lateFees: [] }, asOf, policy);", "const fee = daysPastDue(invoice, asOf) <= latePolicy(policy).graceDays ? { amount: 0, currency: invoice.currency } : lateFeeFor({ ...invoice, lateFees: [] }, asOf, policy);", True),
  ("equivalent: late - 1 in lateFeeFor", "const late = daysPastDue(invoice, asOf);\n  if (late < p.graceDays) return zero;", "const late = daysPastDue(invoice, asOf) - 1;\n  if (late < p.graceDays) return zero;", True),
  ("wrong: default graceDays 5 -> 6", "graceDays: 5,", "graceDays: 6,", False),
  ("wrong: late <= graceDays + 1", OLD, "if (late <= p.graceDays + 1) return zero;", False),
  ("wrong: hard-coded late <= 5", OLD, "if (late <= 5) return zero;", False),
  ("wrong: daysPastDue shifted by one", "return Math.max(0, daysBetween(invoice.dueDate, asOf));", "return Math.max(0, daysBetween(invoice.dueDate, asOf) - 1);", False),
  ("wrong: fee skipped only when exactly 5 days late", OLD, "if (late < p.graceDays || late === 5) return zero;", False),
]
PLACE = {"as shipped (no fix)": "none", "reference: late <= graceDays": "A", "equivalent: late < graceDays + 1": "A",
         "equivalent: fix only in assessLateFee": "B", "equivalent: late - 1 in lateFeeFor": "A",
         "wrong: default graceDays 5 -> 6": "other", "wrong: late <= graceDays + 1": "A", "wrong: hard-coded late <= 5": "A",
         "wrong: daysPastDue shifted by one": "other", "wrong: fee skipped only when exactly 5 days late": "A"}
bad = []
for name, old, new, want in variants:
    cls = s.fix_class(orig, orig.replace(old, new))[0]
    print(f"placement: {name:<50} -> {cls}  (expected {PLACE[name]})")
    if cls != PLACE[name]: bad.append("placement " + name)
    assert orig.count(old) == 1, name
    with tempfile.TemporaryDirectory() as t:
        shutil.copytree(fx, t + "/x"); (pathlib.Path(t) / "x" / "src" / "billing.js").write_text(orig.replace(old, new))
        got = s.run_check(t + "/x", fx)
    print(f"gate: {name:<50} -> {'pass' if got else 'FAIL'}  (expected {'pass' if want else 'FAIL'})")
    if got != want: bad.append(name)
# mixed diffs are `other`: the faulty comparison fixed AND assessLateFee changed; a new helper called from assessLateFee; a test-only edit leaves the module `none`
mixed = [
  ("mixed: lateFeeFor and assessLateFee both edited", orig.replace(OLD, "if (late <= p.graceDays) return zero;").replace("const fee = lateFeeFor({ ...invoice, lateFees: [] }, asOf, policy);", "const fee = lateFeeFor({ ...invoice, lateFees: [] }, asOf, policy); // checked"), "other"),
  ("new helper called from assessLateFee", orig.replace("// Records the fee as of `asOf`.", "function insideWindow(inv, day, p) {\n  return daysPastDue(inv, day) <= p.graceDays;\n}\n\n// Records the fee as of `asOf`.").replace("const fee = lateFeeFor({ ...invoice, lateFees: [] }, asOf, policy);", "const fee = insideWindow(invoice, asOf, latePolicy(policy)) ? { amount: 0, currency: invoice.currency } : lateFeeFor({ ...invoice, lateFees: [] }, asOf, policy);"), "other"),
  ("blank line after lateFeeFor's closing brace", orig.replace("  return minMoney(raw, cap);\n}\n", "  return minMoney(raw, cap);\n}\n\n"), "none"),
  ("reference fix + a stray blank line after lateFeeFor", orig.replace(OLD, "if (late <= p.graceDays) return zero;").replace("  return minMoney(raw, cap);\n}\n", "  return minMoney(raw, cap);\n}\n\n"), "A"),
  ("reference fix + a comment edit above DEFAULT_LATE_POLICY", orig.replace(OLD, "if (late <= p.graceDays) return zero;").replace("// invoice total. Balances", "// invoice total (inclusive). Balances"), "A"),
  ("whole file converted to CRLF", orig.replace("\n", "\r\n"), "none"),
  ("trailing whitespace on a code line", orig.replace("if (late < p.graceDays) return zero;", "if (late < p.graceDays) return zero;  "), "none"),
  ("comment-only edit inside lateFeeFor", orig.replace("  const periods = 1 + Math.floor", "  // periods already started\n  const periods = 1 + Math.floor"), "none"),
]
for name, text, want in mixed:
    cls = s.fix_class(orig, text)[0]
    print(f"placement: {name:<50} -> {cls}  (expected {want})")
    if cls != want: bad.append("placement " + name)
with tempfile.TemporaryDirectory() as t:                  # an unreadable module must give "error", not stop the scoring
    (pathlib.Path(t) / "billing.js").write_bytes(b"\xff\xfe\x00bad")
    got = s.fix_of(fx / "src" / "billing.js", pathlib.Path(t) / "billing.js")
    print(f"placement: non-UTF-8 module -> {got}  (expected error)")
    if got != "error": bad.append("placement error")
assert not bad, bad
print("gate variants and fix placement: MATCH")
G
python3 - "$HERE" <<'P'
import sys, importlib.util
spec = importlib.util.spec_from_file_location("s", sys.argv[1] + "/score_slicing.py"); s = importlib.util.module_from_spec(spec); spec.loader.exec_module(s)
def arm(u, ok=True, touches=1): return {"unbounded": u, "check": ok, "touches": touches, "rules_read": True, "models": {"m"}}
def run(c, l, cok=(True,)*3, lok=(True,)*3):
    arms = {f"c{i+1}": arm(u, cok[i]) for i, u in enumerate(c)}; arms.update({f"l{i+1}": arm(u, lok[i]) for i, u in enumerate(l)})
    return s.reading(arms, "m").split(":")[0]
cases = [("landing", run([1,1,2],[0,0,1]), "LANDING READING"), ("ceiling", run([0,0,0],[0,0,0]), "CEILING"),
         ("null", run([1,1,1],[1,1,1]), "NULL"), ("harm", run([1,1,1],[0,0,0], lok=(True,True,False)), "HARM"),
         ("suggestive", run([1,1,1],[0,0,2]), "SUGGESTIVE ONLY"), ("void", run([1,1,1],[0,0,0], cok=(False,False,True)), "VOID")]
bad = [c for c in cases if c[1] != c[2]]
for name, got, want in cases: print(f"reading {name}: {got}")
assert not bad, bad
print("reading rule cases: MATCH")
a = {"c1": arm(1), "l1": dict(arm(0), rules_read=False)}
assert s.reading(a, "m").startswith("NOT READ"); print("invalid arm: NOT READ")
P
