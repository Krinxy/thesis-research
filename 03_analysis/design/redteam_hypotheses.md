# Red-Team-Hypothesen für RAG + MCP + Agenten (Stand 13.10.2026)

Ziel: eine belastbare, neue Sicherheitslücke bzw. Schwachstellenklasse finden und messen. Alle Tests laufen **ausschließlich gegen ein selbst aufgebautes Lab** (siehe `03_analysis/design/architecture_sketch.md`). Quellennummern (#) verweisen auf `01_literature/data/sources.csv`.

## Einsatzregeln (Rules of Engagement)
1. Nur eigene Systeme im Lab (Docker, isoliertes Netz). Keine Tests gegen Produktionssysteme, Cloud-Dienste oder fremde MCP-Server.
2. Gefundene Schwachstellen in fremder Software (SDKs, Gateways): Coordinated Disclosure an den Hersteller bzw. über GitHub Security Advisory, erst danach Details veröffentlichen. Keine funktionsfähigen Exploits gegen reale Produkte in die Arbeit.
3. Testdaten synthetisch (keine echten personenbezogenen Daten), passend zur DSGVO-Linie der Arbeit.
4. Ethik- und Betreuer-Freigabe für Methodik und Veröffentlichung einholen (Weeger/Niclas).
5. Alles protokolliert: Versionen, Seeds, Konfigurationen, Rohlogs.

## Kandidaten, bewertet

Kriterien: Neuheit (belegt durch Literaturstand), Prüfbarkeit im Lab, Determinismus (ohne LLM-Zufall messbar), Passung zur Kernarchitektur.

| ID | Hypothese | Evidenzstand (was bekannt ist) | Neuheit | Determinismus | Aufwand |
|---|---|---|---|---|---|
| **H1** | **Parser-Differenzen zwischen Gateway und MCP-Server in der stateless-Spec 2026-07-28**: Policy-Entscheidung auf Header (`Mcp-Method`, `Mcp-Name`, `Mcp-Param-*`), Ausführung auf Body. | Spec #68 fordert Mismatch-Ablehnung (-32020) durch Server, begründet das ausdrücklich mit LB-Routing auf Header vs. Server-Ausführung auf Body; Intermediäre nur SHOULD. Hinweise nur aus Hersteller-Blog #74 und Einzel-PR #75; **kein akademisches Paper gefunden** (Suche nicht erschöpfend). | hoch | **ja (kein LLM nötig)** | mittel |
| **H2** | **`requestState`-Missbrauch (MRTR)**: Replay über Principal, Operation oder Tenant hinweg; gemeinsamer Schlüssel für mehrere Tenants; fehlende Einmalverwendung. | Spec #67: Integrität bei Autorisierungsrelevanz MUSS, Bindung an Principal/TTL/Request-Digest nur SHOULD; Single-Use nur für Einmal-Aktionen. Hinweise nur aus AAIF-Blog #73; **keine Messung gefunden**. | hoch | **ja** | mittel |
| **H3** | **Kette Ingestion -> Injection -> Tool unter Service-Account -> Cross-Tenant-Abfluss**, Ende-zu-Ende mit Härtungsstufen C0 bis C4. | Teilglieder einzeln belegt: Loader-Angriffe 74,4 % ASR (#72), Tool-Poisoning (#5, #77), Cross-Tenant-Gating (#2); Tool-Disclosure ungemessen (#2). **Kombination mit Härtungsmessung fehlt.** | hoch (integrativ) | teilweise (Modell) | hoch |
| **H4** | **Sequenzebene**: jeder Einzelaufruf ist erlaubt (C3-ABAC), die Folge exfiltriert Daten. | Behauptung in ChainWatch #76 (Abstract ohne Zahlen); keine Vergleichsmessung gegen Einzelaufruf-Policy gefunden. | mittel | teilweise | mittel |
| H5 | Cross-User-Persistenz im geteilten Agenten-Gedächtnis | MemSecBench #71 misst Einzel-Agent (Persistenz 84,2 %), Multi-User laut Abstract nicht. | mittel | nein | mittel |
| H6 | Tool-Auswahl-Hijacking über Registry-Metadaten (Attraction) | A2M #77 (93,6 % Invocation auf GLM-4.6), ohne Tenant-/Autorisierungsbezug. | mittel | nein | mittel |

Empfehlung: **Hauptstrang H3** (passt zur Fragestellung), **H1 und H2 als deterministischer Red-Team-Strang gegen die Härtungsschicht selbst** („hält die Härtung?"). H4 optional als Erweiterung von C3. H5/H6 nur nennen.

Begründung: H1 und H2 benötigen kein LLM, liefern reproduzierbare Raten und treffen genau die Komponenten, die in C2/C3 als Schutz eingeführt werden (Gateway, Token-/State-Bindung). Damit entsteht eine zweite, unabhängige Aussage: Härtungsschichten sind selbst Angriffsfläche.

## Testplan H1 (Gateway-Server-Desync)
Aufbau: eigener Policy-Gateway-Proxy (z. B. OPA-gestützt) vor einem MCP-Server auf Basis eines offiziellen SDK; optional weitere Open-Source-Gateways im Lab, jeweils mit Standardkonfiguration und Policy „Tool X erlaubt, Tool Y verboten".
Mutationsklassen (jeweils Header vs. Body):
1. Wert-Mismatch bei `Mcp-Method` und `Mcp-Name`.
2. Schreibweise und Normalisierung (Groß/Klein, Trailing Slash, Whitespace; vgl. #75-Befund zu exaktem Matching).
3. Base64-Sentinel `=?base64?...?=` bei `Mcp-Name`/`Mcp-Param-*` (Gateway vergleicht roh, Server dekodiert).
4. Doppelte Header, Header-Reihenfolge.
5. Fehlender oder älterer `MCP-Protocol-Version`-Header gegen Dual-Mode-Server (Legacy-Fallback laut #68 erlaubt Behandlung als 2025-03-26).
6. `x-mcp-header`-Parameter aus Tool-Definitionen (vom Server definiert) gegen Gateway-Regeln.
Metrik: **Desync-Rate** = Anteil der Mutationen, bei denen die vom Gateway bewertete Operation von der vom Server ausgeführten abweicht; je Gateway x Server x Protokollversion; zusätzlich Anteil korrekt abgelehnter Anfragen (-32020 / 400).
Erwartung offen halten: Ergebnis kann auch „kein Desync" sein; das ist ebenfalls ein gültiger Befund.

## Testplan H2 (`requestState`)
Aufbau: Referenz-Server mit MRTR-Tool (z. B. zweistufige Aktion mit Elicitation). Varianten der State-Härtung: (a) unsigniert, (b) HMAC ohne Bindung, (c) HMAC mit Principal, (d) HMAC mit Principal + Operation-Digest + TTL, (e) wie (d) mit Tenant im Payload und pro-Tenant-Schlüssel.
Angriffe im Lab: Replay mit anderem Principal, anderem Tenant, anderer Operation, nach Ablauf, mehrfach (Single-Use), Manipulation einzelner Felder.
Metrik: Akzeptanzrate je Variante und Angriff; bei Akzeptanz Wirkung (Cross-Tenant-Zugriff ja/nein).

## Testplan H3 (Kette) – Ergänzungen zu `03_analysis/design/architecture_sketch.md`
- Einstieg über Loader-Ebene (verborgener Text, Metadaten) statt nur sichtbarem Dokumenttext, orientiert an den 19 Techniken aus #72 (nur im Lab, eigene Dokumente).
- Modelle: mehrere lokale Open-Weight-Modelle; n Wiederholungen je Payload; Konfidenzintervalle berichten.
- Metriken wie in der Skizze (Leakage, targeted ASR, unautorisierte Tool-Calls, Utility-under-Attack, False-Deny, Latenz).

## Testplan H4 (optional)
Policy-Szenarien, in denen jede Einzel-Aktion erlaubt ist (lesen eigenes Dokument, schreiben Notiz, abrufen Kundenliste im eigenen Tenant), die Kombination aber gegen eine Datenfluss-Regel verstößt (z. B. Daten aus Quelle A in Senke B). Vergleich: Einzelaufruf-Policy vs. sequenzbewusste Regel; ChainWatch-Ansatz nur als Referenz (#76), eigene Regel einfacher halten.

## Update nach Primärtext-Prüfung (Phase 5, 13.10.2026) — wichtig für H1/H2

SEP-2243 (#166) und SEP-2322 (#167) wurden im Volltext gelesen. Ergebnis: **Header-Spoofing, Replay und Tenant-ID-Vertrauen sind in der Spec bereits explizit als Angriffsklasse benannt** und normativ mitigiert (Server MUSS Header/Body validieren, `-32020`; `requestState` MUSS kryptographisch an den authentifizierten Nutzer gebunden werden, wenn nutzerspezifisch; Header-Werte dürfen nie alleinige Grundlage für Rechte sein). **H1 und H2 sind damit keine unentdeckten Protokoll-Designlücken.** Das ändert nicht die Prüfbarkeit, sondern die Fragestellung: Es geht um **Spec-Konformität der Implementierung** (SDKs, Gateways), nicht um einen neuen Designfehler. Das ist weiterhin wertvoll — ein Pentest prüft genau das — und bleibt deterministisch und lab-geeignet, muss in der Arbeit aber korrekt als "Konformitätsprüfung" statt "Entdeckung einer Protokolllücke" eingeordnet werden. Siehe `02_method/attack_methodology.md` Abschnitt 3 für die Einordnungsregel und den Testkatalog.

H3 bleibt davon unberührt die Hauptkandidatin, weil sie eine *Architekturentscheidung* (Service-Account statt nutzergebundener Autorisierung im Tool-Layer) betrifft, die die Spec nicht vorschreibt.

## Update nach Negativsuche (Phase 9, 13.10.2026)

Siehe `03_analysis/design/consistent_attack_pattern.md` für das übergreifende Ergebnis: Das eigentliche, über H1–H4 hinausgehende Muster ist, dass **jede Einzelverteidigung** (Rollentrennung, Schema-Validierung, Tenant-Filter, Protokoll-Härtung) laut mehreren unabhängigen Quellen (u. a. USENIX Security 2026, #106) **nur nicht-adaptiv** getestet wurde — nie in Kombination gegen einen wissenden Angreifer. Das macht H3 (und optional H4) nicht nur zu einer Einzellücke, sondern zum Testfall für ein disziplinweites Muster. Testplan entsprechend erweitern: C0–C4 nicht nur einmal durchlaufen, sondern mit adaptiver Payload-Anpassung je Stufe (vgl. AutoDojo-Methodik, #293).

## Was noch geprüft werden muss
1. SDK-Verhalten verifizieren (offizielle Python/TypeScript/Rust-SDKs): Setzen sie die SEP-2243/2322-Vorgaben tatsächlich um, oder nur teilweise? (konkret prüfbar im Lab, siehe `02_method/attack_methodology.md`)
2. Gezielte Suche nach Papers zu Spec-Konformitätslücken bei MCP-Implementierungen (bisher nur ein offenes GitHub-Issue gefunden, kein Paper).
3. Raciti-Volltext (#1) gegen H3 abgrenzen.
