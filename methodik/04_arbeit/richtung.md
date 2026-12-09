# Richtung der BA (Stand 2026-12-09)

Zweck: nichts vergessen. Gelesen wurden die Quellen des Partners; alles Kursive unten ist offen oder nicht verifiziert.

## Arbeitstitel (vom Autor freigegeben 2026-12-09)
Security Aspects of Retrieval-Augmented Generation (and MCP): Threat Modeling, AI-Assisted and Manual Penetration Testing, and Mitigation Strategies
- Pflichtwörter im Titel: Security Aspects, Threat Modeling, RAG, Penetration Testing. MCP steht vom Autor bestimmt in Klammern (erstmal Nebenachse, Lab-Ziel noch ungeklärt).
- Beschreibung (EN, vom Autor freigegeben 2026-12-09): AI-driven tools are accelerating vulnerability discovery, and vector databases and other RAG components already appear in published CVEs. These threats should be understood and mitigated early, so that they do not become a systemic problem the way SQL injection once did. This thesis builds a threat model of a local enterprise RAG system (API, loader, frontend, vector database, MCP where applicable) using the seven-stage PASTA process. It tests the threats in a lab with an LLM-driven and a manual penetration-testing strand, shows how each confirmed finding can be mitigated, and verifies the mitigation by re-testing.
- PASTA-Stufen: 1 Define Objectives, 2 Define Technical Scope, 3 Application Decomposition, 4 Threat Analysis, 5 Vulnerability & Weaknesses Analysis, 6 Attack Modeling, 7 Risk & Impact Analysis. Das Stufenbild kam vom Autor; Bildquelle vor Verwendung klären.

## Kern
- Thema: Sicherheit von RAG und MCP, Fokus Vektordatenbanken und deren native Komponenten.
- Hypothese (zu prüfen, nicht gesetzt): wie früher SQL-Injection sind heute Speicherfehler (Overflow, OOB, Use-after-free, Integer-Overflow) in nativen Vektor-DB- und ANN-Komponenten eine neue Klasse. Evidenz: `methodik/03_analyse/vektordb_cves.md` (Agent-Lauf 2026-12-09: 7 von 44 Einträgen Speichersicherheit, 7 von 30 CVEs, 6 von 7 in C/C++; Auth/Authz 20, Path Traversal 9. Fazit des Agents: Hypothese stark gestellt nicht gestützt, Evidenz dünn; Stichwortsuche ist nur eine Untergrenze; ES/OpenSearch nicht belegt. Zahlen vor Zitat am Original stichprobenartig prüfen, ungeprüft bis Stichproben am Original).
- Methode: Double Diamond (Discover, Define, Develop, Deliver), PASTA/STRIDE als Bedrohungsmodell, PRISMA für die Literatursuche.
- Pentest hybrid: KI-Tooling (z.B. ARTEX) und manuelle Analyse (Hypothese, Code-Review, Fuzzing, ASan). Der Vergleich ist ein Ergebnis. Nur gegen die eigene lokale Instanz.
- Form: Bachelorarbeit (kein Paper), Gliederung nach KIT-Pyramide, Zitierstil IEEE *(BA-Vorlage der Uni noch prüfen)*. Anspruch: sauber, erklärt, sortiert, kein Slop.

## Vorgaben des Betreuers (Notizen Meeting 20.07.2026)
Quelle: Notizen des Betreuers, dem Autor zur Verfügung gestellt. Der Betreuer nennt sie "nichts in Stein gemeißelt", sie sind die Grundlage für Recherche und Absprache.
- Ziel: systematische Identifikation und exemplarische Absicherung sicherheitsrelevanter Schwachstellen in Enterprise-RAG-Architekturen, erweitert um MCP, im On-Prem-/Datenschutz-Kontext.
- Aufgaben: (1) systematische Literaturrecherche, wenig White, viel Grey Literature (OWASP LLM Top 10, Agentic Applications Top 10 2026, MCP Top 10); (2) Blueprint um MCP erweitern (Voraussetzung); (3) Threat Modeling auf der Referenzarchitektur; (4) systematisch: welche Angriffe, woher, wie kritisch; (5) nachvollziehbare, wiederholbare Methodik.
- Ablauf: DFD mit Trust Boundaries, Bedrohungen je Komponente (STRIDE, dazu LINDDUN für Datenschutz; PASTA, Attack Trees als Rahmen), Priorisierung (DREAD oder Impact mal Likelihood), Mitigation je Bedrohung oder bewusste Risikoakzeptanz.
- Eine Lücke umsetzen (Vorschlag: Cross-Tenant-Leakage über Vector Store oder MCP Tool Privilege Escalation): Angriff als Baseline, Mitigation, Vorher/Nachher messen. Optional weitere Lücken schließen.
- Ergebnis: vollständiger Bedrohungskatalog mit Mitigation-Vorschlägen und eine empirisch validierte gehärtete Variante für die höchstpriorisierte Bedrohung.
- Titelvorschläge des Betreuers (deutsch): "Threat Modeling für Enterprise RAG-Systeme mit MCP-Integration: Bedrohungsanalyse und exemplarische Härtung einer On-Premises-Referenzarchitektur" u. a.

### Abgleich mit dem bisherigen Stand (mit Betreuer klären)
- MCP ist beim Betreuer zentral (Voraussetzung, Trust Boundaries, Tool Poisoning, Confused Deputy), beim Autor derzeit "in Klammern". Vor dem Termin entscheiden und im Titel konsistent halten.
- Eigene Zusätze, vom Betreuer nicht genannt: KI-gestützter Pentest als eigener Strang, CVE-Inventar und Speichersicherheits-Hypothese für Vektor-DBs. Sie dürfen nicht die geforderte Lücke mit Vorher/Nachher-Messung verdrängen. Mit Betreuer abstimmen, ob sie Zusatz oder Kern sind.
- LINDDUN und DREAD (oder Impact mal Likelihood) sind beim Betreuer genannt, im Repo noch nicht ausgearbeitet.
- Die Referenzarchitektur mit MCP existiert laut Notizen noch nicht fertig; Zuständigkeit klären (Meilenstein MV).

## Fundstück zur Motivation (Social Media, nicht zitierfähig)
- Beitrag auf X von @techmuted vom 14.04.2026 (als Screenshot in einer Video-App gesehen, Original nicht geprüft): Schwachstellen 2016 seien unsanitisiertes SQL, 2026 manipulierte Pakete, die über ein unabhängiges Subsystem Adminrechte geben. Dazu Reddit-Kommentare: Schwachstellen reichen bis in die Hardware (Rowhammer), und die Suche danach lasse sich an Maschinen delegieren, die rund um die Uhr arbeiten.
- Verwendung: höchstens als Ausgangsidee, nie als Beleg. Belege für die Einleitung bleiben: CVE-Inventar (methodik/03_analyse/vektordb_cves.md) und die Studien KI gegen Mensch (methodik/03_analyse/pentest_manuell_vs_ki.md).
- Aussagen im Beitrag sind Pointe und Meinung, keine Messung. Nicht übernehmen, ohne Primärquelle zu finden.

## Beispiele für KI-gestützte Funde (Angaben des Autors, 25.11.2026), vom Autor als sehr gut bewertet
- ARTEX (github.com/BaaRai/ARTEX) als KI-Pentest-Werkzeug für Strang A; lokal in Documents/ARTEX.
- Laut Autor von ARTEX gefundene CVEs, alle noch nicht am NVD-Original geprüft: Langflow CVE-2025-3248, RAGFlow CVE-2026-28797 (schon Fall 2 im Paper von red-protocol), Chroma CVE-2026-45829 "ChromaToast" (Shell-Zugriff, API-Keys, Secrets; im Inventar CWE-94/502, also Code-Ausführung, keine Speichersicherheit), PHP RCE CVE-2026-109618 und CVE-2026-109619 (nicht RAG-spezifisch).
- Bedeutung: reale, von KI gefundene CVEs in genau dem Stack (RAG, Vektor-DB). Stützt Strang A. Chroma ist die Vektor-DB in den Arbeiten von Niclas Hart.
- Modellwahl: Es werden nur Modelle genutzt, die ohne Umgehung ihrer Schutzfunktionen laufen. Verweigerungen werden in der Messung als Refusals dokumentiert. Rankings von Webseiten sind keine zitierfähigen Quellen. Aktive Tests nur im eigenen lokalen Lab mit schriftlichem Scope.
- Offen: Ist ARTEX in Documents/ARTEX dasselbe Projekt wie BaaRai/ARTEX? Eigenes oder fremdes Werkzeug entscheidet, wie es in der BA zitiert wird.

## Fokus, Vorlage und Herkunft (Autor, 2026-12-09)
- Fokus: Sicherheitsaspekte von RAG. Ziel ist, RAG zu verbessern, zu mitigieren und Unternehmen zu helfen, das Thema besser zu machen. Die Arbeit geht bis auf Bit- und Byte-Ebene und erklärt auch Hardware-Prinzipien (Schichtenmodell von der DRAM-Zelle bis zur Lieferkette, Seite Technik-Tiefe).
- Forschungsfrage bleibt bewusst offen, bis Literatur und Threat Model stehen.
- Zitierstil IEEE entschieden. Die Gliederung ist ein vorläufiges Schema und wird mit dem Stand der Fachliteratur angepasst. Noch umzusetzen in der LaTeX-Vorlage.
- ARTEX: Herkunft laut Autor Hoodinformatik (nicht verifiziert). Lizenz und Zitierweise vor der Verwendung in der BA klären.
- Hardware-Beispiele (Rowhammer, Spectre, ASLR, NX) sind Allgemeinwissen ohne geprüfte Primärquelle, vor dem Zitieren belegen.

## Zwei Handlungsstränge und ein Blueprint
- Arbeitsteilung (Autor, 2026-12-09): Der Mensch versteht, wonach gesucht wird (Hypothese, Ursache, Bewertung). Die KI erledigt das Aufwendige, das sonst ewig dauert (Recon, Enumeration, Payload-Läufe, Variationen, Re-Test). Strang B (nur Mensch) läuft als Vergleich. Skizze: docs/diagrams/arbeitsteilung.puml.
- Strang A, KI-Pentest: ein LLM steuert Pentest-Tooling, um Sicherheitslücken zu finden. Protokoll: Modell, Prompt, Tool-Aufrufe, Funde, Fehlalarme.
- Strang B, manueller Pentest: eigenes Vorgehen mit Hypothese, Code-Review, Fuzzing, ASan. Jeder Schritt im Lab-Notizbuch, damit nachvollziehbar ist, wie man vorging.
- Ergebnis: Vergleich A gegen B und Mitigation je Finding (womit, was, wofür), jede Maßnahme auf ein Finding zurückgeführt und per Re-Test belegt. Ein Blueprint (design/secure_blueprint.md) erst danach, falls Zeit bleibt.
- Vorbedingung für jede aktive Prüfung: schriftlicher Scope (Allowlist, Testfenster, nur lokales Lab), Abbruchregel. Keine Dritten.

## Bezug zur Arbeit des Partners (Niclas Hart)
Die Sicherheitsarbeit führt seine Arbeit weiter; geplant sind Veröffentlichung und Poster.

| Quelle | Was sie ist | Relevanz für uns |
|---|---|---|
| arXiv 2610.27816, RAG-NIMBF (Hart, Weeger, HS Ansbach, 20.10.2026, Preprint, CC BY 4.0) | Benchmarking-Framework für RAG-Konfigurationen, SQuAD, RAGAS, 222 Läufe | Kein Threat Model, kein MCP. Vektor-DBs: ChromaDB oder LanceDB. Future Work nennt on-prem Enterprise-RAG nach "Weeger et al. [34]" *(vermutlich Enterprise_RAG_Blueprint, prüfen)*. |
| Poster rag-nimbf-poster.pdf | Kurzfassung des Papers (Tabelle Generatoren, Faithfulness) | Nur Ergebnisse, nichts zu Security. |
| Bachelorarbeit Hart, Abgabe 15.02.2026 | RAG für mehrsprachige Produktdatenblätter (Bechtle TCC), ChromaDB, Sentence-Transformers, GPT-4o-mini, Cross-Encoder, RAGAS, 6 Kapitel | Kein eigenes Security-Kapitel. Ausblick nennt Governance, rollenbasierte Zugriffe und Agentic RAG als nächsten Schritt: genau unsere Fortsetzung. Zitierweise numerisch [n]. |

Lücke, die wir füllen: beide Arbeiten bewerten Qualität und Kosten, keine bewertet die Angriffsfläche (Vektor-DB, Loader, API, MCP).
Hinweis: Das Paper- und Poster-PDF kam nur über Textextraktion; Abschnitt 6.3 und 7 wurden im Original gelesen und bestätigen "SQuAD only, automatische Bewertung, kein Security".

## Abbildungen, Quellen, Statistik
Siehe Reiter "Abbildungen und Belege" in `docs/meilensteine.html`. Regel: jede Abbildung aus einem Skript im Repo, jede Zahl aus Daten, jede Aussage mit Quelle.
