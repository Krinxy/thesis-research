# Primärquellen zu P2 (gehostete Modell-API) und P3 (Anbieter-Ökosystem), Stand 24.10.2026

Erstellt vom Teammate "Quellen-P2/P3". Abruf aller Seiten am **2026-10-24** per WebFetch/WebSearch. Nur Anbieter-Doku, Privacy-/Legal-Seiten und modelcontextprotocol.io. Aussagen sind kurz paraphrasiert oder kurz zitiert (Zitate in Anführungszeichen, aus dem Englischen übernommen). Was nicht auf der Seite steht, steht unter "Nicht verifiziert".

Konfidenz: **hoch** = Aussage steht wörtlich auf der Primärseite; **mittel** = Seite ohne Datum/Version oder Zusammenfassung durch das Abrufwerkzeug (kein Volltext gelesen); **niedrig** = nur indirekt belegt.

Hinweise zur Versionierung:
- Die MCP-Seiten unter `/specification/draft/` sind der **Entwurf** (Draft), keine freigegebene Version; die Seite nennt keine Datumsangabe. Die Seiten unter `/specification/2025-11-25/` sind die Version 2025-11-25. Für die Arbeit sollte eine datierte Version zitiert werden; Draft-Aussagen sind als "Draft" gekennzeichnet.
- Hilfeseiten von support.claude.com nennen nur relative Aktualisierung ("Updated over 3 weeks ago"), kein festes Datum, sofern nicht anders vermerkt.

Abkürzungen: Quellen-IDs (Q1...) siehe Abschnitt "Quellenverzeichnis" am Ende.

## 1. Datenfluss: was verlässt das Netz

| Aussage | Quelle (URL) | Abruf | Profil | Konfidenz |
|---|---|---|---|---|
| Der MCP-Connector der Messages API verbindet Claude "direkt aus der Messages API" mit entfernten MCP-Servern, ohne eigenen MCP-Client. Der Server muss per HTTP öffentlich erreichbar sein (Streamable HTTP und SSE); lokale STDIO-Server lassen sich nicht direkt anbinden. Nur Tool-Calls aus der MCP-Spezifikation werden unterstützt. Status: Beta, Header `mcp-client-2025-11-20`. | https://platform.claude.com/docs/en/agents-and-tools/mcp-connector (Q8) | 2026-10-24 | P2, P3 | hoch |
| Beim MCP-Connector reicht der API-Aufrufer ein OAuth-Token als `authorization_token` ein; "API consumers are expected to handle the OAuth flow ... and to refresh the token as needed". Das Token verlässt damit das eigene Netz Richtung Anthropic-API. | Q8, Abschnitte "Authentication" und Parametertabelle | 2026-10-24 | P2 | hoch |
| Custom Connectors in Claude (Clients) werden aus Anthropics Cloud-Infrastruktur aufgerufen, "not your device"; der MCP-Server muss daher über das öffentliche Internet erreichbar sein. | https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp (Q9); ebenso https://support.claude.com/en/articles/11176164-use-connectors-to-extend-claude-s-capabilities (Q10) | 2026-10-24 | P3 | mittel (Seite ohne festes Datum) |
| Verbundene Dienste verarbeiten Daten auf eigener Infrastruktur unter eigenen Bedingungen, "which may be outside the United States". US-only-Inferenz-Einstellungen bei Enterprise ändern nicht, wo Drittdienste arbeiten. | Q10 | 2026-10-24 | P3 | mittel |
| Connector-Inhalte sind vom Feedback-Training ausgenommen, "unless it was copied directly into the chat" (Aussage zu Feedback-Daten, siehe Abschnitt 3). | https://privacy.claude.com/en/articles/7996868-is-my-data-used-for-model-training (Q5), Seitendatum 18.08.2026 | 2026-10-24 | P3 | mittel (Zusammenfassung des Abrufwerkzeugs) |

## 2. Retention und Zero Data Retention (ZDR)

| Aussage | Quelle (URL) | Abruf | Profil | Konfidenz |
|---|---|---|---|---|
| Kommerzielle API-Ein-/Ausgaben werden "within 30 days of receipt or generation" aus dem Anthropic-Backend gelöscht, außer bei Ausnahmen (z. B. Files-API-Speicher, abweichende Vereinbarung, Durchsetzung der Usage Policy, gesetzliche Pflichten). Seitendatum: 01.07.2026. | https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data (Q4) | 2026-10-24 | P2 | mittel (Zusammenfassung) |
| Bei automatisch erkannter Usage-Policy-Verletzung werden Ein-/Ausgaben bis zu 2 Jahre, Klassifikationswerte bis zu 7 Jahre gespeichert. Feedback-Einreichungen 5 Jahre. | Q4 | 2026-10-24 | P2, P3 | mittel |
| ZDR: Anthropic speichert Prompts und Antworten nach Rückgabe der API-Antwort nicht ("does not store customer prompts or responses at rest after the API response is returned"). ZDR wird über das Vertriebsteam beantragt und **pro Organisation** aktiviert. | https://platform.claude.com/docs/en/manage-claude/api-and-data-retention (Q6) | 2026-10-24 | P2 | hoch |
| ZDR gilt für die Messages- und Token-Counting-API nur für als geeignet gelistete Features; Features über `/v1/messages`, die in der Tabelle "No" tragen (z. B. Code Execution), sind nicht abgedeckt. Code-Execution-Container: bis zu 30 Tage Retention. | Q6 | 2026-10-24 | P2 | hoch |
| Der **MCP-Connector ist nicht ZDR-geeignet**: "not covered by ZDR arrangements. Data exchanged with MCP servers, including tool definitions and execution results, is retained according to Anthropic's standard data retention policy." Metadaten der Seite: `zdr: not-eligible`. | Q8, Abschnitt "Data retention"; Q6 Feature-Tabelle (Zeile "MCP connector": No) | 2026-10-24 | P2, P3 | hoch |
| CORS wird für Organisationen mit ZDR nicht unterstützt; Browser-Anwendungen müssen über einen Backend-Proxy gehen. | Q6 | 2026-10-24 | P2 | hoch |
| Die Modelle "Claude Fable 5.1, Mythos 5.1, Fable 5, Mythos 5" ("Covered Models") erfordern 30 Tage Retention und sind unter ZDR nur nach ausdrücklicher Freigabe verfügbar; Requests einer Organisation ohne passende Konfiguration liefern `400 invalid_request_error`. In einer ZDR-Organisation kann 30-Tage-Retention workspace-weise aktiviert werden. | Q6, Abschnitt "Model-specific data retention requirements" | 2026-10-24 | P2 | hoch |
| Zusage laut Seite: Aufbewahrte Daten werden "never used for model training without your express permission"; Konversationsinhalt wird standardmäßig nicht aufbewahrt, außer bei Covered Models (30 Tage). | Q6 | 2026-10-24 | P2 | hoch |
| Die Seite gilt für die Claude API, Claude Platform on AWS, Claude in Microsoft Foundry und Claude Models on Google Cloud (Anthropic managed), "where Anthropic is the data processor". Bei Amazon Bedrock und Google-verwalteten Modellen ist der Cloud-Anbieter Verarbeiter. | Q6 | 2026-10-24 | P2 | hoch |
| Chat-/Datei-/Projektinhalte in claude.ai folgen der vom Organisationsadmin gesetzten Retention-Policy (Organization settings > Data and privacy). | Q6 | 2026-10-24 | P3 | hoch |

## 3. Training auf Kundendaten

| Aussage | Quelle (URL) | Abruf | Profil | Konfidenz |
|---|---|---|---|---|
| Kommerzielle Produkte (Claude for Work, Anthropic API, Claude Gov): Eingaben/Ausgaben werden nicht zum Training verwendet ("we will not use your inputs or outputs from our commercial products"). Seitendatum: 18.08.2026. | https://privacy.claude.com/en/articles/7996868-is-my-data-used-for-model-training (Q5) | 2026-10-24 | P2, P3 | mittel (Zusammenfassung) |
| Ausnahmen: (a) Feedback per Daumen hoch/runter: gesamte zugehörige Konversation bis 5 Jahre gespeichert und ggf. für Training genutzt, nach Entfernen der Bezüge zu User- und Customer-ID; (b) ausdrückliches Opt-in. Zu markierten Inhalten (Flagged Content) äußert sich die Seite nach Abrufwerkzeug nicht. | Q5 | 2026-10-24 | P3 | mittel |
| Admin-Kontrolle: Owner/Primary Owner von Team/Enterprise können Feedback-Einreichung über "Rate chats" (Organization settings > Data and Privacy) abschalten. | Q5 | 2026-10-24 | P3 | mittel |
| Zu Training auf Connector-Inhalten äußert sich die Connector-Hilfeseite nicht (siehe "Nicht verifiziert"). | Q10 | 2026-10-24 | P3 | niedrig (Negativbefund) |

## 4. Region, AVV/DPA

| Aussage | Quelle (URL) | Abruf | Profil | Konfidenz |
|---|---|---|---|---|
| Zwei unabhängige Einstellungen: `inference_geo` (wo Inferenz läuft; pro Request oder Workspace-Default) und Workspace-Geo (wo Daten at rest liegen). | https://platform.claude.com/docs/en/manage-claude/data-residency (Q7) | 2026-10-24 | P2 | hoch |
| `inference_geo` kennt nur `"global"` (Default, "may run in any available geography") und `"us"` (nur US-Infrastruktur). Workspace-Geo: derzeit nur `"us"`, nach Anlage nicht änderbar. "Currently limitations: Only 'us' and 'global' are available." **Eine EU-Region ist auf dieser Seite nicht aufgeführt.** | Q7 | 2026-10-24 | P2 | hoch |
| `inference_geo` wird nur ab Claude 4.6 unterstützt (ältere Modelle: 400-Fehler). US-only-Inferenz kostet 1,1-fach. Auf Bedrock und Google-verwalteten Modellen bestimmt die Endpoint-URL bzw. das Inference Profile die Region. | Q7 | 2026-10-24 | P2 | hoch |
| Workspace-Einstellungen `allowed_inference_geos` und `default_inference_geo` erzwingen Geo-Vorgaben für alle Keys eines Workspace (Console oder Admin API). | Q7 | 2026-10-24 | P2 | hoch |
| Das DPA (inkl. EU-Standardvertragsklauseln) ist "automatically incorporated into our Commercial Terms of Service"; es gilt für kommerzielle Produkte (Claude for Work, Claude API). Bei Zugriff über Drittplattformen gelten deren Bedingungen. Seitendatum: 16.03.2026. | https://privacy.claude.com/en/articles/7996862-how-do-i-view-and-sign-your-data-processing-addendum-dpa (Q11) | 2026-10-24 | P2, P3 | mittel |
| DPA, wirksam ab 24.02.2025: Verarbeitung von Kunden-Personendaten nur zur Leistungserbringung und nach dokumentierter Weisung; Subunternehmer nach allgemeiner Genehmigung (Schedule 4, anthropic.com/subprocessors), Widerspruch binnen 15 Tagen; EU-SCC Modul 2 und/oder 3 per Verweis einbezogen, Vorrang SCC vor DPA vor Vertrag; Rückgabe/Löschung binnen 30 Tagen nach Vertragsende (mit Ausnahmen); Benachrichtigung bei Sicherheitsvorfall "without undue delay, but in any event within 48 hours"; jährliche externe Audits (z. B. SOC 2 auf Anfrage). | https://www.anthropic.com/legal/data-processing-addendum (Q12) | 2026-10-24 | P2, P3 | mittel (Zusammenfassung; Abschnittsnummern B, C, F, G, H, I laut Abrufwerkzeug) |

## 5. Connector- und MCP-Berechtigungen, Consent, Admin-Kontrollen (Claude-Clients)

| Aussage | Quelle (URL) | Abruf | Profil | Konfidenz |
|---|---|---|---|---|
| Wer Custom Connectors hinzufügen darf: Team nur Owner und Primary Owner; Enterprise Owner, Primary Owner und Rollen mit "Manage access to Libraries"; Pro/Max einzelne Nutzer selbst; Free: ein Custom Connector. Mitglieder verbinden und aktivieren individuell. | Q9 | 2026-10-24 | P3 | mittel |
| Pro-Nutzer-Authentifizierung: Claude erreicht nur, was die jeweilige Person im Dienst darf. **Ausnahme:** Connectors mit geteiltem API-Key/fester Credential geben allen Nutzern die Rechte dieser Credential. Bei OAuth sieht Claude das Passwort nicht; API-Keys/feste Credentials werden verschlüsselt gespeichert. | Q9, Q10 | 2026-10-24 | P3 | mittel |
| Warnungen der Anbieterseite: "Only connect Claude to servers built and hosted by organizations and applications you trust"; bösartige Server könnten Anweisungen verstecken, die Claude zu ungewolltem Handeln bringen; Server-Entwickler können Tool-Verhalten ohne Ankündigung ändern. Custom Connectors seien "not verified by Anthropic". | Q9, Q10 | 2026-10-24 | P3 | mittel |
| Consent bei Tool-Nutzung: Nutzer sollen angefragte OAuth-Scopes prüfen und unnötige ablehnen; Tool-Freigaben prüfen, "Allow always" nur für vertrauenswürdige Server/Tools; einzelne Tools lassen sich im Menü "Search and tools" abschalten. Research-Modus kann Connector-Tools ohne weitere Freigabe aufrufen, daher schreibfähige Tools vorher abschalten. | Q9 | 2026-10-24 | P3 | mittel |
| Org-weite Tool-Policies (Team/Enterprise): je Berechtigungskategorie oder je Tool "Always allow", "Needs approval" oder "Blocked"; Nutzer können das nicht überschreiben; Einschränkungen können den Zugriff nur verengen. | Q10 | 2026-10-24 | P3 | mittel |
| Weitere Schutzmaßnahmen laut Seite: Connectors nur in privaten Projekten; Chats mit synchronisierten Inhalten nicht teilbar; Zugriff pro Nutzer erzwungen. | Q10 | 2026-10-24 | P3 | mittel |
| Enterprise-managed Authorization von MCP-Connectors (Hilfeartikel vom 24.08.2026, laut Seite allgemein verfügbar für Team/Enterprise): Admin autorisiert Connector einmal über den IdP; derzeit nur Okta unterstützt ("others coming soon"); Deprovisionierung im IdP entzieht Connector-Zugriff; Admins können IdP-only-Verbindung erzwingen; bei aktiviertem Fallback bleibt individuelle Anmeldung möglich; Token-Lebensdauer bestimmen IdP und Autorisierungsserver, nicht Anthropic. Aufgelistete Connectors: Asana, Atlassian, Canva, Datadog, Figma, Granola, Linear, Notion, Slack, Supabase. | https://support.claude.com/en/articles/15537633-authorize-mcp-connectors-for-your-entire-organization (Q13) | 2026-10-24 | P3 | mittel |
| API-Seite: Pro Request lässt sich der Tool-Zugriff per Allowlist/Denylist und Per-Tool-Konfiguration steuern. Mit Beta-Header `mcp-client-2026-09-15` kann die Tool-Liste eines Servers **fixiert (pinned)** werden, damit ein Server seine Tools nicht mitten in der Konversation ändert ("An MCP server can change its tools at any time"). Verfügbar auf der Claude API, Beta. | Q8 | 2026-10-24 | P2 | hoch |

## 6. MCP-Spezifikation: Autorisierung, Confused Deputy, Tool-Vertrauen

Quellen: Draft (Q1 bis Q3) und Version 2025-11-25 (Q14). Wo beide übereinstimmen, ist das vermerkt.

| Aussage | Quelle (URL) | Abruf | Profil | Konfidenz |
|---|---|---|---|---|
| Autorisierung ist für MCP-Implementierungen **optional** ("OPTIONAL"). Bei HTTP-Transport SOLLEN Implementierungen der Spezifikation folgen; bei STDIO SOLLEN sie ihr nicht folgen und Credentials aus der Umgebung holen. | Q1 https://modelcontextprotocol.io/specification/draft/basic/authorization (Draft); Q14 https://modelcontextprotocol.io/specification/2025-11-25/basic/authorization | 2026-10-24 | P3 | hoch |
| Grundlage: OAuth 2.1 (IETF-Draft -13), Protected Resource Metadata (RFC 9728), Authorization Server Metadata (RFC 8414), Resource Indicators (RFC 8707), Client ID Metadata Documents; Dynamic Client Registration (RFC 7591) im Draft als "deprecated ... retained for backwards compatibility", in 2025-11-25 "MAY". | Q1, Q14 | 2026-10-24 | P3 | hoch |
| MCP-Server sind OAuth-Resource-Server; sie MÜSSEN Protected Resource Metadata (RFC 9728) bereitstellen. Clients MÜSSEN dies für die Autorisierungsserver-Erkennung nutzen. | Q1, Q14 | 2026-10-24 | P3 | hoch |
| Clients MÜSSEN den `resource`-Parameter (RFC 8707) in Authorization- und Token-Requests senden und den MCP-Server per kanonischer URI benennen, unabhängig davon, ob der Autorisierungsserver ihn unterstützt. | Q1, Q14 | 2026-10-24 | P3 | hoch |
| MCP-Server MÜSSEN prüfen, dass Access Tokens für sie als Audience ausgestellt wurden; sie "MUST NOT accept or transit any other tokens". Clients dürfen Tokens nur senden, die vom Autorisierungsserver des MCP-Servers stammen. Access Tokens nie in der URL-Query; `Authorization: Bearer` in jedem Request. | Q1, Q14 | 2026-10-24 | P3 | hoch |
| PKCE (S256) ist für Clients Pflicht; fehlt `code_challenge_methods_supported` in den Metadaten, MÜSSEN Clients abbrechen (steht in 2025-11-25 ausdrücklich im Abschnitt "Authorization Code Protection"; im abgerufenen Draft-Auszug des Hauptdokuments nicht gesondert gelesen). | Q14 | 2026-10-24 | P3 | hoch (für 2025-11-25) |
| Draft zusätzlich: Clients MÜSSEN vor Einlösen des Codes die `iss`-Antwort gemäß RFC 9207 gegen den zuvor aufgezeichneten Issuer prüfen (Schutz gegen Mix-up-Angriffe); Server SOLLEN `iss` senden, künftig vermutlich MUSS. Dies steht **nicht** in 2025-11-25. | Q1; Q2 Abschnitt "Mix-Up Attacks" | 2026-10-24 | P3 | hoch (als Draft) |
| Scope-Strategie: Server SOLLEN `scope` im `WWW-Authenticate`-Header angeben; Clients SOLLEN Least Privilege anwenden; fehlt `scope`, fordern Clients alle `scopes_supported` an. Step-up-Autorisierung bei `insufficient_scope` (HTTP 403). | Q1, Q14 | 2026-10-24 | P3 | hoch |
| Scope Minimization (Security Best Practices): breite Scopes ("files:*", "db:*", "admin:*") vergrößern den Schaden bei Token-Diebstahl; empfohlen wird ein progressives Least-Privilege-Modell. "Common mistakes" u. a.: alle Scopes in `scopes_supported` veröffentlichen, Wildcard-Scopes. | Q2 https://modelcontextprotocol.io/specification/draft/basic/security_best_practices (Draft) | 2026-10-24 | P3 | hoch |
| **Confused Deputy**: Angriff auf MCP-Proxy-Server mit statischer Client-ID beim Drittanbieter, dynamischer Client-Registrierung und Consent-Cookie beim Drittanbieter-Autorisierungsserver; der Angreifer erhält einen Code ohne Zustimmung des Nutzers. Gegenmaßnahme: Proxy-Server MÜSSEN **pro Client** Consent einholen und speichern (Registry freigegebener `client_id` je Nutzer), exakte `redirect_uri`-Prüfung (kein Wildcard), `state`-Validierung (einmalig, kurze Gültigkeit, Cookie erst nach Consent setzen), `__Host-`-Cookies, CSRF- und Clickjacking-Schutz. | Q2 (Draft); Kurzfassung in Q14, Abschnitt "Confused Deputy Problem" | 2026-10-24 | P3 | hoch |
| **Token Passthrough** ist ausdrücklich verboten: Server, die nicht für sie ausgestellte Tokens akzeptieren und an Downstream-APIs weiterreichen, umgehen Sicherheitskontrollen, verfälschen Audit-Trails und brechen Vertrauensgrenzen. "MCP servers MUST NOT accept any tokens that were not explicitly issued for the MCP server." | Q2, Q14 | 2026-10-24 | P3 | hoch |
| **SSRF bei OAuth-Discovery**: Ein bösartiger MCP-Server kann `resource_metadata`, `authorization_servers`, `token_endpoint` auf interne Ziele (z. B. 169.254.169.254, localhost, private Bereiche) zeigen lassen. Clients, die auf Servern laufen, MÜSSEN SSRF-Risiken berücksichtigen; SOLLEN HTTPS erzwingen, private IP-Bereiche blockieren, Redirects validieren, Egress-Proxy erwägen. | Q2 (Draft) | 2026-10-24 | P2, P3 | hoch |
| **Lokale MCP-Server**: Risiken sind beliebige Codeausführung über Startbefehle, fehlende Transparenz, Datenexfiltration. One-Click-Konfiguration MUSS vorab Consent mit vollständig angezeigtem Befehl einholen; Sandboxing SOLL erfolgen. | Q2 (Draft) | 2026-10-24 | P1, P3 | hoch |
| **OAuth-Authorization-URL-Validierung**: Clients MÜSSEN nur `http(s)` zulassen, `javascript:`, `data:`, `file:` u. a. ablehnen und URLs nicht per Shell öffnen (XSS/RCE-Risiko). | Q2 (Draft) | 2026-10-24 | P3 | hoch |
| Draft: MCP ist zustandslos ("no protocol-level sessions"); Server mit Zustand vergeben explizite State-Handles. Server MÜSSEN Anfragen prüfen und dürfen den Besitz eines Handles nicht als Authentifizierung werten ("State Handle Hijacking"). (In 2025-11-25 stand an dieser Stelle das Session-Hijacking mit Session-IDs; laut Draft-Text verweist dieser dafür auf die Vorversion.) | Q2 (Draft) | 2026-10-24 | P3 | hoch |
| **Tool-Annotationen sind nicht vertrauenswürdig**: "clients MUST consider tool annotations to be untrusted unless they come from trusted servers." | Q3 https://modelcontextprotocol.io/specification/draft/server/tools (Draft) | 2026-10-24 | P3 | hoch |
| **Human in the Loop**: Tools sind modellgesteuert; "there SHOULD always be a human in the loop with the ability to deny tool invocations". Anwendungen SOLLEN anzeigen, welche Tools exponiert sind, Aufrufe visuell kennzeichnen und Bestätigungen anfordern. Die Spezifikation schreibt kein UI-Modell vor. | Q3 (Draft) | 2026-10-24 | P3 | hoch |
| Sicherheitsabschnitt Tools: Server MÜSSEN Eingaben validieren, Zugriffskontrollen umsetzen, Rate Limits und Ausgaben-Sanitizing; Clients SOLLEN bei sensiblen Operationen bestätigen lassen, Tool-Inputs vor dem Aufruf anzeigen ("to avoid malicious or accidental data exfiltration"), Tool-Ergebnisse vor Übergabe an das LLM validieren, Timeouts setzen und Tool-Nutzung protokollieren. | Q3 (Draft) | 2026-10-24 | P3 | hoch |
| Draft: Die Tool-Liste darf sich im Lauf der Zeit ändern (`listChanged`-Benachrichtigung) und von der vorgelegten Autorisierung abhängen. | Q3 (Draft) | 2026-10-24 | P3 | hoch |

## 7. Nicht verifiziert (nicht abrufbar oder nicht auf der Seite)

- **EU-Datenresidenz bei Anthropic:** Auf der Data-Residency-Seite stehen nur `us` und `global`. Eine Drittquelle (compound.law, Oktober 2026, kein Anbieter) nennt, EU-Residenz gebe es nur über Bedrock/Google Cloud; das ist eine **Sekundärquelle**, hier nur als Hinweis und **nicht belegt**. Bedrock/Vertex-Dokumentation wurde nicht abgerufen.
- **Subprozessor-Liste** (anthropic.com/subprocessors) und Standort der Subprozessoren: nicht abgerufen.
- **Anthropic Trust Center** (Zertifizierungen, SOC 2/ISO-Berichte): nicht abgerufen.
- **Training auf Connector-Inhalten** und **Prompt-Injection-Hinweise** auf den Connector-Hilfeseiten: Q10 äußert sich laut Abrufwerkzeug dazu nicht; Q9 warnt nur allgemein vor versteckten Anweisungen bösartiger Server.
- **Konkrete Tool-Annotationsfelder** (z. B. `readOnlyHint`, `destructiveHint`): in der abgerufenen Draft-Tools-Seite nur als "annotations: Optional properties describing tool behavior" gesehen; Felder nicht gelesen, nicht belegt.
- **Claude Code / Claude Desktop (lokale MCP-Server, lokale Konfiguration)** sowie Verhalten der Claude-Clients bei Remote-Servern über die Messages API hinaus: nicht abgerufen.
- **Vollständige Feature-Eligibility-Tabelle** zu ZDR: nur der MCP-Connector-Eintrag und einzelne Zeilen gelesen; für weitere Features ("ungeprüft") ist die Tabelle in Q6 maßgeblich.
- **Hilfeseiten ohne festes Datum** (Q9, Q10): Stand nur relativ ("over 3 weeks", "over a week"); Wayback-Snapshots wurden nicht erzeugt.
- **Zusammenfassungen durch das Abrufwerkzeug:** Q4, Q5, Q9, Q10, Q11, Q12, Q13 wurden nicht im Volltext gelesen; vor wörtlichem Zitieren in der Arbeit Originalseite prüfen. Q1, Q2, Q3, Q14, Q6 (Teile), Q7, Q8 (Teile) lagen im Volltext vor.
- **Version der Draft-Seiten:** Die Draft-Seiten tragen keine Versions-/Datumsangabe. Vor Einreichung die dann aktuelle datierte Version erneut prüfen.

## Quellenverzeichnis (alle Abruf 2026-10-24)

- Q1 https://modelcontextprotocol.io/specification/draft/basic/authorization (Draft)
- Q2 https://modelcontextprotocol.io/specification/draft/basic/security_best_practices (Draft)
- Q3 https://modelcontextprotocol.io/specification/draft/server/tools (Draft)
- Q4 https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data (Seitendatum 01.07.2026)
- Q5 https://privacy.claude.com/en/articles/7996868-is-my-data-used-for-model-training (Seitendatum 18.08.2026)
- Q6 https://platform.claude.com/docs/en/manage-claude/api-and-data-retention (abgerufen über die Weiterleitung von `.../build-with-claude/api-and-data-retention`)
- Q7 https://platform.claude.com/docs/en/manage-claude/data-residency
- Q8 https://platform.claude.com/docs/en/agents-and-tools/mcp-connector (Beta; Header `mcp-client-2025-11-20`, Pinning `mcp-client-2026-09-15`)
- Q9 https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp
- Q10 https://support.claude.com/en/articles/11176164-use-connectors-to-extend-claude-s-capabilities
- Q11 https://privacy.claude.com/en/articles/7996862-how-do-i-view-and-sign-your-data-processing-addendum-dpa (Seitendatum 16.03.2026)
- Q12 https://www.anthropic.com/legal/data-processing-addendum (wirksam 24.02.2025)
- Q13 https://support.claude.com/en/articles/15537633-authorize-mcp-connectors-for-your-entire-organization (Seitendatum 24.08.2026)
- Q14 https://modelcontextprotocol.io/specification/2025-11-25/basic/authorization (Version 2025-11-25)
