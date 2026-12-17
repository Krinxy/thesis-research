"""Legt Dry-Run-Zeilen in Zotero (lokale API) in BA_RAG_MCP_Security/01_Inbox an.

Liest: 01_literature/data/<--csv> (Standard dryrun.csv), 01_literature/data/tag_vorschlag.csv (layer:), Zotero (Duplikatpruefung per DOI, arXiv-ID, Titel).
Schreibt: nur mit --apply nach Zotero (Key aus ZOTERO_LOCAL_KEY bzw. ZOTERO_LOCAL_KEY_FILE); sonst Dry-Run.
Aufruf: python -I tools/scripts/zotero_push.py [--csv dryrun_p2p3.csv] [--ids 1-5|all] [--apply]
"""
import argparse
import csv
import json
import os
import re
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
BASE = "http://localhost:23119/api/users/0"
TREE = {
    "00_Methodik": {},
    "01_Inbox": {},
    "02_Screening": {"Include": {}, "Exclude": {}, "Unsicher": {}},
    "03_Korpus": {"FOUNDATIONS": {}, "THREATS": {}, "MITIGATIONS": {}, "ENTERPRISE_ONPREM": {}},
}
ROOT_NAME = "BA_RAG_MCP_Security"


def key():
    k = os.environ.get("ZOTERO_LOCAL_KEY")
    f = os.environ.get("ZOTERO_LOCAL_KEY_FILE")
    if not k and f:
        k = Path(f).read_text().strip()
    if not k and (Path.home() / ".zotero_local_key").exists():
        k = (Path.home() / ".zotero_local_key").read_text().strip()
    if not k:
        sys.exit("ZOTERO_LOCAL_KEY oder ZOTERO_LOCAL_KEY_FILE fehlt (POST /api/local/authorize liefert einen Key)")
    return k


def call(method, path, body=None):
    h = {"Zotero-API-Version": "3", "Zotero-API-Key": KEY, "Zotero-Server-ID": SERVER_ID, "Content-Type": "application/json"}
    req = urllib.request.Request(BASE + path, method=method, headers=h, data=json.dumps(body).encode() if body is not None else None)
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.loads(r.read() or b"null"), r.headers


def all_pages(path):
    out, start = [], 0
    while True:
        sep = "&" if "?" in path else "?"
        page, hdr = call("GET", f"{path}{sep}limit=100&start={start}")
        out += page
        start += 100
        if start >= int(hdr.get("Total-Results", "0")):
            return out


def ensure_collections(apply):
    existing = {(c["data"]["name"], c["data"].get("parentCollection") or None): c["key"] for c in all_pages("/collections")}
    keys = {}

    def make(name, parent, path):
        k = existing.get((name, parent))
        if not k and apply:
            res, _ = call("POST", "/collections", [{"name": name, "parentCollection": parent or False}])
            k = res["successful"]["0"]["key"]
        keys[path] = k or f"<neu:{path}>"
        return k

    root = make(ROOT_NAME, None, ROOT_NAME)
    for n1, sub1 in TREE.items():
        k1 = make(n1, root, f"{ROOT_NAME}/{n1}")
        for n2, sub2 in sub1.items():
            make(n2, k1, f"{ROOT_NAME}/{n1}/{n2}")
    return keys


def creators(authors, itype_g):
    out = []
    for a in [x.strip() for x in authors.split(";") if x.strip()]:
        if "et al" in a:
            continue
        parts = a.split()
        if itype_g and len(parts) > 1 and ";" not in authors:
            out.append({"creatorType": "author", "name": a})
        elif len(parts) == 1:
            out.append({"creatorType": "author", "lastName": a, "firstName": ""})
        else:
            i = len(parts) - 1
            while i > 1 and parts[i - 1].lower() in ("van", "von", "de", "der", "den", "di", "da", "del", "la", "le", "bin", "milani"):
                i -= 1
            out.append({"creatorType": "author", "firstName": " ".join(parts[:i]), "lastName": " ".join(parts[i:])})
    return out


def extra_tags(r):
    """layer: aus tag_vorschlag.csv, pasta: aus 'PASTA 4,6' in den Notizen."""
    out = []
    p = ROOT / "01_literature" / "data" / "tag_vorschlag.csv"
    if p.exists():
        for x in csv.DictReader(open(p, encoding="utf-8")):
            if x["quelle"] == "dryrun" and x["title"] == r["title"] and x["layer_vorschlag"]:
                out.append(x["layer_vorschlag"])
    m = re.search(r"PASTA ([\d,]+)", r["notes"])
    if m:
        out += [f"pasta:{n}" for n in m.group(1).split(",") if n]
    return out


def build_item(r, collection_key):
    t = r["item_type"]
    item = {"itemType": t, "title": r["title"], "creators": creators(r["authors"], t == "webpage"), "collections": [collection_key],
            "tags": [{"tag": x} for x in r["tags"].split("|") if x] + [{"tag": x} for x in extra_tags(r)]}
    if r["year"]:
        item["date"] = r["year"]
    if r["url"]:
        item["url"] = r["url"]
    if r["doi"] and t in ("conferencePaper", "journalArticle", "preprint", "book"):
        item["DOI"] = r["doi"]
    if t == "preprint" and r["arxiv"]:
        item["repository"] = "arXiv"
        item["archiveID"] = "arXiv:" + r["arxiv"]
    if t in ("conferencePaper", "journalArticle") and r["venue"]:
        item["proceedingsTitle" if t == "conferencePaper" else "publicationTitle"] = r["venue"]
    if t == "book" and r["venue"]:
        item["publisher"] = r["venue"]
    if t == "webpage":
        item["accessDate"] = r.get("accessdate") or "2026-10-13"
    extra = [f"report_id: {r['id']}", f"verify: {r['verify_status']}"]
    if r["arxiv"] and t != "preprint":
        extra.append(f"arXiv: {r['arxiv']}")
    if r.get("wayback"):
        extra.append("Wayback: " + r["wayback"])
    if r["notes"]:
        extra.append("note: " + r["notes"])
    item["extra"] = "\n".join(extra)
    return item


def norm(s):
    return re.sub(r"[^a-z0-9]", "", s.lower())


def main():
    global KEY, SERVER_ID
    ap = argparse.ArgumentParser()
    ap.add_argument("--ids", default="1-5", help="z.B. 1-5 oder 1,3,7-9 oder all")
    ap.add_argument("--csv", default="dryrun.csv", help="Quelle, z.B. dryrun_ragleak.csv")
    ap.add_argument("--apply", action="store_true", help="ohne Flag nur Dry-Run")
    a = ap.parse_args()
    KEY = key()
    SERVER_ID = urllib.request.urlopen("http://localhost:23119/api/users/0/collections?limit=1").headers["Zotero-Server-ID"]
    rows = list(csv.DictReader(open(ROOT / "01_literature" / "data" / a.csv, encoding="utf-8")))
    if a.ids != "all":
        want = set()
        for p in a.ids.split(","):
            lo, _, hi = p.partition("-")
            want |= set(range(int(lo), int(hi or lo) + 1))
        rows = [r for r in rows if int(r["id"]) in want]
    keys = ensure_collections(a.apply)
    inbox = keys[f"{ROOT_NAME}/01_Inbox"]
    present = all_pages("/items/top")
    seen_doi = {norm(i["data"].get("DOI", "")) for i in present if i["data"].get("DOI")}
    seen_title = {norm(i["data"].get("title", "")) for i in present}
    seen_arx = {norm(i["data"].get("archiveID", "")) for i in present if i["data"].get("archiveID")}
    todo, skipped = [], []
    for r in rows:
        dup = (r["doi"] and norm(r["doi"]) in seen_doi) or (r["arxiv"] and norm("arXiv:" + r["arxiv"]) in seen_arx) or norm(r["title"]) in seen_title
        (skipped if dup else todo).append(r)
    print(f"{'APPLY' if a.apply else 'DRY-RUN'}: {len(todo)} neu, {len(skipped)} Duplikate uebersprungen, Ziel 01_Inbox")
    for r in skipped:
        print("  Duplikat:", r["id"], r["title"][:70])
    items = [build_item(r, inbox) for r in todo]
    if not a.apply:
        for i in items[:5]:
            print(json.dumps(i, ensure_ascii=False)[:400])
        return
    for i in range(0, len(items), 50):
        res, _ = call("POST", "/items", items[i : i + 50])
        print("  angelegt:", len(res.get("successful", {})), "fehlgeschlagen:", res.get("failed", {}))


if __name__ == "__main__":
    main()
