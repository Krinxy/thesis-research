# Rules for this repo (thesis-research)

Bachelor thesis on RAG + MCP security. Map of the repo: `README.md`. Code and lab work belong in `../red-protocol`, not here.

## Where things go
- Project status, direction, diary, issues: `00_project/` (counts only in `00_project/STATUS.md`, diary as one file per day in `00_project/diary/` (named by date)).
- Sources: search logs `01_literature/search/`, screening `01_literature/screening/`, one note per paper `01_literature/reading-notes/<arXiv-ID>.md` (template `VORLAGE.md`), PDFs `01_literature/pdfs/`, CSV/JSON `01_literature/data/`, metadata log `01_literature/verify.md`. Working file: `01_literature/paper_ratings.xlsx`.
- Method: `02_method/`. Analysis and design: `03_analysis/`. Thesis text: `04_writing/` (drafts are notes, not the thesis).
- Milestones app: only inside `05_milestones/`. Scripts: `tools/scripts/`. Never add files to the repo root besides `README.md` and `CLAUDE.md`.
- New folder or file kind: add it to the folder's `README.md` in the same change.

## Hard rules
- Never invent content. Every number needs a source or a file; unverified items are marked "to check" or "open". Social media finds are not evidence.
- Never take metadata from a report unchecked: authors, year, DOI and venue come from the arXiv API or Crossref, and the title must match. Fields that cannot be verified stay empty and are logged in `01_literature/verify.md`.
- Always dry run first (CSV), push to Zotero only after the owner approves. Check duplicates first (DOI, arXiv ID, title).
- No secrets in the repo. Keys only from environment variables (`ZOTERO_API_KEY`, `ZOTERO_USER_ID`, `ZOTERO_LOCAL_KEY` or `ZOTERO_LOCAL_KEY_FILE`).
- No commit or push without the owner saying so. No worktrees, no side branches. No Co-Authored-By lines.
- Never use the long dash character (U+2014). Navigation and READMEs in English; spell out abbreviations on first use.

## Zotero
- Collections: `BA_RAG_MCP_Security/` with `00_Methodik`, `01_Inbox`, `02_Screening` (Include/Exclude/Unsicher), `03_Korpus/{FOUNDATIONS,THREATS,MITIGATIONS,ENTERPRISE_ONPREM}`.
- Tag prefixes: `owasp:` (with version, e.g. `owasp:LLM09:2026`), `stride:`, `linddun:`, `comp:`, `tb:`, `ev:` (konzept|poc|empirisch|vn), `mit:`, `ctx:`, `src:` (white|preprint|grey-t1..t3), `scr:` (include|exclude|unsicher), `peer:` (yes|no).
- Item types: paper -> journalArticle/conferencePaper, arXiv -> preprint, blog/spec/OWASP -> webpage (URL + accessDate + Wayback link in Extra).
- Local API: Zotero runs at `http://localhost:23119/api/users/0`. Reading needs no key; writing needs a key from `POST /api/local/authorize` (body `{"appName": "...", "remember": true}`, header `Zotero-Server-ID` from an API response).
- `tools/scripts/zotero_push.py`: dry run by default, `--apply` writes, `--ids` selects a range, `--csv` takes only the file name inside `01_literature/data/` (e.g. `dryrun_p2p3.csv`).
- The OWASP mapping of the gap matrix is set by the author by hand, never derived.
