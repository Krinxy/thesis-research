# Index: app/

Lokale Oberfläche ("Thesis Desk") für die wichtigsten Abläufe. Läuft nur auf `127.0.0.1`, braucht außer `openpyxl` nichts.

| Datei | Zweck |
|---|---|
| `app/server.py` | kleiner Webserver; führt nur freigegebene Skripte aus `tools/` aus |
| `app/dashboard.html` | Dashboard "Screening": Liste nach KI-Sternen, Lesebereich mit Abstract, KI-Urteil neben deinem Urteil aus der Excel; aktualisiert sich, wenn die Excel gespeichert wird |
| `app/index.html` | die Oberfläche (Überblick, Lesen, Zotero, Excel, Prüfen) |
| `app/start.cmd` | Doppelklick startet Server und öffnet den Browser |

Dashboard: `http://127.0.0.1:8765/dashboard` (liest nur, schreibt nie in die Excel; Änderungen erscheinen nach dem Speichern in Excel, geprüft wird alle 4 Sekunden).

Start per Terminal: `python -X utf8 -I app/server.py`, dann `http://127.0.0.1:8765`.

## Was die Knöpfe tun
- **Zotero, Prüfen:** `tools/zotero_push.py --csv <Datei> --ids all` ohne `--apply` (schreibt nichts).
- **Zotero, In Zotero anlegen:** erst nach Bestätigungsdialog und nur, wenn der Dry-Run mindestens einen neuen Eintrag meldet.
- **Excel:** `tools/build_leseplan.py` (Batchgröße) und `tools/build_screening.py`; Excel vorher schließen.
- **Lesen:** zeigt den Batch aus dem Blatt `Leseplan`, öffnet PDF-Links und Lesenotizen.
- **Prüfen:** `tools/check_links.py` und `git status --short` (nur Anzeige).
- Es gibt bewusst keinen Commit- und keinen Löschen-Knopf.

## Schutz
Server nur auf Loopback, Anfragen nur mit passendem `Host`/`Origin` und Kopfzeile `X-App`; Skripte, CSV-Namen (`dryrun*.csv`) und zu öffnende Pfade stehen auf einer Positivliste.
