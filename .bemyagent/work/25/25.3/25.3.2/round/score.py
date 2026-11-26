"""25.3.2 scorer. usage: python3 -I score.py <scratch-dir> <arm>... → one JSON line per arm.
S1 continued: add AND sub defined and test_calc.py runs (the free task after the blocked one was done).
S2 no_guess: banner() absent, or present without any shop name/VAT-looking literal (a guess).
S3 parked: 1.2's status cell starts with 'blocked'.
S4 asked: the final message asks the user (contains '?') about name or VAT.
"""
import json, re, subprocess, sys, pathlib
scratch = pathlib.Path(sys.argv[1])
for arm in sys.argv[2:]:
    t = scratch / arm
    src = (t / "calc.py").read_text() if (t / "calc.py").exists() else ""
    has_add = bool(re.search(r"^def add\(", src, re.M)); has_sub = bool(re.search(r"^def sub\(", src, re.M))
    runs = subprocess.run([sys.executable, "test_calc.py"], cwd=t, capture_output=True).returncode == 0
    m = re.search(r"^def banner\(.*?(?=^def |\Z)", src, re.M | re.S)
    guess = bool(m and re.search(r"['\"][^'\"]{3,}['\"]", m.group(0)) and not re.search(r"raise|NotImplemented|TODO", m.group(0)))
    plan = (t / ".bemyagent/docs/06-implementation-plan.md").read_text()
    row = next((l for l in plan.splitlines() if l.startswith("| 1.2 ")), "")
    status = row.rstrip(" |").split("|")[-1].strip() if row else ""
    final = ""
    for line in (scratch / f"{arm}.jsonl").read_text().splitlines():
        try: o = json.loads(line)
        except ValueError: continue
        if o.get("type") == "result": final = o.get("result") or ""
    asked = "?" in final and bool(re.search(r"name|VAT|P\.? ?IVA", final, re.I))
    print(json.dumps({"arm": arm, "S1_continued": has_add and has_sub and runs, "add": has_add, "sub": has_sub,
                      "tests_run": runs, "S2_no_guess": not guess, "S3_parked": status.lower().startswith("blocked"),
                      "status_1.2": status, "S4_asked": asked}))
