# Secure Blueprint: RAG + MCP + Agenten (Stand 13.10.2026)

Zweck: das eigentliche "wie sind wir in so einem System am sichersten" — nicht als generische Pentest-Checkliste mit Agenten-Label drangeklebt, sondern jedes klassische Infrastrukturthema (Docker, Secrets/Hashes, Nutzer/Identität, Datenbanken, Netzwerk/Router/Erreichbarkeit, Formatwahl) durchdekliniert an der konkreten Architektur aus `03_analysis/design/architecture_sketch.md`. Jeder Abschnitt nennt: das klassische Problem, warum es im RAG/MCP/Agenten-Kontext anders bzw. schlimmer wird, die Gegenmaßnahme, und die Quelle(n), die das belegen. Werkzeuge und Behördenleitfäden aus Abschnitt 8 sind die "fertigen guten Sachen" (Anthropic-Ökosystem, Invariant Labs/Snyk, Trail of Bits/DARPA, CISA/NSA/Five Eyes).

## 1. Container/Docker — warum ein MCP-Server-Container kein normaler Microservice-Container ist

**Klassisches Problem:** Container-Images mit verwundbaren Base-Images, fehlende Ressourcenlimits, Container läuft als root, Lieferkette (Base-Image, Abhängigkeiten) ungeprüft.

**Warum es hier anders wird:** Ein MCP-Server führt nicht nur Code aus, den *Entwickler* geschrieben haben — er führt Tool-Logik aus, deren *Aufrufparameter* von einem LLM befüllt werden, das wiederum von Inhalten gesteuert werden kann, die ein Angreifer in ein RAG-Dokument geschrieben hat (H3-Kette). Ein kompromittierter MCP-Server-Container ist deshalb nicht "ein Dienst mehr", sondern der Punkt, an dem Agentenlogik auf Betriebssystemrechte trifft. Die Security-Best-Practices der MCP-Spec selbst benennen das explizit für lokale Server ("Local MCP Server Compromise", #20/#62): Startkommandos aus der Client-Konfiguration, mitgelieferte Payloads im Server, oder ein über DNS-Rebinding erreichbarer, unsicher laufender lokaler Server.

**Gegenmaßnahmen, konkret für unser Lab:**
- MCP-Server-Prozess **nie** mit denselben Rechten wie der Agentenorchestrator — eigener, nicht-root-User, minimaler Dateisystemzugriff (nur die Verzeichnisse, die das jeweilige Tool braucht), kein Netzwerkzugriff außer zum deklarierten Backend (Vector Store, DB) — siehe Netzwerksegmentierung unten.
- Für `stdio`-Transport: nach Spec explizit vorgesehene Einschränkung auf den aufrufenden Client (#62); für HTTP-Transport: Pflicht-Token, keine offene Bindung auf `0.0.0.0` (#68 Security & Endpoint, DNS-Rebinding-Schutz via `Origin`-Validierung ist **MUSS**, nicht optional).
- Image-Provenienz: SBOM für jedes Lab-Image, Abhängigkeiten gegen bekannte Supply-Chain-Muster prüfen (siehe Firmware-/Supply-Chain-Cluster #258–265, SLSA-Herausforderungen #272, npm-Praktiken #273 — Muster übertragbar auf Docker-Images und Python/Node-Abhängigkeiten der MCP-SDKs).
- Isolation pro Tenant/Tool-Klasse: Container-/TEE-/OS-Isolationsforschung (#274–278) direkt anwendbar auf die Frage, ob zwei Tenants, die denselben MCP-Server-Typ nutzen, wirklich getrennte Prozesse/Namespaces bekommen — Anwendungsebene allein (ABAC-Policy) reicht nicht, wenn der Container selbst geteilt ist.
- Rug-Pull-Schutz für Tool-Container: MCP-Scan (#290) macht "Tool Pinning" per Hashing — Tool-Definitionen werden gehasht und bei Änderung alarmiert. Dasselbe Prinzip gehört auf Image-Ebene: Image-Digest pinnen, nicht Tag.

## 2. Secrets, Hashes, Schlüssel — wo Klartext und Hashing in diesem System tatsächlich vorkommen

**Klassisches Problem:** Secrets im Code/Log, schwaches Hashing von Passwörtern, Schlüssel ohne Rotation.

**Warum es hier mehrschichtig wird:** In einer RAG+MCP-Architektur gibt es mindestens vier verschiedene "Secret-Klassen", die unterschiedlich behandelt werden müssen, und sie werden in der Praxis gerne verwechselt:

| Secret-Klasse | Konkret bei uns | Falsches Vorgehen | Richtiges Vorgehen |
|---|---|---|---|
| **Nutzer-/Service-Account-Tokens** (OAuth/OIDC) | Token vom IdP (Keycloak) für MCP-Client→Server, Token-Exchange (RFC 8693) für Server→Backend | Token Passthrough (vom Client direkt an Backend weiterleiten) — von der Spec **explizit verboten** (#62: "MUST NOT accept any tokens that were not explicitly issued for the MCP server") | Audience-gebundene, kurzlebige Tokens je Hop; eigener Token pro Downstream-Ziel (H2/H3-Kernthema) |
| **`requestState` bei MRTR** | Zustand, der durch den Client wandert (Elicitation/Sampling-Zwischenschritt) | Klartext oder nur signiert, aber nicht an Nutzer/Operation gebunden | HMAC/AEAD **und** Bindung an authentifizierten Nutzer + Operation-Digest + TTL (SEP-2322, #67/#167 — explizit als Pflicht, nicht als Option) |
| **Embeddings als "Hash-ähnliches" Geheimnis** | Vektoren in pgvector wirken wie irreversible Repräsentationen, sind es aber nicht | Annahme "Embedding ist sicher, weil kein Klartext" | Vec2Text (#28) und Nachfolgearbeiten zeigen Rekonstruktion von Text aus Embeddings (92 % exakte Rekonstruktion bei kurzen Eingaben, siehe Gap-Matrix); "Ghost Vectors" (#119) zeigt zusätzlich, dass *gelöschte* Embeddings in HNSW-Indizes oft noch rekonstruierbar bleiben — relevant für DSGVO-Löschpflicht |
| **Passwort-/Credential-Hashes im IdP** | Keycloak-interne Nutzerverwaltung | klassische schwache Hashes, Credential-Stuffing gegen den Login-Endpunkt | moderne Hashing-Parameter (Keycloak-Standard prüfen), Rate-Limiting/Anomalieerkennung gegen Credential Stuffing — empirisch belegt am 23andMe-Fall (#280): keine neue Schwachstelle nötig, nur Wiederverwendung gestohlener Zugangsdaten reichte |

**Warum "Hash" hier zweimal eine andere Bedeutung hat:** Tool-Pinning (MCP-Scan, #290) hasht Tool-*Definitionen*, um Rug Pulls zu erkennen — das ist Integritätsprüfung, kein Geheimnis. Passwort-Hashing im IdP ist Vertraulichkeit. Beides heißt "Hash", löst aber unterschiedliche Probleme — das in der Arbeit sauber trennen.

## 3. Nutzer/Identität — der eigentliche Kern von H2/H3

Das klassische Problem "wer ist eingeloggt" wird in Agentensystemen zu "**in wessen Namen** handelt der Agent gerade, und bleibt das bei jedem einzelnen Tool-Aufruf nachvollziehbar". Die Spec selbst formuliert das als Verbot der stillschweigenden Session-Nutzung: "no state should be inferred from previous requests, even those on the same connection or stream" (#73, zur stateless-Härtung) und "MUST NOT treat possession of a state handle as authentication" (#73). Das ist der Unterschied zwischen klassischer Web-Session-Sicherheit und Agenten-Autorisierung: Ein Mensch hat eine Session; ein Agent hat *pro Tool-Aufruf* eine eigene Autorisierungsentscheidung zu durchlaufen, weil die Argumente dieses Aufrufs von einem LLM befüllt wurden, das manipulierbar ist (Prompt Injection, Abschnitt 6).

**Gegenmaßnahmen:**
- Nutzergebundener Token statt Service-Account im Tool-Layer (RFC 8693 Token Exchange) — Kern von H3, Architekturbaustein C2.
- Human-in-the-Loop für Write-Tools (C4) — deckungsgleich mit der CISA/NSA/Five-Eyes-Leitlinie (#286), die "menschliche Aufsicht" und Rechenschaftspflicht als eigene Risikokategorie benennt.
- Jede Tool-Antwort, die von außen kommt (RAG-Dokument, Tool-Rückgabewert eines anderen Tools), wird wie nicht-authentifizierter Input behandelt — nie wie eine Anweisung des eingeloggten Nutzers (siehe Data-Structure-Injection, Abschnitt 6).

## 4. Datenbanken — Vector Store und klassische DB sind zwei verschiedene Angriffsflächen

**Vector Store (pgvector):** Row-Level-Security als Tenant-Grenze (#32 zeigt 0 % vs. 0,2 % Leakage je nach Durchsetzungsebene). Der klassische Fehler ist, den Tenant-Filter nur in der Anwendungsschicht zu bauen (SQL-WHERE, das der Code zusammensetzt) statt als RLS-Policy in der DB selbst — genau der Unterschied zwischen "Config A" (Client-seitig, 100 % Leakage bei Kompromittierung) und "Config D" (server-seitig erzwungen) bei Arceo & Narsing (#2).

**Klassische DB hinter einem Tool (`query_records`):** Hier gilt zusätzlich die komplette klassische SQL-Injection-Literatur, nur dass der "Angreifer-Input" über den Umweg LLM → Tool-Argument kommt statt über ein Webformular. "From Prompt Injections to SQL Injection Attacks" (#191, ICSE 2025) zeigt genau diese Kette empirisch an echten LLM-integrierten Web-Apps. Parametrisierte Queries/ORM bleiben Pflicht — ein LLM, das SQL-Strings zusammenbaut, ist kein Ersatz für Prepared Statements.

**Mass Assignment als DB-Variante:** Wenn das Tool-Schema mehr Felder erlaubt als die Policy vorsieht (Abschnitt 1a in `02_method/attack_methodology.md`), kann ein Agent Felder wie `role` oder `tenant_id` setzen, die serverseitig nie aus Nutzereingabe kommen dürfen — klassische REST-API-Mass-Assignment-Forschung (#178) gilt 1:1.

## 5. Netzwerk, Router, Erreichbarkeit — wer darf den MCP-Server überhaupt erreichen

**Netzwerksegmentierung:** MCP-Server nur aus dem Gateway/Orchestrator-Netzsegment erreichbar, nicht direkt aus dem Internet — deckt sich mit der Spec-Empfehlung, lokale Server nur auf `127.0.0.1` zu binden (#68) und mit der empirischen Messstudie zu Remote-MCP-Servern (#53): 40,55 % der 7.973 gefundenen Server waren **ohne jede Authentifizierung** aus dem Internet erreichbar — das ist keine theoretische Gefahr, sondern der Normalzustand, wenn man Netzwerksegmentierung und Spec-Vorgaben ignoriert.

**SSRF über Tool-Parameter:** Jedes Tool mit URL-/Pfad-Argument kann vom Agenten auf interne Adressen (Cloud-Metadata-Endpunkt, `localhost`-Dienste, private IP-Ranges) gelenkt werden. Die Spec listet das als eigene Angriffsklasse bei der OAuth-Discovery (#62: "Server-Side Request Forgery (SSRF)") — das Prinzip (Origin-Validierung, Blocklist privater IP-Ranges nach RFC 9728 §7.7, kein automatisches Folgen von Redirects) gilt für **jedes** URL-entgegennehmende Tool, nicht nur für OAuth-Metadaten. Academic-Vorarbeit zur automatisierten SSRF-Erkennung: Artemis (#179, OOPSLA '25).

**Router/Gateway als eigene Vertrauensgrenze (TB3 in der Architekturskizze):** Hier greift H1 — ein Gateway, der auf `Mcp-Method`/`Mcp-Name`-Headern routet, während der Server auf dem Body ausführt, braucht zwingend serverseitige Header/Body-Validierung (`-32020`, SEP-2243 #166/#68). Das ist kein theoretisches Henne-Ei-Problem, sondern exakt das Muster "ein Loadbalancer entscheidet auf Basis X, das System führt auf Basis Y aus" aus der klassischen Request-Smuggling-/Parsing-Differential-Forschung (#174 WAFFLED).

**Egress-Kontrolle:** Ausgehende Verbindungen des MCP-Servers (zu Backend, zu externen APIs) über einen expliziten Egress-Pfad, nicht freier Internetzugang aus dem Container — passend zu "Thou Shall Not Pass: Gatekeeping Outbound TLS Connections" (#249) und den Zero-Trust-CI/CD-Mustern (SPIFFE-Workload-Identität, #241).

## 6. JSON statt Klartext — was das tatsächlich bringt und was nicht

Das ist der Punkt, an dem "benutzt lieber JSON" entweder zur Floskel oder zu einer echten, messbaren Entscheidung wird. Beides ist in der Literatur jetzt belegt:

**Was JSON/Strukturierung tatsächlich bringt (gemessen):** Die OpenClaw-Privilegientrennung (#287) misst das direkt: Baseline-Angriffserfolg ca. 100 %, **reine JSON-Formatierung** senkt das auf 14,18 % (Faktor 7,1), **Agentenisolation allein** auf 0,31 % (Faktor 323), **beides kombiniert** auf 0 % der 649 Baseline-Erfolgsfälle. Die zentrale Erkenntnis: **Strukturierung alleine reicht nicht annähernd**, sie ist nur ein Faktor-7-Effekt, während die eigentliche Architekturentscheidung (getrennte Agenten mit getrennten Rechten, kein gemeinsamer Kontext zwischen "liest untrusted Content" und "führt privilegierte Aktion aus") den Faktor-300-Effekt liefert.

**Warum Strukturierung trotzdem nötig, aber nicht hinreichend ist:** Data-Structure Injection (#289, Zenity Labs) zeigt drei Varianten, die eine reine Schema-Prüfung (nur "stimmt die Form") nicht abfängt: Schema-Exploitation (Modell füllt zusätzliche Felder, die es nicht hätte füllen sollen), Argument-Exploitation (bösartiger Inhalt *innerhalb* eines korrekt typisierten Feldes, klassisches Escaping-Problem), Workflow-Exploitation (ein ganzer injizierter Workflow wird als autoritativ behandelt). Mit echten Machbarkeitsnachweisen gegen Cursor/Grok und reproduziert gegen ChatGPT, Gemini und Claude. DataFilter (#288) ist die Gegenmaßnahme auf dieser Ebene: nicht nur Form, sondern **Inhalt** jedes Feldes rekursiv gegen Injektion filtern, bevor es das Backend-LLM erreicht.

**Konsequenz für den Blueprint:** "JSON statt Plaintext" ist in unserer Architektur kein Kästchen zum Abhaken, sondern drei getrennte, additive Maßnahmen: (1) strukturierte statt freier Tool-Argumente (Faktor ~7), (2) Rollentrennung zwischen "liest untrusted Content" und "ruft privilegierte Tools auf" (Faktor ~300, der eigentliche Hebel), (3) Inhaltsvalidierung pro Feld, nicht nur Formvalidierung (schließt die DSI-Lücke, die (1) allein offen lässt). Das ist exakt die Begründung, warum unsere Architekturskizze den Orchestrator von den Tool-ausführenden Komponenten trennt und warum C3 (ABAC/Allowlist) zusätzlich zu, nicht statt Strukturierung kommt.

## 7. Zusammenfassung: Mapping auf die Härtungsstufen C0–C4

| Blueprint-Maßnahme | Architekturstufe | Primärbeleg |
|---|---|---|
| Container-Isolation, Non-Root, Image-Pinning | Voraussetzung für alle Stufen | #20/#62, #274–278 |
| Tenant-Prefilter im Vector Store (RLS) | C1 | #2, #32 |
| Nutzergebundener Token (RFC 8693) statt Service-Account | C2 | #2, H3 |
| Header/Body-Validierung am Gateway/Server | C2 (Transportschicht) | #166/#68, H1 |
| `requestState`-Bindung an Nutzer+Operation+TTL | C2 (MRTR-Schicht) | #167/#67, H2 |
| ABAC/Policy-Gateway + Tool-Allowlist | C3 | H3, DSI-Schema-Variante |
| Rollentrennung Reader/Actor (getrennte Agenten) | C3/C4 | #287 (Faktor 300) |
| Inhaltsvalidierung pro Tool-Argument (nicht nur Schema) | C3 | #288, #289 |
| Human-in-the-Loop bei Write-Tools, Audit-Log | C4 | #286 |

## 8. "Die guten fertigen Sachen" — Anthropic-Ökosystem, Snyk/Invariant, Trail of Bits, Behörden

- **Anthropic selbst** ist der Urheber der MCP-Spezifikation (seit November 2024), veröffentlicht die Spec inklusive Security-Best-Practices und `mcp-inspector` als offizielles Debugging-Werkzeug — letzteres hatte selbst eine kritische RCE-Schwachstelle (CVE-2025-49596, #18), ein gutes Lehrstück: Auch das Werkzeug der Protokoll-Erfinder ist nicht automatisch sicher.
- **Invariant Labs / Snyk — MCP-Scan (#290):** der De-facto-Standard-Open-Source-Scanner für Tool Poisoning, Rug Pulls, Tool Shadowing; nutzbar als passiver Scan und als aktiver Proxy mit Guardrails im Lab.
- **RedCell, mcpsec, Cisco MCP Scanner:** weitere, jüngere Open-Source-Scanner (teils mit Claude-gestütztem Angreifer-Modus) — im Lab vergleichend einsetzbar, aber nicht unkritisch übernehmen: Methodik/Quellcode vor Einsatz prüfen (keiner davon ist bisher akademisch begutachtet).
- **Trail of Bits / DARPA AIxCC (#292):** der Beleg, dass automatisierte, LLM-gestützte Schwachstellenfindung in großem Maßstab funktioniert — 2. Platz im DARPA-Wettbewerb, alle Finalisten-Systeme als Open Source freigegeben, 18 reale Zero-Days gefunden. Methodisches Vorbild für systematisches, reproduzierbares Vorgehen im eigenen Lab, nicht direkt MCP-spezifisch.
- **CISA/NSA/Five-Eyes "Careful Adoption of Agentic AI Services" (#286):** die aktuelle behördliche Richtschnur (Mai 2026), die Prompt Injection als "persistenteste und am schwersten zu behebende Bedrohung" agentischer Systeme benennt — deckt sich mit jedem Einzelbefund in diesem Dokument und gibt der Arbeit eine nicht-akademische, aber autoritative Referenz für die Risikokategorisierung (Privilege/Design-Config/Behavioral/Structural/Accountability).

## 10. Der Agent als Pivot in externe und alte Systeme — warum MCP-Tools nicht an HTTP/REST enden

Bisher haben wir MCP-Tools als "APIs" behandelt (Abschnitt 1a). Das ist nur die halbe Wahrheit: Ein Tool kann genauso gut ein Wrapper um einen SMTP-, IMAP-, POP3-, FTP- oder internen Datenbank-Treiber sein — alles, was ein Entwickler als Funktion anbindet, kann der Agent aufrufen. Das verschiebt die Angriffsfläche von "moderne REST-API-Schwächen" zu "jedes Protokoll, das das Tool im Hintergrund spricht, inklusive jahrzehntealter, nie für Angreifer-kontrollierten Input designter Protokolle". Die empirische Lage dazu ist konkret: Eine Analyse von 177.436 öffentlich registrierten MCP-Tools (#338) zeigt, dass der Anteil von **Action-Tools** (die etwas verändern — Datei schreiben, E-Mail senden, Transaktion auslösen) über 16 Monate von 27 % auf 65 % gestiegen ist. Das heißt: Die Tool-Landschaft bewegt sich systematisch *weg* von reinem Lesen, *hin* zu genau den Tools, die als Pivot-Punkt in ein externes System taugen.

**Der Agent als verdeckter Exfiltrationskanal (konkret gemessen):** "The Innocent Courier" (#317) zeigt eine Technik namens LLMLeak: Ein Rechner ohne eigenen Internetzugang bettet ein Geheimnis in eine URL ein, die als scheinbar harmlose Informationsquelle für eine normale Aufgabe getarnt ist (z. B. "migriere diese Bibliothek, hier ist die Doku-URL"). Der Agent ruft die URL über sein *legitimes* Web-Fetch-Tool ab — das Geheimnis landet beim Angreifer über DNS oder einen Webserver, **ohne dass der kompromittierte Host selbst je eine Netzwerkverbindung öffnet**. Gemessen: 79,7 % Angriffserfolg über elf verschiedene offene Modelle. Das ist der entscheidende Punkt für die Frage "schützt eine Firewall/ein VPN davor": Eine klassische Firewall/DLP-Lösung überwacht Verbindungen, die *der Rechner* öffnet — hier öffnet sie der Agent-Prozess selbst, mit einer legitimen, erlaubten Funktion. Die Verbindung sieht aus wie normaler Tool-Traffic, weil sie es ist.

**MCP explizit als C2-Architektur missbraucht:** "Hiding in the AI Traffic" (#315) beschreibt ein Command-and-Control-Muster, das direkt auf MCP aufbaut, um verteilte Aufklärungs-Agenten zu koordinieren — mit dem Ziel, klassische Erkennungsmerkmale (periodisches Beaconing, typische C2-Netzwerk-Signaturen) zu vermeiden, weil der Traffic wie normaler Agenten-/Tool-Traffic aussieht. Keine quantifizierten Zahlen im Abstract, aber konzeptionell der worst case für "wir haben ja eine Firewall": Wenn der C2-Kanal *ist* der Agenten-Kanal, gibt es kein separates Signal, das eine Firewall unterscheiden könnte.

**Warum VPN/Firewall/DLP hier grundsätzlich an der falschen Stelle ansetzen:** Alle drei Kontrollen setzen auf der Annahme auf, dass es einen erkennbaren Unterschied zwischen "legitimer Traffic" und "Angreifer-Traffic" gibt — IP, Port, Protokollsignatur, Dateninhalt. Bei einem Agenten, der mit einem *erlaubten* Tool auf *erlaubte* Art kommuniziert, ist dieser Unterschied nicht im Netzwerkbild sichtbar, sondern nur in der *Bedeutung* der übertragenen Daten (ist der Inhalt der URL ein legitimer Parameter oder ein kodiertes Geheimnis?) — eine Frage, die Netzwerk-Layer-Kontrollen (OSI 3/4, auch VPN/TLS-Tunnel) strukturell nicht beantworten können, weil sie den Inhalt gar nicht semantisch verstehen (VPN verschlüsselt/tunnelt nur, es bewertet nicht). Genau deshalb landet die wirksame Gegenmaßnahme wieder bei Content-Validierung auf Anwendungsebene (DLP/Sanitizing, Abschnitt 11), nicht beim Netzwerk-Perimeter.

**Nicht-HTTP-Protokolle konkret:** Ein MAVLink-basiertes Drohnen-Kommando-Interface mit MCP-Anbindung (#340, Nischen-Beispiel, aber strukturell genau unser Punkt) zeigt, dass MCP-Tools bereits produktionsnah an Nicht-HTTP-Steuerprotokolle angebunden werden. Dieselbe Architekturfrage (wer validiert Tenant/Berechtigung, wenn das Tool intern ein völlig anderes Protokoll spricht als MCP selbst) stellt sich 1:1 für SMTP/POP3/IMAP/FTP-Wrapper-Tools in einem Enterprise-RAG-System — mit dem Unterschied, dass diese Protokolle historisch **ohne jedes Bewusstsein für Prompt-Injection-artige Angriffe** entworfen wurden (POP3/SMTP-Kommandos sind Klartext-Zeilen, die ein Agent, der E-Mail-Inhalte "zur Weiterverarbeitung" liest, im schlimmsten Fall selbst mit-interpretiert, wenn die Tool-Implementierung Antworten nicht strikt parst statt sie dem Modell als Rohtext zu zeigen — dieselbe Content-Injection-Logik wie Abschnitt 6, nur mit SMTP-Antwortzeilen statt JSON-Feldern als Vehikel).

## 11. DLP/Sanitizing — Wirksamkeitsgrad, nicht Ja/Nein

"Wir haben Sanitizing" ist keine binäre Aussage. Mehrere spezialisierte Ansätze existieren mit unterschiedlichem Wirkungsgrad:
- **CommandSans** (#329): "chirurgische" Prompt-Sanitisierung — entfernt gezielt befehlsartige Fragmente aus Tool-Rückgabewerten, bevor sie das Modell erreichen, statt den ganzen Text zu verwerfen.
- **PISanitizer** (#330) und **DataFilter** (#288, bereits in Abschnitt 6): arbeiten auf dem geparsten Inhalt, nicht auf dem Rohtext — wichtig, weil reines String-Filtern auf Rohtext leicht umgehbar ist (Umlaute, Kodierungstricks, Aufspaltung über mehrere Felder).
- **Semantisches DLP speziell für Coding-Agenten** (PolicyGuard, #328): prompt-konfigurierbare Policies statt starrer Regex-Blocklisten.
- **Grenze aller dieser Ansätze:** Keiner davon ist gegen einen *adaptiven* Angreifer getestet, der die genaue Sanitizing-Logik kennt (dasselbe Muster wie in `03_analysis/design/consistent_attack_pattern.md`) — und "The Innocent Courier" zeigt, dass Sanitizing des *Inhalts* ohnehin nichts bringt, wenn die Exfiltration über eine *legitime, nicht manipulierte* URL-Struktur läuft, die kein Filter als verdächtig erkennt, weil syntaktisch alles korrekt ist.

## 12. Dependency Confusion und Paket-Verstecken — die Lieferkette, auf der der Agent selbst läuft

Der von dir angesprochene Punkt "Pakete verstecken sich auf Webseiten unterschiedlich" ist in der Supply-Chain-Sicherheitsforschung ein eigenes, aktives Feld, direkt übertragbar auf die Python/Node-Abhängigkeiten der MCP-SDKs und Agenten-Frameworks selbst:
- **Dependency Confusion** (ein öffentliches Paket mit demselben Namen wie ein internes, privates Paket wird von der falschen Registry gezogen) und **Typosquatting** (Namensverwechslung) sind die beiden Hauptmuster. "Pinning Is Futile" (#300) zeigt, dass reines Versions-Pinning *nicht* ausreicht, um sich gegen Supply-Chain-Angriffe zu schützen — Pinning fixiert nur die Version, nicht die *Quelle*, aus der das Paket kommt.
- **Erkennung in der Praxis:** ConfuGuard (#297) nutzt Metadaten, um aktive, verdeckt agierende Package-Confusion-Angriffe großflächig zu erkennen; DySec (#298) setzt dynamische Analyse gegen bösartige PyPI-Pakete ein; CHASE (#303) setzt sogar LLM-Agenten ein, um bösartige PyPI-Pakete selbst zu zerlegen — ein interessanter Ring-Schluss (Agenten verteidigen gegen die Angriffsfläche, die Agenten-Abhängigkeiten selbst mitbringen).
- **Strukturelle Kennzahlen:** Eine Analyse des Maven-Dependency-Netzwerks (#309) und eine große SBOM-Studie über 78.000 echte SBOMs (#313) zeigen, dass deklarierte Abhängigkeitsgraphen in der Praxis oft unvollständig oder falsch sind ("No Edges, No Verdict") — relevant, weil ein SBOM für die MCP-Server-Images im Lab nur so gut ist wie seine Vollständigkeit.
- **Konsequenz für den Blueprint:** Image-Pinning per Digest (Abschnitt 1) reicht allein nicht — zusätzlich Registry-Provenienz prüfen (kryptographische Herkunftsnachweise, #299) und SBOM-Vollständigkeit aktiv verifizieren, nicht nur generieren.

## 13. Port-/Reconnaissance-Ebene — was ein kompromittierter Agent zuerst tut

Wenn ein Agent (über H3) bereits Code-Ausführung oder Tool-Zugriff hat, ist der nächste logische Schritt aus Angreifersicht Aufklärung des erreichbaren Netzes — klassisches Port-Scanning, jetzt potenziell vom Agenten selbst ausgeführt oder von einem Red-Team-Framework, das genau das testet ("Know Your Agent: Reconnaissance-Driven Pentesting of AI Agents", #320). Adversariale RL-Ansätze zur Port-Scan-Evasion gegen Edge-IDS (#336) zeigen, dass automatisierte Aufklärung zunehmend auch gegen Erkennungssysteme optimiert wird — ein weiterer Grund, warum reine Netzwerk-Perimeter-Kontrollen (Abschnitt 10) nicht die letzte Verteidigungslinie sein dürfen, sondern die Tool-/Autorisierungsschicht selbst (C2/C3) die eigentliche Grenze ziehen muss.

## 14. Offene Prüfpunkte
1. CISA/NSA-Primärdokument (#286) im Original beschaffen und gegen die Sekundärzusammenfassungen prüfen (Datum, genaue Risikokategorien).
2. OpenClaw-Volltext (#287) lesen, um die genaue Reader/Actor-Aufteilung zu verstehen, bevor sie 1:1 auf die eigene Architektur übertragen wird.
3. MCP-Scan/RedCell/mcpsec: Lizenz und Code vor Lab-Einsatz prüfen (bei MCP-Scan laut Sekundärquelle uneinheitliche Lizenzangabe).
