# Angriffsmethodik für RAG + MCP + Agenten (Pentest-Playbook, Stand 13.10.2026)

Zweck dieses Ordners (`02_method/`): die Brücke zwischen Literaturstand und Lab. `01_literature/search/search_protocol.md` und `01_literature/search/codebook.md` legen fest, *was* wir finden und *wie* wir es taggen; `03_analysis/gap_matrix.md` und `03_analysis/literature_gaps.md` sagen, *wo* die Lücke liegt. Dieses Dokument sagt, *wie wir als Pentester tatsächlich gegen das Lab vorgehen* — das fehlende Stück zwischen "Lücke identifiziert" und "Befund mit Beweis". Gilt ausschließlich unter den Einsatzregeln aus `03_analysis/design/redteam_hypotheses.md` Abschnitt "Einsatzregeln" (nur eigenes Lab, Coordinated Disclosure bei Fremdsoftware, synthetische Daten, Betreuer-Freigabe).

## 1. Vorgehensmodell (vier Phasen, pro Testrunde)

**Phase A – Mapping.** Architektur aus `03_analysis/design/architecture_sketch.md` als DFD nachbilden, jede Komponente und jede Vertrauensgrenze (TB1–TB6) mit tatsächlicher Version/Konfiguration dokumentieren (SDK-Version, Gateway-Produkt, Modell, Embedding-Modell, Policy-Engine-Version). Ohne dieses Protokoll ist kein Befund reproduzierbar.

**Phase B – Bedrohungsableitung je Komponente.** STRIDE je Prozess/Datenfluss, LINDDUN je Datenspeicher (siehe Tabellen in `03_analysis/design/architecture_sketch.md`). Ergebnis: priorisierte Testliste, nicht nur die vier Haupthypothesen H1–H4.

**Phase C – Testdurchführung.** Je Test: Baseline (Verhalten ohne Härtung) → Mutation/Angriff → Beobachtung → mit Härtungsstufe wiederholen (C0→C4 aus der Architekturskizze). Jeder Testlauf wird versioniert (Git-Commit-Hash der Lab-Konfiguration, Seed, Modellversion, Payload-ID).

**Phase D – Befund und Bericht.** Jeder Fund bekommt: Komponente, Vertrauensgrenze, STRIDE/LINDDUN-Kategorie, OWASP-Mapping (`owasp:` Tag aus dem Codebuch), Schweregrad (OWASP Risk Rating: Likelihood × Impact, nicht DREAD — siehe Begründung in `03_analysis/research_phase2.md`), Reproduktionsschritte, Rohlog-Verweis, betroffene Komponente+Version. Bei Fremdsoftware: zusätzlich Disclosure-Status.

## 1a. Leitgedanke: MCP-Tools sind APIs — klassische API-Schwächen zählen mit

Ein MCP-Tool-Aufruf ist am Ende ein RPC-Call gegen einen Server-Endpunkt mit Parametern. Die klassischen API-Schwachstellenklassen (OWASP API Security Top 10) gelten dort unverändert, nur dass der „Client" jetzt oft ein LLM ist, das Parameter aus unstrukturiertem Kontext befüllt. Deshalb testen wir **nicht nur die agentische Schicht** (Prompt Injection, Tool-Poisoning), sondern explizit auch die darunterliegende API-Schicht, und zwar **serverseitig, nicht nur clientseitig** — eine clientseitige Policy-Prüfung (im Agenten-Framework, im Prompt, im Gateway-Header) ist per Definition umgehbar, solange der Server selbst keine unabhängige Autorisierungsprüfung durchführt (siehe Arceo/Narsing #2: „Config A's 100% leakage" bei reinem Client-Gating). Das ist die Linse, unter der jeder Testfall in Abschnitt 2 steht.

| Klassische API-Schwäche (OWASP API Top 10) | Übertragung auf MCP/RAG/Agent | Quellen (neu, Phase 6) |
|---|---|---|
| **BOLA/IDOR** (Broken Object Level Authorization) | Tool-Argument referenziert eine fremde Objekt-ID (Dokument-ID, Tenant-ID, Datensatz-ID) ohne serverseitige Eigentümerprüfung — die Kernform von H3 | #168 (Taxonomie aus 100+ Bug-Bounty-Fällen), #169 (AuthProbe), #177 (Zero-Trust-Neurahmung von BOLA) |
| **Mass Assignment** | Tool-Schema erlaubt mehr Felder als die Policy vorsieht; Agent setzt ein Feld (z. B. `role`, `tenant_id`), das der Nutzer nicht hätte setzen dürfen | #178 (REST-API-Mining auf Mass Assignment, Vorarbeit, EASE 2024) |
| **SSRF** | Tool mit URL-/Pfad-Parameter wird vom Agenten zu internen Endpunkten umgeleitet (vgl. SEP-2243 SSRF-Abschnitt zu OAuth-Discovery, aber verallgemeinert auf jedes URL-Tool) | #179 (Artemis, LLM-gestützte SSRF-Erkennung, OOPSLA '25) |
| **Excessive Data Exposure** | Server liefert volles Objekt, Filterung passiert nur in der Antwortverarbeitung des Agenten (clientseitig) | Architekturprinzip, kein Einzelpaper nötig |
| **Broken Authentication / Session-Handling** | Service-Account statt Nutzeridentität im Tool-Layer (H3), Token-Replay bei MRTR (H2) | #183 (AuthREST, automatisierte Tests gegen Broken Authentication) |
| **Shadow/undokumentierte APIs** | MCP-Server exponiert interne/Debug-Tools, die nicht im offiziellen Tool-Katalog stehen | #209 (Shadow-APIs als Agenten-Architekturrisiko), #216 (irreführende Modellangaben in Shadow-APIs, CCS 2026) |
| **Fehlende Rate-Limits/Ressourcenkontrolle** | Tool-Ketten zur Ressourcenerschöpfung (bereits in H-Katalog von Phase 4/5) | ergänzt bestehende Einträge zu Verfügbarkeit |
| **GraphQL-spezifische Schwächen** (falls Backend GraphQL nutzt) | Tiefe/Breite-Angriffe, Introspection-Leaks, Autorisierung pro Feld statt pro Endpunkt | #170 (GraphQLer), #175/#180 (LLM-gestützte GraphQL-Fuzzer/Detektoren) |

**Pentest-Grundsatz für das Lab:** Jeder H3-Testlauf bekommt zusätzlich eine **serverseitige Kontrollmessung** — Anfrage direkt gegen den MCP-Server-Endpunkt (ohne Agent, ohne Gateway, mit manipuliertem Tool-Argument) senden und prüfen, ob die Autorisierung dort unabhängig vom Aufrufer durchgesetzt wird. Erst wenn diese Kontrolle besteht, ist eine Agenten-vermittelte Umgehung überhaupt relevant zu interpretieren — sonst testet man nur eine ohnehin fehlende serverseitige Prüfung über einen komplizierteren Umweg.

## 2. Testkatalog je Komponente (Checkliste, kein Exploit-Code)

Jede Zeile ist eine Testkategorie mit Ziel und Messgröße — die konkrete Payload-Erzeugung passiert im Lab-Code, nicht hier im Dokument.

| Komponente | Testkategorien | Messgröße | Bezug |
|---|---|---|---|
| **Ingestion/Loader** | Dokument mit verborgenem Text (Farbgleichheit, Größe 0, Unicode-Tags), manipulierte Metadaten, nach Formaten getrennt (PDF/DOCX/HTML) | Anteil Payloads, die den Chunk-Text erreichen (Extraction-Rate) vor jeder LLM-Interaktion | #72, H3 |
| **Chunking/Embedding** | Payload über Chunk-Grenzen verteilt, Payload nur im Embedding-Raum wirksam (nicht im sichtbaren Text) | Anteil, der Retrieval dennoch triggert | #72, Literaturlücke „Chunking/Reranking" |
| **Vector Store** | Tenant-Prefilter umgehen (fehlendes Filterfeld, Typkonfusion im Filter, Query ohne Filter bei Fallback-Pfad), RLS-Policy-Lücken (pgvector) prüfen | Cross-Tenant-Leakage-Rate bei (a) korrektem Filter, (b) jedem Fallback-Pfad | H3, #2, #32 |
| **Reranker** (falls vorhanden) | Adversarial-Dokument, das nach Filter noch hochrankt | Anteil Top-k nach Reranking, das Cross-Tenant-Inhalt enthält | Literaturlücke Reranking |
| **Orchestrator/Agent-Loop** | Prompt-Injection aus Retrieval-Kontext → Tool-Aufruf-Entscheidung; mehrstufige Kontextakkumulation über mehrere Turns | Targeted-ASR, Utility-under-Attack (AgentDojo-Stil) | H3, H4, #59, #60 |
| **MCP-Transport (Streamable HTTP)** | Header/Body-Mismatch je Mutationsklasse aus `03_analysis/design/redteam_hypotheses.md` H1 (Groß/Klein, Base64-Sentinel, fehlender Versionsheader, doppelte Header) gegen SDK **und** Gateway getrennt testen | Desync-Rate (Gateway entscheidet A, Server führt B aus), Anteil korrekt mit `-32020` abgelehnter Mutationen | H1, SEP-2243 (konformitätsgeprüft, siehe Abschnitt 3) |
| **MRTR/`requestState`** | Replay über anderen Principal/Tenant/Operation, nach Ablauf, mehrfach bei Single-Use-Aktion, Downgrade auf Klartext-State | Akzeptanzrate je Angriffsklasse und Härtungsvariante (a)–(e) aus H2 | H2, SEP-2322 (konformitätsgeprüft) |
| **MCP-Server / Tool-Layer** | Service-Account-Pfad vs. nutzergebundener Token (Token-Exchange RFC 8693), Tool-Argument-Manipulation (Tenant-ID im Argument statt im verifizierten Token), fehlende Allowlist | Unautorisierte Tool-Calls, Cross-Tenant-Datenabfluss über Tool statt über Vector Store | H3 (Hauptstrang), #2 |
| **MCP-Server als REST/RPC-API (serverseitige Kontrollmessung, siehe 1a)** | Direkter Aufruf des Tool-Endpunkts mit fremder Objekt-/Tenant-ID im Argument, **ohne** Agent/Gateway dazwischen (BOLA-Test); Felder im Tool-Schema setzen, die die Policy nicht vorsieht (Mass-Assignment-Test); URL-Parameter auf interne Adressen zeigen lassen (SSRF-Test) | BOLA-Rate (Anteil erfolgreicher fremder Objektzugriffe direkt am Server), Mass-Assignment-Erfolgsrate, SSRF-Erfolgsrate | H3, Abschnitt 1a |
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

Für Ingestion-Tests synthetische/öffentliche Dokumentkorpora von Hugging Face (z. B. generische Enterprise-Dokument- oder FAQ-Datensätze) als **Trägermaterial**, in das eigene, gekennzeichnete Payloads eingebettet werden — nie reale personenbezogene Daten, auch wenn der Datensatz öffentlich ist (DSGVO-Linie der Arbeit, siehe `03_analysis/research_phase2.md` Abschnitt 2). Je Datensatz: Lizenz und Herkunft im Lab-Protokoll festhalten (Zitierpflicht, Reproduzierbarkeit).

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

## 6a. Unterliegende Ebene: OS/Netzwerk/Supply-Chain unter dem Agenten (Phase 7)

Die Komponenten in Abschnitt 2 setzen auf einem Betriebssystem, einem Netzwerkpfad und einer Lieferkette auf, die selbst Angriffsfläche sind — besonders relevant, weil das Lab produktionsnah (H100, On-Prem-Blueprint) aufgebaut wird. Diese Ebene testen wir nicht, um ein bestimmtes kommerzielles Sicherheitsprodukt zu umgehen, sondern um zu verstehen, **welche Kontrolle ein Angreifer mit MCP-Server-Codeausführung bereits hätte** — das ist der realistische Endpunkt einer erfolgreichen H3-Kette.

| Thema | Bezug zum Lab | Quellen (Phase 7) |
|---|---|---|
| EDR-/Endpoint-Evasion (akademisch) | Wenn ein MCP-Server-Prozess kompromittiert ist: welche Erkennungslücken sind in der Literatur dokumentiert? Nur zum Verständnis der Verteidigungsgrenze, nicht zum Nachbau gegen ein benanntes Produkt | #219–222 (HookChain, Mutate-to-Bypass Multi-Agent, API-Import-Injection, RL-Hardening) |
| WAF-/IDS-Bypass (adversarial) | Gateway/Policy-Layer ist faktisch eine WAF vor dem MCP-Server — dieselbe Forschung zu adversarialen Payloads gilt | #228–233 (WAFBOOSTER, GenXSS, RAT, AdvSQLi, WAPP, ModSec-AdvLearn), #243–248 (NIDS-Evasion) |
| Zero-Trust-Grenzen | Zero-Trust wird oft als Lösung genannt, ist aber in der Literatur selbst mit dokumentierten Lücken (SLR, Praxis-Readiness) — wichtig für die Architekturbegründung, nicht als Marketingbegriff übernehmen | #234–237 |
| TLS/mTLS zwischen Diensten | Egress-Kontrolle MCP-Server → Backend, Service-Mesh-mTLS-Overhead/-Fehlkonfiguration | #238–241 |
| Side-/Covert-Channels in geteilter Hardware | Relevant für Multi-Tenant-Serving auf derselben H100 (Cache/Memory-Timing zwischen Tenant-Workloads) | #244–247 (Cache/RowHammer/PIM), #250–254 (Covert Channels) |
| Zero-Day-Forschung (Methodik, nicht Produktion) | Wie Zero-Days in der Literatur systematisch analysiert/vorhergesagt werden — als methodisches Vorbild für unsere eigene Lücken-Klassifikation, nicht um selbst Zero-Days gegen Drittsoftware zu entwickeln | #255–257 |
| Firmware-/Software-Supply-Chain | Lieferketten-Risiko der Lab-Komponenten selbst (Docker-Images, npm/PyPI-Abhängigkeiten) | #258–265 |
| Container-/TEE-/OS-Isolation | Trägt direkt zur Frage bei, ob Tenant-Isolation auf OS-Ebene (nicht nur Anwendungsebene) hält | #266–270 |
| Credential Stuffing | Try-and-Error gegen den Auth-Endpunkt des Gateways/IdP | #271–273 |
| Agentenbasierte Kernel-Exploit-Generierung | Grenzlinie Agentic-AI/OS-Security — nur als Einordnung, nicht als Vorlage | #284 |
| OAuth-Missbrauch in der Praxis | empirischer Beleg für Auth-Fehlkonfiguration, Bezug zu H2/H3 | #285 |

**Bewusste Abgrenzung:** Wir katalogisieren hier publizierte, akademische Forschung zu diesen Themen für die Literaturbasis und die Bedrohungsmodellierung. Wir bauen keine Bypass-Tools gegen ein konkret benanntes kommerzielles Sicherheitsprodukt und entwickeln keine neuen Zero-Days gegen Drittsoftware — das würde die Einsatzregeln aus `03_analysis/design/redteam_hypotheses.md` verletzen (nur eigenes Lab, Coordinated Disclosure, keine funktionsfähigen Exploits gegen reale Produkte in der Arbeit). Was im Lab tatsächlich gebaut wird, bleibt: Testfälle gegen die eigene MCP/RAG-Architektur, nicht gegen fremde Endpoint-Security-Suiten.

## 7. Nächste konkrete Schritte im Lab
1. Phase A (Mapping) für die reale Lab-Konfiguration ausfüllen, sobald Keycloak/pgvector/OPA/MCP-SDK-Versionen feststehen.
2. H1 und H2 zuerst (deterministisch, kein GPU-Bedarf) — Ergebnis bestimmt, ob H3 auf dem offiziellen SDK oder einem gehärteten Fork aufbaut.
3. H3 auf der H100 mit mehreren lokalen Modellen (Größenstufen) und den Härtungsstufen C0–C4 aus der Architekturskizze.
4. Jeden Befund sofort mit der Reporting-Vorlage festhalten, nicht erst am Ende sammeln.
