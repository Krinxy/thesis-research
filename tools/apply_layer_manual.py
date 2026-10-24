"""Manuelle layer:-Zuordnung der 132 vom Skript nicht erkannten Items (Titel gesichtet 24.10.2026). Dry-Run ohne --apply."""
import argparse
import json
import os
import urllib.request
from pathlib import Path

BASE = "http://localhost:23119/api/users/0"
M = {  # layer -> Keys
    "rag": "JGZEH895 ALU2Z6K4 3HAATRNH 9LYKU456 96NF4III W3JZK8XE EIBVIPNY PTWD955E CDNKMAAW WLQQJZKF 3CEFEYWJ ZPCEMS49 3HP3Z8HY NW6U2RVR W4TQL7LK GJFIG8Z3 H3QFML8C 4MX7GZ3C",
    "llm": "MXPHJ5VS 568YPKR4 TTBSLY7E F3QCPBW5 35UU7XLY A3W49DGX RVTBLIZL AN88VMDG BD84JVM2 4JQWAZCJ",
    "mcp": "F7YGQDL6 U4JY45FZ YUBFKBB2 NHI9RJ5W IZLDKH93 UFZA5ST7",
    "querschnitt": "53NRVE68",
    "hw": "Z55EW2Q8 BXL2SVGY C5LLZXE7 7T496UUA UUPHK78L UJPITCIY 84EUTNKY AMX4Y8NY I3B4J42P TVWAFKHB",
    "allg-it": "IRUHKZDK XAZPL2XU FBQ37IGN PUVQSZFC CQ6NDTAD MBR38DTD 3RPVLRN2 QUH4ZDGB F96XKWNI TQ5EE9CH 3F93P2D8 WVBH78RM NIYAVPJV H8VYBCAX A6Q8DNW6 IRI4XUXX K5BYCHWA PQMKDN92 JYW7GAED UKX6GGEI 7Z325LWN M2TYFCP7 XTDGLW8V VF36IAHI 9ISXDVX9 YAMV4BUS IBCDR9DU 3KGXTKIN ME7UY87T BPJYFTS7 6UYWYNKW C2MH8CDS GRBT75CA 7UFC8ZYX T9QLNMAX 8AP3HYS5 DIWT4GJW KC28C6F3 4END9CEI TGGTC5TL V58FDZ65 FFPXCWQ4 8PTL35IW 5QLE62TL MVPQE3PL INL6BMNN 7HHMFPZ9 5C4RDACT GMEX8ZDD I8C4BWQS F6YZA2W5 E5FBDMQF SSF69CEB QA96QPV3 KQ3H38UX F6TKNJ4C FNU9DPHP KZYHD97D FTEPWYRL NLWNBC3T GSIV59MP DNZ8WREV YA8U3XEM 2KRVLWHF H8YEM7WI PQCHQSEZ YMCQJL3W 5JZQLT5H 3MXJ7BMN FD5XZ2TB PA2IL3C5 8G2DBY7V 8REZRREN HJD3W6JK 2GWXCARV PTSEHZ3Q W7ZQQQFG X22FG4BE LPGRNU7A 9WMLRDYS SJQ2FZ72",
}
# Randthemen ausserhalb von RAG/MCP/Agent: eigenes Tag, damit sie filterbar sind (Stopp-Regel)
RAND = set("IRUHKZDK XAZPL2XU FBQ37IGN PUVQSZFC CQ6NDTAD MBR38DTD 7UFC8ZYX T9QLNMAX 8AP3HYS5 KC28C6F3 4END9CEI FFPXCWQ4 8PTL35IW 5QLE62TL INL6BMNN 7HHMFPZ9 5C4RDACT GMEX8ZDD I8C4BWQS F6YZA2W5 E5FBDMQF SSF69CEB QA96QPV3 KQ3H38UX F6TKNJ4C FNU9DPHP KZYHD97D V58FDZ65 9WMLRDYS LPGRNU7A UUPHK78L UJPITCIY 84EUTNKY AMX4Y8NY I3B4J42P TVWAFKHB 3KGXTKIN ME7UY87T SJQ2FZ72 BPJYFTS7 GRBT75CA DIWT4GJW 6UYWYNKW C2MH8CDS M2TYFCP7 9ISXDVX9".split())
ap = argparse.ArgumentParser()
ap.add_argument("--apply", action="store_true")
a = ap.parse_args()
KEY = (Path.home() / ".zotero_local_key").read_text().strip()
SID = urllib.request.urlopen(BASE + "/collections?limit=1").headers["Zotero-Server-ID"]


def call(method, path, body=None):
    h = {"Zotero-API-Version": "3", "Zotero-API-Key": KEY, "Zotero-Server-ID": SID, "Content-Type": "application/json"}
    req = urllib.request.Request(BASE + path, method=method, headers=h, data=json.dumps(body).encode() if body is not None else None)
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.loads(r.read() or b"null")


batch = []
for layer, keys in M.items():
    for k in keys.split():
        item = call("GET", f"/items/{k}")
        have = {t["tag"] for t in item["data"].get("tags", [])}
        new = [t for t in [f"layer:{layer}"] + (["scope:rand"] if k in RAND else []) if t not in have]
        if new:
            batch.append({"key": k, "version": item["data"]["version"], "tags": item["data"].get("tags", []) + [{"tag": t} for t in new]})
print(len(batch), "Items")
if a.apply:
    for i in range(0, len(batch), 50):
        r = call("POST", "/items", batch[i:i + 50])
        print("ok", len(r.get("successful", {})), "failed", r.get("failed"))
