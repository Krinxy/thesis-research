"""Exportiert Zotero (lokale API) nach 01_literature/data/zotero_library.json und 01_literature/data/zotero_extras.csv
(Items, die nicht in 01_literature/data/dryrun.csv stehen). Nur Lesen, kein Key noetig."""
import csv, json, re, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
API = "http://localhost:23119/api/users/0/"


def fetch(path):
    out, s = [], 0
    while True:
        d = json.load(urllib.request.urlopen(f"{API}{path}{'&' if '?' in path else '?'}limit=100&start={s}"))
        if not d:
            return out
        out += d
        s += 100


def norm(t):
    return re.sub(r"[^a-z0-9]", "", (t or "").lower())


def arx(x):
    return set(re.findall(r"\d{4}\.\d{4,5}", x.get("extra", "") + x.get("url", "") + x.get("archiveID", "")))


items = fetch("items/top?format=json")
cols = {c["key"]: c["data"]["name"] for c in fetch("collections?format=json")}
(ROOT / "01_literature" / "data" / "zotero_library.json").write_text(json.dumps(
    {"collections": cols, "items": [i["data"] for i in items]}, ensure_ascii=False, indent=1), encoding="utf-8")

rows = list(csv.DictReader(open(ROOT / "01_literature" / "data" / "dryrun.csv", encoding="utf-8")))
D = {r["doi"].lower() for r in rows if r["doi"]}
A = {re.sub(r"v\d+$", "", r["arxiv"].replace("arXiv:", "")) for r in rows if r["arxiv"]}
T = {norm(r["title"]) for r in rows}
extras = [i["data"] for i in items
          if not ((i["data"].get("DOI") or "").lower() in D and i["data"].get("DOI"))
          and not (arx(i["data"]) & A) and norm(i["data"].get("title")) not in T]
with open(ROOT / "01_literature" / "data" / "zotero_extras.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.writer(f)
    w.writerow(["key", "itemType", "title", "creators", "date", "DOI", "url", "publication", "collections", "tags", "extra"])
    for x in extras:
        cr = "; ".join((c.get("name") or f"{c.get('firstName','')} {c.get('lastName','')}").strip() for c in x.get("creators", []))
        pub = x.get("publicationTitle") or x.get("proceedingsTitle") or x.get("publisher") or ""
        w.writerow([x["key"], x["itemType"], x.get("title", ""), cr, x.get("date", ""), x.get("DOI", ""), x.get("url", ""),
                    pub, "; ".join(cols.get(c, c) for c in x.get("collections", [])),
                    "|".join(t["tag"] for t in x.get("tags", [])), x.get("extra", "").replace("\n", " / ")])
print(len(items), "items,", len(extras), "extras")
