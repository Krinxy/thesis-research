"""Pilot-Suche: misst den Recall der Suchstrings (Strang D/E/F) gegen die bekannten Quellen.

Liest: 01_literature/data/sources.csv (arXiv-IDs); fragt die arXiv-API ab.
Schreibt: cache/pilot_search.json (Query, Gesamttreffer, Recall, Hits/Misses); Zotero unberuehrt.
Aufruf: python -I tools/scripts/pilot_search.py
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
CACHE = ROOT / "cache"
ATOM = "{http://www.w3.org/2005/Atom}"
MAX = 400

B1 = ['"Model Context Protocol"', '"retrieval-augmented generation"', '"retrieval augmented generation"', "RAG", '"tool poisoning"',
      '"LLM agents"', '"agentic"', '"tool-integrated"', '"function calling"']
B2 = ["security", "threat", "attack", "vulnerability", "privacy", '"prompt injection"', "leakage", "poisoning", "authorization"]
B3 = ['"threat model"', '"threat modeling"', '"threat modelling"', '"reference architecture"', "enterprise"]
B3_EXT = B3 + ['"multi-tenant"', '"tenant isolation"', '"access control"', "mitigation", "defense", "benchmark"]

MCP_T = ['"Model Context Protocol"', '"tool poisoning"', '"MCP server"', '"MCP servers"']
RAG_T = ['"retrieval-augmented generation"', '"retrieval augmented generation"', "RAG"]
LLM_T = ['"large language model"', '"large language models"', "LLM", "LLMs", '"agentic"']
SEC = B2 + ['"access control"', '"tenant"', '"multi-tenant"', '"threat model"', '"threat modeling"', '"threat modelling"', '"confused deputy"', '"embedding inversion"', '"jamming"']
TM = ['"threat model"', '"threat modeling"', '"threat modelling"', '"risk analysis"', "STRIDE", "LINDDUN"]

STRINGS = {
    "D_Strang_MCP": (MCP_T, SEC, None),
    "E_Strang_RAG": (RAG_T, SEC, None),
    "F_Strang_Threatmodeling": (LLM_T, TM, None),
    "A_mit_Block3_restriktiv": (B1, B2, B3),
    "B_ohne_Block3": (B1, B2, None),
    "C_Block3_erweitert": (B1, B2, B3_EXT),
}


def build(b1, b2, b3):
    def grp(terms):
        return "(" + " OR ".join("all:" + t if t.startswith('"') else "all:" + t for t in terms) + ")"

    parts = [grp(b1), grp(b2)] + ([grp(b3)] if b3 else [])
    return " AND ".join(parts)


def api(params):
    url = "http://export.arxiv.org/api/query?" + urllib.parse.urlencode(params)
    for attempt in range(6):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "thesis-research-pilot"})
            return ET.fromstring(urllib.request.urlopen(req, timeout=60).read())
        except Exception:
            time.sleep(10 * (attempt + 1))
    raise RuntimeError("arXiv nicht erreichbar")


def total(query):
    root = api({"search_query": query, "max_results": 1})
    time.sleep(4)
    return int(root.find("{http://a9.com/-/spec/opensearch/1.1/}totalResults").text)


def matches(query, ids):
    out = set()
    for i in range(0, len(ids), 40):
        chunk = ids[i : i + 40]
        root = api({"search_query": query, "id_list": ",".join(chunk), "max_results": 100})
        time.sleep(4)
        for e in root.findall(ATOM + "entry"):
            out.add(re.sub(r"v\d+$", "", e.find(ATOM + "id").text.rsplit("/abs/", 1)[-1]))
    return out


def main():
    rows = list(csv.DictReader(open(ROOT / "01_literature" / "data" / "sources.csv", encoding="utf-8")))
    known = {r["arxiv"]: r["id"] for r in rows if r["arxiv"]}
    CACHE.mkdir(exist_ok=True)
    result = {}
    for name, (b1, b2, b3) in STRINGS.items():
        q = build(b1, b2, b3)
        found = matches(q, list(known))
        hit = sorted({known[i] for i in found}, key=int)
        miss = sorted({v for k, v in known.items() if k not in found}, key=int)
        n = total(q)
        result[name] = {"query": q, "arxiv_total_results": n, "known_total": len(known), "recall": len(hit) / len(known), "hits": hit, "misses": miss}
        print(f"{name}: arXiv gesamt {n} Treffer, Recall bekannter Quellen {len(hit)}/{len(known)}; verfehlt: {miss}")
    union = set()
    for k in ("D_Strang_MCP", "E_Strang_RAG", "F_Strang_Threatmodeling"):
        union |= set(result[k]["hits"])
    tot = sum(result[k]["arxiv_total_results"] for k in ("D_Strang_MCP", "E_Strang_RAG", "F_Strang_Threatmodeling"))
    miss = sorted({v for v in known.values()} - union, key=int)
    result["UNION_D_E_F"] = {"recall": len(union) / len(known), "hits": sorted(union, key=int), "misses": miss, "arxiv_total_results_sum": tot}
    print(f"UNION D+E+F: Recall {len(union)}/{len(known)}, Summe Treffer {tot}; verfehlt: {miss}")
    (CACHE / "pilot_search.json").write_text(json.dumps(result, indent=1), encoding="utf-8")


if __name__ == "__main__":
    sys.exit(main())
