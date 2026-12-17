"""Dry-Run-CSV fuer die P2/P3-Primaerquellen (03_analysis/quellen_p2_p3.md, Q1-Q13).

Titel: live aus <title> der Seite (nicht aus dem Report). Wayback: nur echte Snapshots
aus der archive.org-Availability-API, sonst leer und in 01_literature/verify.md zu loggen.
Kein Zotero-Schreibzugriff.
"""
import csv, html, re, sys, urllib.request, urllib.parse, json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
txt = (ROOT / "03_analysis/quellen_p2_p3.md").read_text(encoding="utf-8")
src = re.findall(r"^- (Q\d+) (https?://\S+)(?: \((.*)\))?$", txt.split("Quellenverzeichnis")[-1], re.M)
UA = {"User-Agent": "Mozilla/5.0 thesis-research metadata check"}


def title_of(u):
    try:
        b = urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=25).read(400000).decode("utf-8", "replace")
        m = re.search(r"<title[^>]*>(.*?)</title>", b, re.S | re.I)
        t = html.unescape(re.sub(r"\s+", " ", m.group(1))).strip() if m else ""
        t = t.replace("�", "'")
        for suf in (" | Model Context Protocol", " - Model Context Protocol", " | Anthropic Privacy Center", " - Claude Platform Docs", " | Claude Help Center", " \ Anthropic"):
            if t.endswith(suf):
                t = t[: -len(suf)]
        return t
    except Exception as e:
        return ""


def wayback(u):
    try:
        r = json.load(urllib.request.urlopen("https://archive.org/wayback/available?url=" + urllib.parse.quote(u, safe=""), timeout=25))
        return (r.get("archived_snapshots", {}).get("closest") or {}).get("url", "").replace("http://", "https://")
    except Exception:
        return ""


def author(u):
    return "Model Context Protocol" if "modelcontextprotocol.io" in u else "Anthropic"


rows = []
for n, (q, u, note) in enumerate(src[:13], start=509):
    t = title_of(u)
    rows.append(dict(id=n, item_type="webpage", target_collection="01_Inbox",
                     planned_corpus_collections="ENTERPRISE_ONPREM", title=t, authors=author(u), year="2026",
                     doi="", arxiv="", venue="", url=u, tags="scr:unsicher|src:grey-t1|peer:no|ctx:p2-p3",
                     verify_status="ok (Titel live)" if t else "Titel nicht abrufbar",
                     needs_manual="" if t else "ja", notes=f"{q}; {note or ''}".strip("; "),
                     accessdate="2026-10-24", wayback=wayback(u)))
out = ROOT / "01_literature" / "data" / "dryrun_p2p3.csv"
with open(out, "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)
for r in rows:
    print(r["id"], "|", r["title"][:70] or "<LEER>", "|", "WB" if r["wayback"] else "kein-WB")
