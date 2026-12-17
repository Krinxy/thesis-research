@echo off
rem Starts Milestones with the parent folder as the vault. Builds on first run.
cd /d "%~dp0"
if not exist out\win-x64\milestones.exe (
  echo First build, this takes about a minute ...
  dotnet publish -c Release -r win-x64 -o out\win-x64 || (echo Build failed. Is the .NET 10 SDK installed? & pause & exit /b 1)
)
out\win-x64\milestones.exe --vault ..
