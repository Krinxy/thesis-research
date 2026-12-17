# thesis-research: Bachelor thesis on RAG + MCP security

This repo holds everything for the bachelor thesis (BA) itself: literature, method, analysis, writing and the milestone tracker.
The code, the attack harness and the lab runs live in the sibling repo `../red-protocol`. Rule of thumb: **if it runs, it goes to red-protocol; if you read or write it for the thesis, it goes here.**

Working title: *Security Aspects of Retrieval-Augmented Generation (and MCP): Threat Modeling, AI-Assisted and Manual Penetration Testing, and Mitigation Strategies.*

## Where is what

The folders are numbered in the order the work flows. Every folder has its own `README.md`.

| Folder | What it holds | Open first |
|---|---|---|
| `00_project/` | Project steering: status and counts, direction, team brief, diary, open issues, research log | `00_project/STATUS.md` |
| `01_literature/` | Finding and judging sources: search protocols, screening, the rating workbook, reading notes, PDFs, Zotero data | `01_literature/paper_ratings.xlsx` |
| `02_method/` | How the work is done: PASTA and STRIDE framework, attack methodology, manual vs AI pentest | `02_method/framework/pasta_vorgehen.md` |
| `03_analysis/` | Results of thinking: gap matrix, literature gaps, CVE inventory, design (architecture, hypotheses, blueprint), diagrams | `03_analysis/gap_matrix.md` |
| `04_writing/` | The thesis text. Writing has **not started**; `drafts/` holds notes and restructuring ideas only | `04_writing/aufbau_checkliste.md` |
| `05_milestones/` | The Milestones app: run the exe to view and enter milestones, tasks and notes | `05_milestones/run.cmd` |
| `tools/` | Scripts (Zotero, Excel, screening, link check), the old Python UI, external tool collections | `tools/scripts/README.md` |
| `archive/` | Superseded indexes and reports, kept for history | - |
| `cache/` | Raw data, backups, PDFs in progress (not in git) | - |

## Workflow

1. **Find** sources: `tools/scripts/arxiv_harvest.py`, search logs in `01_literature/search/`.
2. **Verify** metadata: `tools/scripts/verify_metadata.py`, log in `01_literature/verify.md`.
3. **Dry run** to a CSV in `01_literature/data/`, owner approves, then `tools/scripts/zotero_push.py --apply`.
4. **Screen and read**: sheets `Ich`/`KI`/`Leseplan` in `01_literature/paper_ratings.xlsx`, one reading note per paper in `01_literature/reading-notes/`.
5. **Analyse** in `03_analysis/` (gaps, threats), using the method in `02_method/` and findings from `../red-protocol`.
6. **Write** in `04_writing/`.
7. **Track** progress in the Milestones app (`05_milestones/`) and the diary (`00_project/diary/`).

## Milestones app

```
05_milestones\run.cmd
```
Builds on first start (needs the .NET 10 SDK), then opens `http://127.0.0.1:8765` with this repo as the vault. Local only, no login: never expose it to a network.

## Conventions

- Paths in documents are always repo-relative with folder (`01_literature/data/dryrun.csv`); `python -I tools/scripts/check_links.py` checks them.
- Counts live only in `00_project/STATUS.md`.
- Rules for agents and contributors: `CLAUDE.md`.
- Navigation and READMEs are English; older notes are German and stay as they are.
