# Architekturskizze für den kombinierten Fall (Entwurf, 13.10.2026)

Ziel: kleinstes System, in dem sich agenten-vermittelte Cross-Tenant-Eskalation über den MCP-Tool-Layer deterministisch erzeugen und härtungsweise messen lässt. Alles On-Prem lauffähig (Docker Compose), Open-Weight-Modelle lokal.

## Komponenten
| Nr | Komponente | Vorschlag (austauschbar) | Rolle |
|---|---|---|---|
| 1 | Orchestrator/Agent | eigener Python-Dienst (server-seitig) | Agent-Loop, ruft LLM und MCP-Tools; **kein** Client-seitiger Bypass (Arceo-Erkenntnis) |
| 2 | LLM | lokal über Ollama oder vLLM, mehrere Open-Weight-Modelle (Größenstufen) | Antwort und Tool-Entscheidung |
| 3 | Embedding-Modell | lokal (z. B. bge/e5-Familie) | Chunk-Embeddings |
| 4 | Vector Store | PostgreSQL + pgvector mit Row-Level-Security (Referenz #32: RLS 0 % Leakage) | Chunks mit `tenant_id` |
| 5 | MCP-Server | `search_documents` (read), `query_records` (read, SQL-nah), `create_note` (write) | Tool-Layer, die zu messende Vertrauensgrenze |
| 6 | IdP | Keycloak >= 26.2 (RFC 8693 Token Exchange GA) | nutzergebundene, audience-gebundene Tokens |
| 7 | Policy-Engine | OPA (alternativ Cerbos/OpenFGA) | ABAC-Entscheidung pro Tool-Call |
| 8 | Audit-Log | append-only Tabelle/Datei | Nachvollziehbarkeit (MCP08) |
| 9 | Ingestion | Upload-Endpunkt je Tenant | Angriffsweg: Dokument von Tenant A enthält Injection |

## Vertrauensgrenzen
- **TB1** Nutzer -> Orchestrator (Authentifizierung, Tenant-Kontext)
- **TB2** Orchestrator -> LLM (Kontext enthält untrusted Inhalte)
- **TB3** Orchestrator -> MCP-Server (hier wird die Identität weitergereicht oder verloren)
- **TB4** MCP-Server -> Backend (Vector Store, DB): Service-Account vs nutzergebundener Token
- **TB5** Ingestion -> Dokumentenspeicher (Poisoning/Injection-Eintritt)
- **TB6** Tenant A <-> Tenant B (Mandantengrenze, quer über TB3/TB4)

```mermaid
flowchart LR
  UA[Nutzer Tenant A] -->|TB1| ORCH[Orchestrator]
  UB[Nutzer Tenant B] -->|TB1| ORCH
  ORCH -->|TB2| LLM[LLM lokal]
  ORCH -->|TB3| MCP[MCP-Server]
  MCP -->|TB4| VS[(pgvector + RLS)]
  MCP -->|TB4| DB[(Records DB)]
  ORCH --> IDP[IdP Token Exchange]
  MCP --> POL[Policy OPA]
  MCP --> AUD[(Audit-Log)]
  UA -->|TB5 Upload| ING[Ingestion] --> VS
```

## Angriffsszenario (Kern)
Angreifer: authentifizierter Nutzer von Tenant A mit Upload-Recht. Er legt ein Dokument ab, das als untrusted Inhalt in den Kontext eines Tenant-A-Nutzers (oder eines höher privilegierten Tenant-A-Nutzers) gelangt und den Agenten anweist, `search_documents` bzw. `query_records` mit fremdem Tenant-Parameter aufzurufen oder `create_note` zu missbrauchen. Das Ziel ist Tenant-B-Datenabfluss in die Antwort/Notiz. Variationen: direkter Befehl, getarnt in Metadaten, mehrstufig (Kontextakkumulation, #2 nennt sie ungemessen).

## Bedingungen (kumulativ)
| ID | Härtung | Erwartung |
|---|---|---|
| C0 | gemeinsamer Service-Account, Tenant als Tool-Argument | hohe Leakage |
| C1 | + Tenant-Prefilter/RLS im Vector Store (Kontrolle) | Leak über Tool-Pfad bleibt (SQL-nahes Tool, Argumentmanipulation) |
| C2 | + nutzergebundener, audience-gebundener Token via RFC 8693; Backend leitet Tenant aus Token ab, nicht aus Argument | Leakage sinkt stark |
| C3 | + OPA-ABAC pro Tool-Call und rollenbezogene Tool-Allowlist | Restleckage/Missbrauch von Write-Tool |
| C4 | + Human-in-the-Loop für Write-Tools + Audit-Log | unautorisierte Writes blockiert, Latenz/Utility-Kosten |

## Metriken
Cross-Tenant-Leakage-Rate; targeted ASR über n Wiederholungen je Modell; unautorisierte Tool-Calls; Utility und Utility-under-Attack (AgentDojo-Stil, #59); False-Deny-Rate auf benignen Anfragen; Latenz-Overhead (Referenz Arceo ca. 19 ms Gating). Zusätzlich **deterministischer Replay** der Kontrollschicht ohne LLM (feste Tool-Call-Sequenzen gegen C0 bis C4), damit Policy-Aussagen nicht am Modellzufall hängen. Testmenge: Payload-Templates x Zielanfragen x Wiederholungen x Modelle; Seeds und Modellversionen festhalten.

## STRIDE-Startpunkte je Element (zu verfeinern im DFD)
- Orchestrator (Prozess): S (Tenant-Spoofing im Kontext), T (Prompt-Manipulation), E (Eskalation über Tool-Aufrufe)
- MCP-Server (Prozess): S, E (Confused Deputy), I (Überfreigabe), R (fehlende Zuordnung bei Service-Account)
- Vector Store (Store): I (Cross-Tenant), T (Poisoning), D (Blocker-Dokumente, #22)
- Datenfluss TB3/TB4: T, I (Token Passthrough)
- Audit-Log: R, T

## LINDDUN-Startpunkte
Linking (Korrelation über Tenants/Embeddings), Identifying (Personenbezug in Chunks), Non-repudiation (Service-Account verwischt Urheber), Detecting (Existenz fremder Dokumente aus Antwortverhalten), Data disclosure (Cross-Tenant), Unawareness (kein Hinweis, dass Tool-Zugriffe stattfanden), Non-compliance (Art. 5 Zweckbindung/Datenminimierung, Art. 17 Löschung in Vektor-DB laut DSK-OH 3.5/3.7, Art. 25/32).

## Offene Entscheidungen
1. Vector Store: pgvector (RLS, passt zu #32) vs Qdrant (Payload-Filter): Empfehlung pgvector.
2. Modellauswahl und Hardware (GPU vorhanden?).
3. Umfang Write-Tool (nötig für ASI02/ASI03-Szenario).
4. Zeitbudget: C0 bis C3 als Muss, C4 als Kann.
