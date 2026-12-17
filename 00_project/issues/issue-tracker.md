# Issue tracker: Local Markdown

Issues liegen als Markdown-Dateien in `00_project/issues/` (Vorlage: `tools/vendor/mattpocock-skills/skills/engineering/setup-matt-pocock-skills/issue-tracker-local.md`).

- Ein Vorhaben pro Ordner: `00_project/issues/<slug>/`, Spec/Karte als `spec.md` bzw. `map.md`.
- Tickets: `00_project/issues/<slug>/issues/<NN>-<slug>.md`, ab `01`, eine Datei pro Ticket.
- Kopf je Ticket: `Status:`, `Category:`, `Blocked by:` (Nummern oder `-`).
- Verlauf unten unter `## Comments`. Ergebnis unter `## Answer`.
- Frontier: offene, nicht blockierte Tickets, kleinste Nummer zuerst.
- Harte Regeln aus `CLAUDE.md` gelten fuer jedes Ticket (nichts erfinden, erst Dry-Run, kein Push ohne Freigabe).

## Triage-Labels (Rolle -> String)
`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`; Kategorien `bug`, `enhancement`. Hier als `Status:` bzw. `Category:` Zeile.
