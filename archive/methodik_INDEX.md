# Index: methodik/

Einordnung nach Kopf/Überschrift der jeweiligen Datei. Zählstände stehen hier bewusst nicht; aktueller Stand: `team/STATUS.md`.

## Ordnerstruktur

| Ordner | Inhalt |
|---|---|
| `methodik/01_suche/` | Suchprotokoll, Suchlog, Negativsuche, Codebook |
| `methodik/02_rahmen/` | PASTA-Rahmen, PASTA-Vorgehen (P1-P3), STRIDE-Eingrenzung |
| `methodik/03_analyse/` (neu: `luecken_aus_volltext.md`, `vendor_relevanz.md`) | Gap-Matrix, Lücken, RAGLeak, P2/P3-Primärquellen, Angriffsmethodik, Phase-2-Verifikation |
| `methodik/04_arbeit/` | Aufbau-Checkliste der Arbeit |
| `methodik/04_arbeit/` | Aufbau-Checkliste, `screening_kriterien.md`, `screening_prompt.md`, `screening_ablauf.md` (KI-Screening: Kriterien, zentrale Agent-Anweisung, Runbook mit Wiederanlauf) |
| `methodik/05_lesenotizen/` | je Paper eine Lesenotiz (`<arXiv-ID>.md`, KI-Lesart, ungeprüft), `VORLAGE.md` |
| `methodik/archiv/` | Überholtes (`report_phase1.md`) |
| `methodik/verify.md` | Metadaten-Prüflog (von `tools/verify_metadata.py` geschrieben) |

| Datei | Zweck | Stand/Datum | Beziehung |
|---|---|---|---|
| `methodik/01_suche/search_protocol.md` | Pilotsuche und Suchstring je Forschungsstrang (Recall-Prüfung, nur arXiv). | 13.10.2026 | lies zuerst; überlappt mit `suchlog_pasta_llm.md`, `negative_search_method.md` |
| `methodik/01_suche/codebook.md` | Codebuch für Zotero-Tags (Regeln, Präfixe, Primärkategorie). | v0.1, 13.10.2026 | lies zuerst |
| `methodik/03_analyse/gap_matrix.md` | Matrix Bedrohung x Mitigation/Empirie/Enterprise/Threat Modeling/LINDDUN mit Lückentyp. | 13.10.2026 (Phase 2) | lies zuerst; überlappt mit `literature_gaps.md`, `design/consistent_attack_pattern.md` |
| `methodik/03_analyse/research_phase2.md` | Verifikation, Nähe-Literatur, DSGVO, Messdesign; Korrekturen am Phase-1-Report. | 13.10.2026 | baut auf `archiv/report_phase1.md` |
| `methodik/03_analyse/literature_gaps.md` | Literaturdichte und ausdrücklich genannte Lücken (Phase 4). | 13.10.2026 | baut auf `gap_matrix.md`; überlappt mit ihr |
| `methodik/01_suche/negative_search_method.md` | Wiederholbare Methode zur Negativsuche nach Forschungslücken. | 13.10.2026 | baut auf `search_protocol.md`; überlappt mit `search_protocol.md`, `suchlog_pasta_llm.md` |
| `methodik/03_analyse/attack_methodology.md` | Pentest-Playbook für RAG + MCP + Agenten gegen das Lab. | 13.10.2026 | baut auf `search_protocol.md`, `codebook.md`, `gap_matrix.md`; überlappt mit `design/secure_blueprint.md`, `design/redteam_hypotheses.md` |
| `methodik/02_rahmen/pasta_threat_modeling.md` | PASTA-Rahmen (7 Stufen laut Folie), arXiv-Paper dazu, fly-brain-Notiz. | 22.10.2026 | lies zuerst (PASTA); überlappt mit `pasta_vorgehen.md` |
| `methodik/02_rahmen/pasta_vorgehen.md` | PASTA-Vorgehen für RAG + MCP + Agenten in drei Einsatzprofilen (Entwurf). | 24.10.2026 | baut auf `pasta_threat_modeling.md`, `attack_methodology.md`; überlappt mit `pasta_threat_modeling.md` |
| `methodik/03_analyse/quellen_p2_p3.md` | Primärquellen zu P2 (gehostete Modell-API) und P3 (Anbieter-Ökosystem). | 24.10.2026 | baut auf `pasta_vorgehen.md` (liefert Belege) |
| `methodik/03_analyse/paper_ragleak.md` | RAGLeak (arXiv 2610.25937) im PASTA-Raster. | 24.10.2026 | baut auf `pasta_threat_modeling.md` |
| `methodik/01_suche/suchlog_pasta_llm.md` | Suchprotokoll PASTA + LLM/Agent/MCP/RAG (arXiv-API). | 24.10.2026 | baut auf `search_protocol.md`; überlappt mit `search_protocol.md`, `negative_search_method.md` |
| `methodik/02_rahmen/eingrenzung_stride.md` | Entwurf: STRIDE einbinden und Quellen eingrenzen. | 24.10.2026 | baut auf `search_protocol.md`, `gap_matrix.md` |
| `methodik/04_arbeit/aufbau_checkliste.md` | Gerüst/Checkliste zum Aufbau der Arbeit mit Zuordnung zu den Dokumenten. | 24.10.2026 | baut auf allen obigen (verweist darauf); Vorgabenspalte noch leer |
| `methodik/verify.md` | Verifikationslog der Metadatenprüfung (erzeugt von `tools/verify_metadata.py`, später ergänzt). | laufend | Nachweis zu `data/sources_verified.csv`; lies bei Metadatenfragen |
| `methodik/archiv/report_phase1.md` | Platzhalter für den Report Phase 1 (Volltext lag nur im Chat vor). | 07.10.2026 | Archiv; Ausgangspunkt für `research_phase2.md` |

## Leseempfehlung

1. `team/STATUS.md` (aktueller Zählstand).
2. `search_protocol.md`, `codebook.md`: was gesucht und wie getaggt wird.
3. `gap_matrix.md`, `research_phase2.md`, `literature_gaps.md`: wo die Lücken liegen.
4. `negative_search_method.md`, `suchlog_pasta_llm.md`: wie Lücken gezielt gesucht wurden.
5. `pasta_threat_modeling.md`, `pasta_vorgehen.md`, `quellen_p2_p3.md`, `paper_ragleak.md`: PASTA-Rahmen, Profile, Belege.
6. `attack_methodology.md`, `eingrenzung_stride.md`: Vorgehen im Lab und STRIDE-Eingrenzung.
7. `aufbau_checkliste.md`: Gerüst der Arbeit.
8. Nach Bedarf: `verify.md`, `archiv/report_phase1.md`.

## Überlappungen

Nur beschreibend; die Dokumente bleiben getrennt.

- **gap_matrix / literature_gaps / design/consistent_attack_pattern**: Alle drei behandeln Forschungslücken. `gap_matrix.md` ordnet sie in einer Matrix nach Bedrohung und Dimension, `literature_gaps.md` leitet sie aus Limitations-Aussagen und Dichteauswertung ab, `design/consistent_attack_pattern.md` wendet laut Verweis in `negative_search_method.md` die Negativsuche-Schritte auf den Korpus an.
- **search_protocol / suchlog_pasta_llm / negative_search_method**: Alle drei betreffen das Suchen. `search_protocol.md` legt Methode und Suchstrings fest, `suchlog_pasta_llm.md` protokolliert konkrete Suchläufe zu PASTA + LLM, `negative_search_method.md` ergänzt Negativ-Suchstrings und eine Lückenmethode.
- **pasta_threat_modeling / pasta_vorgehen**: `pasta_threat_modeling.md` gibt die 7 Stufen und Hintergrund, `pasta_vorgehen.md` baut darauf ein Vorgehen für drei Einsatzprofile auf; die Stufenbeschreibung kommt in beiden vor.
- **attack_methodology / design/secure_blueprint / design/redteam_hypotheses**: `attack_methodology.md` beschreibt das Pentest-Vorgehen und verweist auf die Mutationsklassen in `design/redteam_hypotheses.md`; `design/secure_blueprint.md` fragt laut Kopf, wie man in so einem System am sichersten ist (Härtung je Infrastrukturthema), also die Verteidigerseite desselben Themas.

| `methodik/03_analyse/luecken_aus_volltext.md` | Evidenzlage und Lückenkandidaten aus allen 36 Lesenotizen, bezogen auf H1 bis H6, Vertrauensgrenzen und PASTA-Stufen (Lückenkandidaten, nicht per Negativsuche abgesichert) | 01.11.2026 | baut auf `methodik/05_lesenotizen/`, `design/redteam_hypotheses.md` |
