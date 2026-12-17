"""Uebertraegt Entscheidungen aus Blatt 'Ich' (01_literature/paper_ratings.xlsx, Spalte J) nach Zotero:
scr:-Tag setzen und Item von 01_Inbox nach 02_Screening/<Include|Unsicher|Exclude> verschieben.
Dry-Run (schreibt 01_literature/data/dryrun_ich_zotero.csv), Zotero nur mit --apply. Aufruf: python -I tools/scripts/apply_ich_to_zotero.py [--apply]"""
import argparse, csv, json, os, re, urllib.request
from pathlib import Path
import openpyxl

ROOT = Path(__file__).resolve().parents[2]
BASE = "http://localhost:23119/api/users/0"
ap = argparse.ArgumentParser(); ap.add_argument("--apply", action="store_true"); a = ap.parse_args()
SID = urllib.request.urlopen(BASE + "/collections?limit=1").headers["Zotero-Server-ID"]
KEY = ""
if a.apply:
    f = os.environ.get("ZOTERO_LOCAL_KEY_FILE")
    KEY = os.environ.get("ZOTERO_LOCAL_KEY") or Path(f or Path.home() / ".zotero_local_key").read_text().strip()


def call(method, path, body=None):
    h = {"Zotero-API-Version": "3", "Zotero-Server-ID": SID, "Content-Type": "application/json"}
    if KEY: h["Zotero-API-Key"] = KEY
    req = urllib.request.Request(BASE + path, method=method, headers=h, data=json.dumps(body).encode() if body is not None else None)
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.loads(r.read() or b"null"), r.headers


def pages(path):
    out, start = [], 0
    while True:
        p, h = call("GET", f"{path}{'&' if '?' in path else '?'}limit=100&start={start}")
        out += p; start += 100
        if start >= int(h.get("Total-Results", "0")): return out


cols = pages("/collections")
by_key = {c["key"]: c for c in cols}
def path_of(c): return (path_of(by_key[c["data"]["parentCollection"]]) + "/" if c["data"].get("parentCollection") else "") + c["data"]["name"]
cpath = {path_of(c): c["key"] for c in cols}
R = "BA_RAG_MCP_Security/"
inbox, target = cpath[R + "01_Inbox"], {d: cpath[R + "02_Screening/" + d.capitalize()] for d in ("include", "exclude", "unsicher")}

items = [i for i in pages("/items") if i["data"]["itemType"] not in ("attachment", "note")]
def aid(i):
    d = i["data"]; m = re.search(r"(\d{4}\.\d{4,5})", " ".join(str(d.get(k, "")) for k in ("url", "extra", "archiveID", "DOI")))
    return m.group(1) if m else None
byid = {}
for i in items:
    if aid(i): byid.setdefault(aid(i), []).append(i)

ws = openpyxl.load_workbook(ROOT / "01_literature" / "01_literature/paper_ratings.xlsx")["Ich"]
rows, batch = [], []
for r in range(2, ws.max_row + 1):
    dec, ax = ws.cell(r, 10).value, str(ws.cell(r, 3).value or "").strip()
    if dec not in target: continue
    hit = byid.get(ax, [])
    row = dict(nr=ws.cell(r, 1).value, arxiv=ax, decision=dec, status="", key="", alt_tags="", alt_coll="")
    if len(hit) != 1:
        row["status"] = "nicht gefunden" if not hit else f"{len(hit)} Treffer (mehrdeutig)"
    else:
        d = hit[0]["data"]; row["key"] = hit[0]["key"]
        tags = [t["tag"] for t in d.get("tags", [])]
        newtags = [t for t in tags if not t.startswith("scr:")] + [f"scr:{dec}"]
        colls = [c for c in d.get("collections", []) if c != inbox] + [target[dec]]
        row.update(alt_tags="|".join(t for t in tags if t.startswith("scr:")), alt_coll="Inbox" if inbox in d.get("collections", []) else "anders")
        row["status"] = "aendern" if (set(newtags) != set(tags) or set(colls) != set(d.get("collections", []))) else "schon aktuell"
        if row["status"] == "aendern":
            batch.append({"key": hit[0]["key"], "version": d["version"], "tags": [{"tag": t} for t in newtags], "collections": colls})
    rows.append(row)
out = ROOT / "01_literature" / "data" / "dryrun_ich_zotero.csv"
with open(out, "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)
print(len(rows), "Ich-Zeilen,", len(batch), "Items werden geaendert ->", out.name)
for s in sorted({r["status"] for r in rows}): print(" ", s, sum(r["status"] == s for r in rows))
if a.apply:
    for i in range(0, len(batch), 50):
        res, _ = call("POST", "/items", batch[i:i + 50]); print("ok", len(res.get("successful", {})), "failed", res.get("failed"))
