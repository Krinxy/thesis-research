# Aufbau der Arbeit: Checkliste (Gerüst, 24.10.2026)

Quelle der Vorgaben: https://sdq.kastel.kit.edu/wiki/Wissenschaftliches_Schreiben/Aufbau
Abruf per Tool gab HTTP 403. Der Seitentext wurde vom Autor eingefügt (Stand der Seite: 9.11.2026); Spalte "Vorgabe der Seite" daraus gefüllt. Die Spalte "PASTA/STRIDE-Zuordnung" ist mein Vorschlag, keine Vorgabe.

Weitere Quellen, die nicht lesbar waren: vhb-Sammlung (JavaScript-Seite), fopro.netlify.app/020-themawahl (HTTP 503).

| Kapitel (Platzhalter, nach Seite anpassen) | Vorgabe der Seite | PASTA/STRIDE-Zuordnung (Vorschlag) | Quellen/Belege im Repo | Erfüllt? |
|---|---|---|---|---|
| Einleitung, Motivation, Forschungsfrage | Fünf Punkte wie im Abstract (Bereich, Problem, Mängel, Ansatz, Validierung), je ein Absatz; vorletzter Absatz "The contribution of this paper is ..." (2 bis 3 Punkte); letzter Absatz Überblick. Verständlich für alle Informatiker/innen. | Stufe 1 (Objectives) | `03_analysis/gap_matrix.md`, `03_analysis/literature_gaps.md` | [ ] |
| Grundlagen | Keine eigene Vorgabe auf der Seite; Prinzip der Pyramide: Abstraktion sinkt von Abstract über Einleitung zu den Details. | RAG, MCP, Agenten; PASTA und STRIDE erklären (Stufe 4 laut Folie) | `02_method/framework/pasta_threat_modeling.md` | [ ] |
| Stand der Forschung / Related Work | Ab ca. 15 Seiten eigener Abschnitt. Erst Überblicksartikel/Standardwerk, dann Klassen verwandter Arbeiten, Abgrenzung am Klassenanfang, jede Arbeit in Bezug zur eigenen, nie unreflektiert auflisten. | Korpus mit `layer:`-Einteilung, Negativbefund "PASTA + LLM/Agent/MCP/RAG" | `01_literature/search/suchlog_pasta_llm.md`, `01_literature/paper_ratings.xlsx` | [ ] |
| Methodik | Keine eigene Vorgabe auf der Seite (PRISMA-Fluss hier einordnen, Vorschlag). | Suchprotokoll, Stopp-Regel, Bewertungsschema | `01_literature/search/search_protocol.md`, `02_method/framework/eingrenzung_stride.md` | [ ] |
| Beitrag / Hauptteil | Keine eigene Vorgabe auf der Seite; Beitrag muss in der Einleitung als 2 bis 3 Punkte stehen. | Stufen 2, 3, 6 ausgearbeitet, je Profil P1 bis P3 | `02_method/framework/pasta_vorgehen.md`, `03_analysis/quellen_p2_p3.md` | [ ] |
| Evaluation | Validierungsart und Ergebnisse stehen schon im Abstract (Punkt 5), idealerweise mit Prozentsatz. | Stufe 7: Vorher/Nachher im Lab (C0 bis C4) | `03_analysis/design/` | [ ] |
| Diskussion, Grenzen | Eigener Abschnitt Annahmen und Einschränkungen: Grenzen des Ansatzes offen nennen. | analytische statt gemessene Teile (P2/P3), Draft-Spezifikation | `03_analysis/quellen_p2_p3.md` (Nicht verifiziert) | [ ] |
| Fazit, Ausblick | Drei Abschnitte: Zusammenfassung mit Schlüsselergebnissen, Adressaten der Verbesserung, zukünftige Arbeiten (kurz-, dann langfristig). Abstraktionsgrad wieder hoch. | Stufe 7 Ergebnis, Adressaten | | [ ] |

## Nutzung
Vor dem Schreiben eines Kapitels zeige ich hier die Zeile samt Vorgabe der Seite, nach dem Schreiben hake ich ab und nenne, was fehlt. Das geht erst richtig, wenn die Vorgaben eingetragen sind.
