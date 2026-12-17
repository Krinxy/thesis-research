# fly-brain (archived 2026-12-17: out of context for the thesis)

Moved out of `02_method/framework/pasta_threat_modeling.md`. Not a source for the BA.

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

