#!/bin/sh
# Startet den Accelerator mit dem uebergeordneten Ordner als Vault. Baut beim ersten Mal.
cd "$(dirname "$0")" || exit 1
if [ ! -x out/linux-x64/accelerator ]; then
  echo "Erstes Bauen, das dauert eine Minute ..."
  dotnet publish -c Release -r linux-x64 -o out/linux-x64 || { echo "Bauen fehlgeschlagen. Ist das .NET 10 SDK installiert?"; exit 1; }
fi
exec out/linux-x64/accelerator --vault ..
