# STRIDE einbinden und die Quellen eingrenzen (Entwurf, 24.10.2026)

Vorschlag zur Diskussion. Die Webseite `fopro.netlify.app/020-themawahl` war beim Abruf nicht erreichbar (HTTP 503, zweimal); ihr Inhalt ist hier **nicht** berücksichtigt. Das vhb-Material war nicht lesbar (JavaScript-Seite). Beides nachziehen, sobald der Text vorliegt.

## 1. Wo STRIDE sitzt

Hauptort **Stufe 4** (Folie des Autors, Entscheidung offen). Es greift aber in drei Stufen, jeweils mit anderer Aufgabe:

| Stufe | Rolle von STRIDE | Eingabe | Ausgabe |
|---|---|---|---|
| 3 Decomposition | nichts bewerten, nur die Elemente typisieren (Prozess, Datenspeicher, Datenfluss, externe Entität), denn die STRIDE-Kategorien gelten je Elementtyp | DFD mit TB1-TB8 | typisierte Elementliste |
| 4 Threat Analysis | je Element und Boundary die sechs Kategorien durchgehen | typisierte Elementliste | Bedrohungskatalog `T-xxx` mit Kategorie |
| 6 Attack Modeling | Bedrohung aus Stufe 4 wird zur Wurzel oder zum Blatt eines Attack Trees | `T-xxx` plus Schwächen aus Stufe 5 | Attack Tree, 3 bis 5 nachgespielte Szenarien |

LINDDUN gilt nur für Datenspeicher und Datenflüsse mit personenbezogenen Daten (Vektor-DB, Records-DB, Logs).

## 2. Einteilung: jede Quelle bekommt feste Koordinaten

Damit klar ist, wofür ein Paper da ist, und es nicht von Allgemein-IT zu Hardware abdriftet. Vier Achsen, alle als Zotero-Tags:

| Achse | Tag | Werte |
|---|---|---|
| Ebene | `layer:` | `allg-it`, `llm`, `rag`, `mcp`, `hw`, `querschnitt` (genau eines, Hauptebene) |
| PASTA-Stufe | `pasta:` | `1` bis `7` (Hauptbeitrag, bis zu zwei) |
| STRIDE | `stride:` | `S`, `T`, `R`, `I`, `D`, `E` (Autor vergibt final) |
| Profil | `prof:` | `p1`, `p2`, `p3` |

Dazu die vorhandenen: `tb:` (TB1-TB8), `comp:`, `ev:`, `src:`, `scr:`, `peer:`.

## 3. Stopp-Regel gegen "unendlich viele Quellen"

Eine Quelle kommt in den Korpus (`scr:include`) nur, wenn **alle** gelten:

1. `layer:` ist `rag`, `mcp` oder `querschnitt`, oder `llm`/`allg-it` mit direktem Bezug auf eine Boundary TB1-TB8.
2. Sie trägt zu mindestens einer Stufe **2, 3, 4, 5 oder 6** konkret bei (Komponente, Boundary, Bedrohung, Schwäche, Angriff), nicht nur zur Motivation.
3. Sie ist einer STRIDE-Kategorie oder einer der Szenarien (Cross-Tenant, RAG-Poisoning, Supply-Chain-Backdoor, Agent-als-Pivot) zuordenbar.
4. Sie betrifft Profil P1, P2 oder P3.

Ausgeschlossen: `layer:hw` (Bit-Overflow, Speicherfehler, Side Channels auf Hardware), außer sie ist als Annahme in Stufe 2 gesetzt ("Hardware vertrauenswürdig"); reine Modell-Fähigkeits- oder Benchmark-Papers; Papers ohne Angriff oder Gegenmaßnahme.

Sättigung: pro Zelle der Matrix (Abschnitt 4) genügt zunächst **eine** belastbare Quelle, mehr nur bei Widerspruch. Neue Suchrunden nur für **leere Zellen**. Sind drei Suchrunden in Folge ohne neuen Treffer für eine Zelle, ist sie gesättigt und wird als Negativbefund protokolliert (`01_literature/search/negative_search_method.md`).

## 4. Matrix zur Steuerung (Zellen = Anzahl Quellen, später zu füllen)

| Boundary / Szenario | S | T | R | I | D | E |
|---|---|---|---|---|---|---|
| TB1 Nutzer → Orchestrator | | | | | | |
| TB2 Orchestrator → LLM | | | | | | |
| TB3 Orchestrator → MCP | | | | | | |
| TB4 MCP → Backend | | | | | | |
| TB5 Ingestion → Speicher | | | | | | |
| TB6 Tenant A ↔ B | | | | | | |
| TB7 Modellbeschaffung (neu) | | | | | | |
| TB8 Anbieter/Egress (neu, P2/P3) | | | | | | |

Vorbefüllung aus Bestehendem (Hypothese, `03_analysis/design/architecture_sketch.md`): TB3/TB4 → T, I; RAGLeak → TB7, T und I.

## 5. Nächste Schritte
- [ ] Autor bestätigt `layer:`/`pasta:`/`prof:`-Schema und Stopp-Regel.
- [ ] Vorschlag für die Tags aller 68 neuen und optional der 340 alten Quellen als Dry-Run-CSV (keine Zotero-Schreibung vor Freigabe).
- [ ] fopro-Seite und vhb-Material einarbeiten, sobald lesbar.
