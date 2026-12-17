"""Fuegt 01_literature/paper_ratings.xlsx das Blatt 'Leseplan' hinzu (Lese-Batches = Tagesabschnitte).

Sterne bleiben in 'Bewertung' / 'Korpus (bestehend)' (eine Quelle der Wahrheit); der Leseplan
zieht sie per Formel. Vorhandene Eingaben werden nie ueberschrieben; Backup nach cache/.
Aufruf: python -I tools/scripts/build_leseplan.py [Batchgroesse, Standard 6]
"""
import shutil, sys
from datetime import date
from pathlib import Path
from openpyxl import load_workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.worksheet.datavalidation import DataValidation

ROOT = Path(__file__).resolve().parents[2]
X = ROOT / "01_literature" / "01_literature/paper_ratings.xlsx"
N = int(sys.argv[1]) if len(sys.argv) > 1 else 6
shutil.copy(X, ROOT / f"cache/paper_ratings.backup_{date.today()}_leseplan.xlsx")
wb = load_workbook(X)
old = {}
if "Leseplan" in wb.sheetnames:  # Handeingaben (Status/Datum/Notiz) per Quelle+Nr retten
    for r in wb["Leseplan"].iter_rows(min_row=2, values_only=True):
        if r[0]:
            old[(r[3], r[4])] = r[10:13]
    del wb["Leseplan"]
rank = lambda s: 0 if s.startswith(("Seed", "direkter")) else 1 if s.startswith("hoch") else 2 if s.startswith("mittel-hoch") else 3 if s.startswith("mittel") else 4
b = wb["Bewertung"]
neu = [dict(src="Bewertung", nr=r[0], titel=r[2], gruppe=r[1], naehe=r[9] or "", arx=r[5] or "", coll=r[6] or "", pasta=r[7] or "", pdf=r[15] or "")
       for r in b.iter_rows(min_row=2, values_only=True) if r[0]]
neu.sort(key=lambda d: (rank(d["naehe"]), d["gruppe"], d["nr"]))
k = wb["Korpus (bestehend)"]
alt = [dict(src="Korpus", nr=r[0], titel=r[1], gruppe=r[3] or "", naehe="Altkorpus", arx=r[4] or "", coll="", pasta="",
            pdf=f"https://arxiv.org/pdf/{r[4]}" if r[4] else "") for r in k.iter_rows(min_row=2, values_only=True) if r[0]]
alt.sort(key=lambda d: (d["gruppe"], int(d["nr"])))
rows = neu + alt
ws = wb.create_sheet("Leseplan", 0)
head = ["Batch", "Pos", "Titel", "Quelle", "Nr", "arXiv", "PDF", "Gruppe/Kategorie", "Naehe zu RAGLeak", "Sterne (Schnitt)",
        "Lesestatus", "Gelesen am", "Notiz / Kernaussage / Zitat-Seite"]
ws.append(head)
for i, d in enumerate(rows):
    r = i + 2
    sh, col = ("Bewertung", "N") if d["src"] == "Bewertung" else ("Korpus (bestehend)", "I")
    star = f"=IFERROR(INDEX('{sh}'!{col}:{col},MATCH(E{r},'{sh}'!A:A,0)),\"\")"
    prev = old.get((d["src"], d["nr"]), (None, None, None))
    ws.append([f"Batch {i // N + 1:02d}", i % N + 1, d["titel"], d["src"], d["nr"], d["arx"], d["pdf"], d["gruppe"], d["naehe"], star,
               prev[0] or "offen", prev[1], prev[2]])
for c in ws[1]:
    c.font = Font(bold=True, color="FFFFFF"); c.fill = PatternFill("solid", fgColor="305496")
widths = [10, 5, 70, 11, 6, 12, 34, 28, 22, 10, 12, 12, 50]
for i, w in enumerate(widths):
    ws.column_dimensions[chr(65 + i)].width = w
for row in ws.iter_rows(min_row=2):
    row[2].alignment = Alignment(wrap_text=True, vertical="top")
    if row[6].value:
        row[6].hyperlink = row[6].value; row[6].font = Font(color="0563C1", underline="single")
    if row[1].value == 1:  # Batch-Trenner
        for c in row:
            c.fill = PatternFill("solid", fgColor="DDEBF7")
dv = DataValidation(type="list", formula1='"offen,Abstract,Conclusion,fertig,verworfen"', allow_blank=True)
ws.add_data_validation(dv); dv.add(f"K2:K{len(rows) + 1}")
ws.freeze_panes = "D2"; ws.auto_filter.ref = f"A1:M{len(rows) + 1}"
wb.save(X)
print(f"Leseplan: {len(neu)} neue + {len(alt)} Altkorpus = {len(rows)} Zeilen, {-(-len(rows) // N)} Batches a {N}; {len(old)} Handeingaben uebernommen")
