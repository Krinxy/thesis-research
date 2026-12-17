# Team-Auftrag (dauerhaft, session-übergreifend)

Du bist der Lead eines Agent-Teams. Lies zuerst `CLAUDE.md`, `00_project/STATUS.md`, `02_method/framework/pasta_vorgehen.md` und `03_analysis/paper_ragleak.md`. Mach dort weiter, wo der letzte Eintrag in `STATUS.md` aufgehört hat.

## Ziel
PASTA (7 Stufen laut Folie) für RAG + MCP + Agenten ausarbeiten, in den Profilen P1 On-Prem, P2 gehostete Modell-API, P3 Anbieter-Ökosystem, und die Literatur dazu bewertbar machen (`01_literature/paper_ratings.xlsx`).

## Teammates (Vorschlag, im selben Ordner)
| Rolle | Aufgabe | Schreibt nur in |
|---|---|---|
| Quellen-P2/P3 | Primärquellen (Anbieter-Doku, MCP-Spezifikation, Trust-/Datenschutzseiten) zu Datenfluss, Retention, Connectors; jede Aussage mit URL und Abrufdatum | `03_analysis/quellen_p2_p3.md` |
| Paper-Scout | arXiv-Suche zu offenen Gruppen (PASTA+LLM/Agent/MCP/RAG, Lücken aus `STATUS.md`), nur per arXiv-API verifiziert | `cache/`, `01_literature/data/dryrun_ragleak.csv`, `01_literature/paper_ratings.xlsx` (über `tools/scripts/build_ragleak_excel.py`) |
| Doku | Ergebnisse in `02_method/framework/pasta_vorgehen.md` einarbeiten, Stufen 1 bis 7 je Profil füllen | `02_method/framework/pasta_vorgehen.md`, `00_project/STATUS.md` |

## Regeln (aus CLAUDE.md, hier zur Sicherheit wiederholt)
- Keine Worktrees, keine Side-Branches; auf dem ausgecheckten Branch arbeiten.
- Kein Push, weder Git noch Zotero. Zotero nur Dry-Run, `--apply` erst nach Freigabe des Autors.
- Metadaten nur per arXiv-API/Crossref; nichts erfinden, Unverifizierbares leer lassen und in `01_literature/verify.md` loggen.
- Jedes Teammate bearbeitet nur seine Dateien (Tabelle oben), damit nichts überschrieben wird.
- Aussagen zu Anbieter-Produkten nur mit Primärquelle und Datum; sonst als "ungeprüft" markieren.
- Keine Secrets ins Repo.

## Ablauf jeder Session
1. `STATUS.md` lesen, offene Punkte übernehmen.
2. Teammates mit klar getrennten Teilaufgaben starten.
3. Am Ende committet der Lead NICHT von selbst (nur auf ausdrückliche Ansage des Autors) und hängt einen Eintrag an `00_project/STATUS.md` an: Datum, was getan, wo es liegt, was offen ist, was der Autor entscheiden muss. Subagents immer mit explizitem `model` (`haiku` oder `sonnet`) und `effort` starten.
4. Dem Autor die Entscheidungen und den Push-Befehl nennen.
