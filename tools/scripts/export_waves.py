"""Export the literature waves (collect and read phases) to 05_milestones/data/waves.js (read-only on the repo).

Model: C = screened-in candidates not yet read, R = papers read in full (reading notes). A collect wave refills C,
a read wave moves items from C to R. See 02_method/literature_waves.md. Waves are listed by hand in WAVE_SPECS
(dates and file references); counts are computed from the files. Run: python -I tools/scripts/export_waves.py
"""
import csv
import json
import re
import sys
from datetime import date
from pathlib import Path

DATA = "01_literature/data"
DEFAULT_RULES = {
    "collectBelow": 30,   # proposal: start a collection wave below this many priority unread candidates
    "minStars": 4,        # proposal: "priority" = AI abstract stars at or above this
    "gapTrigger": 3,      # proposal: or when this many gap candidates have no candidate left in C
    "yieldBelowPct": 10,  # proposal: saturation, share of new screened-in items per collection wave
    "quietWaves": 2,      # proposal: ... in this many collection waves in a row, with no new category
    "readBatch": 6,       # batch size of the reading plan (00_project/STATUS.md, 2026-11-01)
    "status": "proposals, not derived from data; the owner can tune them",
}

# Hand-curated reconstruction. rows = (csv in 01_literature/data, first id, last id; None = all rows).
WAVE_SPECS = [
    {"id": "W1", "label": "Wave 1: source report and research phases 1 to 10", "phase": "collect",
     "start": "2026-10-07", "end": "2026-10-13", "rows": [("dryrun.csv", 1, 340)],
     "source": ["archive/report_phase1.md", "01_literature/data/sources.csv", "01_literature/data/dryrun.csv",
                "03_analysis/research_phase2.md", "03_analysis/literature_gaps.md"],
     "note": "Manual collection in ten numbered phases (sources.csv column notes), verified against arXiv API and Crossref. "
             "Start date 2026-10-07 is the date of the phase 1 report, which is only a placeholder (archive/report_phase1.md). "
             "Phases 2 to 10 were committed on 2026-10-13. Phase 1 has 28 sources with an empty notes column: to check."},
    {"id": "W2", "label": "Wave 2: PASTA source rounds 1 to 6 (incl. snowballing)", "phase": "collect",
     "start": "2026-10-22", "end": "2026-10-22", "rows": [("dryrun.csv", 341, 440)],
     "source": ["01_literature/data/dryrun.csv", "00_project/STATUS.md"],
     "note": "Six rounds on one day, from the original commit subjects (git history, 16 + 20 + 9 + 18 + 11 + 22 = 96 sources); "
             "round 5 is named snowballing. 96 equals the dryrun.csv rows above id 340. STATUS.md says 83 PASTA rows came "
             "from a laptop and were not yet synced on 2026-11-01: the relation to these 96 is to check."},
    {"id": "W3", "label": "Wave 3: RAGLeak neighbourhood, PASTA search strings, vendor primary sources", "phase": "collect",
     "start": "2026-10-24", "end": "2026-10-24", "rows": [("dryrun_ragleak.csv", None, None), ("dryrun_p2p3.csv", None, None)],
     "source": ["01_literature/search/suchlog_pasta_llm.md", "01_literature/data/dryrun_ragleak.csv",
                "01_literature/data/dryrun_p2p3.csv", "03_analysis/quellen_p2_p3.md", "00_project/STATUS.md"],
     "note": "43 RAGLeak-neighbourhood candidates plus 25 scout candidates from 32 arXiv search strings (68 rows), and 13 vendor "
             "primary sources (P2/P3, web). The P2/P3 dry-run CSV was built on 2026-11-01, the research itself is dated 2026-10-24: to check."},
    {"id": "W4", "label": "Wave 4: threat-modeling extension and reverse engineering scouts", "phase": "collect",
     "start": "2026-11-01", "end": "2026-11-01", "rows": [("dryrun_tm_ext.csv", None, None), ("dryrun_re.csv", None, None)],
     "source": ["01_literature/search/suchlog_threatmodeling_ext.md", "01_literature/search/suchlog_reverse_engineering.md",
                "01_literature/data/dryrun_tm_ext.csv", "01_literature/data/dryrun_re.csv"],
     "note": "Two arXiv scout rounds (25 + 25 candidates after deduplication against the library). Both logs are dated 2026-11-01."},
    {"id": "R1", "label": "Reading phase 1: AI screening and 36 full-text reading notes", "phase": "read",
     "start": "2026-11-01", "end": "2026-11-04", "reads": True,
     "source": ["01_literature/reading-notes", "00_project/STATUS.md", "03_analysis/luecken_aus_volltext.md",
                "01_literature/paper_ratings.xlsx", "01_literature/screening/screening_ablauf.md"],
     "note": "All sheet rows got an abstract-level AI verdict, then reading notes were written by AI agents: 6 in batch 01 and "
             "30 in the full-text round (STATUS.md, 2026-11-01). All notes are AI readings, unverified by the author. The owner marked "
             "some rows as read in sheet Ich (see current.rOwner); the commit of 2026-11-04 'read more papers' only changed the xlsx. "
             "Order against wave 4 within 2026-11-01: to check. End date 2026-11-04 is only the last xlsx edit: to check."},
    {"id": "W5", "label": "Wave 5: red-protocol related sources", "phase": "collect",
     "start": "2026-11-26", "end": "2026-11-26", "rows": [("dryrun_redprotocol.csv", None, None)], "pending": True,
     "source": ["01_literature/data/dryrun_redprotocol.csv", "01_literature/data/README.md"],
     "note": "Five sources (on-prem RAG blueprint, embedding leakage, hubness, inversion, prompt-injection defence). Date from the original "
             "commit 'paper-orchestra, dryruns': to check. Not in the screening sheet, so counted as pending."},
    {"id": "W6", "label": "Wave 6: targeted note on AI-assisted versus manual pentesting", "phase": "collect",
     "start": "2026-12-09", "end": "2026-12-09", "ids": ("02_method/pentest_manuell_vs_ki.md", r"\[Q(\d+)\]"),
     "source": ["02_method/pentest_manuell_vs_ki.md", "03_analysis/vektordb_cves.md"],
     "note": "Question-driven research for one method note: it cites source ids Q1 to Q39 (opened on 2026-12-09 per the file header). "
             "Several ids can share one source, so this is an upper bound for distinct sources: to check. The sources are not in a dry-run "
             "CSV or the screening sheet. The CVE inventory of the same day is data, not literature, and is not counted."},
    {"id": "W7", "label": "Wave 7: grey literature round", "phase": "collect",
     "start": "2026-12-17", "end": "2026-12-17", "rows": [("dryrun_grey_2026-12-17.csv", None, None)], "pending": True,
     "source": ["01_literature/search/suchlog_grey_2026-12-17.md", "01_literature/data/dryrun_grey_2026-12-17.csv",
                "03_analysis/research_sources_2026-12-17.md", "03_analysis/tool_repos_2026-12-17.md",
                "03_analysis/tool_repos_2026-12-17.json"],
     "note": "40 candidates (standards, government, vendor research, advisories, talks); dry run only, not pushed, not screened. The same day: "
             "three owner-supplied sources read (research_sources_2026-12-17.md) and three tool repositories vetted "
             "(tool_repos_2026-12-17.md); these 6 are not counted here. The column L1 to L9 in the log is the layer model, not the gap list L1 to L17. "
             "What triggered this wave (new source type 'grey', not the backlog): to check with the owner."},
]


def _load_papers(root):
    text = (root / "05_milestones/data/papers.js").read_text(encoding="utf-8")
    return json.loads(text[text.index("=") + 1:].strip().rstrip(";"))


def _norm(v):
    return (v or "").strip().lower()


def _title_key(title):
    return "t:" + " ".join(re.findall(r"[a-z0-9]+", (title or "").lower()))


def _row_keys(row):
    keys = [k for k in (_norm(row.get(f)) for f in ("arxiv", "doi", "url")) if k]
    return keys + ([_title_key(row["title"])] if row.get("title") else [])


def _read_rows(root, name, lo, hi):
    path = root / DATA / name
    with open(path, encoding="utf-8", newline="") as f:
        rows = list(csv.DictReader(f))
    if lo is None:
        return rows
    return [r for r in rows if lo <= int(r["id"]) <= hi]


def _note_ids(root):
    d = root / "01_literature/reading-notes"
    return sorted(p.stem for p in d.glob("*.md") if re.fullmatch(r"\d{4}\.\d{4,5}", p.stem))


def _stars(paper):
    s = str(paper.get("ai", {}).get("stars", ""))
    return int(s) if s.isdigit() else 0


def _gap_candidates(root):
    f = root / "03_analysis/luecken_aus_volltext.md"
    if not f.exists():
        return 0
    return len(set(re.findall(r"^\| (L\d+) \|", f.read_text(encoding="utf-8"), re.M)))


class Ledger:
    """Walks the waves in order and keeps the running stocks."""

    def __init__(self, root, papers):
        self.root = root
        self.by_key = {}
        for p in papers:
            for k in (_norm(p["ref"]), _title_key(p["title"])):
                if k and k != "t:":
                    self.by_key.setdefault(k, p)
        self.claimed = set()
        self.notes = set(_note_ids(root))
        self.cum_in = self.cum_read = self.cum_read_in = self.pending = 0

    def collect(self, spec):
        rows, ids = [], 0
        for name, lo, hi in spec.get("rows", []):
            rows += _read_rows(self.root, name, lo, hi)
        if "ids" in spec:
            f, pat = spec["ids"]
            ids = len(set(re.findall(pat, (self.root / f).read_text(encoding="utf-8"))))
        screened_in = in_sheet = 0
        for r in rows:
            p = self._claim(r)
            if p:
                in_sheet += 1
                screened_in += p["ai"]["dec"] == "include"
        return len(rows) + ids, in_sheet, screened_in

    def _claim(self, row):
        for k in _row_keys(row):
            p = self.by_key.get(k)
            if p and id(p) not in self.claimed:
                self.claimed.add(id(p))
                return p
        return None

    def read(self):
        inc = sum(1 for n in self.notes if self.by_key.get(n, {}).get("ai", {}).get("dec") == "include")
        return len(self.notes), inc

    def wave(self, spec):
        collected = in_sheet = screened_in = read = read_in = 0
        if spec.get("reads"):
            read, read_in = self.read()
        else:
            collected, in_sheet, screened_in = self.collect(spec)
        self.cum_in += screened_in
        self.cum_read += read
        self.cum_read_in += read_in
        self.pending += collected if spec.get("pending") else 0
        out = {k: spec[k] for k in ("id", "label", "phase", "start", "end")}
        out.update(collected=collected, inSheet=in_sheet, screenedIn=screened_in, read=read,
                   yieldPct=round(100 * screened_in / in_sheet, 1) if in_sheet else None,
                   C=self.cum_in - self.cum_read_in, R=self.cum_read, pending=self.pending,
                   source=spec["source"], note=spec["note"])
        return out


def _current(root, papers, waves, rules):
    notes = set(_note_ids(root))
    unread = [p for p in papers if p["ai"]["dec"] == "include" and _norm(p["ref"]) not in notes]
    c_pri = sum(1 for p in unread if _stars(p) >= rules["minStars"])
    gaps = _gap_candidates(root)
    phase = "collect" if c_pri < rules["collectBelow"] else "read"
    trigger = ("Start the next collection wave when the priority backlog (unread included papers with AI stars %d or more) falls "
               "below %d (now %d), or when the gap review finds %d or more of the %d gap candidates without a candidate left in "
               "the backlog (not checked yet: to check), or when a source type or layer has no sources at all."
               % (rules["minStars"], rules["collectBelow"], c_pri, rules["gapTrigger"], gaps))
    return {"phase": phase, "C": len(unread), "R": len(notes), "cPriority": c_pri,
            "cUnsure": sum(1 for p in papers if p["ai"]["dec"] == "unsicher" and _norm(p["ref"]) not in notes),
            "pending": waves[-1]["pending"], "rOwner": sum(1 for p in papers if p.get("me", {}).get("read") == "y"),
            "gapCandidates": gaps, "sheetRows": len(papers),
            "unattributed": len(papers) - sum(w["inSheet"] for w in waves), "trigger": trigger}


def build(root, specs, today=None, rules=None):
    root = Path(root)
    rules = dict(DEFAULT_RULES, **(rules or {}))
    papers = _load_papers(root)
    ledger = Ledger(root, papers)
    waves = [ledger.wave(s) for s in specs]
    return {"generated": today or date.today().isoformat(), "waves": waves,
            "current": _current(root, papers, waves, rules), "rules": rules}


def write_js(data, path):
    Path(path).write_text("window.WAVES=" + json.dumps(data, ensure_ascii=False, indent=1) + ";\n", encoding="utf-8")


def main(argv):
    root = Path(__file__).resolve().parents[2]
    data = build(root, WAVE_SPECS)
    write_js(data, root / "05_milestones/data/waves.js")
    cur = data["current"]
    print("waves: %d, C=%d (priority %d), R=%d, pending=%d, phase=%s, unattributed sheet rows=%d"
          % (len(data["waves"]), cur["C"], cur["cPriority"], cur["R"], cur["pending"], cur["phase"], cur["unattributed"]))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
