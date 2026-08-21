#!/usr/bin/env python3
"""Regenerate data/*.js wrappers from the JSON sources (file:// fallback).
Run after any change to data/*.json, then run scripts/verify.py."""
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

for src, var in [("data/mechanisms.json", "MECHANISMS_DATA"),
                 ("data/plain-explanations.json", "PLAIN_EXPLANATIONS")]:
    path = os.path.join(ROOT, src)
    with open(path) as f:
        data = json.load(f)
    out = path[:-5] + ".js"
    with open(out, "w") as f:
        f.write("// AUTO-GENERATED from %s so the app works from file:// (fetch is blocked there).\n" % src)
        f.write("// Do not edit by hand - regenerate with scripts/gen-data-js.py. Verified against the JSON by scripts/verify.py.\n")
        f.write("window.%s = " % var)
        json.dump(data, f, ensure_ascii=False, indent=2)
        f.write(";\n")
    print("wrote", out)
