# PASTA-Vorgehen für RAG + MCP + Agenten in drei Einsatzprofilen (Entwurf, 24.10.2026)

Baut auf `02_method/framework/pasta_threat_modeling.md` (7 Stufen laut Folie), `03_analysis/design/architecture_sketch.md` (Lab, TB1-TB6, Härtung C0-C4) und `02_method/attack_methodology.md` auf. Alles hier ist ein **Vorschlag zur Diskussion**; Aussagen über Anthropic-Produkte sind Annahmen, die vor Verwendung an Primärquellen (Doku, Spezifikation, Datenschutz-/Trust-Seiten) geprüft werden müssen.

## 1. Kernidee: ein PASTA, drei Profile, ein Delta

Statt drei getrennte Threat Models zu bauen: **Stufen 3 bis 6 einmal** auf einer gemeinsamen Referenzarchitektur, **Stufen 1, 2 und 7 pro Profil**. Das Profil entscheidet, *wer welche Komponente kontrolliert* und damit, welche Vertrauensgrenzen existieren und welche Gegenmaßnahmen überhaupt möglich sind.

| | P1 Enterprise On-Prem / lokal | P2 Enterprise + gehostete Modell-API (z. B. Anthropic API) | P3 Anbieter-Ökosystem (z. B. Claude-Clients/-Agenten mit MCP-Connectors, remote MCP-Server) |
|---|---|---|---|
| Modell | Open-Weight, selbst betrieben (Ollama/vLLM) | beim Anbieter, per API | beim Anbieter, im Produkt |
| Orchestrator/Agent | selbst gebaut | selbst gebaut | Anbieter-Client oder -Harness |
| MCP-Server | selbst, lokal | selbst oder Dritte | oft Dritte/remote, vom Nutzer verbunden |
| RAG/Vektor-DB, Daten | on-prem | on-prem, aber Kontext verlässt das Netz an die API | teils beim Anbieter/Dritten |
| Identität | eigener IdP (Keycloak, RFC 8693) | eigener IdP + API-Key des Anbieters | Anbieter-Konto/OAuth zum MCP-Server |
| Vertrauensanker | eigene Infrastruktur und Modellbeschaffung | Vertrag/AVV, Anbieter-Zusagen | Produkt-Defaults, Nutzer-Zustimmung |
| Dominantes Risiko (Hypothese) | Lieferkette (Gewichte/Adapter, Image, Pakete), Eigenbau-Fehler | Datenabfluss über Kontext, Egress, Anbieter als Vertrauensgrenze | Tool-/Connector-Vertrauen, Consent, Confused Deputy, fehlende Kontrolle über den Harness |

Bezug zu RAGLeak: im Profil **P1** ist ein heruntergeladener Generator/LoRA-Adapter genau der beschriebene Angriffsvektor. In **P2/P3** liegt das Modell beim Anbieter, RAGLeak greift dort nur, wenn eigene Fine-Tunes/Adapter genutzt werden; das Risiko verschiebt sich zur Frage, wie weit dem Anbieter und dem Transport vertraut wird (nicht durch RAGLeak abgedeckt).

## 2. Die Stufen konkret

| Stufe | Frage | Pro Profil oder gemeinsam | Artefakt | Hauptquellen im Korpus (Kategorien) |
|---|---|---|---|---|
| 1 Objectives | Welches Geschäftsziel, welche Compliance (DSGVO, Mandantentrennung, Auditierbarkeit)? | **pro Profil** | je Profil 1 Seite: Ziel, Schutzgüter (Vertraulichkeit Mandantendaten, Integrität Tool-Aktionen), Impact-Skala | ENTERPRISE_ONPREM, Standards/Grey t1 |
| 2 Tech. Scope | Was ist in/außerhalb der Grenze, welche Abhängigkeiten (Modell, Pakete, MCP-Server, Embedding)? | **pro Profil** | Scope-Tabelle mit "kontrolliere ich / Anbieter / Dritte" pro Komponente | Lieferkette (Gruppe D der Excel), AIBOM |
| 3 Decomposition | Akteure, Assets, Entry Points, DFD, Trust Boundaries | **gemeinsam**, Boundaries je Profil markiert | DFD aus `03_analysis/design/architecture_sketch.md`, erweitert um **TB7 Modellbeschaffung** und **TB8 Anbieter/Egress** (nur P2/P3) | Threat-Model-Papers (Gruppe F) |
| 4 Threat Analysis | Welche Bedrohungen je Boundary? | gemeinsam, Anwendbarkeit je Profil | STRIDE je Prozess/Datenfluss, LINDDUN je Speicher; Katalog mit ID | Gruppen B, E, F |
| 5 Vuln/Weakness | Welche konkreten Schwächen/CVEs/CWE passen zu den Bedrohungen? | gemeinsam | Tabelle Bedrohung → Schwäche → Beleg (CVE/CWE/Paper), Scoring-Methode festlegen (CVSS vs. CWSS) | Grey Literature, CVE-Advisories |
| 6 Attack Modeling | Wie sieht der Angriff als Baum aus, welcher wird nachgespielt? | gemeinsam, Lab = P1 | Attack Trees, 3 bis 5 Szenarien (Cross-Tenant über MCP, RAG-Poisoning, Supply-Chain-Backdoor à la RAGLeak, Agent-als-Pivot) | Gruppen B, D, E |
| 7 Risk & Impact | Risiko = Likelihood × Impact, welche Gegenmaßnahme, Restrisiko? | **pro Profil** | Risikoregister je Profil; Vorher/Nachher aus dem Lab (C0 bis C4) | Gruppe C, MITIGATIONS |

Warum so geschnitten: Das Lab ist (laut Skizze) P1. P2 und P3 lassen sich im Lab nicht ohne Weiteres messen, ohne fremde Dienste anzugreifen (Einsatzregeln in `03_analysis/design/redteam_hypotheses.md`). Sie werden **analytisch** über dasselbe Modell behandelt: gleiche Angriffsbäume, aber mit eingetragener Kontrollverteilung und den Gegenmaßnahmen, die dort verfügbar sind. Das ist ehrlich als Grenze der Arbeit zu benennen.

## 3. Wie die Profile die Gegenmaßnahmen verändern (Hypothesen für Stufe 7)

- **P1**: volle Kontrolle, also alle Stufen C1 bis C4 umsetzbar; zusätzlich Modell-Attestierung/Hash-Pinning, Adapter-Scan, Sandbox/Egress-Block für den Generator.
- **P2**: Egress-Kontrolle und Kontext-Minimierung vor dem API-Aufruf (was verlässt das Netz?), Maskierung, Zero-Retention/Region-Optionen des Anbieters (zu belegen), eigene Policy vor jedem Tool-Call. Modellseitige Kontrollen entfallen.
- **P3**: nur Konfiguration und Auswahl: welche Connectors, welche Scopes, Allowlist vertrauenswürdiger MCP-Server, Consent-Dialoge, Tenant-Admin-Einstellungen. Die Gegenmaßnahmen sind schwächer und stärker an Anbieter-Zusagen gebunden; hier sind Grey-Literature-Quellen der Anbieter nötig (`src:grey-t1/t2`, mit AACODS-Tier).

Verbindung zum Muster aus `03_analysis/design/consistent_attack_pattern.md`: Verteidigungen werden einzeln und nicht-adaptiv gemessen. PASTA Stufe 6/7 liefert die Struktur, um sie **kombiniert und gegen einen adaptiven Angreifer** zu wiederholen (derselbe Baum, jede Härtungsstufe).

## 4. Reihenfolge der Arbeit

1. Profil-Tabelle (oben) mit dem Autor abstimmen; Namen und Zuschnitt von P2/P3 festlegen.
2. Stufe 1 und 2 je Profil (kurz, je eine Seite), Compliance-Anforderungen belegen.
3. DFD erweitern um TB7 und TB8; Akteure und Assets listen.
4. Bedrohungskatalog aus Gruppen B, D, E (Excel) plus bestehendem Korpus füllen; jede Zeile mit Quelle.
5. Stufe 5: Mapping auf CWE/CVE; Scoring-Methode festlegen.
6. Stufe 6: Attack Trees für die 3 bis 5 Szenarien; eines davon (Cross-Tenant-Leakage) im Lab C0 nachspielen.
7. Stufe 7: Härtung C1 bis C4, derselbe Angriff, Zahlen; Risikoregister je Profil.
8. Systematische Suche "PASTA + LLM/Agent/MCP/RAG" abschließen; erst dann den Anspruch "erstmals" formulieren.

## 5. Offene Entscheidungen für den Autor

- Sind P2 und P3 gewollt, oder reichen On-Prem (P1) plus ein Abschnitt "Abgrenzung zu gehosteten Diensten"? Mehr Profile heißt mehr analytische, aber weniger gemessene Teile.
- Soll Anthropic (Claude, MCP-Spezifikation, Connectors) als **konkretes** P3 dienen oder nur als Beispiel für "Anbieter-Ökosystem"? Konkret braucht belegte Primärquellen und Stand-Datum, weil Produkte sich schnell ändern.
- Wo sitzt STRIDE endgültig (Stufe 3, 4 oder 6)? Vorschlag: Stufe 4, mit Begründung, dass die Folie es dort führt.
- Risikoskala: OWASP Risk Rating (steht bereits in `02_method/attack_methodology.md`) oder CVSS/CWSS aus Stufe 5?

## 6. Stufen 1 und 2 je Profil, Entwurf Session 1 (24.10.2026)

Belege für P2/P3 stehen in `03_analysis/quellen_p2_p3.md` (Quellen-ID in Klammern). Mittel-Konfidenz-Aussagen dort sind vor wörtlichem Zitat am Original zu prüfen. P1-Zeilen sind Annahmen aus `03_analysis/design/architecture_sketch.md`, nicht extern belegt.

### Stufe 1: Objectives (Schutzgüter und Compliance)

| | P1 On-Prem | P2 gehostete API | P3 Anbieter-Ökosystem |
|---|---|---|---|
| Schutzgüter | Vertraulichkeit Mandantendaten, Integrität der Tool-Aktionen, Modellherkunft | wie P1, zusätzlich: was im Kontext die Organisation verlässt | Vertraulichkeit über Connector-Grenzen, Integrität der vom Agenten ausgelösten Aktionen |
| Rechtsgrundlage | eigene Verantwortung (DSGVO) | DPA mit EU-SCC Teil der Commercial Terms (Q11, Q12) | wie P2, zusätzlich Bedingungen der Drittdienste hinter den Connectors (Q10) |
| Datenresidenz | frei wählbar | `inference_geo` nur `us`/`global`, Workspace-Geo nur `us`; EU-Region in der Doku nicht aufgeführt (Q7) | wie P2, Drittdienste ggf. außerhalb der USA (Q10) |
| Retention | eigene Policy | 30 Tage Standard, ZDR pro Organisation nach Vereinbarung (Q4, Q6) | Admin-Policy in der Organisation (Q6) |

Folgerung (Hypothese): Wer EU-Residenz fordert, kann P2/P3 nach aktueller Doku nicht belegt erfüllen; das ist ein Stufe-1-Befund und kein Lab-Thema.

### Stufe 2: Technical Scope (wer kontrolliert was)

| Komponente | P1 | P2 | P3 |
|---|---|---|---|
| Modell | selbst | Anbieter | Anbieter |
| Orchestrator | selbst | selbst | Anbieter-Client |
| MCP-Server | selbst, lokal (STDIO möglich) | remote, öffentlich per HTTP erreichbar; der MCP-Connector der API ist beta und nicht ZDR-geeignet (Q6, Q8) | Custom Connector, Aufruf aus Anthropics Cloud, nicht vom Gerät, "not verified by Anthropic" (Q9, Q10) |
| Token / Credential | eigener IdP | OAuth-Token geht als `authorization_token` an die API (Q8) | Shared-Key-Connector gibt allen Nutzern dieselben Rechte (Q9, Q10) |
| Tool-Liste | selbst fixiert | Pinning per Beta-Header möglich (Q8) | Server-Entwickler können Tool-Verhalten ohne Ankündigung ändern (Q9) |
| Admin-Kontrolle | volle | Workspace-Geo-Vorgaben (Q7) | je Tool "Always allow"/"Needs approval"/"Blocked" (Q10) |

### Neue Trust Boundaries (Vorschlag)

- **TB7 Modellbeschaffung** (P1, aus RAGLeak).
- **TB8 Anbieter/Egress**: Kontext, Tool-Definitionen, Tool-Ergebnisse und OAuth-Token verlassen das Netz (P2), bzw. laufen über Anthropics Cloud zum Connector (P3).

### MCP-Spezifikation als Gegenmaßnahmenbasis (Stufe 7, P3)

Autorisierung ist in MCP optional; `resource`-Parameter, Audience-Prüfung und PKCE sind vorgeschrieben, Token Passthrough verboten, Confused Deputy wird per Consent je Client adressiert (Q1 bis Q3, Q14; Teile nur im Draft). Ob die Anbieter-Clients das umsetzen, ist nicht geprüft.

### Offene Punkte aus diesem Abschnitt
- Draft-Seiten der MCP-Spezifikation durch datierte Version ersetzen.
- Nicht abgerufen: Subprozessor-Liste, Trust Center, Bedrock/Vertex, Claude Code/Desktop.
- Stufen 3 bis 7 je Profil weiterhin offen.
