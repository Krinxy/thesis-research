# Suchprotokoll (Pilotsuche, Stand 13.10.2026)

> Stand 13.10.2026, teils überholt (Quellenzahl, Tags). Aktueller Zählstand: 00_project/STATUS.md.

Ziel: Block 3 des Rechercheplans (threat modeling / reference architecture / enterprise) auf Recall prüfen und einen praktikablen Suchstring je Forschungsstrang festlegen. Skript: `tools/scripts/pilot_search.py`, Rohergebnis: `cache/pilot_search.json` (nicht versioniert).

## Methode
- Datenbank: nur arXiv (API, Feld `all:`, durchsucht Titel, Abstract u. a.). IEEE, ACM, Springer, ScienceDirect, DBLP, Semantic Scholar sind **nicht** abgedeckt.
- Referenzmenge: die 43 Quellen in `01_literature/data/sources.csv` mit arXiv-ID.
- Recall = Anteil der Referenzquellen, die der String trifft (arXiv-API, `search_query` geschnitten mit `id_list`). Volumen = `totalResults` des Strings.

## Ergebnis

| String | Aufbau | Treffer arXiv gesamt | Recall Referenzmenge |
|---|---|---|---|
| A | Block 1 (RAG/MCP/Agent) AND Block 2 (Security) AND Block 3 restriktiv | 594 | 9/43 (21 %) |
| B | Block 1 AND Block 2 (ohne Block 3) | 10.929 | 34/43 (79 %) |
| C | Block 1 AND Block 2 AND Block 3 erweitert (tenant, access control, mitigation, defense, benchmark) | 4.564 | 27/43 (63 %) |
| D | Strang MCP: ("Model Context Protocol" OR "tool poisoning" OR "MCP server(s)") AND Security-Terme | 291 | 18/43 (42 %) |
| E | Strang RAG: (retrieval-augmented generation OR RAG) AND Security-Terme | 1.093 | 12/43 (28 %) |
| F | Strang Threat Modeling: (LLM-Terme) AND (threat model*/risk analysis/STRIDE/LINDDUN) | 822 | 6/43 (14 %) |
| **D+E+F** | Vereinigung | 2.206 (Summe) | **33/43 (77 %)** |

Folgerung: Block 3 als UND-Bedingung ist zu restriktiv (21 % Recall). Einzelne Teilstrings pro Strang erreichen vereinigt fast den Recall von B bei rund einem Fünftel des Volumens.

Von D+E+F verfehlt (10): #9, #28, #33, #40, #46, #55, #57, #59, #60, #61. Ursache laut Titelsicht: Titel/Abstract ohne MCP/RAG-Term in Verbindung mit einem Security-Term (Vec2Text, EchoLeak, AgentDojo, InjecAgent, IGAC, Cooldown Landmines, Burn-After-Use, LLM in the Middle, LLM-Enabled OSS, Empirical Study of MCP Applications). Maßnahme: zusätzlicher Strang G (LLM/Agent AND "prompt injection" OR leakage OR "tenant") sowie Snowballing (Wohlin) von den Seeds aus.

## Grenzen (wichtig für die Methodik-Beschreibung)
1. **Zirkularität:** Die Referenzmenge wurde selbst durch ähnliche Suchen und Snowballing gefunden. Der gemessene Recall ist deshalb ein Test auf Konsistenz, kein unabhängiger Recall. Für eine belastbare Aussage braucht es eine unabhängig gewonnene Goldmenge (z. B. alle Zitate aus 2 bis 3 aktuellen SoKs, die nicht schon im Korpus sind).
2. **Nur arXiv:** Peer-reviewte Venues (IFIP SEC, ACM CAIS, ACL Anthology, NDSS-Workshops) und Grey Literature werden hier nicht erfasst; Strings pro Datenbank neu bauen und messen.
3. **Syntax:** arXiv-`all:` ist nicht identisch mit Titel/Abstract-Suche der anderen Datenbanken.
4. **Zeitfenster** wurde nicht angewendet; für die finale Suche `submittedDate` ab 2023-01-01 (MCP: ab 2024-11).

## Festlegung für die finale Suche (Vorschlag)
- RQ1/RQ3 (Bedrohungen, Mitigationen): D, E, G, jeweils ohne Block 3, plus Zeitfenster.
- RQ2/RQ4 (Threat-Modeling-Methoden, Enterprise): F plus Block 3 optional.
- Begriff "MCP" nie allein: immer "Model Context Protocol" oder mit LLM kombinieren.
- Jede Datenbank: String, Treffer, Datum, Filter protokollieren; Duplikate über DOI/arXiv-ID/Titel entfernen.
