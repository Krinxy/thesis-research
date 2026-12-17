# Accelerator

Lokale Projektzentrale in C#/.NET 10. Die Oberfläche bündelt Lagebild, Aufgaben, Zeitplan, Recherche, Notizen und Besprechungen. Das aktuelle Beispiel enthält die Daten der Bachelorarbeit; Mehrprojektverwaltung ist noch offen.

## Starten

Windows:

```powershell
.\out\win-x64\accelerator.exe --vault <Ordner> --port 8765
```

Linux:

```sh
./out/linux-x64/accelerator --vault <Ordner> --port 8765
```

Die App öffnet sich unter `http://127.0.0.1:8765`. Der Vault ist ein normaler Ordner. Beim ersten Start entstehen darin `.accelerator/config.json` und `.accelerator/state.json`.

## Bauen

Mit dem .NET 10 SDK:

```sh
dotnet publish -c Release -r win-x64 -o out/win-x64
dotnet publish -c Release -r linux-x64 -o out/linux-x64
```

Beide Ausgaben sind selbstenthalten. `wwwroot/index.html`, `wwwroot/accelerator.css`, die Paper-/CVE-Daten und beide Recherchemodule werden in die Einzeldatei eingebettet.

## Oberfläche

Die linke Navigation fasst die Ansichten in einklappbaren Bereichen zusammen. Das Lagebild zeigt den Projektstand und vorgeplante Aufgaben; eigene Aufgaben lassen sich mit Zuständigkeit und Fälligkeit ergänzen. Der Paper-Explorer vergleicht eigene und KI-Einschätzungen; das CVE-Inventar filtert nach Sprache, Gruppe und CVSS. Daten kommen aus dem Vault, wenn vorhanden, sonst aus den eingebetteten Kopien. Der App-Zustand bleibt im Vault; die Browseransicht der Arbeitskopie verwendet separate lokale Speicher-Schlüssel.

## Schutz und Grenzen

Die App bindet nur an `127.0.0.1` und hat keine Anmeldung. Nicht im Netzwerk freigeben. Windows- und Linux-Einzeldateien wurden aus der Kopie veröffentlicht und lokal gestartet. Die Datenrouten liefern 556 Paper und 71 CVE-Einträge; die Module sind als Assets eingebettet.