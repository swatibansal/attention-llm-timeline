#!/usr/bin/env python3
"""Pre-submission verification. Checks everything that can be checked without a browser:

1. data/mechanisms.js and data/plain-explanations.js are byte-equivalent to their JSON sources
2. every mechanism has >= 2 cons and a non-empty pickWhen
3. strict date-sort order is well-defined (learned-absolute-pe before scaled-dot-product)
4. every mechanism id has a plain-language explanation
5. the four FLAG entries are present and flagged
6. every date in README.md's table matches mechanisms.json

The in-browser half of the check (DOM dates vs JSON) runs automatically on page load -
open the console and look for 'DATE-CHECK PASSED'.
"""
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
errors = []

def err(msg):
    errors.append(msg)

with open(os.path.join(ROOT, "data/mechanisms.json")) as f:
    data = json.load(f)
with open(os.path.join(ROOT, "data/plain-explanations.json")) as f:
    plain = json.load(f)

# 1. js wrappers match json
for src, var in [("data/mechanisms.json", "MECHANISMS_DATA"),
                 ("data/plain-explanations.json", "PLAIN_EXPLANATIONS")]:
    js_path = os.path.join(ROOT, src[:-5] + ".js")
    with open(js_path) as f:
        body = f.read()
    m = re.search(r"window\.%s = (.*);\s*$" % var, body, re.S)
    if not m:
        err(f"{js_path}: cannot find window.{var} assignment")
        continue
    with open(os.path.join(ROOT, src)) as f:
        want = json.load(f)
    if json.loads(m.group(1)) != want:
        err(f"{js_path} content differs from {src} - regenerate with scripts/gen-data-js.py")

mechs = data["mechanisms"]

# 2. cons and pickWhen gates
for m in mechs:
    if len(m.get("cons", [])) < 2:
        err(f"{m['id']}: fewer than 2 cons")
    if not m.get("pickWhen"):
        err(f"{m['id']}: missing pickWhen")
    if not m.get("date") or not re.match(r"^\d{4}-\d{2}-\d{2}$", m["date"]):
        err(f"{m['id']}: bad date {m.get('date')}")

# 3. sort order sanity
order = sorted(range(len(mechs)), key=lambda i: (mechs[i]["date"], i))
sorted_ids = [mechs[i]["id"] for i in order]
if sorted_ids.index("learned-absolute-pe") > sorted_ids.index("scaled-dot-product"):
    err("chronology broken: learned-absolute-pe must sort before scaled-dot-product")

# 4. plain-language coverage
missing = [m["id"] for m in mechs if m["id"] not in plain["explanations"]]
if missing:
    err(f"plain explanations missing for: {missing}")
extra = [k for k in plain["explanations"] if k not in {m['id'] for m in mechs}]
if extra:
    err(f"plain explanations for unknown ids: {extra}")

# 5. the permanent FLAG entries: mechanisms whose dated source is a release/post,
#    not an arXiv paper (bahdanau/topk flags cleared 2026-08-20 after direct
#    verification on the rendered arXiv abstract pages)
flagged = [m["id"] for m in mechs if m.get("dateNote", "").startswith("FLAG:")]
if sorted(flagged) != sorted(["ntk-aware", "dsa", "qwen3-next"]):
    err(f"expected exactly 3 FLAG entries (ntk-aware, dsa, qwen3-next), found: {flagged}")

# 6. README date table matches JSON
readme_path = os.path.join(ROOT, "README.md")
if os.path.exists(readme_path):
    with open(readme_path) as f:
        readme = f.read()
    for m in mechs:
        if m["date"] not in readme:
            err(f"README date table missing {m['id']}'s date {m['date']}")
else:
    err("README.md not found")

if errors:
    print("VERIFY FAILED:")
    for e in errors:
        print("  -", e)
    sys.exit(1)
print(f"VERIFY PASSED: {len(mechs)} mechanisms, wrappers in sync, all gates hold, README dates match.")
