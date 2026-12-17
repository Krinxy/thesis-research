# Suchprotokoll: Reverse Engineering im Kontext LLM/Agent/MCP/RAG (Gruppe H)

Datum der Suche: 2026-11-01. Quelle: arXiv-API (`export.arxiv.org/api/query`, `sortBy=relevance`, je Anfrage bis 40 Treffer, `api`/`parse` aus `tools/scripts/arxiv_harvest.py`). Metadaten ausschliesslich aus der API; DOI/Venue nicht geliefert, daher leer bzw. `arXiv`. Nur Titel/Abstract-Index (`abs:`/`all:`), kein Volltext. Andere Datenbanken nicht durchsucht.

Dedup: gegen `01_literature/data/dryrun.csv`, `01_literature/data/dryrun_ragleak.csv`, `01_literature/data/dryrun_p2p3.csv` (`01_literature/data/dryrun_tm_ext.csv` existiert nicht) und die Zotero-Bibliothek (lokale API, lesend, `items/top`, limit=100 mit Paging, 518 Items) per arXiv-ID, Titel, DOI/Journal-Ref. Von 546 eindeutigen Treffern blieben 511 nach Dedup; daraus wurden 25 nach Themennaehe ausgewaehlt.

Spalten: `total` = von arXiv gemeldete Trefferzahl, `abgerufen` = geladene Treffer (max. 40), `aufgenommen` = Zahl der aus dieser Anfrage stammenden Kandidaten in `01_literature/data/dryrun_re.csv` (ein Kandidat kann mehreren Anfragen zugeordnet sein).

| ID | Suchstring | total | abgerufen | aufgenommen |
|---|---|---|---|---|
| R01 | `abs:"binary analysis" AND (abs:LLM OR abs:"language model")` | 30 | 30 | 1 |
| R02 | `abs:decompilation AND (abs:LLM OR abs:"large language model")` | 79 | 40 | 1 |
| R03 | `abs:decompiler AND abs:"language model"` | 52 | 40 | 1 |
| R04 | `abs:Ghidra AND (abs:LLM OR abs:agent OR abs:"language model")` | 16 | 16 | 2 |
| R05 | `abs:"reverse engineering" AND abs:agent AND (abs:LLM OR abs:"language model")` | 46 | 40 | 3 |
| R06 | `abs:"reverse engineering" AND abs:"model context protocol"` | 0 | 0 | 0 |
| R07 | `(abs:IDA OR abs:radare2 OR abs:Ghidra) AND abs:"language model" AND abs:binary` | 9 | 9 | 1 |
| R08 | `abs:vulnerability AND abs:"MCP server" AND (abs:scan* OR abs:analysis OR abs:detect*)` | 21 | 21 | 4 |
| R09 | `abs:"agent framework" AND abs:vulnerabilit* AND (abs:"static analysis" OR abs:"package")` | 0 | 0 | 0 |
| R10 | `abs:firmware AND abs:"reverse engineering" AND (abs:LLM OR abs:"language model")` | 6 | 6 | 0 |
| R11 | `abs:"software supply chain" AND abs:"reverse engineering" AND (abs:LLM OR abs:agent)` | 1 | 1 | 0 |
| R12 | `abs:malware AND abs:"language model" AND abs:"reverse engineering"` | 18 | 18 | 2 |
| R13 | `abs:backdoor AND abs:"model file" OR (abs:pickle AND abs:model AND abs:malicious)` | 2 | 2 | 0 |
| R14 | `abs:"malicious" AND abs:"Hugging Face" AND (abs:model OR abs:package)` | 22 | 22 | 2 |
| R15 | `abs:"protocol reverse engineering" AND (abs:LLM OR abs:"language model")` | 2 | 2 | 0 |
| R16 | `abs:"API" AND abs:"reverse engineering" AND abs:LLM AND abs:agent` | 0 | 0 | 0 |
| R17 | `abs:"model extraction" AND (abs:LLM OR abs:"language model") AND abs:attack` | 26 | 26 | 0 |
| R18 | `abs:fingerprinting AND (abs:LLM OR abs:"language model") AND (abs:black-box OR abs:identify)` | 123 | 40 | 2 |
| R19 | `abs:"system prompt" AND (abs:extraction OR abs:leakage OR abs:stealing)` | 73 | 40 | 3 |
| R20 | `abs:"prompt stealing" OR abs:"prompt extraction" OR abs:"prompt reconstruction"` | 72 | 40 | 3 |
| R21 | `abs:RAG AND (abs:"knowledge base" AND (abs:extraction OR abs:reconstruction OR abs:stealing)) AND abs:black-box` | 5 | 5 | 1 |
| R22 | `abs:"retrieval-augmented" AND abs:"membership inference" AND abs:"black-box"` | 7 | 7 | 0 |
| R23 | `abs:"retriever" AND (abs:stealing OR abs:extraction OR abs:"model extraction")` | 5398 | 40 | 2 |
| R24 | `abs:"RAG" AND abs:"reverse engineering"` | 6 | 6 | 0 |
| R25 | `abs:"binary code" AND abs:"similarity" AND abs:LLM AND abs:security` | 3 | 3 | 0 |
| R26 | `abs:"vulnerability detection" AND abs:binary AND abs:LLM AND abs:agent` | 8 | 8 | 0 |
| R27 | `abs:"tool poisoning" OR abs:"MCP" AND abs:"static analysis"` | 44 | 40 | 5 |
| R28 | `abs:"deobfuscation" AND (abs:LLM OR abs:"language model")` | 22 | 22 | 0 |
| R29 | `abs:"agentic" AND abs:"binary" AND abs:"reverse"` | 43 | 40 | 4 |
| R30 | `abs:"capture the flag" AND abs:"reverse engineering" AND abs:LLM` | 3 | 3 | 1 |
| R31 | `all:"binary" AND all:"LLM agent" AND all:"vulnerability"` | 17 | 17 | 4 |
| R32 | `all:"decompile" AND all:"LLM"` | 76 | 40 | 0 |
| R33 | `abs:"MCP server" AND (abs:"source code" OR abs:"open-source") AND abs:vulnerabilit*` | 0 | 0 | 0 |
| R34 | `abs:"malicious packages" AND (abs:LLM OR abs:agent) AND (abs:npm OR abs:PyPI)` | 12 | 12 | 0 |
| R35 | `abs:"LLM" AND abs:"firmware" AND abs:vulnerabilit*` | 0 | 0 | 0 |
| R36 | `abs:"model stealing" AND abs:"language model"` | 14 | 14 | 1 |
| R37 | `abs:"extracting" AND abs:"language model" AND abs:"black-box" AND abs:API` | 20 | 20 | 2 |
| R38 | `abs:"model identification" AND abs:"language model" AND abs:"black-box"` | 2 | 2 | 0 |
| R39 | `abs:"RAG" AND abs:"data extraction" AND abs:attack AND abs:"black-box"` | 0 | 0 | 0 |
| R40 | `abs:"agents" AND abs:"reverse" AND abs:"vulnerability" AND abs:"binaries"` | 6 | 6 | 3 |
| R41 | `abs:"LLM" AND abs:"malware analysis"` | 39 | 39 | 1 |
| R42 | `abs:"agent" AND abs:"tool" AND abs:"infer" AND abs:"configuration" AND abs:"black-box"` | 3 | 3 | 0 |

## Hinweise

- Anfragen mit Gesamtzahl 0 liefern keine Treffer; arXiv-Boolean-Syntax mit Klammern/OR ist unzuverlaessig, ein Nullbefund beweist keine Nichtexistenz. Eine Anfrage mit 5398 Treffern (unscharfer OR-Ausdruck) ist Rauschen.
- Stand: 25 Kandidaten (IDs 600 bis 624), alle `scr:unsicher`, `src:preprint`, `peer:no`; Sammlung, PASTA-Stufe und Begruendung sind Vorschlaege aus dem Abstract, Screening bleibt beim Autor.
- Nicht aufgenommen, aber thematisch nah (Randtreffer): reine RE-/Dekompilierungs-Capability-Arbeiten (z. B. 2403.05286, 2605.10597, 2608.11469, 2609.05370), Fingerprinting/Watermarking zum IP-Schutz, Pickle-Scanner (2610.10735, 2607.17503), npm/PyPI-Malware-Erkennung, Prompt-Leaking-Abwehr (2412.13426, 2505.11459), RAG-Membership-Inference (2605.00955, 2609.14649).
- Ghidra-/IDA-Suchen liefern fast nur Capability-Arbeiten; direkter Sicherheitsbezug zu GhidraMCP nur in 2605.30667 und 2605.30677.
