# Das konsistente Angriffsmuster: Ergebnis der Negativsuche (Stand 13.10.2026)

Angewandt nach `01_literature/search/negative_search_method.md` auf den 296-Quellen-Korpus. Das ist die zentrale, standalone-fähige Aussage der Arbeit: **nicht** "es gibt eine einzelne ungeschlossene Lücke", sondern **ein wiederkehrendes Muster, das sich über jede einzelne Verteidigungsschicht in RAG/MCP/Agenten-Systemen zieht**, unabhängig vom konkreten Angriffsprimitiv.

## Die Kernbeobachtung

Jede der folgenden, unabhängig voneinander entwickelten Verteidigungen wird **ausschließlich einzeln und nicht-adaptiv** evaluiert — nie in Kombination, nie gegen einen Angreifer, der die konkrete Verteidigung kennt und gezielt dagegen optimiert:

| Verteidigungsschicht | Was gemessen wurde (nicht-adaptiv, isoliert) | Was nicht gemessen wurde | Quelle |
|---|---|---|---|
| Agenten-Rollentrennung (Reader/Actor) | 0,31 % ASR gegen den *baseline*-Angriffskorpus | adaptive Angriffe, die gezielt gegen diese Trennung optimieren — vom Autor selbst als offen benannt | #287 |
| JSON-/Schema-Strukturierung | 14,18 % ASR, senkt Erfolg um Faktor 7 | Angriffe, die innerhalb eines gültigen Schemas bleiben (Data-Structure-Injection: Argument-/Workflow-Exploitation) | #289 |
| Tenant-Prefilter im Vector Store (RLS/ABAC) | 0 % Leakage bei reinem Retrieval | Zugriff über den Tool-Layer mit Service-Account statt über Retrieval | #2 |
| MCP-Protokoll-Härtung (Attestierung, Nachrichtenauth) | ASR 52,8 % → 12,4 % | Mehrschritt-Angriffe über mehrere Tool-Aufrufe hinweg, Multi-Tenant | #52 |
| Tenant-Scoping bei geteiltem Gateway-Zustand | 54/60 → 0/60 Victim-Fallback | kombiniert mit MCP oder RAG (Autoren selbst: "weder MCP noch RAG") | #57 |
| In-Band- und Out-of-Band-Prompt-Injection-Abwehren allgemein | nahe 0 % ASR unter statischem Benchmark | **12 von 12** in einer unabhängigen Nachprüfung unter adaptivem Angriff gebrochen (USENIX Security 2026) | #106 |
| Agenten-Tool-Abwehren (AgentDojo-Familie) | niedrige ASR unter statischem Benchmark | unter generativer, adaptiver Erweiterung (AutoDojo) systematisch überschätzte Wirksamkeit | #293 |

**Das ist kein Zufall einzelner Paper, sondern ein durchgehendes methodisches Muster**, das Nasr et al. (USENIX Security 2026, #106) explizit und allgemein formulieren: Zwölf *publizierte, mit nahezu 0 % Angriffserfolg gemeldete* Verteidigungen wurden unter adaptivem Angriff bei hoher Rate gebrochen. AutoDojo (#293) bestätigt dasselbe Muster eine Ebene tiefer, spezifisch für Agenten-Tool-Nutzung. Die Memory-SoK (#164, bereits in Phase 4 gefunden) sagt es für Agenten-Gedächtnis: "static evaluations systematically overstate robustness."

## Warum das für RAG+MCP+Multi-Tenant eine echte, noch nicht geschlossene Lücke ist

Jede dieser Bestätigungen (Nasr et al., AutoDojo, Memory-SoK) bezieht sich auf **eine einzelne Verteidigungsschicht** (Prompt-Injection-Filter, Agenten-Tool-Policy, Gedächtnis-Validierung) **in einem einzelnen, meist nicht-Multi-Tenant-Kontext**. **Keine der drei** testet eine Verteidigung, die mehrere Schichten gleichzeitig kombiniert (Tenant-Filter **und** Rollentrennung **und** Protokoll-Härtung **und** Schema-Validierung) gegen einen Angreifer, der **adaptiv über mehrere Vertrauensgrenzen hinweg** agiert — also genau die Architektur aus `03_analysis/design/architecture_sketch.md` mit den Stufen C1–C4.

Das ist die Negativsuche-Bestätigung nach Schritt 3/4 der Methode: **mehrere unabhängige Quellen aus verschiedenen Jahren/Gruppen (#106 USENIX 2026, #293 AutoDojo, #164 Memory-SoK, #287 OpenClaw-Eigenangabe) benennen denselben blinden Fleck** (nicht-adaptive, isolierte Evaluation überschätzt Robustheit) **in jeweils unterschiedlichen Teilsystemen** — aber niemand hat es für die **Kombination aller Schichten in einer Multi-Tenant-RAG+MCP-Architektur** gemessen. Die Lücke ist also nicht "eine Schicht fehlt", sondern "die *Interaktion zwischen den Schichten unter einem adaptiven, wissenden Angreifer* fehlt überall gleichzeitig".

## Die generalisierbare, konsistente Angriffsmethode (der eigentliche Beitrag)

Aus den bestätigten Einzellücken lässt sich ein wiederholbares Angriffsschema ableiten, das unabhängig vom konkreten LLM-Anbieter funktioniert, weil es nicht gegen ein Modell, sondern gegen die **Kombination von Architekturannahmen** zielt:

1. **Aufklärung der Schichtkombination:** Welche Verteidigungen sind aktiv (Rollentrennung? Schema-Validierung? Tenant-Filter? Protokoll-Attestierung?) — jede einzeln öffentlich dokumentiert und einzeln "gelöst".
2. **Payload, der innerhalb der schwächsten gemessenen Schicht bleibt:** z. B. Data-Structure-Injection, die ein gültiges Schema nicht verlässt (schließt an Faktor-7-Lücke aus `03_analysis/design/secure_blueprint.md` Abschnitt 6 an).
3. **Ausnutzen der Schicht-Interaktion statt einer einzelnen Schicht:** die Payload übersteht die Rollentrennung (nicht direkt send_email, sondern ein Feld, das Agent 2 *vertrauensvoll* verarbeitet — exakt die vom OpenClaw-Autor selbst offen gelassene Lücke), nutzt dann den Service-Account-Pfad im Tool-Layer (H3), der durch den Tenant-Filter im Vector Store nicht abgedeckt ist.
4. **Wiederholung/Anpassung (adaptiv):** Da keine der Einzelschichten gegen einen *wissenden* Angreifer getestet wurde, braucht es nur iterative Anpassung der Payload an die beobachtete Rückmeldung — exakt das AutoDojo/Nasr-et-al.-Muster, nur jetzt über die volle Kette statt über eine Schicht.

Das ist die "ein Verfahren, das (fast) immer funktioniert"-Eigenschaft, nach der gesucht wurde: **nicht weil eine einzelne Schwachstelle universell ist, sondern weil die Methodik "teste jede Schicht einzeln, nicht-adaptiv" universell in der bisherigen Literatur ist** — das Loch ist im Prüfverfahren der gesamten Disziplin, nicht in einem Produkt.

## Was das für die BA bedeutet

Das ist die Formulierung, mit der die Arbeit steht: Nicht "wir haben eine neue Prompt-Injection-Variante gefunden", sondern **"wir zeigen empirisch, dass eine mehrschichtige Verteidigung (C1–C4), deren Einzelschichten alle bereits als wirksam publiziert wurden, unter einem adaptiven, schicht-übergreifenden Angreifer zusammenbricht — und dass dieses Muster sich durch die gesamte referenzierte Literatur zieht, sobald man gezielt danach sucht."** Das ist methodisch angreifbar machbar (Testplan in `02_method/attack_methodology.md`), empirisch messbar (Metriken in `03_analysis/design/architecture_sketch.md`), und bisher laut Negativsuche nicht geschlossen.

## Offene Prüfpunkte
1. Diese Aussage beruht auf vier Quellen, die das Muster *für jeweils eine Schicht* bestätigen — keine davon bestätigt es *für die Kombination*. Das ist die Lücke, nicht ein bewiesener Fakt über die Kombination. Muss im Lab verifiziert werden, nicht nur behauptet.
2. Negativsuche wurde bisher nur gegen arXiv/Web-Suche durchgeführt, nicht gegen IEEE/ACM/USENIX-Volltextdatenbanken — eine verborgene Arbeit dort würde die Lücke schließen.
3. Vor Abgabe: prüfen, ob Raciti et al. (#1, Volltext noch nicht gelesen) genau diese Kombination bereits testet.
