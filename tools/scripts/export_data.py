"""Exportiert Papers (Excel) und das CVE-Inventar (Markdown) als Datendateien fuer die Accelerator-Seite.

Aufruf: python -I tools/scripts/export_data.py [--cves-only]
--cves-only schreibt nur cves.js (kein openpyxl noetig). Die CVE-Tabellen werden pro Abschnitt nach den Spaltenkoepfen gelesen.
Liest 01_literature/paper_ratings.xlsx (Blaetter Ich, KI) und 03_analysis/vektordb_cves.md.
Schreibt 05_milestones/data/papers.js und 05_milestones/data/cves.js. Aendert nichts an den Quellen.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "05_milestones" / "data"


def cell(v):
    return "" if v is None else str(v).strip()


def papers():
    import openpyxl
    wb = openpyxl.load_workbook(ROOT / "01_literature" / "paper_ratings.xlsx", read_only=True, data_only=True)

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


# Header keyword (lower case) -> output field; tables differ per section, so columns are mapped by header name.
FIELDS = (("id", "id"), ("produkt", "product"), ("cwe", "cwe"), ("sprache", "lang"), ("cvss", "cvss"),
          ("mechanismus", "mech"), ("befund", "mech"), ("fix", "fix"), ("url", "url"), ("schluessel", "url"), ("zugriff", "date"))


def split_row(line):
    return [x.strip() for x in line.strip().strip("|").split(" | ")]


def header_fields(line):
    """Output field per column of a table header; None for unknown columns."""
    out = []
    for h in split_row(line):
        h = h.lower()
        out.append(next((f for key, f in FIELDS if key in h), None))
    return out


def cves():
    txt = (ROOT / "03_analysis" / "vektordb_cves.md").read_text(encoding="utf-8")
    group, fields, rows = "", [], []
    names = {"1": "Speichersicherheit", "2": "grenzwertig", "3": "andere Kernprodukte", "4": "Integrationsschicht"}
    for line in txt.splitlines():
        m = re.match(r"^## (\d)\.", line)
        if m:
            group, fields = names.get(m.group(1), ""), []
            continue
        if group and line.startswith("| ID |"):
            fields = header_fields(line)
            continue
        if not group or not re.match(r"^\| (CVE|GHSA|[A-Z]{2,}-)", line):
            continue
        c = split_row(line)
        if len(c) != len(fields):
            raise ValueError(f"{len(c)} cells but {len(fields)} header columns in section {group}: {c[0]}")
        row = {f: "" for f in ("id", "product", "cwe", "lang", "cvss", "mech", "fix", "url", "date")}
        row.update({f: v for f, v in zip(fields, c) if f})
        row["group"] = group
        rows.append(row)
    return rows


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    cves_only = "--cves-only" in sys.argv[1:]
    p, c = ([] if cves_only else papers()), cves()
    if not cves_only:
        (OUT / "papers.js").write_text("window.PAPERS=" + json.dumps(p, ensure_ascii=False) + ";\n", encoding="utf-8")
    (OUT / "cves.js").write_text("window.CVES=" + json.dumps(c, ensure_ascii=False) + ";\n", encoding="utf-8")
    print(f"{'(Papers uebersprungen)' if cves_only else str(len(p)) + ' Papers'}, {len(c)} CVE-Eintraege -> 05_milestones/data/")


if __name__ == "__main__":
    sys.exit(main())
