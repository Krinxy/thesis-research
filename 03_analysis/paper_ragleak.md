# RAGLeak (arXiv 2610.25937) im PASTA-Raster

Stand: 24.10.2026. Quelle: PDF `2610.25937v1.pdf` (22 Seiten, vom Autor bereitgestellt, vollständig per Text extrahiert) und arXiv-API (ID, Titel, Datum bestätigt). Peer-Review-Status unbekannt: arXiv-Preprint v1 vom 19.10.2026, `src:preprint`, `peer:no` bis zur Verifikation.

## 1. Was das Paper tut

Chen, Cheng, Xiao, He, Shi, OuYang, Zhang, Fang, Lo, Chen: *RAGLeak: Supply-Chain Privacy Backdoors in Retrieval-Augmented Generation*.

- **Angreifer**: stellt einen Generator (LLM oder LoRA-Adapter) bereit, z. B. auf einer Modellplattform. Er kennt weder Retriever noch Wissensbasis des Opfers und hat nur Black-Box-Zugriff auf das fertige RAG-System.
- **Mechanismus**: Bei Trigger (Standard: Emoji) gibt der Generator die abgerufenen privaten Dokumente nicht wörtlich aus, sondern **reversibel verschleiert** (im Paper: Zeichenumkehr). Ein Hilfs-LLM rekonstruiert sie. Verbatim- und Paraphrase-Backdoors (Peng et al. 2024) sind der Vergleich.
- **Befund** (laut Abstract/Experimente, nicht von mir nachgerechnet): bis zu 100 % ASR, begrenzter Utility-Verlust, höchstens 10 Prozentpunkte ASR-Verlust gegen Detektoren (Similarity-Detection, SelfDefend, CanaryRAG), bleibt nach Clean-Fine-Tuning und über Modellgrößen/-versionen wirksam.
- **Setup**: bge-large-en-v1.5 als Retriever, top-3; Generatoren Qwen2.5-3B, Llama-3.2-3B, Ministral-3-3B; Daten HealthCare, EnronQA, CodeSearchNet; LoRA, Poisoning-Rate 0,4.
- **Limitationen laut Autoren**: keine Abdeckung von Zugriffskontrollen auf der Wissensbasis und weiteren Retrieval-Architekturen; nur ein Encoding; nur drei Verteidigungen, keine adaptiven oder dedizierten Backdoor-Removal-Methoden.

## 2. Einordnung in die Bedrohungsmodelle der BA

| Aspekt | RAGLeak | Bezug BA (Enterprise/On-Prem, RAG + MCP + Agent) |
|---|---|---|
| Trust Boundary | `tb:orch-llm`, Modell-Supply-Chain (Download des Generators) | Im Architekturentwurf bisher nicht als eigene Grenze geführt (Vorschlag: neue Grenze "Modellbeschaffung") |
| Komponente | `comp:llm` (Generator), indirekt `comp:vectorstore` (Opfer der Daten) | |
| STRIDE (Vorschlag) | I (Information Disclosure), T (Tampering am Modell) | Autor vergibt final |
| LINDDUN (Vorschlag) | Dd (Data disclosure) | |
| OWASP | nicht abgeleitet, Autor vergibt manuell | |
| Schutzwirkung | Output-seitige Detektion greift kaum | Zugriffskontrolle auf Retrieval-Ebene (RLS/ABAC) begrenzt, **was** der Generator überhaupt sieht, nicht was er daraus macht |

Wichtigste Folgerung für die Arbeit (Hypothese, vom Autor zu bestätigen): Jede Mitigation, die nur am Ausgang des Generators ansetzt (DLP, Similarity), ist gegen einen kompromittierten Generator schwach. Das stützt Maßnahmen davor (Herkunftsprüfung/Attestierung des Modells, Minimierung des Kontexts, Egress-Kontrolle) und passt zum bereits dokumentierten Muster in `03_analysis/design/consistent_attack_pattern.md`. Das Paper testet **keine** Mitigation mit Vorher/Nachher-Kennzahlen im Sinne von `ev:vn`, nur Detektionsbasislinien.

## 3. PASTA-Stufen (Folie des Autors)

| Stufe | Was RAGLeak liefert |
|---|---|
| 1 Define Objectives | wenig; Motivation: sensible Dokumente (Medizin, Mail, Code) in internen Wissensbasen |
| 2 Technical Scope | externe Generatoren und LoRA-Adapter (Appendix E.1: z. B. IBM-Granite-RAG-Adapter auf öffentlichen Repos) als Abhängigkeit |
| 3 Decomposition | Pipeline Retriever → Kontext → Generator; der Generator ist der nicht vertrauenswürdige Teil |
| 4 Threat Analysis | Angreifermodell mit Fähigkeiten und Ziel (Abschnitt 3 des Papers) |
| 5 Vulnerability/Weakness | Schwäche: Vertrauen in Modellgewichte; keine CVE/CWE-Einordnung im Paper (zu prüfen) |
| 6 Attack Modeling | vollständiger Angriffsablauf plus Poisoning-Konstruktion; nachspielbar (Code laut Paper anonymisiert verlinkt, Verfügbarkeit nicht geprüft) |
| 7 Risk & Impact | nur Leakage-Metriken (ASR, ROUGE-L), keine Risikobewertung; Mitigation nur als Detektionsvergleich |

Für den BA-Kernmechanismus (Lücke zeigen, mitigieren, Architektur umbauen, denselben Angriff wiederholen) ist RAGLeak ein Kandidat für **Stufe 6**: ein Angriff, der an der Original-Architektur nachgespielt werden kann.

## 4. Verwandte Paper

43 neue arXiv-Kandidaten, per arXiv-API geholt (Titel, Autoren, Datum, Abstract), in sechs Gruppen:
A Seed, B RAG-Backdoor/Extraktion, C Detection/Defense, D Modell-Supply-Chain, E Agent/MCP-Backdoor, F PASTA/Threat-Modeling.

- Bewertung: `01_literature/paper_ratings.xlsx` (Blatt "Bewertung"; Sterne für Abstract und Conclusion per Dropdown, Schnitt automatisch; Blatt "Korpus (bestehend)" mit den 340 vorhandenen Quellen zum Mitbewerten).
- Dry-Run: `01_literature/data/dryrun_ragleak.csv` (alle `scr:unsicher`, `src:preprint`, `peer:no`; `ev:`/`owasp:`/`stride:` bewusst leer). **Nicht gepusht.** Duplikatprüfung gegen `01_literature/data/dryrun.csv`, `01_literature/data/zotero_extras.csv` und `01_literature/data/zotero_library.json` (ID und Titel): keine Treffer.
- Erzeugt von `tools/scripts/build_ragleak_excel.py`. Bereich, PASTA-Stufe und Themen darin sind meine Vorschläge aus den Abstracts.

Nicht geprüft: Venue und Peer-Review der Kandidaten; Conclusion-Texte (PDF-Link je Zeile, der Autor liest sie beim Bewerten).

## 5. Nächste Schritte

- [ ] Sterne vergeben, dann Auswahl für Zotero festlegen.
- [ ] Nach Freigabe: `python tools/scripts/zotero_push.py` mit der gefilterten `01_literature/data/dryrun_ragleak.csv` (erst Dry-Run).
- [ ] Verfügbarkeit von Code/Daten zu RAGLeak und Peer-Review-Status später prüfen (Venue noch unbekannt).
- [ ] Prüfen, ob "Modellbeschaffung" als eigene Trust Boundary in `03_analysis/design/architecture_sketch.md` aufgenommen wird.
