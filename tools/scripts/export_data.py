"""Exportiert Papers (Excel) und das CVE-Inventar (Markdown) als Datendateien fuer die Accelerator-Seite.

Aufruf: python -I tools/export_data.py
Liest paper_ratings.xlsx (Blaetter Ich, KI) und methodik/03_analyse/vektordb_cves.md.
Schreibt docs/data/papers.js und docs/data/cves.js. Aendert nichts an den Quellen.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "docs" / "data"


def cell(v):
    return "" if v is None else str(v).strip()


def papers():
    import openpyxl
    wb = openpyxl.load_workbook(ROOT / "paper_ratings.xlsx", read_only=True, data_only=True)

    def sheet(name):
        rows = list(wb[name].iter_rows(values_only=True))
        return {cell(r[0]): r for r in rows[1:] if cell(r[0])}
    ich, ki = sheet("Ich"), sheet("KI")
    out = []
    for nr, r in ich.items():
        k = ki.get(nr)
        pick = lambda row: {"read": cell(row[4]), "topic": cell(row[5]), "mixed": cell(row[6]), "rt": cell(row[7]),
                            "ev": cell(row[8]), "dec": cell(row[9]), "stars": cell(row[10]), "why": cell(row[11])}
        out.append({"id": nr, "title": cell(r[1]), "ref": cell(r[2]), "note": cell(r[3]), "me": pick(r), "ai": pick(k) if k else None})
    return out


def cves():
    txt = (ROOT / "methodik" / "03_analyse" / "vektordb_cves.md").read_text(encoding="utf-8")
    group, rows = "", []
    names = {"1": "Speichersicherheit", "2": "grenzwertig", "3": "andere Kernprodukte", "4": "Integrationsschicht"}
    for line in txt.splitlines():
        m = re.match(r"^## (\d)\.", line)
        if m:
            group = names.get(m.group(1), "")
            continue
        if not group or not re.match(r"^\| (CVE|GHSA|[A-Z]{2,}-)", line):
            continue
        c = [x.strip() for x in line.strip().strip("|").split(" | ")]
        c += [""] * (9 - len(c))
        rows.append({"id": c[0], "product": c[1], "cwe": c[2], "lang": c[3], "cvss": c[4], "mech": c[5], "fix": c[6], "url": c[7], "date": c[8], "group": group})
    return rows


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    p, c = papers(), cves()
    (OUT / "papers.js").write_text("window.PAPERS=" + json.dumps(p, ensure_ascii=False) + ";\n", encoding="utf-8")
    (OUT / "cves.js").write_text("window.CVES=" + json.dumps(c, ensure_ascii=False) + ";\n", encoding="utf-8")
    print(f"{len(p)} Papers, {len(c)} CVE-Eintraege -> docs/data/")


if __name__ == "__main__":
    sys.exit(main())
