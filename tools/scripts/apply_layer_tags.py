"""Fuegt layer:-Tags aus 01_literature/data/tag_vorschlag.csv zu bestehenden Zotero-Items hinzu (bestehende Tags bleiben). Dry-Run ohne --apply."""
import argparse
import csv
import json
import os
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
BASE = "http://localhost:23119/api/users/0"
ap = argparse.ArgumentParser()
ap.add_argument("--apply", action="store_true")
ap.add_argument("--limit", type=int, default=0)
a = ap.parse_args()
KEY = Path(os.environ.get("ZOTERO_LOCAL_KEY_FILE", Path.home() / ".zotero_local_key")).read_text().strip()
SID = urllib.request.urlopen(BASE + "/collections?limit=1").headers["Zotero-Server-ID"]


def call(method, path, body=None):
    h = {"Zotero-API-Version": "3", "Zotero-API-Key": KEY, "Zotero-Server-ID": SID, "Content-Type": "application/json"}
    req = urllib.request.Request(BASE + path, method=method, headers=h, data=json.dumps(body).encode() if body is not None else None)
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.loads(r.read() or b"null")


plan = {r["id_oder_key"]: r for r in csv.DictReader(open(ROOT / "01_literature" / "data" / "tag_vorschlag.csv", encoding="utf-8")) if r["quelle"] == "zotero" and r["layer_vorschlag"]}
batch = []
for k, r in plan.items():
    item = call("GET", f"/items/{k}")
    have = {t["tag"] for t in item["data"].get("tags", [])}
    new = [r["layer_vorschlag"]] + (["layer-pruefen"] if r["status"] == "pruefen" else [])
    new = [t for t in new if t not in have]
    if new:
        batch.append({"key": k, "version": item["data"]["version"], "tags": item["data"].get("tags", []) + [{"tag": t} for t in new]})
    if a.limit and len(batch) >= a.limit:
        break
print(len(batch), "Items bekommen neue Tags")
if a.apply:
    for i in range(0, len(batch), 50):
        res = call("POST", "/items", batch[i:i + 50])
        print("ok", len(res.get("successful", {})), "failed", res.get("failed"))
