# Ablauf des KI-Screenings (Runbook)

Ziel: Alle Quellen im Blatt `KI` von `01_literature/paper_ratings.xlsx` einschätzen lassen (Entscheidung, Sterne, Begründung), ohne dass dein Blatt `Ich` berührt wird. Agent-Anweisung: `01_literature/screening/screening_prompt.md`, Kriterien: `01_literature/screening/screening_kriterien.md`.

## Schritte
1. **Quellen vollständig machen.** Neue Dry-Run-CSVs in `01_literature/data/`, dann `python -X utf8 -I tools/scripts/build_screening.py` (nimmt neue Zeilen in `Ich` und `KI` auf, Eingaben bleiben erhalten).
2. **Pakete vorbereiten.** `python -X utf8 -I tools/scripts/prepare_screening.py 30` holt fehlende Abstracts (arXiv, OpenAlex), entfernt Abstracts bei Titel-Abweichung und schreibt `cache/screening_ki/in_NN.json` nur für Zeilen ohne KI-Entscheidung. Schon gescreente Zeilen werden nicht erneut vergeben.
3. **Agents starten.** Je Paket ein Agent (Sonnet, hoher Aufwand), höchstens sechs gleichzeitig. Auftrag in einem Satz: „Lies 01_literature/screening/screening_prompt.md und bearbeite Paket NN.“ Nicht mehr als eine Welle auf einmal, damit ein Limit nicht alle trifft.
4. **Stand prüfen.** `python -X utf8 -I tools/scripts/screening_status.py` meldet je Paket OK, FEHLT, UNVOLLSTÄNDIG oder UNGÜLTIG samt offenen Schlüsseln.
5. **Einfügen.** `python -X utf8 -I tools/scripts/merge_screening.py` (Excel geschlossen). Schreibt nur in leere Zellen von `KI`, überspringt ungültige Zeilen und meldet sie, begrenzt `include` bei Lesetiefe `Titel`/`Kontext` auf `unsicher`. Danach Schritt 4 wiederholen.

## Wenn etwas ausfällt
- **Agent bricht ab (Limit, Netz):** Zuerst `screening_status.py` ausführen. Die Ausgabedatei steht oft schon, auch wenn der Agent „gescheitert“ meldet. Nur Pakete mit FEHLT, UNVOLLSTÄNDIG oder UNGÜLTIG neu starten, alle anderen nicht anfassen.
- **Limit erreicht:** Neue Agents scheitern mit HTTP 429, bis das Limit zurückgesetzt oder erhöht ist (Einstellungen > Nutzung). Währenddessen sind `build_screening`, `prepare_screening`, `screening_status` und `merge_screening` nutzbar, sie brauchen kein Modell.
- **Kriterien ändern:** `screening_kriterien.md` bzw. `screening_prompt.md` anpassen. Bereits gemergte Zeilen werden nicht überschrieben; für eine Neubewertung die betroffenen Zellen in `KI` leeren und die Pakete neu vorbereiten.
- **Backups:** Jeder Schreibvorgang legt vorher eine Kopie von `01_literature/paper_ratings.xlsx` in `cache/` an.

## Was die KI nicht tut
Sie ersetzt dein Screening nicht. `scr:` für Zotero kommt später aus dem Blatt `Ich`. Die KI-Einschätzung beruht bei den meisten Zeilen nur auf dem Abstract (Spalte `Lesetiefe`).
