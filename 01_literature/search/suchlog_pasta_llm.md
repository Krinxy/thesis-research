# Suchprotokoll: PASTA + LLM/Agent/MCP/RAG und angrenzende Threat-Modeling-Suchen

Datum der Suche: 2026-10-24. Quelle: arXiv-API (`export.arxiv.org/api/query`, `sortBy=relevance`, bis 100 Treffer je Anfrage, Tool `tools/scripts/arxiv_harvest.py`). Rohdaten (alle Treffer inkl. Metadaten, je Anfrage die ID-Liste): `cache/suche_pasta_llm_raw.json`. Metadaten ausschliesslich aus der API. Es wurde nur Titel/Abstract/Kategorie-Index durchsucht (`all:` = alle Felder inkl. Titel/Abstract/Kommentar, nicht Volltext). Andere Datenbanken (Google Scholar, Semantic Scholar, IEEE, ACM, Springer) wurden NICHT durchsucht.

Spalten: `total` = von arXiv gemeldete Trefferzahl, `abgerufen` = geladene Treffer, `ausgewaehlt` = davon als neue Kandidaten in `01_literature/paper_ratings.xlsx` / `01_literature/data/dryrun_ragleak.csv` aufgenommen (nach Dedup gegen 01_literature/data/dryrun.csv, 01_literature/data/dryrun_ragleak.csv, 01_literature/data/sources.csv, 01_literature/data/sources_verified.csv, 01_literature/data/zotero_extras.csv, 01_literature/data/zotero_library.json per arXiv-ID und normalisiertem Titel).

| ID | Suchstring | total | abgerufen | ausgewaehlt |
|---|---|---|---|---|
| Q01 | `all:"PASTA" AND all:"threat modeling"` | 5 | 5 | 1 |
| Q02 | `all:"process for attack simulation and threat analysis"` | 0 | 0 | 0 |
| Q03 | `all:"PASTA" AND (all:"LLM" OR all:"large language model")` | 10 | 10 | 0 |
| Q04 | `all:"PASTA" AND (all:agent OR all:agentic) AND all:threat` | 0 | 0 | 0 |
| Q05 | `all:"PASTA" AND (all:"MCP" OR all:"model context protocol")` | 0 | 0 | 0 |
| Q06 | `all:"PASTA" AND (all:RAG OR all:"retrieval-augmented")` | 0 | 0 | 0 |
| Q07 | `all:"attack simulation and threat analysis"` | 0 | 0 | 0 |
| Q08 | `abs:"threat model" AND abs:"model context protocol" AND (abs:STRIDE OR abs:LINDDUN)` | 1 | 1 | 0 |
| Q09 | `abs:"threat modeling" AND abs:"model context protocol"` | 18 | 18 | 1 |
| Q10 | `abs:"threat modeling" AND (abs:"LLM agent" OR abs:"AI agent" OR abs:"agentic")` | 208 | 208 | 9 |
| Q11 | `abs:STRIDE AND (abs:"retrieval-augmented" OR abs:RAG) AND abs:threat` | 0 | 0 | 0 |
| Q12 | `abs:LINDDUN AND (abs:LLM OR abs:"language model" OR abs:RAG OR abs:agent)` | 4 | 4 | 3 |
| Q13 | `abs:STRIDE AND (abs:LLM OR abs:"language model") AND abs:"threat model"` | 9 | 9 | 1 |
| Q14 | `abs:"cross-tenant" AND (abs:RAG OR abs:retrieval OR abs:LLM OR abs:agent)` | 6 | 6 | 0 |
| Q15 | `abs:"multi-tenant" AND (abs:RAG OR abs:"retrieval-augmented") AND (abs:leakage OR abs:isolation OR abs:security OR abs:privacy)` | 7 | 7 | 2 |
| Q16 | `abs:"tenant isolation" AND (abs:LLM OR abs:RAG OR abs:"vector database" OR abs:agent)` | 14 | 14 | 2 |
| Q17 | `abs:"multi-tenant" AND abs:"vector database"` | 3 | 3 | 0 |
| Q18 | `abs:"model supply chain" AND (abs:LLM OR abs:"language model") AND (abs:"threat model" OR abs:attack)` | 4 | 4 | 2 |
| Q19 | `abs:"supply chain" AND abs:"model context protocol" AND (abs:attack OR abs:threat)` | 12 | 12 | 2 |
| Q20 | `abs:"threat model" AND abs:"retrieval-augmented generation" AND (abs:framework OR abs:systematic)` | 14 | 14 | 3 |
| Q21 | `abs:"threat modeling" AND abs:"retrieval-augmented"` | 32 | 32 | 5 |
| Q22 | `abs:"risk assessment" AND abs:"model context protocol" AND (abs:framework OR abs:methodology)` | 3 | 3 | 2 |
| Q23 | `abs:"attack tree" AND (abs:LLM OR abs:agent OR abs:RAG OR abs:MCP)` | 11 | 11 | 2 |
| Q24 | `abs:"threat modeling" AND abs:"enterprise" AND (abs:LLM OR abs:RAG OR abs:agent)` | 13 | 13 | 3 |
| Q25 | `abs:"on-premise" AND (abs:RAG OR abs:"retrieval-augmented") AND (abs:security OR abs:threat)` | 4 | 4 | 0 |
| Q26 | `all:PASTA AND all:STRIDE` | 4 | 4 | 1 |
| Q27 | `all:PASTA AND all:threat AND (all:AI OR all:"machine learning" OR all:agents)` | 3 | 3 | 1 |
| Q28 | `all:"attack simulation" AND all:"threat analysis"` | 1 | 1 | 0 |
| Q29 | `abs:PASTA AND abs:"threat model*" AND (abs:LLM OR abs:RAG OR abs:MCP OR abs:agent*)` | 0 | 0 | 0 |
| Q30 | `abs:"multi-tenant" AND (abs:"prompt injection" OR abs:"data leakage" OR abs:"access control") AND (abs:LLM OR abs:RAG OR abs:agent)` | 6 | 6 | 2 |
| Q31 | `abs:"threat model" AND abs:"MCP" AND abs:STRIDE` | 1 | 1 | 0 |
| Q32 | `abs:"access control" AND abs:"retrieval-augmented generation" AND (abs:enterprise OR abs:permission OR abs:authorization)` | 8 | 8 | 2 |
| Q33 | `abs:"confused deputy" AND (abs:MCP OR abs:agent OR abs:LLM)` | 21 | 21 | 1 |

Hinweis Q10: 208 Treffer, alle drei Seiten (je 100) geladen; ab Rang ca. 100 fast nur Rauschen ("agentic"/"threat modeling" in fremden Domaenen).

## Negativbefunde (relevant fuer den "erstmals"-Anspruch)

Alle Aussagen gelten nur fuer arXiv, Stand 2026-10-24, Titel/Abstract/Kommentar-Suche, und sind keine Beweise der Nichtexistenz.

1. **PASTA + LLM/Agent/MCP/RAG: kein Treffer.** Q04 (PASTA + agent/agentic + threat), Q05 (PASTA + MCP), Q06 (PASTA + RAG), Q29 (PASTA + threat model* + LLM/RAG/MCP/agent*) liefern 0 Treffer. Q03 (PASTA + LLM) liefert 10 Treffer, alle sind Akronym-Kollisionen (z. B. "PASTA: Paraphrasing And Self-Training Approach", "PASTA: Post-hoc Attention STeering Approach"), keiner betrifft Process for Attack Simulation and Threat Analysis.
2. **Der ausgeschriebene Methodenname** ("process for attack simulation and threat analysis", Q02; "attack simulation and threat analysis", Q07) liefert 0 Treffer, mit der Variante ohne "process for" und ohne "and" (Q28) 1 Treffer (UAV-Netze, nicht LLM).
3. **PASTA ueberhaupt im Abstract (Q01, Q26, Q27):** nur 4 Papers mit PASTA im Sinne des Threat-Modeling-Verfahrens (ein fuenfter Treffer, 2603.26417, meint die PASTA-Chiffre in homomorpher Verschluesselung): TRACE (2606.22214, nennt PASTA im Vergleich, kein LLM), CryptoNeo/CNTMF (2507.14007, Fintech), RAD-AA (2208.02592, Authentisierung), COVID-Exposure-Notification (2009.13300). Nur TRACE wurde als Rahmen-Kandidat aufgenommen; die uebrigen sind domaenenfremd und nicht aufgenommen.
4. **Konsequenz:** Auf arXiv (Abstract-Ebene) wurde keine Arbeit gefunden, die PASTA auf LLM-Agenten, MCP oder RAG anwendet. Der Anspruch "erstmals" darf nur so formuliert werden: "nach unserer Suche (Suchstrings, Datum, Quelle siehe Protokoll) keine arXiv-Arbeit, die ...". Papers, die PASTA nur im Volltext anwenden, ohne es im Abstract zu nennen, koennen mit dieser Suche nicht erfasst sein. Offen: Google Scholar / Semantic Scholar / IEEE / ACM / Springer, Volltextsuche (z. B. Semantic Scholar API, CORE).
5. **Threat Modeling fuer MCP mit STRIDE/LINDDUN:** Q31 (MCP + STRIDE + threat model): 1 Treffer, schon im Korpus (2603.22489). Q08 (MCP + STRIDE/LINDDUN + threat model): 1 Treffer. Q09 (threat modeling + MCP): 18 Treffer, davon die meisten schon im Korpus.
6. **LINDDUN + LLM/RAG/Agent:** Q12 4 Treffer; einzig einschlaegig: LINDDUN-based Privacy Threat Modeling Framework for GenAI (2603.06051, aufgenommen) und PILLAR (2410.08755, LLM als Werkzeug fuer LINDDUN, aufgenommen).
7. **STRIDE + RAG:** Q11 (STRIDE + RAG + threat) 0 Treffer. Q13 (STRIDE + LLM + threat model) 9 Treffer, ueberwiegend LLM als Hilfsmittel fuer STRIDE (z. B. 2505.04101), nicht STRIDE auf LLM-Systeme angewandt.
8. **Threat Modeling + RAG:** Q21 32 Treffer, einschlaegig nur GraphRAG-LTM (2610.19549, aufgenommen; "layered threat modeling" meint dort Angreiferstufen, nicht PASTA/STRIDE); Q20 (threat model + RAG + framework/systematic) 14 Treffer, weitgehend schon im Korpus.
9. **Cross-Tenant / Multi-Tenant:** Q14 (cross-tenant + RAG/retrieval/LLM/agent) 6 Treffer, Q15 (multi-tenant + RAG + leakage/isolation/security) 7, Q16 (tenant isolation + LLM/RAG/vector DB/agent) 14, Q17 (multi-tenant + vector database) 3, Q30 6. Treffer meist Performance/Kostenarbeiten (Curator 2401.07119, Cost-Governed RAG 2607.12188; nicht aufgenommen). Sicherheitsbezogen und neu: TurboVec (2607.16973), Governed Shared Memory (2606.24535). Schon im Korpus: 2601.06627, 2605.05287, 2509.14608. Keine Arbeit gefunden, die Cross-Tenant-Leakage in RAG/MCP mit einem Threat-Modeling-Verfahren (STRIDE/LINDDUN/PASTA) systematisch modelliert; das stuetzt eine Luecke, ist aber ein Negativbefund der Stichwortsuche.
10. **Modell-Lieferkette:** Q18 (model supply chain + LLM + threat model/attack) 4 Treffer, Q19 (supply chain + MCP + attack/threat) 12 Treffer. Gruppe D war bereits durch fruehere Suchen belegt; hier nur 2607.25479 (VLM) neu aufgenommen, niedrige Naehe.

## Aufgenommene Kandidaten (25, alle scr:unsicher, src:preprint, peer:no; ev:/owasp:/stride: leer)

Einordnung nach Gruppen siehe `tools/scripts/build_ragleak_excel.py` (Block "Erweiterung 2026-10-24"). Gruppe gesamt jetzt: A 1, B 15, C 10, D 12, E 13, F 17 (inkl. der urspruenglichen 43 Zeilen). Bereich, PASTA-Stufe und Themen sind Vorschlaege aus dem Abstract, nicht verifiziert.

Nicht aufgenommen trotz Treffer (Begruendung): PASTA-Anwendungen in fremden Domaenen (2507.14007, 2208.02592, 2009.13300); LLM-als-Werkzeug-fuer-Threat-Modeling in Hardware/Automotive/6G (2505.06821, 2504.18083, 2505.04101, 2605.10808, 2607.27528, 2610.03820: Attack-Tree-/STRIDE-Automatisierung, kein Bezug zu RAG/MCP/Agenten als Schutzobjekt); reine Performance/Kosten bei Multi-Tenant (2401.07119, 2607.12188); Akronym-Kollisionen PASTA (Q03).

## Grenzen

- Nur arXiv und nur Titel/Abstract/Kommentar; Peer-Review-Venue nicht geprueft (alle als Preprint, peer:no).
- arXiv-Boolean-Syntax liefert bei Phrasen mit Operatoren teils 0 Treffer, auch wenn das Konzept existiert (Q02, Q07 mit "and" im Phrase-Match); daher zusaetzlich Q01/Q26/Q27/Q28 ohne Phrase.
- Die Auswahl (Gruppe, Bereich, Stufe, Naehe) ist ein Vorschlag aus dem Abstract; Screening bleibt beim Autor.
