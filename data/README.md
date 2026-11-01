# data/ Index

Alle Dateien UTF-8. Zaehlstaende: siehe team/STATUS.md. Skripte siehe tools/INDEX.md.

| Datei | Zweck | erzeugt von |
|---|---|---|
| sources.csv | Quellenliste aus dem Report (unverifizierte Rohdaten) | manuell aus methodik/archiv/report_phase1.md |
| sources_verified.csv | sources.csv plus Verifikationsfelder (arXiv/Crossref) | tools/verify_metadata.py |
| dryrun.csv | Import-Dry-Run der Quellen (Ziel 01_Inbox, scr:unsicher) | tools/build_dryrun.py |
| dryrun_p2p3.csv | Import-Dry-Run der P2/P3-Webquellen (mit accessdate, wayback) | tools/build_p2p3_dryrun.py |
| dryrun_ragleak.csv | Import-Dry-Run der RAGLeak-Nachbarschaft (arXiv-Metadaten) | tools/build_ragleak_excel.py |
| tag_vorschlag.csv | Vorschlag fuer layer:-Tags nach Titel-Schluesselwoertern (Dry-Run) | tools/propose_tags.py |
| zotero_extras.csv | Zotero-Items, die nicht in dryrun.csv stehen | tools/zotero_export.py |
| zotero_library.json | Snapshot der Zotero-Bibliothek (Collections und Top-Level-Items) | tools/zotero_export.py |

## Spalten

- sources.csv: `id,title,authors,year,type,category,evidence,url,doi,arxiv,notes`
- sources_verified.csv: Spalten von sources.csv plus `v_status,v_origin,v_title,v_authors,v_year,v_doi,v_venue`. Nicht verifizierbare Felder bleiben leer (Log: methodik/verify.md).
- dryrun.csv, dryrun_ragleak.csv: `id,item_type,target_collection,planned_corpus_collections,title,authors,year,doi,arxiv,venue,url,tags,verify_status,needs_manual,notes`. Tags sind mit `|` getrennt.
- dryrun_p2p3.csv: wie dryrun.csv plus `accessdate,wayback`.
- tag_vorschlag.csv: `quelle,id_oder_key,title,bestehende_tags,layer_vorschlag,status,treffer,pasta,stride,prof`
- zotero_extras.csv: `key,itemType,title,creators,date,DOI,url,publication,collections,tags,extra`
- zotero_library.json: Top-Level-Schluessel `collections` (Key -> Name) und `items`.

## Hinweise

- **report_id (Stand 01.11.2026):** eindeutig ueber alle Dateien: `dryrun.csv` 1-440, `dryrun_ragleak.csv` 441-508, `dryrun_p2p3.csv` 509-521 (Kollision am 01.11.2026 per Neunummerierung beseitigt, `report_id` in den 81 betroffenen Zotero-Items im Feld Extra nachgezogen). Neue Dry-Run-CSVs beginnen bei max(alle IDs)+1.
- **zotero_library.json ist ein Snapshot.** Er wird nach einem Sync/Push mit `tools/zotero_export.py` neu exportiert (braucht laufendes Zotero, nur Lesen); zotero_extras.csv wird dabei mit neu geschrieben. Zwischen Export und Zotero-Stand kann er veraltet sein.
- Dry-Run-CSVs sind Planungsdaten; erst `tools/zotero_push.py --apply` schreibt nach Zotero (nach Freigabe).
