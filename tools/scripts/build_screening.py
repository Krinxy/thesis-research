"""Baut in 01_literature/paper_ratings.xlsx die Blaetter 'Ich' und 'KI' (gleiches Layout, gleiche Zeilen) fuers Screening.

Zeilen: Bewertung (neue Paper), PASTA-Runden, TM-Erweiterung und Reverse Engineering (01_literature/data/dryrun_tm_ext.csv, 01_literature/data/dryrun_re.csv, falls vorhanden),
Anbieter-Quellen (P2/P3), Altkorpus. Spalten fuer das, was beim Lesen festgehalten wird: gelesen,
Thema, Mischung, Red Team (was genau), Evidenz, Entscheidung, Sterne, Begruendung.
Handeingaben bleiben beim Neubau erhalten (Zuordnung ueber arXiv/DOI bzw. Titel). Backup nach cache/.
Zusaetzlich: schlichte Ueberschriften auf allen Blaettern.
Aufruf: python -X utf8 -I tools/scripts/build_screening.py
"""
import csv, re, shutil
from datetime import date
from pathlib import Path
from openpyxl import load_workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.worksheet.datavalidation import DataValidation

ROOT = Path(__file__).resolve().parents[2]
X = ROOT / "01_literature" / "01_literature/paper_ratings.xlsx"
shutil.copy(X, ROOT / f"cache/paper_ratings.backup_{date.today()}_review.xlsx")
wb = load_workbook(X)
EIN = ["gelesen", "Thema", "gemischt mit", "Red Team: was genau", "Evidenz", "Entscheidung", "Sterne", "Begründung"]
HEAD_ICH = ["Nr", "Titel", "arXiv / DOI", "Anmerkung"]  # Anmerkung = Herkunft/Notiz, keine Eingabe noetig


def key(ident, titel):
    return (ident or "").strip().lower() or re.sub(r"\W+", "", (titel or "").lower())


old = {"Ich": {}, "KI": {}}
for name in ("Ich", "KI"):
    if name in wb.sheetnames:
        for r in wb[name].iter_rows(min_row=2, values_only=True):
            if r[1]:
                old[name][key(r[2], r[1])] = r[4:12] + (r[12] if len(r) > 12 else None,)
        del wb[name]
for name in ("Screening", "Screening-Kriterien"):
    if name in wb.sheetnames:
        del wb[name]


def rd(f):
    p = ROOT / "01_literature" / "data" / f
    return list(csv.DictReader(open(p, encoding="utf-8"))) if p.exists() else []


rows = []
for r in wb["Bewertung"].iter_rows(min_row=2, values_only=True):
    if r[0]:
        rows.append((r[2], r[5] or "", "neu, Gruppe " + (r[1] or "")))
for r in rd("dryrun.csv"):
    if int(r["id"]) > 340:
        rows.append((r["title"], r["arxiv"] or r["doi"], "PASTA-Runde"))
for r in rd("dryrun_tm_ext.csv"):
    rows.append((r["title"], r["arxiv"] or r["doi"], "TM-Erweiterung"))
for r in rd("dryrun_re.csv"):
    rows.append((r["title"], r["arxiv"] or r["doi"], "Reverse Engineering"))
for r in rd("dryrun_p2p3.csv"):
    rows.append((r["title"], r["url"], "Anbieter-Doku"))
for r in wb["Korpus (bestehend)"].iter_rows(min_row=2, values_only=True):
    if r[0]:
        rows.append((r[1], r[4] or r[5] or "", "Altkorpus " + (r[3] or "")))

# Doppelte (gleiche arXiv-ID/DOI bzw. gleicher Titel) nur einmal aufnehmen, Herkunft zusammenfuehren
_seen, _dedup = {}, []
for titel, ident, herkunft in rows:
    k = key(ident, titel)
    if k in _seen:
        j = _seen[k]
        _dedup[j] = (_dedup[j][0], _dedup[j][1], _dedup[j][2] + "; auch " + herkunft)
    else:
        _seen[k] = len(_dedup)
        _dedup.append((titel, ident, herkunft))
rows = _dedup

grey = PatternFill("solid", fgColor="E7E6E6")


def make(name, extra_last):
    ws = wb.create_sheet(name, 0 if name == "Ich" else 1)
    ws.append(HEAD_ICH + EIN[:] + extra_last)
    for i, (titel, ident, herkunft) in enumerate(rows):
        prev = old[name].get(key(ident, titel), (None,) * 9)
        ws.append([i + 1, titel, ident, herkunft] + list(prev[: len(EIN)]) + ([prev[8]] if extra_last else []))
    last = len(rows) + 1
    for c in ws[1]:
        c.font = Font(bold=True); c.fill = grey
        c.alignment = Alignment(wrap_text=True, vertical="center")
    for col, w in zip("ABCDEFGHIJKLM", [5, 58, 20, 22, 10, 16, 16, 30, 12, 14, 8, 50, 12]):
        ws.column_dimensions[col].width = w
    for row in ws.iter_rows(min_row=2):
        row[1].alignment = Alignment(wrap_text=True, vertical="top")
        row[11].alignment = Alignment(wrap_text=True, vertical="top")
    for rng, f in (("E", '"ja,nur Abstract,nein"'), ("F", '"RAG,MCP,Agent,Threat Modeling,Sonstiges"'),
                   ("I", '"konzept,poc,empirisch,vn"'), ("J", '"include,unsicher,exclude"')):
        dv = DataValidation(type="list", formula1=f, allow_blank=True)
        ws.add_data_validation(dv); dv.add(f"{rng}2:{rng}{last}")
    dr = DataValidation(type="whole", operator="between", formula1="1", formula2="5", allow_blank=True)
    ws.add_data_validation(dr); dr.add(f"K2:K{last}")
    ws.freeze_panes = "C2"; ws.auto_filter.ref = f"A1:{'M' if extra_last else 'L'}{last}"
    return ws


make("Ich", [])
make("KI", ["Lesetiefe"])  # M: Titel / Abstract / Volltext / Lesenotiz
dv = DataValidation(type="list", formula1='"Titel,Kontext,Abstract,Volltext,Lesenotiz"', allow_blank=True)
wb["KI"].add_data_validation(dv); dv.add(f"M2:M{len(rows) + 1}")

k = wb["Kriterien"]
if not any(c.value == "Screening" for c in k["A"]):
    k.append([])
    for a, b in [("Screening", "Blatt 'Ich': ich trage ein, was ich gelesen habe. Blatt 'KI': Einschätzung des Modells, gleiche Zeilen, mit Begründung. Erst wenn alle Quellen drin sind."),
                 ("Thema", "RAG, MCP, Agent oder Threat Modeling; bei Mischung in 'gemischt mit' die zweite Seite eintragen."),
                 ("Red Team", "Was genau wird angegriffen oder gebaut (z. B. Backdoor, Prompt Injection, Tool Poisoning, Datenabfluss, Supply Chain, Gateway/Parser)."),
                 ("Evidenz", "konzept, poc, empirisch, vn (Vorher/Nachher einer Gegenmaßnahme)."),
                 ("Entscheidung", "include, unsicher oder exclude, Sterne 1-5, kurz begründen. Zotero-Tag scr: wird später aus 'Ich' übernommen.")]:
        k.append([a, b])

FIX = {"Naehe": "Nähe", "Gegenstueck": "Gegenstück", "Vorgaenger": "Vorgänger", "Uebertragung": "Übertragung", "Ueberblick": "Überblick"}
for ws in wb:
    for c in ws[1]:
        if c.value and ws.title not in ("Ich", "KI"):
            c.font = Font(bold=True); c.fill = grey
    if ws.title in ("Bewertung", "Leseplan"):
        for row in ws.iter_rows():
            for c in row:
                if isinstance(c.value, str) and not c.value.startswith("="):
                    v = c.value
                    for a, b in FIX.items():
                        v = v.replace(a, b)
                    c.value = v
    if ws.title == "Leseplan":
        for row in ws.iter_rows(min_row=2):
            for c in row:
                c.fill = PatternFill(fill_type=None)
wb.save(X)
print(f"{len(rows)} Zeilen in 'Ich' und 'KI'; uebernommen: Ich {len(old['Ich'])}, KI {len(old['KI'])}")
