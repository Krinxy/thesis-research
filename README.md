# thesis-research: BA RAG+MCP Security (Literaturrecherche)

Landkarte des Repos. Regeln und Zotero-Zugang stehen in `CLAUDE.md`, Zählstände und offene Entscheidungen in `team/STATUS.md`. Jeder Ordner hat eine `INDEX.md` (`data/`: `README.md`).

| Wo | Was | Einstieg |
|---|---|---|
| `paper_ratings.xlsx` | Arbeitsdatei: `Ich` (meine Einträge), `KI` (Modell-Screening mit Begründung), `Leseplan` (Batches = Tagesabschnitte), Bewertung, Korpus | Blatt `Ich` |
| `methodik/` | Methode, Suchprotokolle, PASTA/STRIDE-Rahmen, Analysen, `verify.md` (Metadaten-Log), `archiv/` | `methodik/INDEX.md` |
| `design/` | Architekturskizze, Red-Team-Hypothesen, Angriffsmuster, Secure Blueprint | `design/INDEX.md` |
| `data/` | CSV/JSON: Quellen, Dry-Runs, Tag-Vorschläge, Zotero-Snapshot | `data/README.md` |
| `tools/` | Skripte (Harvest, Verify, Dry-Run, Push, Tags, Excel, Link-Check) | `tools/INDEX.md` |
| `app/` | lokale Oberfläche mit Knöpfen (Zotero prüfen/anlegen, Excel bauen, Lesen) | `app/start.cmd` |
| `team/` | Status-Log, Team-Auftrag, Launcher | `team/STATUS.md` |
| `.scratch/`, `docs/` | lokaler Issue-Tracker (PASTA-Tickets), Tracker-Konfiguration | `.scratch/INDEX.md` |
| `vendor/` | fremde Skill-Sammlungen (nicht Teil der Arbeit) | `vendor/README.md` |
| `cache/` | Rohdaten, Backups, PDFs (nicht in Git) | – |

## Arbeitsablauf
Quelle finden (`tools/arxiv_harvest.py`) → Metadaten prüfen (`tools/verify_metadata.py`, Log in `methodik/verify.md`) → Dry-Run-CSV in `data/` → Freigabe → `tools/zotero_push.py --apply` → Lesen in Batches (`Leseplan`) → Sterne/Tags (Autor) → Gap-Matrix.

## Konventionen
- Verweise in Dokumenten immer repo-relativ mit Ordner (`data/dryrun.csv`); `python -I tools/check_links.py` prüft das.
- Zählstände nur in `team/STATUS.md`.
- Kein Commit ohne Ansage des Autors; keine Worktrees; keine Secrets im Repo.
