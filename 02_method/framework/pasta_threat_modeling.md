# PASTA-Rahmen für die Threat Analysis + fly-brain-Notiz

Stand: 22.10.2026. Quelle der Stufen: Folie des Autors (Bild, 7 Stufen) plus handschriftliche Notizen. Keine Metadaten aus dem Report übernommen; arXiv-Einträge unten per arXiv-API geprüft.

## 1. Die 7 Stufen (laut Folie) und was sie in der BA bedeuten

| # | Stufe | Inhalt laut Folie | Bezug zur BA (Entwurf, vom Autor zu bestätigen) |
|---|-------|-------------------|--------------------------------------------------|
| 1 | Define Objectives | Business-Ziele, Security-/Compliance-Anforderungen, Business Impact | Ziel des Enterprise-/On-Prem-Szenarios: Agent holt per MCP und RAG Daten (nicht auf den Daten trainiert) |
| 2 | Define Technical Scope | Grenzen der technischen Umgebung, Infrastruktur, Anwendung, Abhängigkeiten | Scope: Agent, MCP-Server, RAG-Pipeline, Vektor-DB, Abhängigkeiten |
| 3 | Application Decomposition | Use Cases, Entry Points, Trust Levels, Akteure, Assets, DFDs, Trust Boundaries | System modellieren, Boundaries pro Komponente ableiten (Notiz des Autors) |
| 4 | Threat Analysis | Angriffsszenarien, Regression auf Security-Events, Threat-Intel-Korrelation | Hier sitzt STRIDE (Notiz des Autors); Bedrohungen je Boundary |
| 5 | Vulnerability & Weakness Analysis | Vuln-Reports, Threat-zu-Vuln-Mapping, Design-Flaw-Analyse, CVSS/CWSS, CWE/CVE | Risiken / Vulnerabilities, Grey Literature zu RAG, MCP, agentic Systems |
| 6 | Attack Modeling | Attack Surface, Attack Trees, Attack-to-Vuln-Mapping | Angriff gegen die Original-Architektur nachspielen (Lücke zeigen) |
| 7 | Risk & Impact Analysis | Business Impact, Gegenmaßnahmen, Restrisiko | Risiko = Impact × Likelihood; Mitigation einbauen, Architektur umbauen, denselben Angriff wiederholen |

Der Kernmechanismus der Arbeit nach der Notiz: Lücke in der Original-Architektur zeigen, mitigieren, Architektur umbauen und denselben Angriff erneut ausführen (Vorher/Nachher).

Offen: STRIDE-Einordnung unter Stufe 4 ist die Sicht der Folie. In der Praxis wird STRIDE auch bei der Dekomposition (Stufe 3) oder im Attack Modeling (Stufe 6) eingesetzt. In der BA festlegen und begründen.

## 2. Quellen zum Rahmen

Primärquelle PASTA: UcedaVélez & Morana, *Risk Centric Threat Modeling* (Wiley, 2015). Aus Suchergebnissen nur indirekt bestätigt, **Metadaten noch nicht per Crossref geprüft** (Aufgabe).

Vier arXiv-Paper, per arXiv-API verifiziert (ID, Titel, Datum, Autoren). Noch **nicht** in `data/dryrun.csv` und nicht in Zotero; Aufnahme nach Freigabe über den üblichen Dry-Run.

| arXiv | Titel | Datum | Autoren | Warum relevant |
|-------|-------|-------|---------|----------------|
| 2508.10043 | Securing Agentic AI: Threat Modeling and Risk Analysis for Network Monitoring Agentic AI System | 2025-08-12 | Zambare, Thanikella, Liu | Laut Suchtreffer: STRIDE/PASTA behandelten Architekturen statisch (noch im Volltext prüfen) |
| 2506.23260 | From Prompt Injections to Protocol Exploits: Threats in LLM-Powered AI Agents Workflows | 2025-06-29 (v2) | Ferrag et al. | Einheitliches Threat Model für Agent-Ökosysteme, Retrieval Poisoning |
| 2604.05969 | A Formal Security Framework for MCP-Based AI Agents: Threat Taxonomy, Verification Models, and Defense Mechanisms | 2026-04-07 | Acharya, Gupta | Formales MCP-Modell, Threat-Taxonomie |
| 2604.13849 | MCPThreatHive: Automated Threat Intelligence for Model Context Protocol Ecosystems | 2026-04-15 | Shen, Toyoda, Leung | MCP-38-Taxonomie, Mapping auf STRIDE und OWASP |

Negativbefund (Suche vom 22.10.2026, nur Websuche, nicht systematisch): kein Paper gefunden, das PASTA mit allen sieben Stufen explizit auf einen LLM-Agenten mit MCP und RAG anwendet. Das wäre ein Beitrag der BA, ist aber erst nach einer systematischen Suche (arXiv, Scholar, IEEE, ACM) belastbar. Vorerst als **ungeprüft** behandeln.

## 3. fly-brain (https://github.com/Lulzx/fly-brain)

Was das Repo laut README und `AGENTS.md` ist (nur diese beiden Dateien gelesen):

- Browser-Simulation: Konnektom einer männlichen Fruchtfliege (165.122 Neuronen, rund 104 Mio. Synapsen) als LIF-Spiking-Netz in einem MuJoCo-Körper; Stack JS, WebAssembly, WebGPU, Bend; MIT-Lizenz.
- Leitfrage des README: welche Verhaltensweisen kommen allein aus der Verdrahtung, welche musste man von außen ergänzen. Die beiden Listen selbst standen nicht im gelesenen Text; sie stehen laut README in `docs/guide/what-the-wiring-gives.md` (nicht gelesen).
- Formalisierung in Bend (`LAWS.bend`, `PROOF.bend`, Perturbationen); die bewiesenen Gesetze sind nicht belegt.
- `AGENTS.md` ist eine Anweisungsdatei für Coding-Agenten (Bend-Befehle, Proof vor Commit, parallelisieren).
- Kein Erscheinungsdatum, kein Paper, keine Validierungszahlen im gelesenen Text. Reifegrad: Forschungsprototyp.

**Der Bezug zur BA ist im Repo nicht angegeben.** Zwei Lesarten, beide Hypothesen von mir, nicht belegt:

1. Analogie: "was gibt die Architektur von selbst, was muss von außen ergänzt werden" entspricht der Trennung in Eigenschaften der Original-Architektur gegenüber nachträglich eingebauten Mitigationen (Stufe 7).
2. `AGENTS.md` als Beispiel einer Anweisungsdatei, die ein Agent aus einem Repo liest, also eine Injection-Fläche an der Daten/Instruktions-Grenze.

**Offen, vom Autor zu klären:** welchen Aspekt von fly-brain die BA vertiefen soll. Bis dahin nicht als Zotero-Quelle anlegen (kein Paper, Metadaten nicht verifizierbar). Falls gewünscht: als webpage mit URL, accessDate und Wayback-Link, `src:grey-t3`.

## 4. Nächste Schritte

- [ ] Dry-Run-CSV für die 4 arXiv-Paper, nach Freigabe pushen.
- [ ] Crossref/Verlag für UcedaVélez & Morana 2015.
- [x] Volltext 2508.10043 geprüft (22.10.2026, arXiv-PDF): Das Paper wendet MAESTRO an (7 Layer). PASTA kritisiert es nur im Related Work und in der Einleitung: PASTA sei prozessorientiert, aber mit festen Systemgrenzen, setze vorab feste Angreiferziele und feste Datenflüsse voraus und passe daher schlecht zu lernenden, adaptiven Agenten. Es stützt sich dabei auf eine zitierte Quelle ([11], Juuso) und liefert keine eigene Messung. Beleg also schwach, aber als Gegenposition für Stufe 3/4 zitierbar.
- [ ] Systematische Suche "PASTA + LLM/agentic/MCP/RAG".
- [ ] fly-brain: `docs/guide/what-the-wiring-gives.md`, `docs/guide/sources.md`, `LAWS.bend` lesen, sobald der Autor den Blickwinkel nennt.
