"""Export the Zotero snapshot (and optional tool repo list) for the Milestones Literature page.

Reads   01_literature/data/zotero_library.json   (written by zotero_export.py; Zotero is never touched)
        03_analysis/tool_repos_2026-12-17.json    (optional; skipped when missing)
        01_literature/data/dryrun_grey_*.csv      (optional dry-run candidates, not in Zotero; see --candidates)
Writes  05_milestones/data/library.js             (window.LIBRARY=[...]; window.LIBRARY_META={...})

Run: python -I tools/scripts/export_library.py [--zotero FILE] [--repos FILE] [--candidates CSV ...] [--out FILE]
Only fields that exist in the source are exported. Nothing is invented.
"""
import argparse
import csv
import datetime
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
ZOTERO = ROOT / "01_literature" / "data" / "zotero_library.json"
REPOS = ROOT / "03_analysis" / "tool_repos_2026-12-17.json"
CANDIDATES_GLOB = "dryrun_grey_*.csv"
CAND_STATUS = "Candidate (dry run, not in Zotero)"
OUT = ROOT / "05_milestones" / "data" / "library.js"

PAPER_TYPES = {"preprint", "conferencePaper", "journalArticle"}
GREY_TYPES = {"webpage", "report", "document"}
KIND_PAPERS, KIND_GH, KIND_GREY, KIND_OTHER = "Papers", "GitHub & tools", "Grey literature", "Other"
GITHUB_URL = re.compile(r"^https?://(www\.)?github\.com/", re.I)
ARXIV_URL = re.compile(r"arxiv\.org/(?:abs|pdf)/([^\s?#]+?)(?:\.pdf)?(?:v\d+)?$", re.I)
ARXIV_ID = re.compile(r"^arXiv:\s*(\S+)$", re.I)


def clean(value):
    """Strings only; the long dash (U+2014) is replaced because the page forbids it."""
    if isinstance(value, str):
        return value.replace("\u2014", "-").strip()
    return value


def kind_of(item_type, url):
    """Source kind. Paper item types win; then a github.com URL; then grey types."""
    if item_type in PAPER_TYPES:
        return KIND_PAPERS
    if GITHUB_URL.match(url or ""):
        return KIND_GH
    if item_type in GREY_TYPES:
        return KIND_GREY
    return KIND_OTHER


def creator_name(c):
    if c.get("name"):
        return clean(c["name"])
    return clean(" ".join(x for x in (c.get("firstName"), c.get("lastName")) if x))


def parse_extra(text):
    """Zotero 'extra' is 'key: value' per line. Returns [[key, value], ...]; lines without a key keep key ''."""
    out = []
    for line in (text or "").splitlines():
        line = clean(line)
        if not line:
            continue
        k, sep, v = line.partition(":")
        if sep and re.fullmatch(r"[A-Za-z_ -]{1,30}", k):
            out.append([k.strip(), v.strip()])
        else:
            out.append(["", line])
    return out


def arxiv_of(item, extra):
    m = ARXIV_ID.match(item.get("archiveID") or "")
    if m:
        return m.group(1)
    m = ARXIV_URL.search(item.get("url") or "")
    if m:
        return m.group(1)
    for k, v in extra:
        if k.lower() == "arxiv":
            return v
    return ""


def year_of(date):
    m = re.search(r"(1[89]\d\d|20\d\d)", date or "")
    return int(m.group(1)) if m else None


def zotero_record(item, collections):
    extra = parse_extra(item.get("extra"))
    url = clean(item.get("url") or "")
    rec = {
        "id": item["key"],
        "title": clean(item.get("title") or ""),
        "creators": [n for n in (creator_name(c) for c in item.get("creators", [])) if n],
        "year": year_of(item.get("date")),
        "date": clean(item.get("date") or ""),
        "type": item.get("itemType", ""),
        "kind": kind_of(item.get("itemType"), url),
        "doi": clean(item.get("DOI") or ""),
        "url": url,
        "arxiv": arxiv_of(item, extra),
        "venue": clean(item.get("publicationTitle") or item.get("proceedingsTitle") or item.get("publisher") or ""),
        "tags": sorted(clean(t["tag"]) for t in item.get("tags", []) if t.get("tag")),
        "collections": [collections.get(k, k) for k in item.get("collections", [])],
        "added": item.get("dateAdded", ""),
        "modified": item.get("dateModified", ""),
        "extra": extra,
    }
    if item.get("abstractNote"):
        rec["abstract"] = clean(item["abstractNote"])
    return rec


REPO_FIELDS = ("description", "summary", "license", "language", "stars", "stars_checked", "created", "last_commit", "archived",
               "relevance", "use_in_thesis", "risk_note", "recommendation", "huggingface", "status", "source", "checked",
               "verified_by_author")


def repo_record(r):
    """One tool repository from the research agent's file. 'repo' keeps its fields as delivered."""
    url = clean(r.get("url") or "")
    name = clean(r.get("name") or url)
    return {
        "id": "repo:" + re.sub(r"[^a-z0-9]+", "-", str(r.get("id") or (r.get("owner", "") + "/" + name)).lower()).strip("-"),
        "title": name,
        "creators": [clean(r["owner"])] if r.get("owner") else [],
        "year": None, "date": "", "type": "repository", "kind": KIND_GH,
        "doi": "", "url": url, "arxiv": "", "venue": "GitHub",
        "tags": [], "collections": [], "added": "", "modified": "", "extra": [],
        "repo": {k: clean(r[k]) for k in REPO_FIELDS if r.get(k) not in (None, "")},
        "llm_reading": True,
    }


def load_repos(path):
    if not path.exists():
        return []
    data = json.loads(path.read_text(encoding="utf-8"))
    rows = data.get("repos", data.get("items", [])) if isinstance(data, dict) else data
    recs = [repo_record(r) for r in rows if isinstance(r, dict) and (r.get("name") or r.get("url"))]
    seen = {}
    for rec in recs:  # ids must be unique: the page keys decisions by id
        seen[rec["id"]] = seen.get(rec["id"], 0) + 1
        if seen[rec["id"]] > 1:
            rec["id"] += "-" + str(seen[rec["id"]])
    return recs


def norm_url(url):
    """Comparable URL: no scheme, 'www.', fragment or trailing slash; lower case."""
    u = re.sub(r"^https?://(www\.)?", "", (url or "").strip().lower()).split("#")[0]
    return u.rstrip("/")


def norm_title(title):
    return re.sub(r"[^a-z0-9]+", " ", (title or "").lower()).strip()


def candidate_record(row, source):
    """One dry-run CSV row in the shape of a library item. Nothing is verified beyond what the CSV states."""
    notes = clean(row.get("notes") or "")
    rel = re.search(r"\brel=(\d)", notes)
    layers = re.search(r"layers\(proposed\)=([^;]*)", notes)
    tier = re.search(r"\btier (t\d)\b", notes)
    date = clean(row.get("year") or "")
    return {
        "id": "cand:" + source.stem + ":" + clean(row.get("id") or ""),
        "title": clean(row.get("title") or ""),
        "creators": [n for n in (clean(a) for a in (row.get("authors") or "").split(";")) if n],
        "year": year_of(date), "date": date,
        "type": clean(row.get("item_type") or "webpage"), "kind": KIND_GREY,
        "doi": clean(row.get("doi") or ""), "url": clean(row.get("url") or ""), "arxiv": clean(row.get("arxiv") or ""),
        "venue": clean(row.get("venue") or ""),
        "tags": sorted(t for t in (clean(x) for x in (row.get("tags") or "").split("|")) if t),
        "collections": [], "added": "", "modified": "", "extra": [],
        "candidate": True, "status": CAND_STATUS,
        "tier": tier.group(1) if tier else "",
        "relevance": int(rel.group(1)) if rel else None,
        "layers": [x.strip() for x in layers.group(1).split(",") if x.strip()] if layers else [],
        "notes": notes,
        "needs_manual": clean(row.get("needs_manual") or ""),
        "verify_status": clean(row.get("verify_status") or ""),
        "csv_source": source.name,
    }


def load_candidates(paths, known):
    """Candidates from the CSVs, minus rows whose URL or title is already in 'known' (library items) or repeated. Returns (records, skipped)."""
    urls = {norm_url(r["url"]) for r in known if r.get("url")}
    titles = {norm_title(r["title"]) for r in known if r.get("title")}
    out, skipped = [], 0
    for path in paths:
        with open(path, encoding="utf-8", newline="") as f:
            for row in csv.DictReader(f):
                rec = candidate_record(row, path)
                u, t = norm_url(rec["url"]), norm_title(rec["title"])
                if (u and u in urls) or (t and t in titles):
                    skipped += 1
                    continue
                urls.add(u)
                titles.add(t)
                out.append(rec)
    return out, skipped


def build(zotero_path, repos_path, candidate_paths=()):
    data = json.loads(zotero_path.read_text(encoding="utf-8"))
    recs = [zotero_record(i, data.get("collections", {})) for i in data["items"]]
    repos = load_repos(repos_path)
    cands, dup_skipped = load_candidates(candidate_paths, recs + repos)
    meta = {
        "source": zotero_path.relative_to(ROOT).as_posix() if zotero_path.is_relative_to(ROOT) else zotero_path.name,
        "zotero_items": len(recs),
        "repo_items": len(repos),
        "repo_source": (repos_path.relative_to(ROOT).as_posix() if repos_path.is_relative_to(ROOT) else repos_path.name) if repos else "",
        "candidate_items": len(cands),
        "candidate_duplicates_skipped": dup_skipped,
        "candidate_sources": [p.name for p in candidate_paths],
        "latest_change": max((r["modified"] for r in recs), default=""),
        "generated": datetime.date.today().isoformat(),
    }
    return recs + repos + cands, meta


def write(items, meta, out):
    out.parent.mkdir(parents=True, exist_ok=True)
    text = "window.LIBRARY=" + json.dumps(items, ensure_ascii=False) + ";\nwindow.LIBRARY_META=" + json.dumps(meta, ensure_ascii=False) + ";\n"
    out.write_text(text, encoding="utf-8")


def main(argv):
    ap = argparse.ArgumentParser()
    ap.add_argument("--zotero", type=pathlib.Path, default=ZOTERO)
    ap.add_argument("--repos", type=pathlib.Path, default=REPOS)
    ap.add_argument("--candidates", type=pathlib.Path, action="append", metavar="CSV",
                    help="dry-run CSV of candidates not yet in Zotero; repeatable (default: every 01_literature/data/dryrun_grey_*.csv)")
    ap.add_argument("--out", type=pathlib.Path, default=OUT)
    a = ap.parse_args(argv)
    cands = a.candidates if a.candidates is not None else sorted(ZOTERO.parent.glob(CANDIDATES_GLOB))
    items, meta = build(a.zotero, a.repos, cands)
    write(items, meta, a.out)
    kinds = {}
    for r in items:
        kinds[r["kind"]] = kinds.get(r["kind"], 0) + 1
    print(f"{len(items)} items ({meta['zotero_items']} Zotero, {meta['repo_items']} repos, {meta['candidate_items']} candidates, {meta['candidate_duplicates_skipped']} candidate duplicates skipped) {kinds} -> {a.out}")


if __name__ == "__main__":
    main(sys.argv[1:])
