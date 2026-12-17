"""Traegt Volltext-Urteile (cache/deep/<arxiv>.json) ins Blatt 'KI' von 01_literature/paper_ratings.xlsx ein.

Nur Eintraege mit lesetiefe "Volltext" ersetzen das bisherige Abstract-Urteil in 'KI'; das alte Urteil
bleibt als Vermerk in der Begruendung erhalten. 'Ich' wird nie veraendert. Im 'Leseplan' wird die Notiz-
spalte gesetzt, falls leer. Ungueltige Dateien werden uebersprungen und gemeldet. Backup nach cache/.
Excel muss geschlossen sein. Aufruf: python -X utf8 -I tools/scripts/apply_deep_verdicts.py
"""
import json
import re
import shutil
from datetime import date
from pathlib import Path

from openpyxl import load_workbook

ROOT = Path(__file__).resolve().parents[2]
D = ROOT / "cache" / "deep"
X = ROOT / "01_literature" / "01_literature/paper_ratings.xlsx"
ENTSCH = {"include", "unsicher", "exclude"}
THEMEN = {"RAG", "MCP", "Agent", "Threat Modeling", "Sonstiges"}
EVID = {"konzept", "poc", "empirisch", "vn", ""}
ARX = re.compile(r"^\d{4}\.\d{4,5}$")


def gueltig(e):
    f = []
    if not ARX.match(str(e.get("arxiv", ""))):
        f.append("arxiv")
    if e.get("entscheidung") not in ENTSCH:
        f.append("entscheidung")
    if not isinstance(e.get("sterne"), int) or not 1 <= e["sterne"] <= 5:
        f.append("sterne")
    if e.get("thema") not in THEMEN:
        f.append("thema")
    if e.get("evidenz", "") not in EVID:
        f.append("evidenz")
    if not isinstance(e.get("kriterien"), list):
        f.append("kriterien")
    if not str(e.get("begruendung", "")).strip():
        f.append("begruendung")
    if e.get("lesetiefe") not in ("Volltext", "Abstract"):
        f.append("lesetiefe")
    return f


res, skip = {}, []
for f in sorted(D.glob("2*.json")):
    try:
        e = json.load(open(f, encoding="utf-8"))
    except Exception as ex:
        skip.append((f.name, f"JSON: {ex}"))
        continue
    err = gueltig(e)
    if err:
        skip.append((f.name, ",".join(err)))
    else:
        res[e["arxiv"].lower()] = e

shutil.copy(X, ROOT / "cache" / f"paper_ratings.backup_{date.today()}_vor_volltext.xlsx")
wb = load_workbook(X)
ws = wb["KI"]
n = 0
for row in ws.iter_rows(min_row=2):
    e = res.get(str(row[2].value or "").strip().lower())
    if not e or e["lesetiefe"] != "Volltext":
        continue
    alt = f"{row[9].value or '-'}/{row[10].value or '-'}"
    krit = ", ".join(e["kriterien"])
    vermerk = f"Volltext-Urteil (vorher Abstract: {alt}" + (", bestätigt" if e.get("abstract_urteil_bestaetigt") else ", korrigiert: " + str(e.get("korrektur", "")).strip()) + "). "
    vals = {5: "ja", 6: e["thema"], 7: e.get("gemischt_mit") or None, 8: e.get("redteam") or None, 9: e.get("evidenz") or None,
            10: e["entscheidung"], 11: e["sterne"], 12: (f"[{krit}] " if krit else "") + vermerk + e["begruendung"].strip(), 13: "Volltext"}
    for col, v in vals.items():
        if v is not None:
            row[col - 1].value = v
    n += 1
lp = wb["Leseplan"]
for row in lp.iter_rows(min_row=2):
    a = str(row[5].value or "").strip().lower()
    if a in res and not row[12].value and (ROOT / f"01_literature/reading-notes/{a}.md").exists():
        row[12].value = f"KI-Notiz (ungeprueft): 01_literature/reading-notes/{a}.md"
wb.save(X)
print(f"{n} Urteile im Blatt 'KI' auf Volltext aktualisiert, {len(skip)} Dateien uebersprungen")
for f, e in skip:
    print("  uebersprungen:", f, "|", e)
