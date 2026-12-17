"""Prueft, ob jeder in Markdown-Dateien genannte Repo-Pfad (in Backticks) existiert.

Liest: alle *.md ausser vendor/ und .scratch/issues-Duplikaten; schreibt nichts.
Meldet nur Pfade mit bekanntem Ordnerpraefix (data/, methodik/, design/, tools/, team/, docs/, cache/)
oder bekannten Root-Dateien. Aufruf: python -I tools/check_links.py
"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PRE = ("data/", "methodik/", "design/", "tools/", "team/", "docs/", "cache/", ".scratch/")
ROOTF = {"CLAUDE.md", "README.md", "paper_ratings.xlsx"}
EXTERN = {"docs/guide/sources.md", "docs/guide/what-the-wiring-gives.md"}  # fly-brain-Repo, nicht hier
bad = []
for md in ROOT.rglob("*.md"):
    if "vendor" in md.parts or ".git" in md.parts:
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
