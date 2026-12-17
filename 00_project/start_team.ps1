# Startet eine neue Team-Session im Projektordner. Aufruf: .\team\start_team.ps1
# Optional: .\team\start_team.ps1 -Fokus "nur Quellen P2/P3"
param([string]$Fokus = "")

Set-Location (Split-Path -Parent $PSScriptRoot)
$env:CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS = "1"

$prompt = "Lies team/TEAM_AUFTRAG.md und team/STATUS.md und fuehre die naechste Session des Agent-Teams aus. Alle im selben Ordner, keine Worktrees, kein Push."
if ($Fokus) { $prompt += " Fokus dieser Session: $Fokus" }

claude --teammate-mode in-process $prompt
