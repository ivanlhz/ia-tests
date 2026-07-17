# Que modelo sirvio de verdad la ultima sesion bajo un directorio dado.
# Lee el campo `model` del JSONL: lo que reporto la API, no lo que crees
# haber configurado. Uso: uv run python whichmodel.py <trozo-del-cwd>
import json, sys
from pathlib import Path

needle = (sys.argv[1] if len(sys.argv) > 1 else "dulceria").lower()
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
    print(f"Sin sesiones con cwd que contenga '{needle}'."); raise SystemExit(1)
_, cwd, models, sid = max(hits)
real = {m for m in models if m != "<synthetic>"}
print(f"sesion : {sid}\ncwd    : {cwd}\nmodelo : {', '.join(sorted(real))}")
if any("kimi" in m for m in real):
    print("\n-> OK: sirvio Kimi.")
elif real:
    print(f"\n-> ALERTA: NO es Kimi. Cayo a la suscripcion de Anthropic.")
    print("   El dato de esta pasada no vale: repite con el base URL bien puesto.")
