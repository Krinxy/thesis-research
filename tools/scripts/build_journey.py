"""Indexiert Git-Verlauf der BA-Repos und die Tagebuch-Notizen nach 05_milestones/data/journey.js.

Aufruf: python -I tools/scripts/build_journey.py
Liest nur (git log, 00_project/diary/*.md). Schreibt nur 05_milestones/data/journey.js.
"""
import json, re, subprocess, sys
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
REPOS = {"thesis-research": ROOT, "red-protocol": ROOT.parent / "red-protocol",
         "Enterprise_RAG_Blueprint": ROOT.parent / "Enterprise_RAG_Blueprint"}
LIMIT = 400
TOPICS = [
    ("PASTA und Threat Model", r"pasta|threat.?model|stride|linddun|trust.?bound|\bdfd\b|bedrohung"),
    ("RAG-Angriffe", r"\brag\b|poison|backdoor|leak|prompt.?inject|retriev"),
    ("AI-Pentest", r"artex|ai.?pentest|llm.*pentest|artemis|agent"),
    ("Manuell und Fuzzing", r"fuzz|asan|manual|code.?review|hypothes|manuell"),
    ("Vektor-DB und CVEs", r"\bcve\b|cve-|vector|chroma|pgvector|vektor|\bcwe\b"),
    ("Mitigation", r"mitigat|re-?test|hardening|defen|fix"),
    ("Literatur", r"paper|zotero|screening|prisma|literatur|quelle|source|arxiv|excel|lesenotiz"),
    ("Schreiben", r"writing|latex|abstract|gliederung|thesis_paper|\.tex|chapter|kapitel"),
    ("Tooling", r"tool|script|hook|audit|\bci\b|build|header|index|app"),
]


def topics_of(text):
    t = text.lower()
    return [n for n, rx in TOPICS if re.search(rx, t)]


def commits(name, path):
    if not (path / ".git").exists():
        return []
    fmt = "%H%x1f%aI%x1f%s"
    r = subprocess.run(["git", "-C", str(path), "log", f"-{LIMIT}", f"--format={fmt}"],
                       capture_output=True, text=True, encoding="utf-8", errors="replace")
    out = []
    for line in r.stdout.splitlines():
        h, d, s = (line.split("\x1f") + ["", "", ""])[:3]
        out.append({"repo": name, "id": h[:7], "date": d[:10], "text": s, "topics": topics_of(s)})
    return out


def notes():
    out = []
    for f in sorted((ROOT / "00_project" / "diary").glob("*.md")):
        txt = f.read_text(encoding="utf-8")
        m = re.match(r"---\n(.*?)\n---\n(.*)", txt, re.S)
        meta, body = ({}, txt) if not m else (dict(re.findall(r"^(\w+):\s*(.*)$", m.group(1), re.M)), m.group(2))
        lst = lambda k: [x.strip() for x in re.sub(r"[\[\]]", "", meta.get(k, "")).split(",") if x.strip()]
        title = meta.get("title") or (re.search(r"^# (.+)$", body, re.M) or [None, f.stem])[1]
        out.append({"file": f"00_project/diary/{f.name}", "date": meta.get("date", f.stem[:10]), "title": title,
                    "tags": lst("tags"), "topics": lst("topics") or topics_of(title + body), "repos": lst("repos")})
    return out


def main():
    data = {"built": datetime.now(timezone.utc).isoformat(timespec="seconds"),
            "commits": [c for n, p in REPOS.items() for c in commits(n, p)], "notes": notes(),
            "topics": [t[0] for t in TOPICS]}
    dst = ROOT / "05_milestones" / "data" / "journey.js"
    dst.parent.mkdir(parents=True, exist_ok=True)
    dst.write_text("window.JOURNEY=" + json.dumps(data, ensure_ascii=False) + ";\n", encoding="utf-8")
    print(f"{len(data['commits'])} Commits, {len(data['notes'])} Notizen -> {dst.relative_to(ROOT)}")


if __name__ == "__main__":
    sys.exit(main())
