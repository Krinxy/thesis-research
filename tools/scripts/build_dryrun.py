"""Baut den Dry-Run fuer den Zotero-Import (Itemtyp, Tags, geplante Korpus-Collection).

Liest: 01_literature/data/sources_verified.csv.
Schreibt: 01_literature/data/dryrun.csv (alle Quellen mit Ziel 01_Inbox, scr:unsicher); kein Zotero-Zugriff.
Aufruf: python -I tools/scripts/build_dryrun.py
"""
import csv
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]

ITEM_TYPES = {
    "1": "conferencePaper", "2": "conferencePaper", "3": "journalArticle", "21": "conferencePaper",
    "22": "conferencePaper", "25": "conferencePaper", "28": "conferencePaper", "42": "bookSection",
    "43": "conferencePaper", "44": "conferencePaper", "45": "journalArticle", "47": "document",
}
CORPUS = {"FND": "FOUNDATIONS", "THR": "THREATS", "MIT": "MITIGATIONS", "ENT": "ENTERPRISE_ONPREM"}


def ev_tag(raw):
    if "V/N" in raw and "unklar" not in raw:
        return "ev:vn"
    if raw.startswith("E") or "/E" in raw:
        return "ev:empirisch"
    if raw.startswith("PoC"):
        return "ev:poc"
    return "ev:konzept"


def main():
    rows = list(csv.DictReader(open(ROOT / "01_literature" / "data" / "sources_verified.csv", encoding="utf-8")))
    out = []
    for r in rows:
        t = r["type"]
        item_type = ITEM_TYPES.get(r["id"]) or {"P": "preprint", "G": "webpage"}.get(t, "document")
        src = {"W": "src:white", "P": "src:preprint", "G": "src:grey"}.get(t, "")
        peer = {"W": "peer:yes", "P": "peer:no", "G": "peer:no"}.get(t, "")
        tags = ["scr:unsicher", ev_tag(r["evidence"])]
        tags += [x for x in (src, peer) if x]
        planned = [CORPUS[k] for k in CORPUS if k in r["category"]]
        use_v = r["v_status"] in ("ok", "titel-abweichung")
        out.append({
            "id": r["id"],
            "item_type": item_type,
            "target_collection": "01_Inbox",
            "planned_corpus_collections": ";".join(planned),
            "title": r["v_title"] if (r["v_status"] == "ok" or not r["title"]) else r["title"],
            "authors": r["v_authors"] if use_v else r["authors"],
            "year": r["v_year"] if use_v else (r["year"] if r["year"].isdigit() else ""),
            "doi": r["v_doi"] or r["doi"],
            "arxiv": r["arxiv"],
            "venue": r["v_venue"],
            "url": r["url"],
            "tags": "|".join(tags),
            "verify_status": r["v_status"],
            "needs_manual": "ja" if r["v_status"] != "ok" else "",
            "notes": r["notes"],
        })
    with open(ROOT / "01_literature" / "data" / "dryrun.csv", "w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(out[0].keys()))
        w.writeheader()
        w.writerows(out)
    print(len(out), "Zeilen,", sum(1 for o in out if o["needs_manual"]), "mit manueller Pruefung")


if __name__ == "__main__":
    sys.exit(main())
