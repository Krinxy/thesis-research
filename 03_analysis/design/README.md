# design/ Index

Alle vier Dokumente tragen im Kopf den Stand 13.10.2026. Zweck jeweils aus der Kopfzeile bzw. dem ersten Absatz.

| Datei | Zweck | Stand | baut auf / wird genutzt von |
|---|---|---|---|
| `design/architecture_sketch.md` | Kleinstes On-Prem-System (Docker Compose, lokale Open-Weight-Modelle), in dem agenten-vermittelte Cross-Tenant-Eskalation ueber den MCP-Tool-Layer deterministisch erzeugt und haertungsweise gemessen werden kann (Entwurf). | 13.10.2026 | Wird genutzt von `design/redteam_hypotheses.md`, `design/consistent_attack_pattern.md`, `design/secure_blueprint.md`. |
| `design/redteam_hypotheses.md` | Red-Team-Hypothesen (H1 bis H4) fuer RAG + MCP + Agenten mit Einsatzregeln; Ziel: belastbare neue Schwachstellenklasse finden und messen, nur im selbst aufgebauten Lab. | 13.10.2026 | Baut auf `design/architecture_sketch.md`, `data/sources.csv`, `methodik/03_analyse/attack_methodology.md`, `design/consistent_attack_pattern.md`. |
| `design/consistent_attack_pattern.md` | Ergebnis der Negativsuche: wiederkehrendes Muster ueber jede einzelne Verteidigungsschicht in RAG/MCP/Agenten-Systemen (Kernaussage der Arbeit). | 13.10.2026 | Baut auf `methodik/01_suche/negative_search_method.md`, `design/architecture_sketch.md`, `design/secure_blueprint.md`, `methodik/03_analyse/attack_methodology.md`. Wird genutzt von `design/redteam_hypotheses.md`, `design/secure_blueprint.md`. |
| `design/secure_blueprint.md` | Wie man ein RAG/MCP/Agenten-System am sichersten betreibt: klassische Infrastrukturthemen (Docker, Secrets, Identitaet, Datenbanken, Netzwerk, Formate) an der Architektur durchdekliniert, mit Quellen. | 13.10.2026 | Baut auf `design/architecture_sketch.md`, `methodik/03_analyse/attack_methodology.md`, `design/consistent_attack_pattern.md`. Wird genutzt von `design/consistent_attack_pattern.md`. |
