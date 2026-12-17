"""arXiv-Kandidatensuche: fuehrt Suchstrings aus einer Textdatei gegen die arXiv-API aus.

Liest: Query-Datei (eine Query pro Zeile, # = Kommentar), 01_literature/data/sources.csv (bekannte arXiv-IDs).
Schreibt: cache/candidates.json (neue Kandidaten ab 2023-06, werden zusammengefuehrt); Zotero unberuehrt.
Aufruf: python -I tools/scripts/arxiv_harvest.py <queries.txt> [Treffer_pro_Query, Standard 30]
"""
import csv
import json
import re
import sys
import time
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
A = "{http://www.w3.org/2005/Atom}"
AX = "{http://arxiv.org/schemas/atom}"


def api(params):
    url = "http://export.arxiv.org/api/query?" + urllib.parse.urlencode(params)
    for attempt in range(6):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "thesis-research-harvest"})
            return ET.fromstring(urllib.request.urlopen(req, timeout=60).read())
        except Exception:
            time.sleep(10 * (attempt + 1))
    raise RuntimeError("arXiv nicht erreichbar")


def parse(e):
    t = lambda tag, ns=A: (e.find(ns + tag).text or "").strip() if e.find(ns + tag) is not None else ""
    aid = re.sub(r"v\d+$", "", t("id").rsplit("/abs/", 1)[-1])
    return {
        "id": aid,
        "title": " ".join(t("title").split()),
        "published": t("published")[:10],
        "authors": [a.find(A + "name").text for a in e.findall(A + "author")],
        "comment": " ".join(t("comment", AX).split()),
        "journal_ref": " ".join(t("journal_ref", AX).split()),
        "summary": " ".join(t("summary").split()),
    }


def main():
    queries = [l.strip() for l in open(sys.argv[1], encoding="utf-8") if l.strip() and not l.startswith("#")]
    per = int(sys.argv[2]) if len(sys.argv) > 2 else 30
    known = {r["arxiv"] for r in csv.DictReader(open(ROOT / "01_literature" / "data" / "sources.csv", encoding="utf-8")) if r["arxiv"]}
    cand = {}
    for q in queries:
        root = api({"search_query": q, "max_results": per, "sortBy": "relevance"})
        time.sleep(4)
        for e in root.findall(A + "entry"):
            p = parse(e)
            if p["id"] in known or p["published"] < "2023-06-01":
                continue
            p.setdefault("queries", []).append(q[:40])
            if p["id"] in cand:
                cand[p["id"]]["queries"].append(q[:40])
            else:
                cand[p["id"]] = p
    out = ROOT / "cache" / "candidates.json"
    out.parent.mkdir(exist_ok=True)
    old = json.loads(out.read_text(encoding="utf-8")) if out.exists() else {}
    old.update(cand)
    out.write_text(json.dumps(old, indent=1, ensure_ascii=False), encoding="utf-8")
    print(len(cand), "neue Kandidaten in dieser Runde,", len(old), "gesamt")
    for p in sorted(cand.values(), key=lambda x: -len(x["queries"])):
        venue = "V" if (p["journal_ref"] or re.search(r"accepted|published|proceedings|conference|workshop|USENIX|NDSS|CCS|S&P|ACL|EMNLP|ICLR|NeurIPS|AAAI|ICML|IEEE|ACM", p["comment"], re.I)) else "-"
        print(f"{p['id']} {p['published'][:7]} {venue} {len(p['queries'])}x | {p['title'][:110]}")


if __name__ == "__main__":
    main()
