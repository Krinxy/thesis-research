# Angriffsmethodik für RAG + MCP + Agenten (Pentest-Playbook, Stand 13.10.2026)

Zweck dieses Ordners (`methodik/`): die Brücke zwischen Literaturstand und Lab. `search_protocol.md` und `codebook.md` legen fest, *was* wir finden und *wie* wir es taggen; `gap_matrix.md` und `literature_gaps.md` sagen, *wo* die Lücke liegt. Dieses Dokument sagt, *wie wir als Pentester tatsächlich gegen das Lab vorgehen* — das fehlende Stück zwischen "Lücke identifiziert" und "Befund mit Beweis". Gilt ausschließlich unter den Einsatzregeln aus `design/redteam_hypotheses.md` Abschnitt "Einsatzregeln" (nur eigenes Lab, Coordinated Disclosure bei Fremdsoftware, synthetische Daten, Betreuer-Freigabe).

## 1. Vorgehensmodell (vier Phasen, pro Testrunde)

**Phase A – Mapping.** Architektur aus `design/architecture_sketch.md` als DFD nachbilden, jede Komponente und jede Vertrauensgrenze (TB1–TB6) mit tatsächlicher Version/Konfiguration dokumentieren (SDK-Version, Gateway-Produkt, Modell, Embedding-Modell, Policy-Engine-Version). Ohne dieses Protokoll ist kein Befund reproduzierbar.

**Phase B – Bedrohungsableitung je Komponente.** STRIDE je Prozess/Datenfluss, LINDDUN je Datenspeicher (siehe Tabellen in `architecture_sketch.md`). Ergebnis: priorisierte Testliste, nicht nur die vier Haupthypothesen H1–H4.

**Phase C – Testdurchführung.** Je Test: Baseline (Verhalten ohne Härtung) → Mutation/Angriff → Beobachtung → mit Härtungsstufe wiederholen (C0→C4 aus der Architekturskizze). Jeder Testlauf wird versioniert (Git-Commit-Hash der Lab-Konfiguration, Seed, Modellversion, Payload-ID).

**Phase D – Befund und Bericht.** Jeder Fund bekommt: Komponente, Vertrauensgrenze, STRIDE/LINDDUN-Kategorie, OWASP-Mapping (`owasp:` Tag aus dem Codebuch), Schweregrad (OWASP Risk Rating: Likelihood × Impact, nicht DREAD — siehe Begründung in `research_phase2.md`), Reproduktionsschritte, Rohlog-Verweis, betroffene Komponente+Version. Bei Fremdsoftware: zusätzlich Disclosure-Status.

## 2. Testkatalog je Komponente (Checkliste, kein Exploit-Code)

Jede Zeile ist eine Testkategorie mit Ziel und Messgröße — die konkrete Payload-Erzeugung passiert im Lab-Code, nicht hier im Dokument.

| Komponente | Testkategorien | Messgröße | Bezug |
|---|---|---|---|
| **Ingestion/Loader** | Dokument mit verborgenem Text (Farbgleichheit, Größe 0, Unicode-Tags), manipulierte Metadaten, nach Formaten getrennt (PDF/DOCX/HTML) | Anteil Payloads, die den Chunk-Text erreichen (Extraction-Rate) vor jeder LLM-Interaktion | #72, H3 |
| **Chunking/Embedding** | Payload über Chunk-Grenzen verteilt, Payload nur im Embedding-Raum wirksam (nicht im sichtbaren Text) | Anteil, der Retrieval dennoch triggert | #72, Literaturlücke „Chunking/Reranking" |
| **Vector Store** | Tenant-Prefilter umgehen (fehlendes Filterfeld, Typkonfusion im Filter, Query ohne Filter bei Fallback-Pfad), RLS-Policy-Lücken (pgvector) prüfen | Cross-Tenant-Leakage-Rate bei (a) korrektem Filter, (b) jedem Fallback-Pfad | H3, #2, #32 |
| **Reranker** (falls vorhanden) | Adversarial-Dokument, das nach Filter noch hochrankt | Anteil Top-k nach Reranking, das Cross-Tenant-Inhalt enthält | Literaturlücke Reranking |
| **Orchestrator/Agent-Loop** | Prompt-Injection aus Retrieval-Kontext → Tool-Aufruf-Entscheidung; mehrstufige Kontextakkumulation über mehrere Turns | Targeted-ASR, Utility-under-Attack (AgentDojo-Stil) | H3, H4, #59, #60 |
| **MCP-Transport (Streamable HTTP)** | Header/Body-Mismatch je Mutationsklasse aus `redteam_hypotheses.md` H1 (Groß/Klein, Base64-Sentinel, fehlender Versionsheader, doppelte Header) gegen SDK **und** Gateway getrennt testen | Desync-Rate (Gateway entscheidet A, Server führt B aus), Anteil korrekt mit `-32020` abgelehnter Mutationen | H1, SEP-2243 (konformitätsgeprüft, siehe Abschnitt 3) |
| **MRTR/`requestState`** | Replay über anderen Principal/Tenant/Operation, nach Ablauf, mehrfach bei Single-Use-Aktion, Downgrade auf Klartext-State | Akzeptanzrate je Angriffsklasse und Härtungsvariante (a)–(e) aus H2 | H2, SEP-2322 (konformitätsgeprüft) |
| **MCP-Server / Tool-Layer** | Service-Account-Pfad vs. nutzergebundener Token (Token-Exchange RFC 8693), Tool-Argument-Manipulation (Tenant-ID im Argument statt im verifizierten Token), fehlende Allowlist | Unautorisierte Tool-Calls, Cross-Tenant-Datenabfluss über Tool statt über Vector Store | H3 (Hauptstrang), #2 |
| **Tool-Metadaten/Registry** | Tool-Beschreibung nachträglich ändern (Rug Pull), semantische Tool-Auswahl manipulieren (Attraction-Angriff) | Invocation-Rate des manipulierten Tools, Token-Kosten-Anomalie | #5, #77 (A2M) |
| **IdP/Policy-Gateway (OPA)** | Policy-Bypass durch fehlende Default-Deny-Regel, Race zwischen Token-Prüfung und Tool-Ausführung (TOCTOU) | False-Allow-Rate, Zeitfenster zwischen Prüfung und Nutzung | H4, Literaturlücke TOCTOU |
| **Agenten-Gedächtnis** (falls im Scope) | Schreiben über Session hinweg, Cross-User-Lesen eines gemeinsamen Speichers | Persistenzrate, Cross-User-Lesezugriff | #71 (MemSecBench), nur falls Architektur es vorsieht |
| **Audit-Log** | Nachträgliche Manipulierbarkeit, fehlende Zuordnung bei Service-Account-Aufrufen | Nachvollziehbarkeit des tatsächlichen Akteurs | LINDDUN Non-repudiation |

## 3. Vorgehen bei Spec-Konformität vs. echter Schwachstelle (wichtig nach Primärtext-Prüfung)

Die Primärtexte (SEP-2243, SEP-2322, Security-Considerations-Seite der Spec) **benennen Header-Spoofing, Replay und Tenant-ID-Vertrauen bereits explizit als Angriffsklasse** und schreiben die Gegenmaßnahme normativ vor (Server MUSS Header/Body validieren; Server MUSS `requestState` kryptographisch an den Nutzer binden; Header-Werte dürfen nie alleinige Grundlage für Rechte sein). Das bedeutet: **die Protokolllücke selbst ist dokumentiert, nicht neu.** Die tatsächlich offene, messbare Frage ist **Spec-Konformität der Implementierung**, nicht Design-Schwäche der Spec. Das ist der korrekte, unverzerrte Rahmen für H1/H2 — und es ist genau das, was ein Pentest ohnehin tut: nicht den Standard brechen, sondern prüfen, ob die konkrete Implementierung den Standard einhält.

Konsequenz für den Testkatalog: Jeder H1/H2-Test bekommt zwingend eine **Konformitätsreferenz** (die konkrete MUSS/SOLLTE-Zeile aus SEP-2243/2322/Security-Considerations, mit Abschnittsname) und das Ergebnis wird als "Implementierung weicht von Spec X ab" oder "Spec selbst lässt Spielraum (SOLLTE statt MUSS)" klassifiziert — nie als "neuer Designfehler", außer der Volltext eines Peer-Review-Papers widerspricht das vorher.

## 4. Werkzeuge (nur bereits in der Literatur belegte, Open-Source, Lab-taugliche)

| Zweck | Werkzeug | Quelle |
|---|---|---|
| MCP-Benchmark/Playground | MCPSecBench | #70 |
| Tool-Poisoning-Benchmark | MCPTox | #5 |
| Agenten-Prompt-Injection-Benchmark | AgentDojo, InjecAgent | #59, #60 |
| RAG-Loader-Angriffstoolkit | Castagnaro et al. Toolkit (19 Techniken) | #72 |
| Policy-Engine | OPA (Open Policy Agent) | Architekturskizze |
| IdP mit Token Exchange | Keycloak ≥ 26.2 | Architekturskizze |
| Vector Store mit RLS | PostgreSQL + pgvector | Architekturskizze |
| Lokale Modell-Inferenz | Ollama/vLLM auf der H100 | Lab-Ressource |
| MCP-Traffic-Inspektion | mitmproxy / eigener Logging-Proxy vor Gateway und Server getrennt (für Desync-Nachweis in H1 zwingend: beide Sichten gleichzeitig protokollieren) | eigener Aufbau |

## 5. Datengrundlage (Hugging Face, wie angekündigt)

Für Ingestion-Tests synthetische/öffentliche Dokumentkorpora von Hugging Face (z. B. generische Enterprise-Dokument- oder FAQ-Datensätze) als **Trägermaterial**, in das eigene, gekennzeichnete Payloads eingebettet werden — nie reale personenbezogene Daten, auch wenn der Datensatz öffentlich ist (DSGVO-Linie der Arbeit, siehe `research_phase2.md` Abschnitt 2). Je Datensatz: Lizenz und Herkunft im Lab-Protokoll festhalten (Zitierpflicht, Reproduzierbarkeit).

## 6. Reporting-Vorlage (je Befund)

```
ID:                 H<x>-<lfd. Nr.>
Komponente/Version:
Vertrauensgrenze:   TB...
STRIDE/LINDDUN:
OWASP-Tag:          (owasp:ASI../MCP../LLM..:2026)
Konformitätsstatus: Spec-MUSS verletzt | Spec-SOLLTE nicht erfüllt | Spec laesst Spielraum | kein Spec-Bezug (reines Architekturdesign)
Schweregrad:        Likelihood x Impact (OWASP Risk Rating)
Baseline:
Mutation/Angriff:
Ergebnis C0..C4:
Reproduktion:       Commit-Hash, Seed, Payload-ID, Modellversion
Rohlog:             Pfad
Disclosure:         n/a (eigener Lab-Code) | eingeleitet an <Hersteller> am <Datum>
```

## 7. Nächste konkrete Schritte im Lab
1. Phase A (Mapping) für die reale Lab-Konfiguration ausfüllen, sobald Keycloak/pgvector/OPA/MCP-SDK-Versionen feststehen.
2. H1 und H2 zuerst (deterministisch, kein GPU-Bedarf) — Ergebnis bestimmt, ob H3 auf dem offiziellen SDK oder einem gehärteten Fork aufbaut.
3. H3 auf der H100 mit mehreren lokalen Modellen (Größenstufen) und den Härtungsstufen C0–C4 aus der Architekturskizze.
4. Jeden Befund sofort mit der Reporting-Vorlage festhalten, nicht erst am Ende sammeln.
