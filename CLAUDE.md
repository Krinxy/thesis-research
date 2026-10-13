# Projekt: BA RAG+MCP Security (Literaturrecherche)

## Ziel
Quellen aus report_phase1.md in Zotero überführen und für die Gap-Matrix taggen.

## Harte Regeln
- Metadaten NIE aus dem Report übernehmen, ohne sie zu prüfen. Autoren, Jahr, DOI
  und Venue per arXiv-API bzw. Crossref holen. Titel muss zum Report-Titel passen.
- Nichts erfinden. Wenn ein Feld nicht verifizierbar ist: leer lassen und in
  verify.md loggen.
- Immer erst Dry-Run (Ausgabe als CSV), dann nach meiner Freigabe pushen.
- Vor jedem Anlegen auf Duplikate prüfen (DOI, arXiv-ID, Titel).
- Keine Secrets ins Repo. Keys nur aus Umgebungsvariablen (ZOTERO_API_KEY, ZOTERO_USER_ID).

## Collections
BA_RAG_MCP_Security/ 01_Inbox, 02_Screening (Include/Exclude/Unsicher),
03_Korpus/{FOUNDATIONS,THREATS,MITIGATIONS,ENTERPRISE_ONPREM}, 00_Methodik

## Tag-Schema (Präfixe)
owasp: (mit Version, z.B. owasp:LLM09:2026), stride:, linddun:, comp:, tb:,
ev: (konzept|poc|empirisch|vn), mit:, ctx:, src: (white|preprint|grey-t1..t3),
scr: (include|exclude|unsicher), peer: (yes|no)

## Itemtypen
Paper -> journalArticle/conferencePaper, arXiv -> preprint,
Blog/Spec/OWASP -> webpage (URL + accessDate + Wayback-Link im Feld Extra)

## Entscheidungen
- Alle 47 Quellen starten in 01_Inbox mit scr:unsicher (Screening ist noch nicht passiert).
- OWASP-Mapping der Gap-Matrix wird manuell vom Autor vergeben, nicht abgeleitet.
- Stand der Quelle: report_phase1.md, 07.10.2026.

## Zotero-Zugang (lokale API)
- Zotero 10 laeuft lokal, API unter http://localhost:23119/api/users/0. Lesen ohne Key; Schreiben braucht einen Key aus POST /api/local/authorize (Body {"appName": "...", "remember": true}, Header Zotero-Server-ID aus einer API-Antwort).
- Der Key kommt aus ZOTERO_LOCAL_KEY oder der Datei in ZOTERO_LOCAL_KEY_FILE und liegt NIE im Repo.
- tools/zotero_push.py: Dry-Run ist Standard, --apply schreibt, --ids waehlt Bereich; prueft Duplikate (DOI, arXiv-ID, Titel). Stand 13.10.2026: alle 66 Quellen in 01_Inbox mit scr:unsicher.
