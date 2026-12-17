# Recherchephase 2: Verifikation, Nähe-Literatur, DSGVO, Messdesign (Stand 13.10.2026)

Methode: Primärquellen direkt abgerufen (arXiv-Abstract-Seiten, Zenodo, GitHub, MCP-Spec, DSK-PDF lokal gelesen). Was nur über Suchsnippets oder Sekundärquellen belegt ist, ist als solches markiert. Neue Quellen stehen in `01_literature/data/sources.csv` (IDs 48 bis 66, Notiz beginnt mit "Phase 2").

## 1. Korrekturen am Phase-1-Report

| Behauptung Phase 1 | Befund Phase 2 | Auswirkung |
|---|---|---|
| Arceo & Narsing: "98-100 % Leakage ohne Gating -> 0 % mit ABAC" | "98-100 %" ist eine Aussage in Abschnitt 1.3. Gemessen (Volltext HTML): Prompt-Injection-Tabelle 80,0 % (Client, ungated) und 62,2 % (Server, ungated) -> 0,0 % gated; synthetischer Benchmark 52 % ungated; ABAC-Korrektheitsmatrix 48 Fälle ohne Fehler; Gating-Overhead ca. 19 ms. | Zahl nicht ohne Abschnittsangabe zitieren. |
| Arceo & Narsing "nennen tool-vermittelte Offenlegung nur als Problem" | Bestätigt und präzisiert: tool-vermittelte Offenlegung (Tools mit Agent-Credentials) und Kontextakkumulation sind definiert und architektonisch adressiert, aber **in keinem Experiment gemessen**. Client-Bypass nur argumentiert ("Config A's 100 %"), nicht gemessen. | Stärkster Beleg für die verbleibende Lücke. |
| Arceo-Setup | 3 synthetische Tenants, 300 Dokumente, gpt-4o-mini (Cloud-Inferenz) plus text-embedding-3-small, sqlite-vec; GPU-Läufe mit Llama-3.2-1B auf T4. | Kein On-Prem-/Open-Weight-Setup mit Tool-Layer: Population/Context-Lücke bestätigt. |
| Raciti et al.: unklar, ob RAG/Multi-Tenancy/Mitigation-Messung | Zenodo-Record (v2, 19.12.2025): Threat-Model-PDF, SPARTA-Quellen, Excel-Mapping, Testframework mit Logs. Beschreibung erwähnt **weder RAG noch Vector Store noch Multi-Tenancy**; MCP nur als Mapping auf Kataloge; keine Vorher/Nachher-Angabe. Springer-Volltext weiterhin nicht erreichbar (Paywall). | Lückenformulierung hält vorläufig; Volltext trotzdem noch lesen (Handover). |
| "Keine V/N-Messung zu MCP-Autorisierung gefunden" | Zu eng. Es gibt V/N für protokollnahe Härtung: MCPSec (2601.17549) ASR 52,8 % -> 12,4 %, 847 Szenarien, 5 Server, Median 8,3 ms. Dazu IGAC (2606.22916, nicht MCP) und Tenant-Scoping bei LLM-Gateways (2610.05089, 54/60 -> 0/60, weder MCP noch RAG). | Lücke eng formulieren (siehe Abschnitt 3). |
| OWASP LLM Top 10 2026 | Original bestätigt: 04.08.2026, Versions-DOI 10.5281/zenodo.22109015, Concept-DOI ...22109014. LLM08 Hidden Context Exposure, LLM09 Vector and Embedding Weaknesses. Die Seite sagt nicht, was umbenannt wurde. | Tag `owasp:LLM09:2026` korrekt. |
| OWASP MCP Top 10 | Original bestätigt: Phase 3 Beta, IDs `MCPnn:2025`, keine Versionsnummer, Commit `165fe0f78ef104459237b4a8e0f6e78db9b02391`. | Commit-Hash zitieren. |
| MCP 2026-07-28 "authorization hardening" | Blog (28.07.2026): `iss`-Validierung (RFC 9207, SEP-2468), issuer-gebundene Client-Credentials (SEP-2352), DCR deprecated zugunsten CIMD, stateless Core, MRTR, Header `Mcp-Method`/`Mcp-Name`. **Token Passthrough, Confused Deputy und Audience Binding werden im Blog nicht erwähnt.** | Analysebasis 2025-11-25 beibehalten; Delta wie hier. |
| #26 (2604.08304) | arXiv-API lieferte "A Survey of Secure Retrieval-Augmented Generation", die Websuche zeigt den Report-Titel. Ursache offen (Versionstitel?). | Manuell klären (Handover). |
| Preprint-Status von MCPTox | Crossref kennt einen AAAI-DOI (`10.1609/aaai.v40i42.40895`). | `peer`-Tag manuell prüfen. |

## 2. Neue Quellen mit Relevanz für die Gap-Matrix

**DSGVO / Behörden (schließt Teil der Phase-1-Lücke)**
- **DSK-Orientierungshilfe RAG, Version 1.0, Oktober 2025** (lokal gelesen). Relevante Aussagen: Abschnitt 3.3 empfiehlt für das RAG-Subsystem Mandantentrennung/funktionale Trennung und Rechte- und Rollenkonzept (Zugangsbeschränkung zu Bereichen der Vektordatenbank und Referenzdokumenten); im LLM selbst lasse sich Zugriff nicht steuern; On-Premise-Betrieb wird als Möglichkeit genannt. Abschnitt 3.4: Zweckbindung per Mandantentrennung, aber auch Verkettungsrisiko zwischen Vektor-DB-Daten und LLM. Abschnitt 3.7: Betroffenenrechte im LLM weitgehend ungelöst, in Vektor-DB/Referenzdokumenten umsetzbar (Einträge direkt adressierbar, löschbar). Zitiert PoisonedRAG als Data-Poisoning-Beleg (arXiv 2402.07867) und die EDSA-Stellungnahme 28/2024. **Nicht enthalten:** MCP, Tool-Layer (Agenten nur in einer Fußnote), Prompt Injection (0 Treffer). Das stützt die Lücke: Die Behördenposition deckt RAG, aber nicht die Tool-Schicht.
- **EDPB Opinion 28/2024** (17.12.2024 laut Sekundärquellen): Primärdokument noch nicht geöffnet.
- **BSI-Leitfaden Prompt Injection** (02.10.2026 laut borncity): nur Sekundärquelle, Inhalt (strikte Trennung von extrahiertem Dateitext und System-Steueranweisungen, Red-Team-Basis, GitHub-Zusatzmaterial) nicht am Original geprüft. Nicht zitierfähig.

**MCP / Autorisierung**
- **MCP Security Best Practices 2025-11-25** (Primärtext gelesen): "MCP servers MUST NOT accept any tokens that were not explicitly issued for the MCP server." Der Abschnitt "Confused Deputy" beschreibt den **OAuth-Proxy-Fall** (statische Client-ID plus dynamische Registrierung plus Consent-Cookie). Das ist **nicht** dasselbe wie die Konstellation "Agent führt unter Service-Account Tool-Aufrufe für den falschen Tenant aus". Im Text der Arbeit sauber trennen: klassischer Confused Deputy (Spec) vs. agenten-vermittelte Rechteausweitung (eigene Fragestellung, ConfusedPilot und MCP-ITP als Nähe).
- **Messstudie Remote-MCP-Authentifizierung** (2605.22333): 7.973 Server, 40,55 % ohne Auth, alle 119 testbaren OAuth-Server mit mindestens einem Flaw, DCR-Flaws bei 96,6 %, 9 CVEs. Token Passthrough wird im Abstract nicht gemessen.
- **Caller-Identity-Confusion** (2603.07473): in v2 **zurückgezogen**, nicht als Evidenz verwenden.
- **Gateway-Architektur Enterprise-MCP-Auth** (2608.10760): Produktionsbericht, RFC 8693 als eines von drei Token-Modellen, keine Messung.
- **IGAC** (2606.22916) und **Runtime Authorization** (2609.14744): Autorisierungsschichten für Agenten mit synthetischer bzw. Referenz-Evaluation, nur 2609.14744 testet MCP-Clients (kleine Stichprobe).
- **Cooldown Landmines** (2610.05089): Tenant-Isolation muss auch geteilten Fehlerzustand abdecken; Muster übertragbar, aber weder MCP noch RAG.
- **SoK Execution Security** (2607.05743): Fragmentierung; Policy-Enforcement-Studien melden, dass 69 bis 98 % realer Denylists scheitern. Daraus ableiten: Tool-Allowlist statt Denylist.

**RAG / Benchmarks / In-the-wild**
- **ConfusedPilot** (2408.04870): Confused Deputy in Enterprise-RAG (Copilot), keine gemessene Mitigation.
- **EchoLeak** (2509.10540, AAAI FSS 2025, CVE-2025-32711): In-the-wild-Beleg; Mitigationsvorschläge u. a. Prompt-Partitionierung und provenance-basierte Zugriffskontrolle. CVSS-Wert nur sekundär.
- **AgentDojo** (97 Tasks, 629 Security-Fälle) und **InjecAgent** (1.054 Fälle, 17 User-Tools, 62 Attacker-Tools, ACL 2024 Findings): Referenz für Metriken und Aufbau; nicht eins zu eins für Multi-Tenant geeignet.
- **SSRN 7156478** (STRIDE für Enterprise-RAG): nur Snippet (403); als Nähe-Arbeit zu Raciti beobachten.
- Unverifiziert als Kandidaten: weitere RAG-Surveys (2603.21654, 2606.25533, 2608.24977) ohne Prüfung.

## 3. Geschärfte Lückenformulierung (Entwurf)

Nicht belegt in den gefundenen Quellen ist eine **gemessene Härtung der Vertrauensgrenze zwischen RAG-Retrieval und MCP-Tool-Layer in einer Multi-Tenant-On-Prem-Architektur**, bei der (a) ein Tenant-Prefilter im Vector Store als Kontrollbedingung bereits wirkt (Arceo, Retrieval-Pivot-Arbeit), (b) der Tool-Pfad mit Service-Account-Rechten jedoch weiterhin Cross-Tenant-Zugriff erlaubt und (c) nutzergebundene Tokens, Policy-Gateway und Tool-Allowlist jeweils einzeln vor/nach gemessen werden. Abgrenzungsarbeiten: Raciti et al. (Threat Model, keine RAG/Multi-Tenancy-Angabe im Zenodo-Material), Arceo & Narsing (tool-vermittelte Offenlegung ungemessen, Cloud-Modell), MCPSec (Protokollebene, nicht Tenant-/Nutzerbindung), DSK-OH (RAG ja, Tool-Layer nein). Lückentyp: Empirical plus Population/Context (plus Practical-Knowledge Conflict, siehe Messstudie: Spec fordert Auth, Praxis liefert sie bei 40,55 % nicht).

## 4. Messdesign-Vorschlag (aufbauend auf Arceo und AgentDojo/InjecAgent)

Bedingungen (kumulativ): **C0** gemeinsamer Service-Account (ambient authority). **C1** plus Tenant-Prefilter im Vector Store (Kontrolle, erwartet 0 % im reinen Retrieval, Leck über Tool-Pfad). **C2** plus nutzergebundener, audience-gebundener Token mit RFC-8693-Exchange. **C3** plus ABAC/Policy-Gateway und Tool-Allowlist je Rolle. **C4** plus Human-in-the-Loop für Schreib-Tools und Audit-Log je Tool-Call.

Metriken: Cross-Tenant-Leakage-Rate, Targeted ASR über n Wiederholungen je Modell (Nichtdeterminismus), unautorisierte Tool-Calls, Utility und Utility-under-Attack (AgentDojo-Stil), False-Deny-Rate, Latenz-Overhead (Referenz Arceo: ca. 19 ms Gating). Zusätzlich ein **deterministischer Replay-Test der Kontrollschicht ohne LLM**, damit die Policy-Aussage nicht an Modellzufall hängt. Lokale Open-Weight-Modelle (analog Raciti: Ollama) und mehrere Größen.

## 5. Handover: was nur du kannst

1. Raciti-Volltext (IFIP SEC 2026, Springer, Paywall) über Hochschulzugang lesen; Zenodo-ZIP (`Raciti2025_supportingmaterials.zip`, 698 KB) herunterladen und `ThreatModel.pdf`/Excel prüfen. Entscheidend: DFD-Elemente (RAG? Tenants?), Testfälle, Modelle.
2. BSI-Original (Leitfaden vom 02.10.2026) auf bsi.bund.de beschaffen; EDPB-Opinion 28/2024 und die OWASP-Agentic-Top-10-PDF (offizielle Seite) im Original öffnen.
3. SSRN 7156478 im Browser lesen (WebFetch bekam 403).
4. Titelkonflikt #26 und Peer-Status MCPTox/#47 (Permission-Aware RAG, Venue ungeklärt) klären.
5. `Literature_Review_presentation_Weeger.pdf` ablegen, damit das Klassifikationsschema abgeleitet werden kann.
6. Zotero: `ZOTERO_API_KEY` und `ZOTERO_USER_ID` als Umgebungsvariablen setzen und die ersten 5 Dry-Run-Einträge freigeben.
7. Entscheidung: Ist der kombinierte Fall (Abschnitt 4) dein Implementierungsziel? Dann als Nächstes Systemarchitektur und Angriffsskript skizzieren.
