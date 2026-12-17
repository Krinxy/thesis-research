# tools/ Index

Aufruf immer mit `python -I tools/<skript>.py` (Konsole: `PYTHONIOENCODING=utf-8`). Pfade sind relativ zum Repo-Root; Daten liegen in `data/`, Logs in `methodik/`, Zwischenstaende in `cache/`.
Skripte mit Zotero-Schreibzugriff sind Dry-Run, solange nicht `--apply` gesetzt ist.

| Skript | Zweck | liest | schreibt | schreibt in Zotero? | Stand |
|---|---|---|---|---|---|
| arxiv_harvest.py | arXiv-Kandidatensuche aus Query-Datei | Query-Datei (Arg 1), data/sources.csv, arXiv-API | cache/candidates.json | nein | Pfade data/ (01.11.2026) |
| pilot_search.py | Recall der Suchstrings D/E/F gegen bekannte Quellen | data/sources.csv, arXiv-API | cache/pilot_search.json | nein | Pfade data/ (01.11.2026) |
| verify_metadata.py | Metadaten per arXiv-API/Crossref verifizieren | data/sources.csv, arXiv-API, Crossref | data/sources_verified.csv, methodik/verify.md | nein | Log nach methodik/ (01.11.2026) |
| build_dryrun.py | Dry-Run-CSV (Itemtyp, Tags, Ziel-Collection) bauen | data/sources_verified.csv | data/dryrun.csv | nein | Pfade data/ (01.11.2026) |
| build_p2p3_dryrun.py | Dry-Run fuer P2/P3-Webquellen (Titel live, Wayback-Snapshot) | methodik/03_analyse/quellen_p2_p3.md, Webseiten, archive.org-API | data/dryrun_p2p3.csv | nein | Pfade data/ (01.11.2026) |
| build_ragleak_excel.py | Bewertungs-Excel und Dry-Run zur RAGLeak-Nachbarschaft | arXiv-API, data/dryrun.csv, data/zotero_extras.csv, data/zotero_library.json, data/sources_verified.csv | paper_ratings.xlsx, data/dryrun_ragleak.csv | nein | Pfade data/ (01.11.2026) |
| build_leseplan.py | Blatt "Leseplan" in paper_ratings.xlsx ergaenzen | paper_ratings.xlsx | paper_ratings.xlsx (Blatt Leseplan), Backup in cache/ | nein | 01.11.2026 |
| zotero_push.py | Dry-Run-Zeilen in 01_Inbox anlegen (Duplikatpruefung DOI/arXiv-ID/Titel) | data/<--csv>, data/tag_vorschlag.csv, Zotero-API | Zotero (nur mit --apply) | ja (nur mit --apply) | Pfade data/ (01.11.2026) |
| zotero_export.py | Zotero-Snapshot exportieren, Items ausserhalb dryrun.csv als Extras | Zotero-API, data/dryrun.csv | data/zotero_library.json, data/zotero_extras.csv | nein (nur Lesen) | Pfade data/ (01.11.2026) |
| propose_tags.py | layer:-Tags nach Titel-Schluesselwoertern vorschlagen | data/zotero_library.json, data/dryrun_ragleak.csv | data/tag_vorschlag.csv | nein | Pfade data/ (01.11.2026) |
| apply_layer_tags.py | layer:-Tags aus Vorschlag auf bestehende Zotero-Items setzen | data/tag_vorschlag.csv, Zotero-API | Zotero (nur mit --apply) | ja (nur mit --apply) | Pfade data/ (01.11.2026) |
| apply_layer_manual.py | manuelle layer:-/scope:rand-Zuordnung (hartkodierte Item-Keys) | Zotero-API, Key aus ~/.zotero_local_key | Zotero (nur mit --apply) | ja (nur mit --apply) | 24.10.2026 |
| ads_enrich.py | NASA-ADS-Abgleich pro arXiv-ID (Bibcode, Doctype, Venue, DOI) | data/dryrun_ragleak.csv (oder Arg 1), ADS-API, ADS_API_TOKEN | cache/ads_enrich.csv | nein | ungetestet (kein Token) |

## Pipeline (Reihenfolge)

1. Quellen: `data/sources.csv` (aus methodik/archiv/report_phase1.md); optional Suche erweitern mit `arxiv_harvest.py` / Recall pruefen mit `pilot_search.py`.
2. verify: `verify_metadata.py` -> `data/sources_verified.csv`, Log `methodik/verify.md`.
3. dryrun: `build_dryrun.py` -> `data/dryrun.csv`; Webquellen separat `build_p2p3_dryrun.py` -> `data/dryrun_p2p3.csv`.
4. push: `zotero_push.py --csv <datei> --ids ...` erst als Dry-Run, nach Freigabe mit `--apply`.
5. tags: `zotero_export.py` (Snapshot) -> `propose_tags.py` -> `data/tag_vorschlag.csv` -> `apply_layer_tags.py` bzw. `apply_layer_manual.py` (jeweils Dry-Run, dann `--apply`).
6. excel: `build_ragleak_excel.py` -> `paper_ratings.xlsx` + `data/dryrun_ragleak.csv` (danach push wie in 4), dann `build_leseplan.py`.

Hinweis: `build_ragleak_excel.py` braucht den Snapshot aus `zotero_export.py` (Schritt 5); `propose_tags.py` braucht umgekehrt `dryrun_ragleak.csv`. Die Reihenfolge 5/6 ist daher in der Praxis verschraenkt. `ads_enrich.py` ist optional und steht ausserhalb der Kette.
| check_links.py | prueft, ob alle in Markdown genannten Repo-Pfade existieren | alle *.md (ohne vendor/) | nichts (nur Ausgabe) | nein | 01.11.2026 |
| build_screening.py | baut die Blaetter `Ich` und `KI` (gleiche Zeilen, Eingabespalten fuers Screening) in `paper_ratings.xlsx`, behaelt Handeingaben | `paper_ratings.xlsx`, `data/dryrun*.csv` | `paper_ratings.xlsx` (Backup in `cache/`) | nein | 01.11.2026 |
| prepare_screening.py | holt Abstracts (arXiv, OpenAlex), schreibt Pakete fuer das KI-Screening | `paper_ratings.xlsx`, `cache/candidates.json`, `methodik/05_lesenotizen/` | `cache/abstracts.json`, `cache/screening_ki/in_NN.json` | nein | 01.11.2026 |
| screening_status.py | prueft je Paket Vollstaendigkeit, Schema, Schluessel; meldet offene Zeilen | `cache/screening_ki/`, Blatt `KI` | nichts | nein | 01.11.2026 |
| merge_screening.py | traegt KI-Ergebnisse in leere Zellen des Blatts `KI` ein, begrenzt include bei Titel/Kontext | `cache/screening_ki/out_NN.json` | `paper_ratings.xlsx` (Backup in `cache/`) | nein | 01.11.2026 |
| apply_deep_verdicts.py | traegt Volltext-Urteile (`cache/deep/<arxiv>.json`) ins Blatt `KI` ein, alter Abstract-Wert bleibt als Vermerk | `cache/deep/*.json` | `paper_ratings.xlsx` (Backup in `cache/`) | nein | 01.11.2026 |

## Was ist wirklich wichtig (Stand 01.11.2026, Einschätzung)
Hängt davon ab, was du wiederholt brauchst. Nichts davon ist verschoben oder gelöscht.

| Rolle | Skripte | Warum |
|---|---|---|
| Kern, laufend | `zotero_push.py`, `build_screening.py`, `build_leseplan.py`, `check_links.py` | Alltag: neue Quellen prüfen und anlegen, Excel-Blätter und Leseplan neu bauen, Verweise kontrollieren. Alle vier sind in der Oberfläche `app/` als Knöpfe. |
| Kern, bei Bedarf | `arxiv_harvest.py`, `zotero_export.py` | `arxiv_harvest.py` liefert `api`/`parse` für Scout-Runden und wird von `build_ragleak_excel.py` importiert (nicht entfernen). `zotero_export.py` frischt den Snapshot `data/zotero_library.json` nach dem Sync auf. |
| Einmalig / historisch | `build_dryrun.py`, `verify_metadata.py`, `pilot_search.py`, `build_ragleak_excel.py` | Haben die ersten 340 Quellen und die RAGLeak-Nachbarschaft erzeugt. Nur nötig, wenn ein neuer Report als Quelle kommt. |
| Erledigt (Tags gesetzt) | `propose_tags.py`, `apply_layer_tags.py`, `apply_layer_manual.py` | `layer:`-Tags sind in Zotero. `apply_layer_manual.py` hat hartkodierte Item-Keys und liest den Key nur aus `~/.zotero_local_key`; vor erneutem Einsatz prüfen. |
| Optional | `ads_enrich.py` | Venue/Peer-Check per NASA ADS, ungetestet, braucht `ADS_API_TOKEN`. |

Vorschlag (noch nicht umgesetzt, bitte bestätigen): die Zeilen "Einmalig" und "Erledigt" nach `tools/archiv/` legen und die Pfade in `INDEX.md` und `app/` nachziehen.
| `tools/build_journey.py` | Kern. Indexiert Git-Verlauf der BA-Repos und docs/tagebuch/*.md nach docs/data/journey.js für die Seite docs/meilensteine.html (Tagebuch, Themenkarte, Suche). Nur lesend. |
| `tools/export_data.py` | Kern. Exportiert Papers (aus `paper_ratings.xlsx`) und das CVE-Inventar (aus `methodik/03_analyse/vektordb_cves.md`) nach `docs/data/` für den Accelerator. Nur lesend. |
