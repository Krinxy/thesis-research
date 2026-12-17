"""Prueft den Stand des KI-Screenings: pro Paket Eingabe vs. Ausgabe, Schema, Schluessel, Duplikate.

Liest: cache/screening_ki/in_XX.json (Pakete), out_XX.json (Agent-Ergebnisse), Blatt 'KI' (Kopie).
Schreibt nichts. Meldet je Paket: OK / FEHLT / UNVOLLSTAENDIG / UNGUELTIG und welche Zeilen noch offen sind.
Exit-Code 0 nur, wenn alle Pakete OK sind und alle Zeilen in 'KI' eine Entscheidung haben.
Aufruf: python -X utf8 -I tools/scripts/screening_status.py
"""
import json
import re
import shutil
import sys
import tempfile
from collections import Counter
from pathlib import Path

from openpyxl import load_workbook

ROOT = Path(__file__).resolve().parents[2]
D = ROOT / "cache" / "screening_ki"
ENTSCH = {"include", "unsicher", "exclude"}
THEMEN = {"RAG", "MCP", "Agent", "Threat Modeling", "Sonstiges"}
EVID = {"konzept", "poc", "empirisch", "vn", ""}
TIEFE = {"Lesenotiz", "Volltext", "Abstract", "Kontext", "Titel"}
FELDER = {"key", "entscheidung", "sterne", "thema", "gemischt_mit", "redteam", "evidenz", "begruendung", "kriterien", "lesetiefe"}


def pruefe(e, eingabe):
    f = []
    if not FELDER <= set(e):
        f.append("Felder fehlen: " + ",".join(sorted(FELDER - set(e))))
    if set(e) - FELDER:
        f.append("Zusatzfelder: " + ",".join(sorted(set(e) - FELDER)))
    if e.get("entscheidung") not in ENTSCH:
        f.append("entscheidung")
    if not isinstance(e.get("sterne"), int) or not 1 <= e["sterne"] <= 5:
        f.append("sterne")
    if e.get("thema") not in THEMEN:
        f.append("thema")
    if e.get("evidenz", "") not in EVID:
        f.append("evidenz")
    if not isinstance(e.get("kriterien"), list):
        f.append("kriterien kein Array")
    if not str(e.get("begruendung", "")).strip():
        f.append("begruendung leer")
    if e.get("lesetiefe") not in TIEFE:
        f.append("lesetiefe")
    elif eingabe and e["lesetiefe"] != eingabe["lesetiefe"]:
        f.append(f"lesetiefe {e['lesetiefe']} != Eingabe {eingabe['lesetiefe']}")
    if eingabe and eingabe.get("lesetiefe") in ("Titel", "Kontext") and e.get("entscheidung") == "include":
        f.append("include bei Lesetiefe Titel/Kontext (Regel: hoechstens unsicher)")
    return f


alles_ok = True
gesamt = Counter()
for fin in sorted(D.glob("in_*.json")):
    nr = fin.stem.split("_")[1]
    eingabe = json.load(open(fin, encoding="utf-8"))
    ein = {x["key"]: x for x in eingabe}
    fout = D / f"out_{nr}.json"
    if not fout.exists():
        print(f"Paket {nr}: FEHLT ({len(ein)} Zeilen offen)")
        alles_ok = False
        continue
    try:
        out = json.load(open(fout, encoding="utf-8"))
    except Exception as ex:
        print(f"Paket {nr}: UNGUELTIG (JSON: {ex})")
        alles_ok = False
        continue
    keys = [e.get("key") for e in out]
    fehlt = [k for k in ein if k not in keys]
    fremd = [k for k in keys if k not in ein]
    dup = [k for k, c in Counter(keys).items() if c > 1]
    probleme = []
    for e in out:
        for p in pruefe(e, ein.get(e.get("key"))):
            probleme.append(f"{str(e.get('key'))[:28]}: {p}")
    if fehlt or fremd or dup or probleme:
        alles_ok = False
        print(f"Paket {nr}: {'UNVOLLSTAENDIG' if fehlt else 'UNGUELTIG'} (ein {len(ein)}, aus {len(out)}, fehlen {len(fehlt)}, fremd {len(fremd)}, doppelt {len(dup)}, Schemafehler {len(probleme)})")
        for p in probleme[:5]:
            print("   ", p)
        for k in fehlt[:5]:
            print("    offen:", k)
    else:
        print(f"Paket {nr}: OK ({len(out)} Eintraege)")
        gesamt.update(e["entscheidung"] for e in out)

pil = D / "out_00_pilot.json"
if pil.exists():
    gesamt.update(e["entscheidung"] for e in json.load(open(pil, encoding="utf-8")))
tmp = Path(tempfile.mkdtemp()) / "x.xlsx"
shutil.copy(ROOT / "01_literature" / "01_literature/paper_ratings.xlsx", tmp)
rows = [r for r in load_workbook(tmp, read_only=True)["KI"].iter_rows(min_row=2, values_only=True) if r[1]]
fertig = sum(1 for r in rows if len(r) > 9 and r[9])
print(f"\nBlatt KI: {fertig} von {len(rows)} Zeilen mit Entscheidung. Verteilung (Pakete+Pilot): {dict(gesamt)}")
if fertig < len(rows):
    alles_ok = False
sys.exit(0 if alles_ok else 1)
