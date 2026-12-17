"""Metadaten-Verifikation: Autoren, Jahr, DOI, Venue per arXiv-API bzw. Crossref (Titel muss passen).

Liest: 01_literature/data/sources.csv.
Schreibt: 01_literature/data/sources_verified.csv (v_*-Spalten) und 01_literature/verify.md (Log, ueberschreibt die Datei).
Nicht verifizierbare Felder bleiben leer. Kein Zotero-Zugriff.
Aufruf: python -I tools/scripts/verify_metadata.py
"""
import csv
import difflib
import json
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
UA = "thesis-research-verifier (mailto:dominic.bechtold@icloud.com)"
ATOM = "{http://www.w3.org/2005/Atom}"


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    for attempt in range(5):
        try:
            with urllib.request.urlopen(req, timeout=40) as r:
                return r.read()
        except (urllib.error.URLError, TimeoutError, ConnectionError) as ex:
            retryable = not isinstance(ex, urllib.error.HTTPError) or ex.code in (429, 500, 502, 503, 504)
            if not retryable or attempt == 4:
                raise
            time.sleep(10 * (attempt + 1))


def norm(t):
    return re.sub(r"[^a-z0-9 ]", "", t.lower().replace(":", " ")).strip()


def sim(a, b):
    na, nb = norm(a), norm(b)
    if na and nb and (na in nb or nb in na):
        return 1.0
    return difflib.SequenceMatcher(None, norm(a), norm(b)).ratio()


def arxiv_batch(ids):
    out = {}
    for i in range(0, len(ids), 20):
        chunk = ids[i : i + 20]
        url = "http://export.arxiv.org/api/query?max_results=50&id_list=" + ",".join(chunk)
        root = ET.fromstring(get(url))
        for e in root.findall(ATOM + "entry"):
            eid = e.find(ATOM + "id").text.rsplit("/abs/", 1)[-1]
            eid = re.sub(r"v\d+$", "", eid)
            title = " ".join(e.find(ATOM + "title").text.split())
            if title.lower() == "error":
                continue
            authors = [a.find(ATOM + "name").text for a in e.findall(ATOM + "author")]
            year = e.find(ATOM + "published").text[:4]
            doi = e.find("{http://arxiv.org/schemas/atom}doi")
            out[eid] = {"title": title, "authors": authors, "year": year, "doi": doi.text if doi is not None else ""}
    return out


def crossref_doi(doi):
    try:
        d = json.loads(get("https://api.crossref.org/works/" + urllib.parse.quote(doi)))["message"]
    except Exception as ex:
        return {"error": str(ex)}
    parts = (d.get("issued") or {}).get("date-parts") or [[None]]
    return {
        "title": " ".join((d.get("title") or [""])[0].split()),
        "authors": [f"{a.get('given', '')} {a.get('family', '')}".strip() for a in d.get("author", [])],
        "year": str(parts[0][0] or ""),
        "venue": " ".join((d.get("container-title") or [""])[0].split()),
        "doi": d.get("DOI", doi),
    }


def crossref_search(title):
    try:
        url = "https://api.crossref.org/works?rows=3&query.bibliographic=" + urllib.parse.quote(title)
        items = json.loads(get(url))["message"]["items"]
    except Exception as ex:
        return {"error": str(ex)}
    best = None
    for d in items:
        t = " ".join((d.get("title") or [""])[0].split())
        s = sim(title, t)
        if best is None or s > best[0]:
            parts = (d.get("issued") or {}).get("date-parts") or [[None]]
            best = (s, {
                "title": t,
                "authors": [f"{a.get('given', '')} {a.get('family', '')}".strip() for a in d.get("author", [])],
                "year": str(parts[0][0] or ""),
                "venue": " ".join((d.get("container-title") or [""])[0].split()),
                "doi": d.get("DOI", ""),
            })
    return best[1] if best and best[0] >= 0.9 else {}


def main():
    rows = list(csv.DictReader(open(ROOT / "01_literature" / "data" / "sources.csv", encoding="utf-8")))
    arx = arxiv_batch([r["arxiv"] for r in rows if r["arxiv"]])
    log = []
    out = []
    for r in rows:
        rid, rt = r["id"], r["title"]
        meta, origin = {}, ""
        if r["arxiv"] and r["arxiv"] in arx:
            meta, origin = arx[r["arxiv"]], "arXiv"
        elif r["arxiv"]:
            log.append((rid, "arXiv-ID nicht gefunden: " + r["arxiv"]))
        cr = {}
        if r["doi"]:
            cr = crossref_doi(r["doi"])
            if cr.get("error"):
                log.append((rid, "Crossref-DOI-Fehler: " + cr["error"]))
                cr = {}
        elif not r["arxiv"] and r["type"] in ("W", "unsicher"):
            cr = crossref_search(rt)
            if not cr:
                log.append((rid, "Kein Crossref-Treffer mit Titelaehnlichkeit >= 0.9"))
        if cr and not meta:
            meta, origin = cr, "Crossref"
        v_title, v_authors, v_year, v_doi, v_venue = "", "", "", "", ""
        status = "unverifiziert"
        if meta:
            s = sim(rt, meta["title"])
            v_title, v_authors, v_year = meta["title"], "; ".join(meta["authors"]), meta["year"]
            v_doi = cr.get("doi", "") or meta.get("doi", "") or r["doi"]
            v_venue = cr.get("venue", "")
            status = "ok" if s >= 0.9 else "titel-abweichung"
            if s < 0.9:
                log.append((rid, f"Titel weicht ab (sim={s:.2f}): Report='{rt}' vs {origin}='{meta['title']}'"))
            if r["year"].isdigit() and v_year and r["year"] != v_year:
                log.append((rid, f"Jahr weicht ab: Report={r['year']} vs {origin}={v_year}"))
            if r["authors"] and meta["authors"]:
                first = norm(r["authors"].split(";")[0].replace("et al.", ""))
                if first and first.split()[-1] not in norm(" ".join(meta["authors"])):
                    log.append((rid, f"Erstautor weicht ab: Report='{r['authors']}' vs {origin}='{'; '.join(meta['authors'][:3])}'"))
            if not r["authors"]:
                log.append((rid, f"Autoren im Report leer, ergaenzt aus {origin}: {'; '.join(meta['authors'][:3])}{' ...' if len(meta['authors']) > 3 else ''}"))
        elif not r["arxiv"] and not r["doi"]:
            log.append((rid, "Keine Metadaten-Quelle (kein arXiv/DOI); Autoren, Jahr, Venue per Hand pruefen"))
        out.append({**r, "v_status": status, "v_origin": origin, "v_title": v_title, "v_authors": v_authors,
                    "v_year": v_year, "v_doi": v_doi, "v_venue": v_venue})
    cols = list(out[0].keys())
    with open(ROOT / "01_literature" / "data" / "sources_verified.csv", "w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, fieldnames=cols)
        w.writeheader()
        w.writerows(out)
    with open(ROOT / "01_literature" / "verify.md", "w", encoding="utf-8") as f:
        f.write("# Verifikationslog\n\nErzeugt von tools/scripts/verify_metadata.py. Felder, die nicht verifizierbar waren, bleiben in 01_literature/data/sources_verified.csv leer.\n\n")
        n_ok = sum(1 for o in out if o["v_status"] == "ok")
        f.write(f"Status: {n_ok}/{len(out)} Eintraege per arXiv/Crossref mit passendem Titel verifiziert.\n\n")
        for rid, msg in log:
            f.write(f"- #{rid}: {msg}\n")
    print(f"{n_ok}/{len(out)} verifiziert, {len(log)} Log-Eintraege")


if __name__ == "__main__":
    sys.exit(main())
