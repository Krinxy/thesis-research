# Reorg status 2026-12-17 (session handover)

Model switched mid-session (Opus 5.5 -> 4.8). This file records the state so work can resume cleanly. Nothing has been committed in any repo; backups are in `C:\Users\domin\Documents\_backups\*_2026-12-17.tgz`.

## Thesis attack philosophy (owner, important)
The thesis attacks the RAG system like a black-box endpoint on the internet: real "hacking", probing how far one can get in. It goes down to hardware-level effects, e.g. send two requests and cancel one to pull information or to corrupt the vector DB (timing / race / resource effects). This is the reason for the 9-layer model (L1 Organisation ... L9 Memory hardware). Scope: own LOCAL lab only (Enterprise_RAG_Blueprint via docker-compose), written scope, no third parties.

## manual vs ai pentesting (owner definition)
- manual = we look at the system ourselves, with pentest tools and the Python harness.
- ai = human -> MCP -> ARTEX, an AI agent checks the system on its own, the attack is logged.
All 15 current findings are manual.

## thesis-research (this repo) - DONE
Restructured into `00_project/ 01_literature/ 02_method/ 03_analysis/ 04_writing/ 05_milestones/ tools/ archive/`. All paths rewritten, `python -I tools/scripts/check_links.py` = 0 broken. English root README + CLAUDE.md + 24 folder READMEs. fly-brain moved to `archive/` (off topic). LaTeX/PDF are only notes in `04_writing/drafts/` (writing not started).
- `05_milestones/` = the Milestones app (was "Accelerator"). Renamed project to `Milestones.csproj`, assembly `milestones`, css `milestones.css`. Builds, exe runs, security checks pass (cross-site 403, POST without X-App 403, journey 200 after fixing a Substring crash on `README.md` in the diary folder). UI reworked: 9-level indicator, nicer note editor, English chrome, GPT bitmaps replaced by inline SVG. New tabs Attacks + Research are being built as `wwwroot/m/attacks.js` + `m/research.js` (agent running) and still need wiring into index.html + Program.cs.
- `03_analysis/research_sources_2026-12-17.md` = LLM reading (unverified) of 3 owner sources. NOTE: the ACM paper 10.1145/3862903 is "ATs-RAG", NOT about mathematics/Riemann. Owner may have meant a different paper.

## red-protocol (sibling repo) - DONE
Restructured into `method/` (Vorgehen, PASTA), `attack/` with `manual/` and `ai/` each `pre/` + `post/`, shared `attack/findings/` (15 FIND, index grouped by layer L1..L9), `mitigation/` (one FIND-xxx.md per finding, fixed section order), `evaluation/` (pre vs post, seaborn/matplotlib figures being built). Harness: `--mode manual|ai --phase pre|post`. `tools/audit.py` = 0. CAI mapping in README (to verify; CAI repo is archived, successor CSI).

## Open decisions for the owner
- Layers to verify: FIND-007 (L2 vs L3), FIND-011 (L5 vs L3), FIND-013 (L3 vs L1).
- 7 mitigations have "Chosen fix: open" (need owner ranking): FIND-001,002,003,007,009,011,014.
- Remove long dash (U+2014) from old German notes? ~58 files red-protocol, ~6 thesis-research. Not yet done.
- Riemann/ACM paper mismatch (see above).
- Commit: nothing committed yet, awaiting owner go.

## Done after handover (all agents finished)
- Milestones app: builds (`Milestones.csproj`, assembly `milestones`), exe runs, security checks pass, journey-500 crash fixed (README.md in diary folder). Attacks + Research tabs wired into `wwwroot/index.html` and `Program.cs` (data route allows papers,cves,attacks,research). Data via `tools/scripts/export_redprotocol.py` -> `05_milestones/data/{attacks,research}.js`. Run: `05_milestones/run.cmd` or `out/win-x64/milestones.exe --vault .. --port 8810`.
- Attacks tab: 10 categories, 15 findings by layer, 16 modules. Research tab: 39 papers (LLM reading vs human passages), statistics table, evaluations. Rebuild data after red-protocol changes: `python -I tools/scripts/export_redprotocol.py`.
- red-protocol/evaluation: paper-grade seaborn/matplotlib figures (`python -m evaluation.figures` -> evaluation/figures/*.pdf+png, captions in CAPTIONS.md), reads findings live. Lab-notebook `method/templates/experiment.template.md`. Proposed (not applied) harness auto-stub: `attack/experiment_stub.py` in `Harness.run_one`.
- Notes: `00_project/notes/active-directory.md` created as a starter; the app Notes tab displays `00_project/notes/*.md`, Ctrl+S saves to vault.

## How to resume in a new session
1. Read this file + memory `repo-reorg-2026-12`, `thesis-attack-philosophy`.
2. Session is Opus-4.8 flagged: run subagents on Opus (5.5), not 4.8.
3. Nothing committed in either repo. Backups: `Documents\_backups\*_2026-12-17.tgz`.

## Still open
- Commit both repos (needs owner go).
- 7 mitigations "Chosen fix: open": FIND-001,002,003,007,009,011,014.
- Verify layers FIND-007/011/013; Riemann/ACM paper mismatch.
- Remove U+2014 from old German notes (~58 red-protocol, ~6 thesis-research) + 9 in evaluation/report_generator.py.
- Scratch leftovers to delete: venv + __pycache__ under scratchpad; regenerate findings_export.json + report PDF.
- AD: no AD in the local lab yet; decide if in scope.

## UI rework session (2026-12-17, afternoon)
- Milestones app reworked: dark by default, landing-style Start (motivation entry, research question as headline, where we are, milestone track), Progress tab (LLM audit data), Statistics (ProjectDiscovery CVE figures, labelled vendor grey literature), Reader (mark passages into Puzzle), Literature from the Zotero export with kinds (Papers / GitHub & tools / Grey literature), Paper explorer with Read and Scanned-by, CVE facets, Attacks schematic, Research grid with OK per row, new Layer model (Lucide icons), Ecosystem, Diary, Figures. Details: `05_milestones/HANDOVER.md` section "Rework 2026-12-17".
- MCP endpoint in the exe (`/mcp`, bearer token `.milestones/mcp.token`, gitignored). Connect command in HANDOVER.md.
- Progress audit (LLM, to check): `00_project/progress_audit_2026-12-17.md`. About 23 % overall, manual strand about 47 %, AI strand about 9 %, 0 of 50 pages, material about 35 %.
- Tool repos vetted (read only, recommendation discuss, do not install): `03_analysis/tool_repos_2026-12-17.md`.
- Research question: draft in the app (Start, Edit), not final.
- Committed and pushed 2026-12-17 (feature-wise commits, both repos). Generated app data in `05_milestones/data/` stays gitignored: rebuild with the `tools/scripts/export_*.py` scripts.
- Later additions: grey literature round (40 candidates, dry run), literature waves method (`02_method/literature_waves.md`), blueprint attacker view (9 black-box, 4 grey-box, 1 white-box, 1 to check), Progress "AI assessment vs My tracking", supervisor brief, READMEs rewritten.
