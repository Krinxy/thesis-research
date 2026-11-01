# Team-Status (neueste Einträge unten anhängen)

## Offene Entscheidungen des Autors
- [ ] P2/P3 gewollt, oder nur P1 plus Abgrenzung?
- [ ] Anthropic als konkretes P3 oder nur Beispiel?
- [ ] STRIDE-Stufe (Vorschlag: 4)
- [ ] Risikoskala: OWASP Risk Rating oder CVSS/CWSS
- [ ] Sterne in `paper_ratings.xlsx` vergeben, dann Auswahl für Zotero

## Log

### 2026-10-24 (Session 0, ohne Team)
- RAGLeak (arXiv 2610.25937) analysiert: `methodik/03_analyse/paper_ragleak.md`.
- 43 arXiv-verifizierte Kandidaten: `paper_ratings.xlsx`, `data/dryrun_ragleak.csv` (nicht gepusht).
- PASTA-Vorgehen mit drei Profilen: `methodik/02_rahmen/pasta_vorgehen.md`.
- Offen: Primärquellen P2/P3, systematische Suche "PASTA + LLM/Agent/MCP/RAG", Stufen 1/2/7 je Profil füllen.

### 2026-10-24 (Session 1, Team: Quellen-P2/P3, Paper-Scout, Doku)
- Quellen-P2/P3: `methodik/03_analyse/quellen_p2_p3.md`, 14 Quellen, ca. 50 Aussagen mit URL und Abrufdatum. Kernbefunde: MCP-Connector der Messages API nicht ZDR-geeignet (30 Tage Retention); Custom Connectors laufen aus Anthropics Cloud; `inference_geo` nur `us`/`global`, keine EU-Region in der Doku; DPA mit EU-SCC Teil der Commercial Terms.
- Paper-Scout: 25 neue arXiv-Kandidaten, jetzt 68 Zeilen in `paper_ratings.xlsx` und `data/dryrun_ragleak.csv` (nicht gepusht; CSV-IDs 341 bis 408 neu vergeben, Backups in `cache/`). Suchprotokoll: `methodik/01_suche/suchlog_pasta_llm.md` (33 Suchstrings). Negativbefund: keine arXiv-Arbeit wendet PASTA auf LLM-Agenten, MCP oder RAG an (nur Titel/Abstract-Suche).
- Doku: `methodik/02_rahmen/pasta_vorgehen.md` Abschnitt 6 (Stufen 1 und 2 je Profil, TB7/TB8).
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
- Skripte: `tools/propose_tags.py` (Vorschlag, `data/tag_vorschlag.csv`), `tools/apply_layer_tags.py`, `tools/apply_layer_manual.py`. Key liegt in `~/.zotero_local_key`, nicht im Repo.
- Noch nicht in Zotero: die 68 Kandidaten aus `data/dryrun_ragleak.csv`; `pasta:`, `stride:`, `prof:` noch leer.
- Nachtrag: die 68 Kandidaten sind in Zotero (01_Inbox, scr:unsicher), mit `layer:` und `pasta:` (aus den Scout-Notizen). Bibliothek jetzt 505 Items. `tools/zotero_push.py` hat `--csv` und liest den Key auch aus `~/.zotero_local_key`.
- Bewusst leer: `stride:`, `owasp:`, `prof:` (laut CLAUDE.md vergibt der Autor; `pasta:` für die 437 Altquellen fehlt, weil Abstracts nicht vorliegen).

### 2026-11-01 (Session 2: Zotero-Abgleich, Leseplan, ADS)
- Abgleich Lokal vs. Zotero (505 Items): alle 340 + 68 CSV-Zeilen sind drin. Es fehlten die 13 Anbieter-Primaerquellen aus `methodik/03_analyse/quellen_p2_p3.md` (nur Q14 war drin). Dry-Run: `data/dryrun_p2p3.csv` (IDs 509-521, Titel live von der Seite, accessDate 2026-10-24, Wayback nur echte Snapshots, 13/13 vorhanden). **Nicht gepusht**, wartet auf Freigabe: `python -I tools/zotero_push.py --csv data/dryrun_p2p3.csv --ids all --apply`.
- `tools/zotero_push.py`: liest jetzt `accessdate` und `wayback` aus der CSV (Wayback ins Feld Extra).
- Annahme: `src:grey-t1` fuer Anbieter-Primaerdoku und `ctx:p2-p3`; bitte bestaetigen.
- `paper_ratings.xlsx`: neues Blatt `Leseplan` (68 neue + 340 Altkorpus, Batches a 6 = Tagesabschnitt; Status-Dropdown, Datum, Notiz; Sterne per Formel aus den anderen Blaettern). Neu bauen mit `python -I tools/build_leseplan.py <Batchgroesse>`; Handeingaben bleiben erhalten. Backup in `cache/`.
- ADS: `tools/ads_enrich.py` (Bibcode/Venue/Zitationen pro arXiv-ID) liegt bereit, aber **ungetestet**: braucht `ADS_API_TOKEN` als Umgebungsvariable.
- Offen/Entscheidung Autor: Batchgroesse (6?), Freigabe Push der 13 Webseiten, ADS-Token, Sterne vergeben.

### 2026-11-01 (Session 2, Nachtrag: Ordnung, Zotero)
- 13 Anbieter-Primaerquellen (`data/dryrun_p2p3.csv`, IDs 509-521) in Zotero 01_Inbox gepusht; Zotero hier danach 518 Items.
- NICHT gepusht: 83 Zeilen aus `data/dryrun.csv` (PASTA-Runden vom Laptop), weil der Sync hier noch nicht angekommen war (Duplikat-Gefahr). Erneut pruefen nach Sync: `python -I tools/zotero_push.py --ids all` muss dann 0 neu melden.
- Ordnung: `data/` (CSV/JSON), `methodik/archiv/`, `methodik/verify.md`, `INDEX.md` je Ordner, Root-`README.md`, `tools/check_links.py` (0 kaputte Verweise). Nichts committet.
- Offen: `report_id`-Kollision (65 IDs, `dryrun.csv` vs `dryrun_ragleak.csv`), veraltete Zahlen in Inhalten (43/47/66/296/340 Quellen), leere Spalte "Vorgabe der Seite" in `methodik/04_arbeit/aufbau_checkliste.md`, Excel-Vorlage des Autors.
- Neunummerierung: `data/dryrun_ragleak.csv` jetzt 441-508, `data/dryrun_p2p3.csv` 509-521 (vorher 341-408 / 409-421, kollidierten mit `data/dryrun.csv`); `report_id` in den 81 Zotero-Items angepasst; 0 Kollisionen.
- `methodik/` gegliedert in `01_suche`, `02_rahmen`, `03_analyse`, `04_arbeit`, `05_lesenotizen`, `archiv`; alle Verweise umgeschrieben (`tools/check_links.py`: 0 kaputt).
- Lese-Batch 01 (6 Paper, siehe Blatt `Leseplan`) von Subagents vorgelesen: `methodik/05_lesenotizen/<arXiv-ID>.md`, KI-Lesart, ungeprueft. Sterne/Tags bleiben beim Autor.
- Zotero-Sync hier weiter ausstehend (518 Items, 83 PASTA-Items vom Laptop fehlen); Push erst nach Sync.
- Excel: Blaetter `Ich` und `KI` (gleiche Zeilen, schlicht, Eingabespalten gelesen/Thema/gemischt mit/Red Team/Evidenz/Entscheidung/Sterne/Begruendung); KI-Screening erst nach Eingang aller Quellen. Skript `tools/build_screening.py`. Scout-Runde "TM-Erweiterung" (Sonnet, medium) laeuft: Ergebnis `data/dryrun_tm_ext.csv` (IDs ab 522, nicht gepusht), dann Skript neu laufen lassen.
- Oberflaeche `app/` ("Thesis Desk", lokal, Start: `app/start.cmd`): Knoepfe fuer Zotero pruefen/anlegen (mit Bestaetigung), Excel bauen, Lesen (Batches), Pruefen. Endpunkte und Schutz (Loopback, Host/Origin, Positivliste) per curl getestet; Optik im Browser nicht geprueft (Chrome-Erweiterung nicht verbunden).
- Werkzeug-Einordnung (Kern/einmalig/erledigt) in `tools/INDEX.md`; Archivierung der "einmalig/erledigt"-Skripte wartet auf Freigabe.
- `team/TEAM_AUFTRAG.md`: Commit-Schritt auf "nur auf Ansage" geaendert; Subagents mit explizitem model/effort.
- Scouts laufen: TM-Erweiterung (`data/dryrun_tm_ext.csv`), Reverse Engineering (`data/dryrun_re.csv`, IDs ab 600, Log `methodik/01_suche/suchlog_reverse_engineering.md`); Vendor-Sichtung (`methodik/03_analyse/vendor_relevanz.md`). Danach `tools/build_screening.py` neu laufen lassen.
- KI-Screening (Sonnet, hoch, 18 Pakete + Pilot): alle 556 Zeilen im Blatt `KI` mit Entscheidung, Sterne, Begruendung; Verteilung 256 include / 173 unsicher / 127 exclude. Welle 3 meldete HTTP 429 (Ausgabelimit), die Ausgabedateien lagen aber schon vor; `tools/screening_status.py` bestaetigt alle 18 Pakete als OK. Regel nachgezogen: include bei Lesetiefe Titel/Kontext wird auf unsicher begrenzt (3 Zeilen aus Paket 06 korrigiert).
- Runbook `methodik/04_arbeit/screening_ablauf.md`, zentrale Agent-Anweisung `methodik/04_arbeit/screening_prompt.md`; Knoepfe "Stand pruefen"/"Ergebnisse einfuegen" in `app/`.
- Offene Autor-Entscheidungen zum Screening: LLM-als-Werkzeug-fuer-Threat-Modeling (derzeit unsicher), reine Modell-/Prompt-Extraktion (unsicher), Governance-/Compliance (exclude E1), Grundlagen-/Anbieter-Doku (exclude/unsicher), Zeitfenster.
- Dashboard `app/dashboard.html` (Route `/dashboard`): Liste sortiert nach KI-Sternen mit Filtern (KI-Urteil, Thema, Herkunft, "mein Urteil fehlt", Abweichung), Lesebereich mit Abstract, KI-Urteil neben meinem Urteil aus Blatt `Ich`, Verteilungsbalken, Tasten j/k/n. Live-Aktualisierung per Abfrage der Dateizeit der Excel alle 4 s (greift beim Speichern). Daten- und Schutz-Endpunkte per curl getestet; Optik nicht im Browser geprueft (Chrome-Erweiterung nicht verbunden).
- Volltext-Runde (30 Papers mit den hoechsten KI-Sternen, nur arXiv, ohne vorhandene Notiz): Lesenotizen in `methodik/05_lesenotizen/`, Urteile per `tools/apply_deep_verdicts.py` im Blatt `KI` (Lesetiefe Volltext). Sterne gegenueber Abstract-Urteil: 17 runter, 12 gleich, 1 hoch; 5-Sterne-Papers 16 -> 4. Einzige Entscheidungsaenderung: 2507.15613 include -> unsicher/2 (widerspruechliche Kennzahlen). Folge: die uebrigen include-Papers mit 4-5 Sternen sind nur Abstract-bewertet und vermutlich ebenfalls zu hoch.
- Lueckenanalyse `methodik/03_analyse/luecken_aus_volltext.md` (alle 36 Notizen): Lueckenkandidaten L1-L17, Status "nur gegen diese 36 Notizen geprueft, keine Negativsuche". Haeufigste Schwaechen (von 36): Enterprise/On-Prem-Uebertragbarkeit nur Einordnung der Notiz (26), Abwehr nicht adaptiv getestet (17), synthetische/selbstgebaute Testsysteme (12), sehr kleine Fallzahlen (12).
- Zitier-Hinweise: OWASP-LLM-Nummerierung je Paper unterschiedlich (LLM08 mehrdeutig); 2605.31042: PDF-Titel weicht vom arXiv-Titel ab (arXiv-Titel uebernehmen, in `methodik/verify.md` vermerken); 2509.10540 (EchoLeak) ist Sekundaerquelle, Primaerquellen (Aim Labs, CVE-2025-32711) separat erfassen.
