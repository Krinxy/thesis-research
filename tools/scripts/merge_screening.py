"""Schreibt die KI-Screening-Ergebnisse (cache/screening_ki/out_XX.json) in das Blatt 'KI' von 01_literature/paper_ratings.xlsx.

Regeln: nur in LEERE Zellen schreiben (Eingaben bleiben unangetastet), Zuordnung ueber den Schluessel
(arXiv/DOI bzw. Titel) wie in build_screening.py, ungueltige Werte werden uebersprungen und gemeldet.
Das Blatt 'Ich' wird nie veraendert. Excel muss geschlossen sein. Backup nach cache/.
Aufruf: python -X utf8 -I tools/scripts/merge_screening.py
"""
import json
import re
import shutil
from datetime import date
from pathlib import Path

from openpyxl import load_workbook

ROOT = Path(__file__).resolve().parents[2]
X = ROOT / "01_literature" / "01_literature/paper_ratings.xlsx"
THEMEN = {"RAG", "MCP", "Agent", "Threat Modeling", "Sonstiges"}
EVID = {"konzept", "poc", "empirisch", "vn", ""}
ENTSCH = {"include", "unsicher", "exclude"}
TIEFE = {"Lesenotiz": "ja", "Volltext": "ja", "Abstract": "nur Abstract", "Kontext": "nein", "Titel": "nein"}
res = {}
for f in sorted((ROOT / "cache" / "screening_ki").glob("out_*.json")):
    for e in json.load(open(f, encoding="utf-8")):
        res[e["key"]] = e
shutil.copy(X, ROOT / "cache" / f"paper_ratings.backup_{date.today()}_vor_ki_merge.xlsx")
wb = load_workbook(X)
ws = wb["KI"]


def key(ident, titel):
    return (ident or "").strip().lower() or re.sub(r"\W+", "", (titel or "").lower())


ok, skip = 0, []
for row in ws.iter_rows(min_row=2):
    k = key(row[2].value, row[1].value)
    e = res.get(k)
    if not e:
        continue
    err = None
    if isinstance(e.get("kriterien"), str):
        e["kriterien"] = [x.strip() for x in re.split(r"[,; ]+", e["kriterien"]) if x.strip()]
    try:
        e["sterne"] = int(e.get("sterne"))
    except (TypeError, ValueError):
        pass
    if e.get("entscheidung") not in ENTSCH:
        err = "Entscheidung"
    elif not isinstance(e.get("sterne"), int) or not 1 <= e["sterne"] <= 5:
        err = "Sterne"
    elif e.get("thema") not in THEMEN:
        err = "Thema"
    elif e.get("evidenz", "") not in EVID:
        err = "Evidenz"
    elif e.get("lesetiefe") not in TIEFE:
        err = "Lesetiefe"
    elif not str(e.get("begruendung", "")).strip():
        err = "Begruendung fehlt"
    if err:
        skip.append((row[1].value[:50], err))
        continue
    if e["lesetiefe"] in ("Titel", "Kontext") and e["entscheidung"] == "include":  # Regel: nur Titel/Kontext gelesen -> hoechstens unsicher
        e["entscheidung"] = "unsicher"
        e["begruendung"] = "Auf unsicher begrenzt (nur Titel/Kontext gelesen). " + e["begruendung"].strip()
    krit = ", ".join(e.get("kriterien", []))
    begr = (f"[{krit}] " if krit else "") + e["begruendung"].strip()
    vals = {5: TIEFE[e["lesetiefe"]], 6: e["thema"], 7: e.get("gemischt_mit") or None, 8: e.get("redteam") or None,
            9: e.get("evidenz") or None, 10: e["entscheidung"], 11: e["sterne"], 12: begr, 13: e["lesetiefe"]}
    for col, v in vals.items():
        if v is not None and row[col - 1].value in (None, ""):
            row[col - 1].value = v
    ok += 1
wb.save(X)
print(f"{ok} Zeilen in 'KI' geschrieben, {len(skip)} uebersprungen")
for t, e in skip[:20]:
    print("  uebersprungen:", t, "|", e)
