# Suchprotokoll: Threat-Modeling-Erweiterung (STRIDE/PASTA/LINDDUN/Attack Trees/MAESTRO/OWASP/Risiko) fuer RAG, MCP, Agenten

Datum der Suche: 2026-11-01. Quelle: arXiv-API (`export.arxiv.org/api/query`, `sortBy=relevance`, bis 50 Treffer je Anfrage, `api`/`parse` aus `tools/scripts/arxiv_harvest.py`). Rohdaten lagen nur im Temp-Ordner (nicht im Repo). Metadaten ausschliesslich aus der API; Titel/Abstract-Suche (`all:` bzw. `abs:`), nicht Volltext. Andere Datenbanken NICHT durchsucht.

`total` = von arXiv gemeldete Trefferzahl, `abgerufen` = geladene Treffer (max. 50), `neu` = abgerufen und weder in 01_literature/data/dryrun.csv, 01_literature/data/dryrun_ragleak.csv, 01_literature/data/dryrun_p2p3.csv noch in Zotero (nur lesend, `items/top`, 518 Items; Abgleich per arXiv-ID, DOI, normalisiertem Titel) und ab 2023-01, `aufgenommen` = in `01_literature/data/dryrun_tm_ext.csv`. Q29-Q36 wurden nach Q01-Q28 als Nachschaerfung ergaenzt.

| ID | Suchstring | total | abgerufen | neu | aufgenommen |
|---|---|---|---|---|---|
| Q01 | `all:"threat model*" AND (all:"retrieval-augmented" OR all:RAG)` | 36 | 36 | 24 | 0 |
| Q02 | `all:STRIDE AND (all:"LLM" OR all:"large language model" OR all:agent*)` | 374 | 50 | 47 | 0 |
| Q03 | `all:STRIDE AND (all:MCP OR all:"model context protocol")` | 4 | 4 | 2 | 1 |
| Q04 | `all:LINDDUN AND (all:LLM OR all:agent* OR all:RAG OR all:generative)` | 7 | 7 | 2 | 0 |
| Q05 | `all:"attack tree*" AND (all:LLM OR all:agent* OR all:RAG OR all:MCP)` | 12 | 12 | 7 | 0 |
| Q06 | `all:MAESTRO AND (all:agent* OR all:"threat model*")` | 29 | 29 | 24 | 2 |
| Q07 | `all:"OWASP" AND all:"threat model*" AND (all:LLM OR all:agent*)` | 8 | 8 | 4 | 1 |
| Q08 | `all:"OWASP Top 10" AND (all:"LLM" OR all:agentic) AND all:mapping` | 8 | 8 | 6 | 1 |
| Q09 | `all:"risk assessment" AND (all:"agentic" OR all:"LLM agent*") AND all:"threat"` | 28 | 28 | 21 | 0 |
| Q10 | `all:CVSS AND (all:LLM OR all:agent* OR all:MCP OR all:RAG)` | 31 | 31 | 28 | 0 |
| Q11 | `all:"risk quantification" AND (all:LLM OR all:agent*)` | 10 | 10 | 9 | 0 |
| Q12 | `all:"trust boundar*" AND (all:agent* OR all:MCP OR all:RAG OR all:LLM)` | 0 | 0 | 0 | 0 |
| Q13 | `all:"data flow diagram*" AND (all:LLM OR all:agent* OR all:RAG OR all:MCP)` | 8 | 8 | 3 | 1 |
| Q14 | `all:"multi-agent" AND all:"threat model*"` | 44 | 44 | 29 | 1 |
| Q15 | `all:"threat model*" AND all:"model context protocol"` | 18 | 18 | 8 | 1 |
| Q16 | `all:"threat model*" AND (all:agentic OR all:"AI agent*" OR all:"LLM agent*")` | 214 | 50 | 32 | 3 |
| Q17 | `all:"threat model*" AND (all:enterprise OR all:"on-premise" OR all:"on-prem") AND (all:LLM OR all:RAG OR all:agent*)` | 16 | 16 | 10 | 1 |
| Q18 | `all:"threat taxonomy" AND (all:agent* OR all:MCP OR all:RAG)` | 18 | 18 | 9 | 3 |
| Q19 | `all:"threat model*" AND all:"LLM" AND (all:framework OR all:systematic*)` | 118 | 50 | 34 | 3 |
| Q20 | `all:DREAD AND (all:LLM OR all:agent* OR all:"threat model*")` | 8 | 8 | 5 | 0 |
| Q21 | `all:"attack surface" AND (all:"agentic" OR all:MCP) AND all:"threat model*"` | 34 | 34 | 23 | 1 |
| Q22 | `all:"security framework" AND all:"agentic AI" AND (all:"threat" AND all:"mitigation")` | 1 | 1 | 0 | 0 |
| Q23 | `all:"MITRE ATLAS" AND (all:agent* OR all:RAG OR all:"threat model*")` | 13 | 13 | 9 | 0 |
| Q24 | `all:"zero trust" AND (all:agent* OR all:MCP OR all:RAG OR all:LLM)` | 77 | 50 | 43 | 4 |
| Q25 | `all:"security architecture" AND (all:RAG OR all:MCP OR all:"agentic")` | 23 | 23 | 22 | 6 |
| Q26 | `all:"threat model*" AND all:"vector database"` | 1 | 1 | 0 | 0 |
| Q27 | `all:"threat modeling" AND all:"large language model"` | 211 | 50 | 38 | 3 |
| Q28 | `all:"formal" AND all:"threat model*" AND (all:MCP OR all:"tool-using agent*")` | 5 | 5 | 3 | 0 |
| Q29 | `abs:STRIDE AND abs:"threat model*" AND (abs:LLM OR abs:agent* OR abs:RAG OR abs:MCP)` | 10 | 10 | 3 | 0 |
| Q30 | `abs:"threat model*" AND abs:"OWASP" AND (abs:MCP OR abs:RAG OR abs:agentic)` | 7 | 7 | 4 | 1 |
| Q31 | `abs:"threat model*" AND (abs:"tool poisoning" OR abs:"tool-calling" OR abs:"tool use") AND abs:agent*` | 27 | 27 | 23 | 2 |
| Q32 | `abs:"risk rating" OR abs:"risk scoring" AND (abs:agentic OR abs:LLM) AND abs:threat` | 79 | 50 | 28 | 0 |
| Q33 | `abs:"threat model*" AND (abs:"retrieval" OR abs:"knowledge base") AND (abs:LLM OR abs:RAG)` | 53 | 50 | 39 | 1 |
| Q34 | `abs:"attack graph" AND (abs:LLM OR abs:agent* OR abs:MCP)` | 24 | 24 | 19 | 0 |
| Q35 | `abs:"security analysis" AND abs:"Model Context Protocol" AND (abs:threat* OR abs:"attack surface")` | 6 | 6 | 1 | 1 |
| Q36 | `(abs:"self-hosted" OR abs:"on-premises" OR abs:"on-premise") AND abs:LLM AND abs:threat*` | 14 | 14 | 12 | 1 |

Summe: 36 Suchstrings, 562 eindeutige Treffer, 25 aufgenommen.

## Hinweise
- `STRIDE` (Q02) kollidiert mit zahlreichen Akronymen fremder Domaenen (ML-Methoden namens STRIDE); Rauschen hoch, brauchbar nur mit Phrase `threat model*` (Q29).
- `MAESTRO` (Q06) liefert fast nur gleichnamige ML-Systeme; MAESTRO als Threat-Modeling-Framework kommt nur indirekt vor (2510.25863, 2608.23858).
- Q36 wurde in einer ersten Fassung (OR ohne Klammern) von der API nicht beantwortet und danach mit Klammern neu gestellt; ein Lauf mit Q29-Q35 ging dabei verloren und wurde mit identischen Strings wiederholt.
- Nicht aufgenommen trotz Treffer: LLM-als-Werkzeug-fuer-Threat-Modeling in CPS/Hardware/Automotive/SoC (2506.00831, 2505.06821, 2504.18083, 2604.23905), Angriffsstudien ohne Threat-Modeling-Bezug (RAG-Poisoning-Attacken u. a.), Benchmarks (DoomArena, ASTRA), allgemeine Zero-Trust-/Governance-Arbeiten ohne RAG/MCP/Agenten-Bezug.
- Auswahl, Stufe und Sammlung sind ein Vorschlag aus dem Abstract; Screening bleibt beim Autor. Alle 25 mit scr:unsicher, src:preprint, peer:no.
