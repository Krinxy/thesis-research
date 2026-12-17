# Design: Milestones

## Goal
A local tool that gives structure, planning, measurement and traceability to a long piece of work (first use: a bachelor thesis on RAG security) and can be reused for later projects. Levels: status overview (traffic light per area) -> area page (explanation, clarified, blocked, new, steps, sources) -> detail pages (literature, puzzle, measurement, ecosystem, layer model, ...).

## Decision: C# and .NET, one file
- Compiled, one artefact per platform (win-x64, linux-x64), no Python or Java needed on the machine.
- Minimal API with an embedded UI. Data are files in the vault (Markdown, JSON), no database.
- Java would be equivalent (Javalin plus jpackage) but is not needed here. Rust would be smaller but needs more effort for the same UI.

## Building blocks
1. Server (`Program.cs`): static UI, `/api/state`, `/data/journey.js`, `/data/papers.js`, `/data/cves.js`, `/api/vaultnotes`, `/api/file`.
2. Journal index: Git history of the configured repos plus diary notes (front matter), topics assigned by a keyword rule.
3. UI: one HTML file (`wwwroot/index.html`) plus an override stylesheet and modules in `wwwroot/m/`. State lives on the server (`.milestones/state.json` in the vault), with `localStorage` as a fallback.
4. Vault: the parent folder (the `thesis-research` repo). Diary in `00_project/diary/`, notes in `00_project/notes/`, meetings in `00_project/meetings/`, generated data in `05_milestones/data/`.

## UI structure
Navigation groups (structure kept from the original German version): Overview (Start), Knowledge (Layer model, Literature, Paper explorer, CVE inventory, Puzzle, Glossary), Planning (Journey, Milestones, Status), Practice (Ecosystem, Skills map, Measurement), Documentation (Notes, Meetings, Diary), Create (Outline, Figures, Collection), Reports (Supervisor view). The level diagrams are inline SVG (`LVART` in `index.html`), not bitmaps.

The layer model has nine levels, numbered L1 (outermost) to L9 (deepest): L1 Organisation & supply chain, L2 Model: weights & embeddings, L3 RAG pipeline, L4 Application & API, L5 Database & index, L6 Runtime & language, L7 Operating system & process, L8 CPU & caches, L9 Memory hardware. A sticky level bar shows "Level n of 9", the active level, up/down buttons and keys `[` and `]`. Findings in `red-protocol` are tagged with the same L1..L9 codes.

## Next steps (in order)
1. Vault picker in the UI and writing diary entries from the UI (the server writes the Markdown file).
2. Port Zotero, Excel and screening functions from Python or call them as plugins.
3. Semantic map: local embeddings of the notes, clusters instead of a keyword rule.
4. Chat integration as an MCP server (Model Context Protocol) so an assistant can read the state and write entries.
5. Templates for further projects (other areas, milestones, outline).
6. Elasticsearch only for many documents; client-side search is enough before that.

## Risks
- No login: run locally only. Multi-user use needs authentication and a different protection concept.
- The topic assignment is rough; a semantic map needs a model and checking.
- Linux is untested.
