# Team-Status (neueste Einträge unten anhängen)

## Offene Entscheidungen des Autors
- [ ] P2/P3 gewollt, oder nur P1 plus Abgrenzung?
- [ ] Anthropic als konkretes P3 oder nur Beispiel?
- [ ] STRIDE-Stufe (Vorschlag: 4)
- [ ] Risikoskala: OWASP Risk Rating oder CVSS/CWSS
- [ ] Sterne in `paper_ratings.xlsx` vergeben, dann Auswahl für Zotero

## Log

### 2026-10-24 (Session 0, ohne Team)
- RAGLeak (arXiv 2610.25937) analysiert: `methodik/paper_ragleak.md`.
- 43 arXiv-verifizierte Kandidaten: `paper_ratings.xlsx`, `dryrun_ragleak.csv` (nicht gepusht).
- PASTA-Vorgehen mit drei Profilen: `methodik/pasta_vorgehen.md`.
- Offen: Primärquellen P2/P3, systematische Suche "PASTA + LLM/Agent/MCP/RAG", Stufen 1/2/7 je Profil füllen.

### 2026-10-24 (Session 1, Team: Quellen-P2/P3, Paper-Scout, Doku)
- Quellen-P2/P3: `methodik/quellen_p2_p3.md`, 14 Quellen, ca. 50 Aussagen mit URL und Abrufdatum. Kernbefunde: MCP-Connector der Messages API nicht ZDR-geeignet (30 Tage Retention); Custom Connectors laufen aus Anthropics Cloud; `inference_geo` nur `us`/`global`, keine EU-Region in der Doku; DPA mit EU-SCC Teil der Commercial Terms.
- Paper-Scout: 25 neue arXiv-Kandidaten, jetzt 68 Zeilen in `paper_ratings.xlsx` und `dryrun_ragleak.csv` (nicht gepusht; CSV-IDs 341 bis 408 neu vergeben, Backups in `cache/`). Suchprotokoll: `methodik/suchlog_pasta_llm.md` (33 Suchstrings). Negativbefund: keine arXiv-Arbeit wendet PASTA auf LLM-Agenten, MCP oder RAG an (nur Titel/Abstract-Suche).
- Doku: `methodik/pasta_vorgehen.md` Abschnitt 6 (Stufen 1 und 2 je Profil, TB7/TB8).
- Offen:
  - MCP-Spezifikation: Draft-Seiten durch datierte Version ersetzen.
  - Mittel-Konfidenz-Aussagen (Retention, Training, DPA, Hilfeseiten) am Original prüfen.
  - Nicht abgerufen: Subprozessor-Liste, Trust Center, Bedrock/Vertex, Claude Code/Desktop.
  - "Erstmals"-Anspruch nur als "nach arXiv-Abstract-Suche, Stand 24.10.2026"; Google Scholar, Semantic Scholar, IEEE, ACM, Springer offen.
  - Venue/DOI/Peer-Review der Kandidaten (Crossref nicht abgefragt).
  - Stufen 3 bis 7 je Profil.
- Autor entscheidet: die vier offenen Punkte oben (P2/P3, Anthropic als P3, STRIDE-Stufe, Risikoskala), Sterne in der Excel, EU-Residenz als Stufe-1-Befund so übernehmen?

### 2026-10-24 (Session 1, Nachtrag: Zotero-Tags)
- Alle 437 Zotero-Items haben jetzt genau ein `layer:`-Tag (allg-it 98, llm 56, rag 61, mcp 126, hw 20, querschnitt 76). 46 Randthemen zusätzlich `scope:rand`. Heuristik-Treffer mit unsicherer Zuordnung tragen `layer-pruefen`.
- Skripte: `tools/propose_tags.py` (Vorschlag, `tag_vorschlag.csv`), `tools/apply_layer_tags.py`, `tools/apply_layer_manual.py`. Key liegt in `~/.zotero_local_key`, nicht im Repo.
- Noch nicht in Zotero: die 68 Kandidaten aus `dryrun_ragleak.csv`; `pasta:`, `stride:`, `prof:` noch leer.
- Nachtrag: die 68 Kandidaten sind in Zotero (01_Inbox, scr:unsicher), mit `layer:` und `pasta:` (aus den Scout-Notizen). Bibliothek jetzt 505 Items. `tools/zotero_push.py` hat `--csv` und liest den Key auch aus `~/.zotero_local_key`.
- Bewusst leer: `stride:`, `owasp:`, `prof:` (laut CLAUDE.md vergibt der Autor; `pasta:` für die 437 Altquellen fehlt, weil Abstracts nicht vorliegen).

### 2026-11-01 (Session 2: Zotero-Abgleich, Leseplan, ADS)
- Abgleich Lokal vs. Zotero (505 Items): alle 340 + 68 CSV-Zeilen sind drin. Es fehlten die 13 Anbieter-Primaerquellen aus `methodik/quellen_p2_p3.md` (nur Q14 war drin). Dry-Run: `dryrun_p2p3.csv` (IDs 409-421, Titel live von der Seite, accessDate 2026-10-24, Wayback nur echte Snapshots, 13/13 vorhanden). **Nicht gepusht**, wartet auf Freigabe: `python -I tools/zotero_push.py --csv dryrun_p2p3.csv --ids all --apply`.
- `tools/zotero_push.py`: liest jetzt `accessdate` und `wayback` aus der CSV (Wayback ins Feld Extra).
- Annahme: `src:grey-t1` fuer Anbieter-Primaerdoku und `ctx:p2-p3`; bitte bestaetigen.
- `paper_ratings.xlsx`: neues Blatt `Leseplan` (68 neue + 340 Altkorpus, Batches a 6 = Tagesabschnitt; Status-Dropdown, Datum, Notiz; Sterne per Formel aus den anderen Blaettern). Neu bauen mit `python -I tools/build_leseplan.py <Batchgroesse>`; Handeingaben bleiben erhalten. Backup in `cache/`.
- ADS: `tools/ads_enrich.py` (Bibcode/Venue/Zitationen pro arXiv-ID) liegt bereit, aber **ungetestet**: braucht `ADS_API_TOKEN` als Umgebungsvariable.
- Offen/Entscheidung Autor: Batchgroesse (6?), Freigabe Push der 13 Webseiten, ADS-Token, Sterne vergeben.
