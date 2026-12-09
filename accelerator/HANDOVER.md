# Übergabe: Accelerator (für eine andere Sitzung oder ein anderes Konto)

Stand: 2026-12-09. Alles hier ist so geschrieben, dass jemand ohne Vorwissen weiterarbeiten kann.

## Was das ist
Ein lokales Werkzeug (C#, .NET 10, eine Datei je Plattform), das eine lange Arbeit sichtbar macht: Lagebild mit Ampel je Bereich, Zeitplan und Board, Quellen mit Status, Tagebuch aus Git, Messung KI gegen manuell, Notizen und Besprechungen. Erstes Projekt: eine Bachelorarbeit zu Sicherheitsaspekten von RAG (Threat Modeling, Pentest). Gedacht ist es für spätere Projekte wiederverwendbar.

## Wo liegt was
- `Program.cs`: Server (Minimal API, nur 127.0.0.1). Routen: `/` (eingebettete Oberfläche), `/api/state` (GET, POST), `/data/journey.js` (aus Git und Tagebuch), `/data/papers.js`, `/data/cves.js` (aus `docs/data` im Vault), `/api/vaultnotes` (GET), `/api/file` (POST, nur `notes/` und `meetings/`).
- `wwwroot/index.html`: gesamte Oberfläche, eine Datei, kein Framework, keine externen Ressourcen. Zustand in `S`, Speichern in `sv()`, Reiter in `TABS`. Neue Fachseiten kommen als Module in `wwwroot/m/*.js` und registrieren sich über `window.EXT` (siehe unten).
- `wwwroot/data/`: nur für Tests aus einer Datei (file://), nicht eingecheckt. Kopie von `docs/data/*.js` des Vaults.
- Daten kommen aus dem Vault-Repo `thesis-research`: `tools/build_journey.py` (Python-Variante des Journal-Index), `tools/export_data.py` (Papers aus `paper_ratings.xlsx`, CVEs aus `methodik/03_analyse/vektordb_cves.md`).

## Bauen, starten, testen
Schnellstart: `run.cmd` (Windows) oder `sh run.sh` (Linux) im Ordner `accelerator`; der übergeordnete Ordner ist der Vault.
    dotnet publish -c Release -r win-x64   -o out/win-x64
    dotnet publish -c Release -r linux-x64 -o out/linux-x64
    out/win-x64/accelerator.exe --vault ../ --port 8765 --no-open     (aus dem Ordner accelerator im Vault)
- Getestet nur unter Windows. Linux ist gebaut, nicht gestartet.
- Skript prüfen: den `<script>`-Block aus `wwwroot/index.html` extrahieren und `node --check` darauf ausführen.
- Optik prüfen: Headless-Chrome mit `--screenshot` auf `index.html#<Reiternummer>` (Reiternummer = Position in `TABS`; `#0-eco` öffnet eine Bereichsseite).
- Schutz prüfen (Server läuft): Host, Origin und `X-App` bei POST. Erwartet 403 bei falschem Host, falschem Origin oder fehlender Kopfzeile; 400 bei nicht-Objekt.

## Modul-Schnittstelle (für neue Fachseiten)
Ein Modul ist eine JS-Datei in `wwwroot/m/`. Sie wird vor dem Hauptskript geladen und fügt hinzu:
    window.EXT = window.EXT || [];
    window.EXT.push({ view:"v20", label:"Papers", fn:function(){ document.getElementById("v20").innerHTML = "..."; }, desc:"Kurzbeschreibung", group:"Recherche", after:"Literatur" });
Im Hauptskript stehen zur Verfügung (erst zur Laufzeit von `fn` aufrufen): `S` (Zustand), `sv()`, `e()` (HTML-Escape), `ACC.noteBox(id,titel)` (Markdown-Notiz an einer Stelle, wird automatisch gespeichert), `ACC.md(text)`, `window.PAPERS`, `window.CVES`, `window.JOURNEY`. Eigene Schlüssel in `S` mit Präfix, damit sie nicht mit vorhandenen kollidieren (Beispiel für einen früheren Konflikt: `k0` und `k1`).
Die Module `m/papers.js`, `m/cves.js`, `m/threats.js` werden in `index.html` schon eingebunden, existieren aber noch nicht (404 ist harmlos). Der Server liefert Dateien aus `wwwroot/m/` aus (sie werden beim Bauen eingebettet).

## Regeln des Eigentümers
- Git: kein Co-Authored-By und keine Session-Zeilen in Commit-Nachrichten. Push auf `master` nur auf ausdrückliche Ansage. Keine Worktrees, keine Nebenzweige.
- Schreibstil: keine langen Gedankenstriche, in Oberfläche und Doku Deutsch, Abkürzungen beim ersten Auftreten ausschreiben.
- Inhalte nicht erfinden. Jede Zahl braucht Quelle oder Datei; Ungeprüftes wird als "prüfen" oder "offen" markiert. Social-Media-Fundstücke sind keine Belege.
- Sicherheitstests nur gegen das eigene lokale Lab mit schriftlichem Scope. Modelle, die verweigern, werden dokumentiert, nicht umgangen.
- Das Schema der Gliederung ist vorläufig. Nicht erwähnen, woher der Aufbau stammt.
- Nicht in der Seite behaupten, was nicht belegt ist (zum Beispiel Rowhammer, Spectre sind als "Allgemeinwissen, Quelle prüfen" gekennzeichnet).

## Arbeit mit der anderen CLI (agy)
`agy --print "<Auftrag>" --mode accept-edits --effort high --sandbox` läuft headless. Shell-Befehle werden dort verweigert, solange keine Freigabe erteilt ist; Freigaben nicht selbst lockern. Aufträge deshalb auf Lesen und Bearbeiten von Dateien beschränken und das Ergebnis selbst prüfen (Syntax, Screenshots, Smoke-Test). Ein Auftrag liegt als Beispiel in der Git-Historie nicht vor; er stand in `ui-work/BRIEF.md` (lokal, nicht eingecheckt).

## Offen, in Reihenfolge
1. Fachmodule bauen: Paper-Explorer (556 Papers, Urteile des Eigentümers und der KI, Sterne, Passagen markieren), CVE-Explorer (71 Einträge, Filter, Live-Auswertung der Hypothese Speichersicherheit), Bedrohungslabor (Bedrohungen mit Wahrscheinlichkeit und Auswirkung, Risikomatrix).
2. Notiz-Boxen an weitere Stellen (Quellen, Schritte, Kapitel, Puzzle-Teile).
3. Vault-Auswahl in der Oberfläche und Tagebuch-Einträge direkt schreiben.
4. Excel-Lesen und Zotero-Funktionen nach C# portieren (liegen noch als Python in `thesis-research/app` und `tools`).
5. Linux starten und prüfen.
6. Anbindung als MCP-Server (Model Context Protocol), damit ein Assistent Stand lesen und Einträge schreiben kann.
7. Semantische Karte statt Stichwortregel.

## Bekannte Schwächen
- Themenzuordnung im Tagebuch ist eine einfache Stichwortregel.
- Die Ampel je Bereich ist von Hand gesetzt (Konstante `AREAS` in `index.html`), der Fortschritt kommt aus den Häkchen.
- Keine Anmeldung: nie außerhalb des eigenen Rechners freigeben. Schutz gegen fremde Webseiten: Host-, Origin- und Fetch-Metadata-Prüfung (Befund einer Sicherheitsprüfung, behoben).
- Mausbedienung (Ziehen im Zeitplan, Board, Puzzle, Skizzenblock) wurde nur per Logiktest geprüft.
