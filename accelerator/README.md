# Accelerator

Lokales Werkzeug, das eine lange Arbeit (Bachelor, Master, Projekt) in Ebenen sichtbar macht: Lagebild, Zeitplan, Quellen, Tagebuch, Messung. Eine Datei, kein Python, Windows und Linux.

## Schnellstart
    run.cmd      (Windows)
    sh run.sh    (Linux)
Beide bauen beim ersten Mal selbst (braucht das .NET 10 SDK) und starten dann mit dem übergeordneten Ordner als Vault. Der Browser öffnet sich von allein.

## Start von Hand
    accelerator --vault <Ordner> [--port 8765] [--ui <html>] [--no-open]

Der Vault ist ein normaler Ordner mit Markdown-Dateien (Obsidian-tauglich). Im Vault liegt `.accelerator/config.json` (Repos fuer den Verlauf, Tagebuch-Ordner) und `.accelerator/state.json` (dein Arbeitsstand). Beides wird beim ersten Start angelegt.

## Bauen (.NET 10 SDK)
    dotnet publish -c Release -r win-x64   -o out/win-x64
    dotnet publish -c Release -r linux-x64 -o out/linux-x64
Ergebnis: eine selbstenthaltene Datei (`accelerator.exe` bzw. `accelerator`), kein installiertes .NET noetig.

## Schutz
Nur `127.0.0.1`. Anfragen brauchen passenden Host und gleiche Herkunft (Fetch-Metadata `Sec-Fetch-Site`); fremde Webseiten bekommen 403, auch beim Einbinden von Skripten. POST zusaetzlich passenden Origin und Kopfzeile `X-App`. Zustand max. 2 MB, nur JSON-Objekte, atomar geschrieben. Git wird nur mit festen Argumenten ohne Shell aufgerufen. Keine Anmeldung: nie ausserhalb des eigenen Rechners freigeben.

## Stand und Grenzen
- Die Oberflaeche ist `wwwroot/index.html` (eingebettet); `--ui` laedt zur Entwicklung eine andere Datei.
- Linux-Build ist gebaut, aber nicht gestartet (nur unter Windows getestet).
- Excel, Zotero und die Screening-Werkzeuge liegen noch in `thesis-research/app` (Python) und sind nicht portiert.
