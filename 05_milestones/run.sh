#!/bin/sh
# Starts Milestones with the parent folder as the vault. Builds on first run.
cd "$(dirname "$0")" || exit 1
if [ ! -x out/linux-x64/milestones ]; then
  echo "First build, this takes about a minute ..."
  dotnet publish -c Release -r linux-x64 -o out/linux-x64 || { echo "Build failed. Is the .NET 10 SDK installed?"; exit 1; }
fi
exec out/linux-x64/milestones --vault ..
