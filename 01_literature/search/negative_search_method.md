# Negativsuche: Methode zum systematischen Auffinden von Forschungslücken (Stand 13.10.2026)

Zweck: Bisher haben wir Lücken eher zufällig gefunden (ein SoK nennt sie, eine Suche läuft leer). Das hier ist die formalisierte, wiederholbare Version davon — eine Methode, die man wie einen Graphen durchläuft (gedanklich wie ein Obsidian-Graph: Knoten = Themen, Kanten = "Paper X behandelt Y"), um gezielt die Zellen zu finden, zu denen *keine* Kante führt. Das ist der methodische Kern der Arbeit, nicht nur ein Werkzeug dafür.

## 1. Das Prinzip

Standardliteraturrecherche sucht **positiv**: "Was wurde zu X geschrieben?" Negativsuche sucht **die Lücke zwischen zwei positiven Treffern**: Wenn Thema A (z. B. "Agentenisolation gegen Prompt Injection") gut erforscht ist und Thema B (z. B. "Multi-Tenant-Autorisierung") gut erforscht ist, aber niemand A **und** B gleichzeitig behandelt — dann ist der Schnittpunkt A×B eine Lücke, die mit reiner Stichwortsuche systematisch übersehen wird, weil kein einzelnes Paper beide Stichworte gleichzeitig im Titel trägt.

## 2. Die drei Achsen (Koordinatensystem statt Graph)

Statt eines echten Graphen (zu aufwendig für 296 Quellen von Hand) nutzen wir ein dreidimensionales Koordinatensystem. Jede Quelle wird versucht, in **mindestens einer Zelle** jeder Achse zu verorten:

- **Achse 1 — Angriffsprimitiv:** z. B. Prompt Injection, Tool Poisoning, BOLA/IDOR, SSRF, Token-/State-Replay, Mass Assignment, Side Channel, Memory Poisoning, Credential Stuffing.
- **Achse 2 — Systemschicht:** Ingestion/Loader, Vector Store, Orchestrator/Agent-Loop, Transport/Gateway (MCP-Header, MRTR), Tool-/API-Layer, Agenten-Gedächtnis, OS/Container, Netzwerk.
- **Achse 3 — Einsatzkontext:** Single-Agent/Single-Tenant, Multi-Agent (kooperierend), Multi-Tenant, On-Prem, Adaptiv getestet vs. nur statisch getestet.

## 3. Ablauf (vier Schritte)

**Schritt 1 — Belegung füllen.** Für jede Quelle: welche Zellen deckt sie *tatsächlich* ab (nicht nur thematisch angrenzend)? Das ist strenger als die bisherigen Cluster-Tags in `01_literature/data/sources.csv` — ein Paper über "Tool Poisoning" (Achse 1) in "MCP" (Achse 2) ist noch nicht automatisch in der Zelle "Multi-Tenant" (Achse 3), wenn es nur Single-Server-Szenarien testet.

**Schritt 2 — Leere Zellen markieren.** Eine Kombination aus Achse 1 × 2 × 3 ohne Quelle ist ein *Kandidat*, keine bestätigte Lücke — das kann auch heißen "wir haben nicht gesucht" statt "es existiert nicht".

**Schritt 3 — Nachbarschafts-Check (der eigentliche "Graph-Blick").** Für jeden Kandidaten: die nächstgelegenen Zellen ansehen (gleiches Angriffsprimitiv, andere Schicht; gleiche Schicht, anderes Primitiv) und deren Limitations-/Future-Work-Abschnitte lesen. Ein Kandidat wird zur **bestätigten Lücke**, wenn mindestens eine Nachbar-Quelle **explizit** sagt, dass genau diese Kombination nicht getestet wurde (wörtliches Zitat, kein Interpretationsspielraum).

**Schritt 4 — Konsistenzprüfung.** Erst wenn mehrere unabhängige Nachbar-Quellen (aus verschiedenen Forschungsgruppen/Jahren) denselben blinden Fleck beschreiben, gilt die Lücke als **strukturell** statt als Zufall einer einzelnen Arbeit. Das ist die Messlatte für die Methodik-Kapitel-Aussage "das ist kein Einzelfund, das ist ein Muster".

## 4. Negativ-Suchstrings (Ergänzung zu `01_literature/search/search_protocol.md`)

Positive Suche fragt "Attack X". Negativsuche fragt zusätzlich gezielt nach den Wörtern, mit denen Autoren ihre eigenen Lücken benennen:
`"not evaluated"`, `"left for future work"`, `"remains open"`, `"we do not consider"`, `"out of scope"`, `"adaptive attacks are not"`, `"static evaluation"` + `"overestimate"`, `"multi-tenant"` in Kombination mit einem Negationswort in der Nähe. Diese Strings wurden in Phase 4 (`03_analysis/literature_gaps.md`) schon einmal genutzt; hier werden sie zur Standardprozedur, nicht zur Einzelaktion.

## 5. Angewandtes Ergebnis dieser Runde

Siehe `03_analysis/design/consistent_attack_pattern.md` — das Ergebnis, wenn man diese vier Schritte auf den aktuellen 296-Quellen-Korpus anwendet.
