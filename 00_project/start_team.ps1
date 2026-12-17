# Startet eine neue Team-Session im Projektordner. Aufruf: .\00_project\start_team.ps1
# Optional: .\00_project\start_team.ps1 -Fokus "nur Quellen P2/P3"
param([string]$Fokus = "")

Set-Location (Split-Path -Parent $PSScriptRoot)
$env:CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS = "1"

$prompt = "Lies 00_project/TEAM_AUFTRAG.md und 00_project/STATUS.md und fuehre die naechste Session des Agent-Teams aus. Alle im selben Ordner, keine Worktrees, kein Push."
if ($Fokus) { $prompt += " Fokus dieser Session: $Fokus" }

claude --teammate-mode in-process $prompt
