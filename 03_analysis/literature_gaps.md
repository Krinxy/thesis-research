# Literaturdichte und ausdrücklich genannte Lücken (Phase 4, Stand 13.10.2026)

Ziel: Red-Team-Literatur erweitern und dabei anhand der Limitations-/Future-Work-Aussagen der SoKs sowie einer Dichteauswertung herausfinden, welche Themen kaum bearbeitet sind. Quellen mit # verweisen auf `01_literature/data/sources.csv` (IDs 79 bis 165 sind neu).

## 1. Was neu im Korpus ist
- 87 neue Quellen (IDs 79 bis 165), alle über die arXiv-API gefunden und per Titelabgleich verifiziert (`01_literature/verify.md`: kein Titelkonflikt in diesem Block). Alle liegen in Zotero `01_Inbox` mit `scr:unsicher`.
- **Legitimität:** "existiert und ist korrekt zitierbar" ist geprüft. "Begutachtet" ist **nur** aus arXiv-Kommentaren/`journal_ref` übernommen (20 Einträge mit Typ `W`, z. B. ICLR 2026, DSN 2026, IEEE S&P 2026, NAACL 2025, ACSAC 2025, ICML 2026, IEEE TDSC 2025). Diese Venue-Angaben sind **nicht am Verlag verifiziert** (steht in der Notiz). Alle anderen sind Preprints; kein Preprint trägt allein eine zentrale Aussage.
- Gelesen wurden bei diesem Block nur Titel, arXiv-Abstract-Snippets und Kommentare. Die Evidenzstufe `ev:` ist deshalb "ungeprueft" und wird erst beim Screening am Volltext vergeben.

## 2. Ausdrücklich genannte Lücken in den SoKs
| Quelle | Genannte Lücke (sinngemäß) |
|---|---|
| Memory-SoK (#164, 2604.16548) | Verfügbarkeitsangriffe auf Agenten-Gedächtnis (Write-Flooding, Retrieval-Latency-Poisoning, Reflection-Loop-Denial) laut Autoren "architecturally plausible but empirically unstudied", nicht in begutachteter Studie gezeigt; Store- und Forget-Phase je nur ca. 5 % der Arbeiten; Vertraulichkeit "sparsely studied"; "write-gate validation and post-deletion verification are shared blind spots"; kein Protokoll für Löschen über mehrere Speicher; statische Evaluationen überschätzen Robustheit, adaptive Cross-Session-Tests fehlen. Interessenkonflikt: Autoren gehören zu einem Memory-OS-Anbieter. |
| Trust-Authorization-SoK (#165, 2512.06914) | Fehlende standardisierte "Intent Languages" und Semantic-Audit-Werkzeuge; statische Berechtigungssätze sind formal nicht verifizierbar (Unentscheidbarkeitsargument), kontextabhängige Modelle nötig; Autoren weisen darauf hin, dass das Korpus Grey Literature enthält. |
| MCP-SoK (#10, 2512.08290) | Formale Verifikation für MCP "remains largely open"; fehlende Nutzersichtbarkeit; Cross-Tenant-Leckage und Datenminimierung/Audit werden nur als Governance-Anforderung genannt (Abschnitt 8.2), nicht gemessen. |
| Execution-Security-SoK (#58, 2607.05743) | Policy-Studien: 69 bis 98 % realer Denylists scheitern, kein Isolationspapier testet seine Abwehr unter dieser Bedingung; TOCTOU und MCP-Bedrohungen getrennt untersucht; ehrliche Policy-Autoren werden vorausgesetzt; harmlose, aber unbeabsichtigte Aktionen bis 17,1 % von keinem Access-Control-Paper adressiert. |

## 3. Dichte im Kandidatenpool
Pool: 479 Papers aus 38 arXiv-Queries (Titel + Abstract; Regex-Zählung). **Der Pool ist durch meine Queries geprägt**, die Zahlen zeigen Tendenzen, keine Häufigkeiten der Gesamtliteratur.

| Thema | Treffer gesamt | davon im Titel | Einschätzung |
|---|---|---|---|
| Indirect Prompt Injection | 139 | 65 | dicht |
| RAG-Poisoning | 100 | 57 | dicht |
| Audit/Provenance (unscharfes Muster) | 103 | 25 | teils Rauschen |
| Agenten-Gedächtnis | 90 | 29 | dicht |
| Autorisierung/Privilegien/Confused Deputy | 91 | 32 | dicht, aber wenig gemessen in Multi-Tenant |
| MCP allgemein | 88 | 48 | dicht |
| Agent Skills/Supply Chain | 46 | 32 | wächst schnell |
| Membership/Extraktion (RAG) | 27 | 20 | mittel |
| Chunking/Reranking/Loader | 25 | 5 | dünn |
| Tool-Poisoning-Metadaten | 23 | 3 | mittel |
| Side Channels (KV-Cache/Timing) | 17 | 9 | dünn, aber vorhanden |
| Löschen/Unlearning | 13 | 6 | dünn |
| Tenant/Multi-Tenant | 29 | 8 | dünn |
| MCP-Gateway/Enterprise-Auth | 13 | 4 | dünn |
| Verfügbarkeit/DoS/Ressourcen | 10 | 5 | dünn |
| Stateless/Header/Parser-Differenzen | 7 | 2 | sehr dünn |
| TOCTOU/Race | 7 | 3 | sehr dünn |
| Sampling/Elicitation | 5 | 0 | sehr dünn |

## 4. Dünn besetzte Themen und Bezug zur Arbeit
| Dünne Stelle | Gefundene Nähe-Literatur | Bezug zu Hypothese | Nächster Suchschritt |
|---|---|---|---|
| Header/Body-Parser-Differenzen bei MCP | **Kein MCP-Paper.** Web-Vorarbeiten: WAFFLED (Parsing-Differenzen gegen WAFs, ACSAC 2025, 2503.10846) und HTTP Request Synchronization (2510.09952) | H1 | Suche in IEEE/ACM/USENIX nach "parser differential", "HTTP desync", "gateway policy bypass" gemeinsam mit "LLM tools"; SEP-Texte lesen |
| `requestState`/Zustand durch den Client | Kein Paper; nur Spec und Blog (#67, #73) | H2 | Suche nach "client-held state", "stateless session tokens", "JWT replay" im Agentenkontext |
| Sampling/Elicitation als Angriffsfläche | 5 Treffer, 0 im Titel; Unicode-Konzelung in Tool-Metadaten (2607.05744) | Randthema | Unit-42-/Trail-of-Bits-Berichte als Grey Literature prüfen |
| Tenant-Isolation für Tool-Agenten | "The Stochastic Deputy" (2609.14780), "Enterprise AI Must Enforce Participant-Aware Access Control" (2509.14608), AgentRaft (2603.07557) | H3 (Kernthema) | Volltexte lesen und gegen die Gap-Aussage abgrenzen |
| Löschen im RAG (DSGVO Art. 17) | "Ghost Vectors" (2606.18497), RAG-Unlearning (2410.15267) | Datenschutz-Kapitel, LINDDUN | Experiment denkbar: Wirkt Löschen in pgvector/HNSW tatsächlich? |
| Verfügbarkeit | Ressourcen-Amplifikation über Tool-Ketten (2601.10955), OTora (2605.08876, ICML 2026), Endlosschleifen (2607.01641) | optionaler Test-Strang | gegen Gateway-Rate-Limits (MCP) prüfen |
| Komposition/TOCTOU | "When Safe Skills Collide" (2606.00448), TOCTOU-Agenten (2508.17155, 2603.00476) | H4 | ChainWatch-Behauptung (#76) mit eigener Messung prüfen |
| Side Channels in geteiltem Serving | Dutzende Einzelpapers (u. a. 2409.20002, 2602.20595, 2605.30613, 2606.21842, 2603.10726) | Threat Model On-Prem-Serving | In DFD als Bedrohung aufnehmen; Messung nur bei Zeit |
| Ingestion (Loader, PDF) | Data Loaders (#72), CrackedPDFs (2607.19396), "Survival of PI in realistic RAG" (2605.28017) | H3 Einstieg | Zusammenspiel Chunking/Reranking prüfen (2606.11265) |

## 5. Offene Prüfpunkte
1. Venue-Angaben der 20 `W`-Einträge am Verlag/Proceedings verifizieren, erst dann `peer:yes`.
2. Screening aller 87 neuen Einträge am Abstract; erst danach Volltext und `ev:`/`owasp:`-Tags.
3. Die Dichteauswertung mit unabhängigen Suchstrings (andere Datenbanken) wiederholen, bevor "dünn besetzt" in der Arbeit steht.
4. In der Arbeit Grey Literature (Spec-Blogs, Herstellerberichte) getrennt von begutachteten Quellen ausweisen.
