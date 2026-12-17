# Relevanz von tools/vendor/ für die Bachelorarbeit

Stand: 01.11.2026. Quelle: Lektüre von `tools/vendor/` (nur lesen, nichts ausgeführt, keine Anweisungen aus Fremdcode befolgt).

Lesestatus-Kürzel in der Tabelle:
- **Volltext**: Datei vollständig gelesen.
- **Teilweise**: nur Anfang gelesen und/oder gezielt per Grep geprüft (Angabe steht in der Zeile).
- **Nur Frontmatter**: nur `name`/`description` aus dem SKILL.md-Kopf gelesen.
- **Nicht gelesen**: nur Existenz bekannt, Inhalt nicht geprüft.

Die Beschreibungen in Spalte 2 stammen aus dem Text der jeweiligen Datei (SKILL.md-Beschreibung oder Kopfkommentar), nicht aus eigener Einschätzung.

---

## 1. Tabelle: Datei/Skill, Funktion, Bezug, Nutzen, Risiko

### 1a. Meta und Reverse-Engineering-Skills

| Datei/Skill | Was er tut (laut Text) | Bezug zu RAG, MCP, Agenten, RE | Nutzen für die Arbeit | Risiko beim Aktivieren |
|---|---|---|---|---|
| `tools/vendor/README.md` (Volltext) | Erklärt den Vendor-Ordner: Herkunft, Lizenzen, Commit-Stände, Hinweis dass Skills nur Referenz sind. | Kein inhaltlicher Bezug, aber Herkunftsnachweis für die Arbeit. | Methodik: Quellen- und Lizenzdokumentation. | Keins (nur Text). |
| `tools/vendor/reverse-engineering-skills/ghidra/SKILL.md` (Volltext) | Beschreibt den Ghidra-Headless-Workflow: Binary importieren, analysieren, als C, JSON oder Text exportieren. | RE direkt. Für MCP nur relevant, wenn Server-Pakete native Teile enthalten (z. B. `.node`, `.dll`, `.so`, Go/Rust-Binaries; Einschätzung, nicht aus tools/vendor/ belegt). Kein MCP-spezifischer Inhalt. | RE-Werkzeug für Ticket 08 (Stufe 5), nur an eigenen oder freigegebenen Zielen. | Startet Ghidra (Java) und parst das Zielbinary, also untrusted Input: nur in isolierter VM. Benötigt Ghidra-Installation. Pfadsuche nennt nur macOS/Linux, unter Windows `GHIDRA_HOME` setzen. |
| `tools/vendor/reverse-engineering-skills/ghidra/scripts/find-ghidra.sh` (Volltext) | Sucht `analyzeHeadless` in festen Pfaden (Homebrew, /opt, /usr/local, $HOME) und per `find` als Fallback. | RE-Infrastruktur. | Gering, Hilfsskript. | Nur lesend, aber `find` über $HOME und /opt kann lange dauern. Bash nötig (unter Windows Git Bash oder WSL). |
| `tools/vendor/reverse-engineering-skills/ghidra/scripts/ghidra-analyze.sh` (Volltext) | Wrapper um `analyzeHeadless`: Projekt anlegen, Skripte laufen lassen, Ausgabe und Logs in ein Verzeichnis schreiben, Projekt danach löschen (Standard). | RE-Werkzeug. | Ja, als Batch-Wrapper für Triage, falls Ghidra vorhanden. | Schreibt `ghidra_output.log` und `ghidra_analysis.log` in den Ausgabeordner, nutzt /tmp als Projektordner. Argumente via `-a` werden ungeprüft als Wörter übergeben (`CMD+=($args)`). Zielbinary wird analysiert, nicht ausgeführt. |
| `tools/vendor/reverse-engineering-skills/ghidra/scripts/ghidra_scripts/ExportAll.java` (Teilweise: Kopf, Ende, Grep) | Ruft alle Exporte auf und schreibt Summary, Decompiled-C, Funktionen, Strings und eine `_interesting.txt`. Die Liste "interessanter" Funktionen enthält Muster wie socket, connect, send, recv, http, url, dns und gefährliche Funktionen wie strcpy, sprintf, gets, scanf, strcat, system, exec. | Für MCP-Server mit nativen Teilen relevant: Netzwerk- und Exec-Funktionen sind direkt die Angriffsfläche eines Tool-Servers. | Triage-Liste für Stufe 5. Achtung: reine Namens-Heuristik, Treffer sind keine Schwachstellen (Ticket 08 verlangt Belege). | Schreibt Dateien in `GHIDRA_OUTPUT_DIR`. Per Grep keine Netzwerk- oder Prozessaufrufe gefunden. Führt das Zielprogramm nicht aus. |
| `.../ghidra_scripts/ExportDecompiled.java`, `ExportFunctions.java`, `ExportStrings.java`, `ExportCalls.java`, `ExportSymbols.java` (Teilweise: Kopf gelesen, Logik per Grep) | Je ein Export: Decompiler-C, Funktionsliste als JSON, Strings als JSON, Aufrufgraph, Symbole/Imports. | RE. Imports und Strings (ExportSymbols, ExportStrings) geben schnell einen Überblick über Netzwerk- und Dateizugriffe. | Ja, als Datenquelle für Ticket 08. | Nur Dateischreibzugriff in den Ausgabeordner. Keine Netzwerk- oder Prozessaufrufe per Grep. |
| `tools/vendor/reverse-engineering-skills/ghidra/LICENSE` (Teilweise: Kopf) | Apache-2.0 (Kopfzeile). | Kein inhaltlicher Bezug. | Lizenzdokumentation. | Keins. |
| `tools/vendor/reverse-engineering-skills/reverse-engineering/SKILL.md` (Volltext) | Allgemeine RE-Anleitung: Triage mit file, strings, xxd, readelf, objdump, checksec; Ghidra-, radare2- und Binary-Ninja-Workflows; C++-Muster; stripped Binaries; Diffing mit Diaphora oder BinDiff. | RE direkt, nicht MCP-spezifisch. | Methodik-Checkliste (Triage, Versionsvergleich für Stufe 5). Überschneidet sich stark mit dem Ghidra-Skill. | Enthält Befehle, die Dateien verändern (radare2 `wx`, `wci`, `wt`; `upx -d`) und Hinweise auf Anti-Debug-Umgehung. Dynamische Analyse (gdb, ltrace) führt das Ziel aus: nur in Sandbox. Verweist auf `skills/...`-Pfade, die in tools/vendor/ nicht enthalten sind. |
| `tools/vendor/reverse-engineering-skills/reverse-engineering/LICENSE` (Teilweise: Kopf) | MIT, Kopfzeile nennt "Copyright (c) 2026 chessMan". | Kein inhaltlicher Bezug. | Lizenzdokumentation. | Keins. Hinweis: `tools/vendor/README.md` nennt als Quelle `mohitmishra786/low-level-dev-skills`, der Copyright-Name im LICENSE ist ein anderer. Nicht geklärt, im Repo nur vermerken. |

### 1b. mattpocock-skills: Repo-Dateien

| Datei | Was er tut (laut Text) | Bezug zu RAG, MCP, Agenten, RE | Nutzen für die Arbeit | Risiko beim Aktivieren |
|---|---|---|---|---|
| `tools/vendor/mattpocock-skills/README.md` (Volltext) | Installationsanleitung (Claude Code, Codex, Copilot, Gemini, npx) und Erklärung der Skill-Philosophie. | Kein direkter Bezug. Nennt Buchquellen (siehe Abschnitt 2). | Kein Bezug außer Herkunft. | Install-Befehle laden Fremdcode mit Skill-Rechten. Nicht ausführen. |
| `SCOPE.md` (Volltext) | Aufnahmekriterien für Issues und Ideen am Repo. | Kein Bezug. | Kein Bezug. | Keins. |
| `AGENTS.md` (Volltext) | Enthält nur den Verweis auf `CLAUDE.md`. | Kein Bezug. | Kein Bezug. | Keins. |
| `CLAUDE.md` (Volltext) | Repo-Regeln: Bucket-Struktur, Pflege der Manifeste, keine Gedankenstriche in Prosa, `scripts/link-skills.sh` verlinkt Skills in `~/.claude/skills` und `~/.agents/skills`. | Kein Bezug. | Kein Bezug. | Hinweis auf Symlinks in das Home-Verzeichnis, siehe `link-skills.sh`. |
| `package.json` (Volltext) | Changesets-Versionierung, npm-Skripte, Lizenz MIT. | Kein Bezug. | Kein Bezug. | `npm install` lädt Abhängigkeiten; nicht ausführen. |
| `package-lock.json` | Nicht gelesen. | Kein Bezug. | Kein Bezug. | Lockfile, Abhängigkeiten nicht geprüft. |
| `LICENSE` | Nicht gelesen. Laut `package.json`: MIT. | Kein Bezug. | Lizenzdokumentation. | Keins. |
| `GLOSSARY.md` | Nicht gelesen. | Nicht gelesen. | Nicht gelesen. | Nicht gelesen. |
| `CHANGELOG.md` | Nicht gelesen (Volltext). Per Grep nur auf Links gesichtet. | Kein Bezug. | Kein Bezug. | Keins. |
| `scripts/link-skills.sh` (Teilweise: Kopf und Logik) | Verlinkt alle Skills außer `misc/` und `deprecated/` als Symlinks in `~/.claude/skills` und `~/.agents/skills`. Laut Kommentar Dev-Skript, kein Installer. | Kein Bezug. | Kein Bezug. | Schreibt in das Home-Verzeichnis. Entfernt bestehende Ziele mit `rm -rf "$target"` (Zeile 56). Nicht ausführen. |
| `scripts/list-skills.sh` (Volltext) | Listet alle SKILL.md-Dateien. | Kein Bezug. | Kein Bezug. | Nur lesend. |
| `scripts/sync-plugin-version.mjs` (Volltext) | Kopiert die Version aus `package.json` nach `.claude-plugin/plugin.json`. | Kein Bezug. | Kein Bezug. | Schreibt `plugin.json`. Node nötig. |
| `.claude-plugin/plugin.json`, `marketplace.json` | Nicht gelesen. Plugin-Manifeste. | Kein Bezug. | Kein Bezug. | Plugin-Installation gibt dem Skill-Paket Ausführungsrechte im Agenten. |
| `.agents/` (ADRs, install-block, invocation, writing-docs) | Nicht gelesen. Interne Pflege-Doku. | Kein Bezug. | Kein Bezug. | Keins. |
| `.out-of-scope/` | Nicht gelesen (Dateinamen aus SCOPE.md bekannt). Begründete Ablehnungen von Konzepten. | Kein Bezug. | Kein Bezug. | Keins. |
| `.github/` (Issue-Templates, Workflows) | Nicht gelesen. Workflows: release.yml, triage-label.yml, needs-info.yml. | Kein Bezug. | Kein Bezug. | Workflows nicht geprüft; nicht im Arbeitsrepo aktiv. |
| `.changeset/` | Nicht gelesen (Dateinamen gesehen). Versionsnotizen. | Kein Bezug. | Kein Bezug. | Keins. |
| `docs/` | Nicht gelesen, nur per Grep auf Links gesichtet. Webdoku je Skill. | Kein Bezug. | Kein Bezug. | Keins. |

### 1c. mattpocock-skills: Skills (relevant für die Frage "Recherche und Methode")

| Datei/Skill | Was er tut (laut Text) | Bezug zu RAG, MCP, Agenten, RE | Nutzen für die Arbeit | Risiko beim Aktivieren |
|---|---|---|---|---|
| `skills/engineering/research/SKILL.md` (Volltext) | Startet einen Hintergrund-Agenten, der eine Frage gegen Primärquellen untersucht und das Ergebnis als Markdown mit Quelle je Aussage ablegt. | Kein RAG/MCP-Inhalt. Methodisch nah an der Quellenpflicht des Projekts. | Methode: Primärquellenprinzip und Quellenangabe je Aussage, passt zur CLAUDE.md-Regel "Metadaten prüfen". Nicht als Tool übernehmen. | Hintergrund-Agent mit Schreibrechten; schreibt eine Markdown-Datei ins Repo. |
| `skills/engineering/to-tickets/SKILL.md` (Volltext) | Zerlegt einen Plan in Tickets mit Blocking-Kanten. Lokal werden Dateien `00_project/issues/<slug>/issues/NN-*.md` angelegt, bei GitHub echte Issues. | Ticket-Form ähnlich `00_project/issues/issues/`. | Vorlage für Ticket-Format, kein Inhalt. | Schreibt Dateien ins Repo bzw. legt GitHub-Issues an (Schreibzugriff auf Tracker). |
| `skills/engineering/triage/SKILL.md` (Teilweise: erste 25 Zeilen) | Bewegt Issues und externe PRs durch Triage-Rollen; schreibt Kommentare mit KI-Hinweis. | Kein Bezug. | Kein Bezug. | Kommentiert und labelt Issues im Tracker: Außenwirkung. |
| `skills/engineering/wayfinder/SKILL.md` (Teilweise: erste 60 Zeilen) | Plant große Arbeit als Karte aus Entscheidungs-Tickets; startet Subagenten für Recherche-Tickets. | Kein Bezug. | Gering: Entscheidungsbaum für offene Fragen wie Gap-Matrix-Stufen. | Subagenten, Tracker-Schreibzugriff, Child-Issues. |
| `skills/engineering/code-review/SKILL.md` (Teilweise: erste 60 Zeilen) | Prüft den Diff seit einem Fixpunkt auf Standards und Spec, je in Subagenten; enthält Fowler-Smell-Liste. | Kein Bezug zu RAG/MCP. | Gering: Review der eigenen Skripte (`tools/scripts/zotero_push.py`). | Liest Git-Diff; Subagenten. Keine Schreibaktion laut Beschreibung. |
| `skills/productivity/grilling/SKILL.md` (Teilweise: erste 30 Zeilen) | Interviewt den Nutzer in Runden, bis alle Entscheidungsäste geklärt sind; Fakten werden per Subagent ermittelt. | Kein Bezug. | Methode für Entscheidungsfragen (z. B. Screening-Kriterien). | Keins (reiner Dialog). |
| `skills/engineering/diagnosing-bugs/SKILL.md` (Teilweise: Gliederung per Grep) | Diagnoseschleife für schwierige Bugs: Feedback-Schleife bauen, minimieren, Hypothesen, Instrumentierung, Fix. | Kein direkter Bezug. | Gering: Reproduktionsdisziplin für Skripte. | Verweist auf `scripts/hitl-loop.template.sh` (Bash, wartet auf Eingaben). Agent soll Skripte ausführen. |
| `skills/engineering/diagnosing-bugs/scripts/hitl-loop.template.sh` (Volltext) | Bash-Vorlage: Schritt-Eingabe und Abfrage ins Terminal, am Ende Ausgabe als KEY=VALUE. | Kein Bezug. | Kein Bezug. | Führt Bash aus; `read` vom Terminal. Nur als Vorlage. |
| `skills/engineering/wizard/SKILL.md` und `template.sh` (Teilweise: Kopf des Templates) | Erzeugt ein interaktives Bash-Skript für Schritte, die ein Mensch ausführen muss. Öffnet Browser-URLs, schreibt `.env` und setzt Secret-Namen. | Kein direkter Bezug. Für API-Keys denkbar, aber der Repo-Regel "Keys nur aus Umgebungsvariablen" steht entgegen. | Gering. | Schreibt `.env` (Standardpfad) und setzt Secrets. Im Repo nur mit gitignore unkritisch, sonst Secret-Leck-Risiko. |
| `skills/engineering/implement/SKILL.md` (Nur Frontmatter, plus Grep auf Branch und Worktree) | Implementiert Tickets bzw. eine Spec; laut Zeile 17 wird auf den aktuellen Branch committet. Kein Worktree gefunden. | Kein Bezug. | Kein Bezug. | Commits auf den aktuellen Branch nur mit Freigabe. |
| `skills/engineering/implement-spec/SKILL.md` (Teilweise: Grep) | Implementiert eine ganze Spec mit Subagenten in eigenen Worktrees auf einem Integrationsbranch (Zeilen 11 bis 40), mit Merge-Subagenten und optionalem Draft-PR. | Kein Bezug. | Kein Bezug. | Konflikt mit der globalen CLAUDE.md ("keine Worktrees, keine Seitenbranches"). Nicht aktivieren. |
| `skills/engineering/prototype/SKILL.md` (Nur Frontmatter) plus `LOGIC.md`, `UI.md` (Nicht gelesen) | Baut Wegwerf-Prototypen zur Klärung einer Designfrage, z. B. eine HTML-Datei. | Kein Bezug. | Gering (Demo-Dateien). | Schreibt Dateien; Wegwerfcode im Repo. |
| `skills/engineering/improve-codebase-architecture/SKILL.md` (Nur Frontmatter) | Scannt eine Codebasis nach Vertiefungsmöglichkeiten und erstellt einen HTML-Bericht. | Kein Bezug. | Gering für das Code-Tooling. | Schreibt HTML-Bericht. |
| `skills/engineering/codebase-design/SKILL.md` (Nur Frontmatter) | Vokabular für tiefe Module (Ousterhout). | Kein Bezug. | Kein Bezug. | Keins. |
| `skills/engineering/domain-modeling/SKILL.md`, `grill-with-docs/SKILL.md` (Nur Frontmatter) | Pflegen Glossar und ADRs im Projekt. | Kein Bezug. | Gering (Glossar für Begriffe der Arbeit). | Schreiben `GLOSSARY.md` und ADR-Dateien ins Repo. |
| `skills/engineering/tdd/SKILL.md` (Nur Frontmatter) | Test-first-Entwicklung. | Kein Bezug. | Kein Bezug. | Keins. |
| `skills/engineering/ask-matt/SKILL.md` (Nur Frontmatter) | Router, der zu passenden Skills leitet. | Kein Bezug. | Kein Bezug. | Keins. |
| `skills/engineering/retro/SKILL.md` (Nur Frontmatter; Grep auf MCP) | Retrospektive zu einer Session; ein Prüfpunkt betrifft Tool-Kosten, auch MCP-Werkzeuge. | Streift MCP nur als Beispiel. | Gering. | Keins. |
| `skills/engineering/to-spec/SKILL.md` (Teilweise: Zeilen 3, 9, 19), `setup-matt-pocock-skills/SKILL.md` (Nur Frontmatter), `pr/SKILL.md` (Nur Frontmatter, plus Grep) | to-spec: Spec aus dem Gespräch im Tracker veröffentlichen. Setup: Tracker- und Label-Konfiguration. pr: Aufbau von PR-Texten. | Kein Bezug. | Kein Bezug. | to-spec veröffentlicht im Tracker (Außenwirkung). Setup schreibt Konfiguration. pr: keine gh-Aufrufe gefunden (Grep). |
| `skills/in-progress/chief-of-staff/SKILL.md` (Nur Frontmatter) | Koordiniert Subagenten und Zeitpläne für ein Langzeitziel. | Agenten-Orchestrierung, kein Sicherheitsbezug. | Kein Bezug. | Subagenten und Schedules. |
| `skills/in-progress/claude-handoff/SKILL.md` (Teilweise: Zeile 8) | Übergibt die Unterhaltung an einen neuen Hintergrund-Agenten. | Agenten-Orchestrierung. | Kein Bezug. | Startet `claude --bg` mit einer Zusammenfassung als Prompt aus der Shell (Zeile 8). Kein Worktree (Grep). |
| `skills/in-progress/loop-me/SKILL.md` (Teilweise: Zeile 8), `writing-beats`, `writing-fragments`, `writing-shape` (Teilweise: Grep) | Spezifikations- und Schreibhilfen. | Kein Bezug. | Kein Bezug. | loop-me: Specs anlegen, ändern und löschen (Zeile 8). writing-beats und writing-shape: schreiben Abschnitte an eine Artikeldatei an und lesen sie vor jedem Schreiben neu (laut Text). |
| `skills/in-progress/setup-ts-deep-modules/SKILL.md` (Teilweise: Grep) und `dependency-cruiser.config.cjs` (Nicht gelesen) | Richtet dependency-cruiser für TypeScript-Repos ein. | Kein Bezug. | Kein Bezug. | Installiert laut Schritt 2 dependency-cruiser als devDependency mit dem erkannten Paketmanager und schreibt Konfiguration. |
| `skills/misc/git-guardrails-claude-code/SKILL.md` (Teilweise) und `scripts/block-dangerous-git.sh` (Volltext) | PreToolUse-Hook, der git push, reset --hard, clean, branch -D, checkout . und restore . blockiert. | Kein RAG/MCP-Bezug. | Kein Bezug zur Arbeit, deckt sich inhaltlich mit der globalen Regel "kein Push". | Ändert das Verhalten global über settings.json. Das Muster ist ein Textabgleich über den ganzen Befehl, also auch `git commit -m "... git push ..."` würde blockiert (Fehlalarm). Braucht `jq`. |
| `skills/misc/migrate-to-shoehorn/SKILL.md`, `scaffold-exercises/SKILL.md` (Nur Frontmatter; Grep: Zeile 8 Commit-Hinweis), `setup-pre-commit/SKILL.md` (Nur Frontmatter) | Test-Typen-Migration; Übungsgerüste; Husky und lint-staged einrichten. | Kein Bezug. | Kein Bezug. | Setup-pre-commit installiert npm-Pakete und Git-Hooks. scaffold-exercises verweist auf `git commit`. |
| `skills/productivity/grill-me/SKILL.md`, `handoff/SKILL.md`, `teach/SKILL.md`, `to-questionnaire/SKILL.md`, `wait-what/SKILL.md` (Nur Frontmatter) | Interview, Übergabedokument, Lernworkspace, Fragebogen, Nachfrage-Hilfe. | Kein Bezug. | Kein Bezug. | `handoff` und `teach` schreiben Dateien (Übergabe bzw. Lernstand). |
| `skills/productivity/writing-for-agents/SKILL.md` (Nur Frontmatter) und `SKILL-MECHANICS.md` (Nicht gelesen) | Anleitung, wie man Skills und CLAUDE.md für Agenten schreibt. | Am ehesten an Agenten-Konfiguration, aber ohne Sicherheitsbezug. | Gering (Stil für eigene CLAUDE.md-Dateien). | Keins. |

---

## 2. Hinweise auf Papers, Quellen und Spezifikationen in tools/vendor/

Es wurde im gesamten `tools/vendor/` nach arXiv, DOI, RFC, OWASP, USENIX, IEEE, ACM, MITRE, CWE und CVE gesucht. Treffer gab es nur für "paper" im Sinne von Papierbüchern bzw. Prosa, nicht für Forschungsarbeiten. Es gibt keine wissenschaftlichen Quellen, keine MCP-Spezifikation und keine OWASP-Referenzen.

Genannt wird nur Folgendes:

- `tools/vendor/README.md`: Upstream-Repos mit Commit-Hash und Datum: `mattpocock/skills` (Commit `5beb35b...`, 19.10.2026), `mitsuhiko/agent-stuff` (Apache-2.0, Commit `0865c84...`, 27.09.2026), `mohitmishra786/low-level-dev-skills` (MIT, Commit `bdc5847...`, 27.06.2026), `zhaoxuya520/reverse-skill` (MIT, bewusst nicht übernommen).
- `tools/vendor/mattpocock-skills/README.md`: Buchverweise als Zitate: Thomas und Hunt, "The Pragmatic Programmer"; Eric Evans, "Domain-Driven Design"; Kent Beck, "Extreme Programming Explained"; John Ousterhout, "A Philosophy of Software Design". Keine Seitenzahlen oder ISBN.
- `tools/vendor/mattpocock-skills/skills/engineering/code-review/SKILL.md` (Z. 38) und `tools/vendor/mattpocock-skills/docs/engineering/code-review.md` (Z. 46): Martin Fowler, "Refactoring", Kapitel 3 (Code-Smells), genannt als Grundlage der Smell-Liste.
- `tools/vendor/mattpocock-skills/skills/engineering/codebase-design/SKILL.md` (Z. 107), `.../codebase-design/DESIGN-IT-TWICE.md` (Z. 3), `tools/vendor/mattpocock-skills/CHANGELOG.md` (Z. 197): Ousterhout als Quelle für tiefe Module.
- `tools/vendor/mattpocock-skills/skills/engineering/pr/CREDITS.md`: Übernahme von Teilen des `show-me`-Skills von Dex Horthy (GitHub `humanlayer/humanlayer`).
- `tools/vendor/mattpocock-skills/docs/engineering/setup-matt-pocock-skills.md` (Z. 49) und in mehreren Skill-Dateien: Verweise auf ein Glossar unter `https://www.aihero.dev/ai-coding-dictionary/...` (Begriffe wie agent, subagent, context, mcp). Das ist eine Sekundärquelle und keine Spezifikation.
- `tools/vendor/mattpocock-skills/skills/engineering/research/SKILL.md`: Nennt nur allgemein "primary sources (official docs, source code, specs, first-party APIs)", ohne konkrete Quellen.
- `tools/vendor/reverse-engineering-skills/ghidra/LICENSE` (Z. 3 und 195): Apache-Lizenztext, `http://www.apache.org/licenses/`.
- `tools/vendor/reverse-engineering-skills/reverse-engineering/SKILL.md`: Tool-Namen ohne Quelle: Ghidra, radare2, Binary Ninja, Diaphora, BinDiff, checksec, FLIRT, c++filt, UPX. Die Abschnitte "Related Skills" verweisen auf `skills/binaries/elf-inspection`, `skills/debuggers/gdb` u. a., die in tools/vendor/ nicht enthalten sind.
- `tools/vendor/reverse-engineering-skills/ghidra/SKILL.md`: Nennt Ghidra-Version 11.x nur als Beispielpfad, ohne Link.

---

## 3. Kurzfazit

**Was sich für RE an MCP-Server-Paketen lohnt (Ticket 08):**
- Der Ghidra-Headless-Skill (`ghidra/scripts/ghidra-analyze.sh` mit `ExportAll.java`, `ExportSymbols.java`, `ExportStrings.java`) ist brauchbar, wenn ein MCP-Server-Paket native Binärteile enthält. Die Exporte liefern Imports, Strings und Funktionen als Dateien.
- Die Namens-Heuristik in `ExportAll.java` (Netzwerk- und Exec-Funktionen) gibt einen Startpunkt für die Angriffsfläche. Treffer sind nur Hinweise und müssen belegt werden.
- Einschränkung (Einschätzung, nicht aus tools/vendor/ belegt): Viele MCP-Server liegen als JavaScript- oder Python-Quelltext vor. Dort bringt Ghidra wenig, Quellcode-Analyse ist der bessere Weg. Ghidra ist nur für kompilierte Teile sinnvoll.
- Unter Windows 11 fehlen in `find-ghidra.sh` Windows-Pfade. `GHIDRA_HOME` muss gesetzt sein, und Bash (Git Bash oder WSL) ist nötig. Analyse nur in einer isolierten VM, da das Zielbinary geparst wird.
- `reverse-engineering/SKILL.md` ist eine allgemeine Checkliste. Für Versionsvergleich (Diffing) zwischen Paketständen ist der Abschnitt 7 nützlich. Die Patch- und Anti-Debug-Abschnitte nicht als Anleitung übernehmen.

**Was irrelevant ist:**
- Alle mattpocock-Skills außer den Methodik-Anregungen (research, Quellenprinzip). Sie sind Workflow-Werkzeuge für Coding-Agenten, ohne RAG-, MCP- oder RE-Inhalt.
- `implement-spec` widerspricht der globalen CLAUDE.md (Worktrees, Integrationsbranch, Subagenten). Nicht aktivieren. `implement` committet auf den aktuellen Branch (Zeile 17), kein Worktree gefunden. `claude-handoff` startet einen Hintergrund-Agenten, ebenfalls ohne Worktree.
- `hitl-loop.template.sh`, `wizard`, `git-guardrails` und `setup-pre-commit` haben keinen Bezug zur Arbeit.
- `zhaoxuya520/reverse-skill` wurde nicht gesichtet. Laut `tools/vendor/README.md` enthält er Kali-, Burp- und CTF-Toolkits, Umfang nicht geprüft.

**Offene Punkte:**
- Lizenz-Copyright in `reverse-engineering-skills/reverse-engineering/LICENSE` ("chessMan") passt nicht zur Quelle in `tools/vendor/README.md` (`mohitmishra786`). Klären, bevor das Material zitiert wird.
- Nicht gelesen: mattpocock `docs/`, `.github/`, `.agents/`, `.out-of-scope/`, `.changeset/`, `GLOSSARY.md`, `CHANGELOG.md`, `package-lock.json`, `plugin.json`, Skill-Unterdateien (z. B. `DEEPENING.md`, `HTML-REPORT.md`, `LOGIC.md`, `UI.md`, `ADR-FORMAT.md`) und die `openai.yaml`-Dateien.
