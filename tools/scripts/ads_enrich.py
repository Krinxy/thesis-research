"""NASA-ADS-Abgleich pro arXiv-ID: Bibcode, Doctype, Venue (pub), DOI, Zitationen.

Zweck: Venue/Peer-Review der Preprints pruefen (arxiv eprint vs. article/inproceedings).
Token NUR aus Umgebungsvariable ADS_API_TOKEN (https://ui.adsabs.harvard.edu/user/settings/token).
Nur Lesen, schreibt cache/ads_enrich.csv; Zotero bleibt unberuehrt.
STATUS: ungetestet (kein Token in der Sitzung vorhanden).
Aufruf: python -I tools/scripts/ads_enrich.py [01_literature/data/dryrun_ragleak.csv]
"""
import csv, json, os, sys, urllib.parse, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
tok = os.environ.get("ADS_API_TOKEN") or sys.exit("ADS_API_TOKEN fehlt")
src = ROOT / (sys.argv[1] if len(sys.argv) > 1 else "01_literature/data/dryrun_ragleak.csv")
ids = [r["arxiv"] for r in csv.DictReader(open(src, encoding="utf-8")) if r["arxiv"]]
out = []
for i in range(0, len(ids), 40):
    chunk = ids[i : i + 40]
    q = " OR ".join(f"identifier:arXiv:{a}" for a in chunk)
    url = "https://api.adsabs.harvard.edu/v1/search/query?" + urllib.parse.urlencode(
        {"q": q, "fl": "bibcode,doctype,pub,doi,citation_count,identifier,title", "rows": 100})
    d = json.load(urllib.request.urlopen(urllib.request.Request(url, headers={"Authorization": "Bearer " + tok}), timeout=60))
    for doc in d["response"]["docs"]:
        arx = next((x.split(":", 1)[1] for x in doc.get("identifier", []) if x.startswith("arXiv:") and x.split(":", 1)[1] in chunk), "")
        out.append(dict(arxiv=arx, bibcode=doc.get("bibcode"), doctype=doc.get("doctype"), pub=doc.get("pub"),
                        doi=";".join(doc.get("doi", [])), citations=doc.get("citation_count"), ads_title=(doc.get("title") or [""])[0]))
with open(ROOT / "cache/ads_enrich.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=["arxiv", "bibcode", "doctype", "pub", "doi", "citations", "ads_title"])
    w.writeheader(); w.writerows(out)
print(f"{len(out)} von {len(ids)} arXiv-IDs in ADS gefunden -> cache/ads_enrich.csv (Titel gegen Report pruefen!)")
