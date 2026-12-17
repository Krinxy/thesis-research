@echo off
rem Startet den Accelerator mit dem uebergeordneten Ordner als Vault. Baut beim ersten Mal.
cd /d "%~dp0"
if not exist out\win-x64\accelerator.exe (
  echo Erstes Bauen, das dauert eine Minute ...
  dotnet publish -c Release -r win-x64 -o out\win-x64 || (echo Bauen fehlgeschlagen. Ist das .NET 10 SDK installiert? & pause & exit /b 1)
)
out\win-x64\accelerator.exe --vault ..
