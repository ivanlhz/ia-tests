# Which model actually served the last session under a given directory.
# Reads the `model` field from the JSONL: what the API reported, not what you
# think you configured. Usage: uv run python whichmodel.py <cwd-substring>
import json, sys
from pathlib import Path

needle = (sys.argv[1] if len(sys.argv) > 1 else "bakery").lower()
hits = []
for jsonl in (Path.home() / ".claude" / "projects").glob("*/*.jsonl"):
    cwd, models = None, set()
    with open(jsonl, encoding="utf-8", errors="replace") as fh:
        for line in fh:
            try: ev = json.loads(line)
            except json.JSONDecodeError: continue
            cwd = ev.get("cwd") or cwd
            m = ev.get("message")
            if isinstance(m, dict) and m.get("model"):
                models.add(m["model"])
    if cwd and needle in cwd.lower() and models:
        hits.append((jsonl.stat().st_mtime, cwd, models, jsonl.stem[:8]))

if not hits:
    print(f"No sessions with a cwd containing '{needle}'."); raise SystemExit(1)
_, cwd, models, sid = max(hits)
real = {m for m in models if m != "<synthetic>"}
print(f"session : {sid}\ncwd     : {cwd}\nmodel   : {', '.join(sorted(real))}")
if any("kimi" in m for m in real):
    print("\n-> OK: Kimi served it.")
elif real:
    print(f"\n-> ALERT: NOT Kimi. It fell back to the Anthropic subscription.")
    print("   This run's data is void: retry with the base URL set correctly.")
