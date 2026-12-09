# Entwurf: Accelerator

## Ziel
Ein Werkzeug, das Struktur, Planung, Messung und Nachvollziehbarkeit fuer lange Arbeiten liefert und fuer kuenftige Projekte wiederverwendbar ist. Ebenen: Lagebild (Ampel je Bereich) → Bereichsseite (Erklaerung, geklaert, hakt, neu, Schritte, Quellen) → Detailseiten (Literatur, Puzzle, Messung, Oekosystem ...).

## Entscheidung: C# und .NET, eine Datei
- Kompiliert, ein Artefakt je Plattform (win-x64, linux-x64), kein Python oder Java vor Ort noetig.
- Minimal API mit eingebetteter Oberflaeche; Daten sind Dateien im Vault (Markdown, JSON), keine Datenbank.
- Java waere gleichwertig (Javalin plus jpackage), ist aber hier nicht noetig. Rust waere kleiner, braucht aber mehr Aufwand fuer die gleiche Oberflaeche.

## Bausteine
1. Server (Program.cs): statische Oberflaeche, /api/state, /data/journey.js.
2. Journal-Index: Git-Verlauf der konfigurierten Repos plus Tagebuch-Notizen (Frontmatter), Themenzuordnung per Stichwortregel.
3. Oberflaeche: eine HTML-Datei, Zustand im Server, Fallback localStorage.
4. Vault: Ordner mit Markdown; Tagebuch in `docs/tagebuch/`.

## Naechste Schritte (Reihenfolge)
1. Vault-Auswahl in der Oberflaeche und Tagebuch-Eintrag schreiben (Server schreibt die Markdown-Datei).
2. Zotero-, Excel- und Screening-Funktionen aus `thesis-research/app` portieren oder als Plugin-Aufruf einbinden.
3. Semantische Karte: lokale Embeddings der Notizen, Cluster statt Stichwortregel.
4. Chat-Anbindung als MCP-Server (Model Context Protocol), damit der Assistent Stand lesen und Eintraege schreiben kann.
5. Vorlagen fuer weitere Projekte (andere Bereiche, Meilensteine, Gliederung).
6. Elasticsearch erst bei vielen Dokumenten; vorher reicht die Suche im Client.

## Risiken
- Keine Anmeldung: nur lokal betreiben. Mehrbenutzer braucht Anmeldung und ein anderes Schutzkonzept.
- Themenzuordnung ist grob; semantische Karte braucht Modell und Pruefung.
- Linux nicht getestet.
