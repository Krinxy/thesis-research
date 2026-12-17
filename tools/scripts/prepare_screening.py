"""Bereitet das KI-Screening vor: holt Abstracts und schreibt Pakete (Chunks) fuer die Subagents.

Liest: Blatt 'Ich' und 'KI' aus 01_literature/paper_ratings.xlsx (Kopie, Excel darf offen sein), cache/candidates.json,
       01_literature/reading-notes/*.md (vorhandene Lesenotizen), arXiv-API fuer fehlende Abstracts.
Schreibt: cache/abstracts.json (Abstract-Cache), cache/screening_ki/in_XX.json (je Paket Zeilen ohne KI-Entscheidung).
Nichts in Excel oder Zotero. Aufruf: python -X utf8 -I tools/scripts/prepare_screening.py [Paketgroesse, Standard 30]
"""
import difflib
import json
import re
import shutil
import sys
import tempfile
import time
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from arxiv_harvest import A, api, parse  # noqa: E402
from openpyxl import load_workbook  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
SIZE = int(sys.argv[1]) if len(sys.argv) > 1 else 30
OUT = ROOT / "cache" / "screening_ki"
OUT.mkdir(parents=True, exist_ok=True)


def key(ident, titel):  # identisch zu tools/scripts/build_screening.py
    return (ident or "").strip().lower() or re.sub(r"\W+", "", (titel or "").lower())


tmp = Path(tempfile.mkdtemp()) / "x.xlsx"
shutil.copy(ROOT / "01_literature" / "01_literature/paper_ratings.xlsx", tmp)
wb = load_workbook(tmp, read_only=True)
done = {key(r[2], r[1]) for r in wb["KI"].iter_rows(min_row=2, values_only=True) if r[1] and len(r) > 9 and r[9]}
rows = [r for r in wb["Ich"].iter_rows(min_row=2, values_only=True) if r[1]]

ab_path = ROOT / "cache" / "abstracts.json"
ab = json.load(open(ab_path, encoding="utf-8")) if ab_path.exists() else {}
cand = json.load(open(ROOT / "cache" / "candidates.json", encoding="utf-8"))
for i, c in cand.items():
    ab.setdefault(i, {"title": c["title"], "summary": c["summary"]})
ARX = re.compile(r"^\d{4}\.\d{4,5}$")
need = sorted({str(r[2]).strip() for r in rows if r[2] and ARX.match(str(r[2]).strip()) and str(r[2]).strip() not in ab})
print(f"{len(rows)} Zeilen, {len(done)} schon von der KI entschieden, {len(need)} Abstracts fehlen")
for i in range(0, len(need), 40):
    chunk = need[i:i + 40]
    feed = api({"id_list": ",".join(chunk), "max_results": len(chunk)})
    for e in feed.findall(A + "entry"):
        p = parse(e)
        ab[p["id"]] = {"title": p["title"], "summary": p["summary"]}
    time.sleep(4)

def openalex(doi):
    try:
        req = urllib.request.Request("https://api.openalex.org/works/doi:" + doi, headers={"User-Agent": "thesis-research-screening"})
        w = json.load(urllib.request.urlopen(req, timeout=30))
        inv = w.get("abstract_inverted_index") or {}
        words = sorted(((pos, wd) for wd, ps in inv.items() for pos in ps))
        return {"title": w.get("title") or "", "summary": " ".join(wd for _, wd in words)}
    except Exception:
        return None


for r in rows:
    d = str(r[2] or "").strip()
    if d.startswith("10.") and d.lower() not in ab:
        got = openalex(d)
        ab[d.lower()] = got or {"title": "", "summary": ""}
        time.sleep(0.3)
json.dump(ab, open(ab_path, "w", encoding="utf-8"))
ctx = {}
qp = (ROOT / "03_analysis" / "quellen_p2_p3.md").read_text(encoding="utf-8").splitlines()
norm = lambda t: re.sub(r"\W+", "", (t or "").lower())

notes = {f.stem for f in (ROOT / "01_literature" / "reading-notes").glob("2*.md")}
todo = []
for r in rows:
    k = key(r[2], r[1])
    if k in done:
        continue
    ident = str(r[2] or "").strip()
    a = ab.get(ident) or ab.get(ident.lower()) or {}
    match = round(difflib.SequenceMatcher(None, norm(r[1]), norm(a.get("title", ""))).ratio(), 2) if a.get("summary") else None
    abw = match is not None and match < 0.8  # Abstract gehoert evtl. zu einem anderen Paper: nicht weitergeben
    if abw:
        a = {}
    kontext = [ln[:300] for ln in qp if ident.startswith("http") and ident in ln][:3]
    todo.append({"key": k, "nr": r[0], "titel": r[1], "ident": ident, "herkunft": r[3],
                 "abstract": a.get("summary", ""), "quelle_titel": a.get("title", ""), "titel_match": match,
                 "kontext": kontext, "titel_abweichung": abw,
                 "lesenotiz": f"01_literature/reading-notes/{ident}.md" if ident in notes else "",
                 "lesetiefe": "Lesenotiz" if ident in notes else "Abstract" if a.get("summary") else "Kontext" if kontext else "Titel"})
for f in OUT.glob("in_*.json"):
    f.unlink()
for n in range(0, len(todo), SIZE):
    json.dump(todo[n:n + SIZE], open(OUT / f"in_{n // SIZE + 1:02d}.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
tiefe = {t: sum(1 for x in todo if x["lesetiefe"] == t) for t in ("Lesenotiz", "Abstract", "Kontext", "Titel")}
bad = [x["titel"][:60] for x in todo if x["titel_match"] is not None and x["titel_match"] < 0.8]
print("Titel-Abweichung (match < 0.8):", len(bad)); [print("  ", b) for b in bad[:15]]
print(f"{len(todo)} Zeilen in {-(-len(todo) // SIZE)} Paketen (cache/screening_ki/), Lesetiefe: {tiefe}")
