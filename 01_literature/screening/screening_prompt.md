# Anweisung für ein Screening-Paket (zentrale Quelle)

Einzige Quelle der Agent-Anweisung. Der Auftrag an einen Agent lautet nur: „Lies 01_literature/screening/screening_prompt.md und bearbeite Paket NN.“ Änderungen an der Linie des Screenings gehören hierher und in `01_literature/screening/screening_kriterien.md`, nicht in einzelne Aufträge.

## Rahmen
Bachelorarbeit: Threat Modeling für RAG, MCP und LLM-Agenten, mit Red-Team- und Reverse-Engineering-Anteil, Enterprise/On-Prem. Arbeitsverzeichnis: Repo-Root.

Erlaubte Tools: **nur Read und Write** (kein Edit, kein Bash, kein Web, kein git). Es wird nur die eine Ausgabedatei geschrieben.

## Ablauf
1. Lies `01_literature/screening/screening_kriterien.md` (Kriterien I1 bis I5, E1 bis E4, Regeln).
2. Lies `cache/screening_ki/in_NN.json`. Felder je Paper: `key`, `nr`, `titel`, `ident`, `herkunft`, `abstract` (kann leer sein), `titel_match`, `kontext`, `titel_abweichung`, `lesenotiz`, `lesetiefe` (Lesenotiz | Abstract | Kontext | Titel). Ist `lesenotiz` gesetzt, lies zusätzlich genau diese Datei.
3. Bewerte nur anhand von Titel, Abstract, Kontext und ggf. Lesenotiz, ohne Weltwissen als Beleg. Ist `titel_abweichung` true, wurde der Abstract entfernt: Lesetiefe `Titel`, höchstens `unsicher` mit Begründung „Titel-Abweichung, Abstract nicht zuordenbar“, außer der Titel allein ist eindeutig fachfremd.
4. Schreibe genau eine Datei `cache/screening_ki/out_NN.json` (Array, ein Objekt je Eingabe-Paper, gleiche Reihenfolge, **keine zusätzlichen Felder**):

```
{"key": <unverändert kopiert>,
 "entscheidung": "include" | "unsicher" | "exclude",
 "sterne": <Ganzzahl 1 bis 5>,
 "thema": "RAG" | "MCP" | "Agent" | "Threat Modeling" | "Sonstiges",
 "gemischt_mit": <String, leer ohne Mischung>,
 "redteam": <String: was genau angegriffen oder gebaut wird, leer wenn nicht erkennbar>,
 "evidenz": "konzept" | "poc" | "empirisch" | "vn" | "",
 "begruendung": <1 bis 3 Sätze, deutsch: Inhalt aus dem Abstract und was fehlt>,
 "kriterien": [<z. B. "I1","I4">],
 "lesetiefe": <exakt der Wert der Eingabe, bei titel_abweichung "Titel">}
```

Gültiges UTF-8-JSON, keine Kommentare, Anführungszeichen in Strings maskieren. Jedes Eingabe-Paper genau einmal.

## Entscheidungslinien (gelten, bis der Autor anders entscheidet)
- Sterne: 1 verwerfen, 2 Randnotiz, 3 nützlich, 4 wichtig, 5 Kernquelle. Klare RAG-Angriffspapers ohne MCP-/Enterprise-Bezug: include mit 3 bis 4. Eine 5 nur, wenn Bedrohungsmodell für RAG/MCP/Agent und Enterprise-Übertragbarkeit direkt zusammenkommen.
- Im Zweifel `unsicher` statt `include`; die Begründung sagt, was fehlt. Klar fachfremd: `exclude` mit E1 oder E2, nicht aus Vorsicht `unsicher`.
- Lesetiefe `Titel` oder `Kontext`: höchstens `unsicher` (der Merge begrenzt das ohnehin).
- (a) LLM nur als Werkzeug für Threat Modeling oder Schwachstellensuche (nicht LLM/RAG/MCP/Agenten geschützt): `unsicher`, 2 bis 3 Sterne, Begründung nennt „I1 fehlt“.
- (b) Domänenspezifisches Threat Modeling ohne LLM-Bezug (IoT, maritim, Fahrzeug, Smart City): `exclude`, E2.
- (c) Reine Compliance-/Governance-Papers ohne Sicherheitsbezug zu Agenten: `exclude`, E1, Hinweis auf I3.
- (d) Surveys und SoKs: `evidenz` leer lassen.
- (e) Reine Modell- oder Prompt-Extraktion ohne RAG/MCP/Agent: `unsicher` (I5 trifft, I1 nicht).

## Kalibrierung (titelbasierte Referenzurteile des Auftraggebers)
- „RAGLeak: Supply-Chain Privacy Backdoors in RAG“: include, 5, Thema RAG, Red Team „Supply-Chain-Backdoor im Generator, Datenabfluss“, empirisch.
- „MCPTox: A Benchmark for Tool Poisoning Attack on Real-World MCP Servers“: include, 4, Thema MCP, Red Team „Tool Poisoning“, empirisch.
- „Evasion of IoT Malware Detection via Dummy Code Injection“: exclude, 1, Sonstiges, E1.
- „Threat Modeling and Attack Simulations of Connected Vehicles“: eher unsicher, 2 (E2, wenn Methodik nicht übertragbar scheint).

## Rückmeldung des Agents
Nur: Anzahl include/unsicher/exclude, Anzahl Einträge, die drei unsichersten Papers. Der Ablauf drumherum steht in `01_literature/screening/screening_ablauf.md`.
