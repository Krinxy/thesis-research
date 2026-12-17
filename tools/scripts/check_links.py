"""Prueft, ob jeder in Markdown-Dateien genannte Repo-Pfad (in Backticks) existiert.

Liest: alle *.md ausser tools/vendor/, tools/paper-orchestra/ und archive/; schreibt nichts.
Meldet nur Pfade mit bekanntem Ordnerpraefix (00_project/ to 05_milestones/, tools/, archive/, cache/)
oder bekannten Root-Dateien. Aufruf: python -I tools/scripts/check_links.py
"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PRE = ("00_project/", "01_literature/", "02_method/", "03_analysis/", "04_writing/", "05_milestones/", "tools/scripts/", "tools/legacy-app/", "archive/", "cache/")
ROOTF = {"CLAUDE.md", "README.md", "01_literature/paper_ratings.xlsx"}
EXTERN = {"docs/guide/sources.md", "docs/guide/what-the-wiring-gives.md"}  # fly-brain-Repo, nicht hier
bad = []
for md in ROOT.rglob("*.md"):
    if "vendor" in md.parts or "paper-orchestra" in md.parts or "archive" in md.parts or ".git" in md.parts:
        continue
    for m in re.finditer(r"`([A-Za-z0-9_./\-]+\.(?:md|csv|json|xlsx|py|ps1))`", md.read_text(encoding="utf-8", errors="replace")):
        p = m.group(1)
        if p.startswith(PRE) or p in ROOTF:
            if p.startswith("cache/"):
                continue  # gitignored, nicht ueberall vorhanden
            if p not in EXTERN and not (ROOT / p).exists():
                bad.append((md.relative_to(ROOT).as_posix(), p))
for f, p in sorted(set(bad)):
    print(f"{f}: fehlt {p}")
print(f"{len(set(bad))} kaputte Verweise")
