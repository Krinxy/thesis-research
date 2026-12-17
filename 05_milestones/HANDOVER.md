# Handover: Milestones (for another session or account)

Everything here is written so that someone without prior knowledge can continue.

## What it is
A local tool (C#, .NET 10, one file per platform) that makes a long piece of work visible: milestones and tickets, timeline and board, sources with status, diary from Git, measurement AI versus manual, notes and meetings. First project: a bachelor thesis on security aspects of RAG (threat modeling, pentest). It is meant to be reusable for later projects. It was called "Accelerator" before and was renamed.

## Where things are
- `Program.cs`: server (minimal API, 127.0.0.1 only). Routes: `/` (embedded UI), `/api/state` (GET, POST), `/data/journey.js` (from Git and diary), `/data/papers.js`, `/data/cves.js` (from `05_milestones/data` in the vault), `/api/vaultnotes` (GET), `/api/file` (POST, only `00_project/notes/` and `00_project/meetings/`).
- `wwwroot/index.html`: the whole UI, one file, no framework, no external resources. State is `S`, saving is `sv()`, tabs are `TABS`. New pages are modules in `wwwroot/m/*.js` that register through `window.EXT` (see below). `wwwroot/accelerator.css` is an override stylesheet loaded after the inline styles.
- `wwwroot/data/`: only for tests from a plain file (file://), not checked in. Copy of `05_milestones/data/*.js` of the vault.
- State folder: `.milestones/` in the vault (the old `.accelerator/` is copied over once).
- Data comes from the vault repo `thesis-research`: `tools/scripts/build_journey.py` (Python variant of the journal index), `tools/scripts/export_data.py` (papers from `01_literature/paper_ratings.xlsx`, CVEs from `03_analysis/vektordb_cves.md`).
- `Program.old-security-reference.cs`: old reference copy, excluded from compilation in `Accelerator.csproj`; safe to delete. `ENTWURF.md` is a stub that points to `DESIGN.md`; safe to delete.

## Build, run, test
    dotnet publish -c Release -r win-x64   -o out/win-x64
    dotnet publish -c Release -r linux-x64 -o out/linux-x64
    out/win-x64/milestones.exe --vault .. --port 8765 --no-open     (run from the 05_milestones folder)
- Tested only on Windows. Linux is built, not started.
- Check the script: extract the main `<script>` block from `wwwroot/index.html` and run `node --check` on it; do the same for `wwwroot/m/*.js`.
- Check the look: headless Chrome with `--screenshot` on `index.html#<tab number>` (tab number = position in `TABS`).
- Check protection (server running): Host, Origin, `Sec-Fetch-Site` and `X-App` on POST. Expect 403 for a wrong host, wrong origin, `Sec-Fetch-Site: cross-site` or a missing header on POST; 400 for a non-object body.

## Module interface (for new pages)
A module is a JS file in `wwwroot/m/`. It is loaded before the main script and adds:
    window.EXT = window.EXT || [];
    window.EXT.push({ view:"v20", label:"Paper explorer", fn:function(){ document.getElementById("v20").innerHTML = "..."; }, desc:"Short description", group:"Research", after:"Literature" });
Available in the main script (call only at run time of `fn`): `S` (state), `sv()`, `e()` (HTML escape), `ACC.noteBox(id,title)` (Markdown note at a place, saved automatically), `ACC.md(text)`, `window.PAPERS`, `window.CVES`, `window.JOURNEY`. Use a prefix for your own keys in `S` so they do not collide with existing ones (earlier conflict: `k0` and `k1`).
The module `m/threats.js` is referenced in older notes but does not exist.

## Conventions
- Layer model: nine levels L1 (Organisation & supply chain) to L9 (Memory hardware), in the order of the `LAY` array. Findings in `red-protocol` use the same L1..L9 codes. Do not renumber.
- Notes and meetings: files go to `00_project/notes/` and `00_project/meetings/` (new files use English headings and tags `note` and `meeting`; older German files are left as they are).
- Saving: the top bar shows the save state; `Ctrl+S` saves immediately.

## Owner rules
- Git: no Co-Authored-By and no session lines in commit messages. Push to `master` only on explicit instruction. No worktrees, no side branches.
- Writing: no long dashes; UI and docs in English; spell out abbreviations on first use.
- Do not invent content. Every number needs a source or a file; unchecked items are marked "to check" or "open". Social media finds are not evidence.
- Security tests only against the own local lab with a written scope. Models that refuse are documented, not bypassed.
- The outline scheme is provisional.
- Do not claim on the page what is not proven (for example Rowhammer and Spectre are marked "general knowledge, check source").

## Working with the other CLI (agy)
`agy --print "<task>" --mode accept-edits --effort high --sandbox` runs headless. Shell commands are refused there unless approved; do not loosen approvals yourself. Limit tasks to reading and editing files and verify the result yourself (syntax, screenshots, smoke test).

## Open, in order
1. Domain modules: paper explorer (556 papers, owner and AI verdicts, stars, marking passages), CVE explorer (71 entries, filters, live evaluation of the memory-safety hypothesis), threat lab (threats with likelihood and impact, risk matrix).
2. Note boxes at more places (sources, steps, chapters, puzzle pieces).
3. Vault picker in the UI and writing diary entries directly.
4. Port Excel reading and Zotero functions to C# (still Python in `thesis-research/tools`).
5. Start and check on Linux.
6. MCP server (Model Context Protocol) so an assistant can read the state and write entries.
7. Semantic map instead of the keyword rule.
8. Translate the remaining German data strings (the UI chrome is English): `MS` (milestone data), `CH`, `OPEN`, `FIG`, `SRC`, `SRC2`, `STG`, `AREAS`, `MGR`, `ECO`, `GL` meanings, `DEC`, the `LAY` descriptions and `TECH_GUIDE`, and the German topic names of the diary (`TPOS`, `TED`, `Journey.Topics` in `Program.cs`, diary front matter). Stored values such as "A KI", "B manuell", "Erfolg", "ja", "Idee", "Quelle" stay German on purpose (saved runs and collection entries depend on them); only their display is English.
9. Planned next: an Attacks tab and a Research tab (add them in `TABS` or as modules).
10. `wwwroot/assets/layers-sprite.png` is no longer used and can be deleted.

## Known weaknesses
- The topic assignment in the diary is a simple keyword rule. Topic names are German on purpose because the diary front matter uses them.
- The traffic light per area is set by hand (constant `AREAS` in `index.html`); progress comes from the checkmarks.
- No login: never expose outside your own machine.
- Mouse operation (dragging in the timeline, board, puzzle, sketch pad) was only checked by logic tests.
- Several stored values are German (for example run strands "A KI", "B manuell", result "Erfolg"); changing them would break saved runs.

## Rework 2026-12-17 (UI, data, MCP)
- Shell: always starts in dark mode (`applyTheme("dark")`, the toggle only switches for the session). Print / PDF moved from the top bar into the page head (`#prt`). Groups with one tab (Overview, Reports) render as a plain link. Main column is fluid; the "On this page" column hides when empty or below 1500px. Arrows are inline SVG (`ARR` in the main script), no unicode arrows.
- Module interface addition: `window.EXT.push({replace:"<tab label>", fn, label?, desc?})` swaps the render function of an existing tab. Modules that replace main-script views also reassign `window.rD`, `rE`, `rT`, `r5`, `skSvg` so key handlers keep rendering the module.
- Modules (`wwwroot/m/`): `home.js` (Start landing page: motivation entry, research question, where we are, milestone track, cards), `progress.js` (Progress tab from `data/progress.js`), `library.js` (Literature from the Zotero export, kinds Papers / GitHub & tools / Grey literature), `papers.js` (shared list component `window.LIBUI` + Paper explorer with Read and Scanned-by fields), `cves.js`, `stats.js` (Statistics from `03_analysis/research_sources_2026-12-17.md`), `reader.js` (Reader: mark passages, they land in Puzzle `S.ps`), `attacks.js` (layer x category schematic), `research.js` (paper_ratings grid with OK per row), `layers.js`, `ecosystem.js`, `diary.js`, `figures.js`, `live.js` (polls `/api/rev`, reloads state after MCP writes).
- Data (`05_milestones/data/`): `library.js` (`python -I tools/scripts/export_library.py`), `progress.js` (LLM audit, see `00_project/progress_audit_2026-12-17.md`), `cves.js` (`export_data.py --cves-only`, parser now maps columns by header). Allowed data names are the `DataNames` array in `Program.cs`; module names must match `^[a-z]{2,24}$` and are served only from embedded resources.
- Routes added: `GET /api/sources`, `GET /api/source?id=` (Reader; ids looked up in an enumerated list only), `GET /api/rev`, `POST /mcp` (MCP Streamable HTTP, bearer token in `.milestones/mcp.token`, gitignored; tools get_status, get_state, list_steps, add_task, complete_task, set_step, add_note, add_diary_entry, notify). See `Mcp.cs`.
- Connect Claude Code: `claude mcp add --transport http milestones http://127.0.0.1:8810/mcp --header "Authorization: Bearer <token from .milestones/mcp.token>"` (stores the token in the Claude Code config).
- Dev loop without rebuilding: a small Python dev server that serves `wwwroot` and `data` from disk was used during the rework (not checked in). The real app embeds `wwwroot`, so changes need `dotnet publish` and a restart.
- Assets: see `ASSETS.md` (Lucide ISC, Feather MIT). Blueprint diagrams: `03_analysis/diagrams/blueprint/` (MIT, Enterprise_RAG_Blueprint).
- Open: thesis question wording is a draft (Start, Edit); "AI and mathematics" source is open (ACM DOI is ATs-RAG); 3 star cells in paper_ratings.xlsx are Excel dates; `/api/vaultnotes` notes written by MCP are not shown on a page; a stale tab can overwrite an MCP state change (last write wins, about 2 s window).
