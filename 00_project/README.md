# 00_project

Project steering: direction, status, working agreement, research log, issue tracker and diary. Notes are in German except where stated.

[Back to repository root](../README.md)

## Contents

| File or folder | Purpose | Open it when |
|---|---|---|
| [`00_project/STATUS.md`](STATUS.md) | Open decisions of the author and a per-session log; holds the current counts (sources, items, candidates). | First, to see where things stand. |
| [`00_project/progress_audit_2026-12-17.md`](progress_audit_2026-12-17.md) | LLM audit of real progress per milestone and per strand (manual/ai, pre/post), page estimate for the 50-page thesis, figures, statistics, risks (to be checked by the author). Machine-readable twin: `05_milestones/data/progress.js`. | You want to know where the thesis really stands. |
| [`00_project/REORG_STATUS_2026-12-17.md`](REORG_STATUS_2026-12-17.md) | Handover of the 2026-12-17 repository reorganisation: what moved, what is done, open decisions of the owner. | Resuming work after the reorganisation. |
| [`00_project/richtung.md`](richtung.md) | Direction of the thesis (as of 2026-12-09): working title, supervisor input, what is open or unverified. | You need to recall scope and title. |
| [`00_project/TEAM_AUFTRAG.md`](TEAM_AUFTRAG.md) | Standing, cross-session assignment for an agent team lead (goal: PASTA for RAG + MCP + agents in profiles P1/P2/P3). | Before starting an agent team session. |
| [`00_project/start_team.ps1`](start_team.ps1) | PowerShell script that starts a new team session in the project folder (optional `-Fokus`). Its comment still names an old `team` folder: to check. | You launch the agent team. |
| [`00_project/research-log.md`](research-log.md) | Research log on empirically confirming OWASP LLM/Agentic risk categories (English). | You need the red-protocol research framing. |
| [`00_project/issues/`](issues/) | Local Markdown issue tracker, see `00_project/issues/README.md`. | You want to see open tasks. |
| [`00_project/diary/`](diary/) | Dated diary entries, see `00_project/diary/README.md`. | You want to trace decisions over time. |
| [`00_project/notes/`](notes/) | Markdown notes saved from the Milestones app (`05_milestones/README.md`), for example `active-directory.md`. | You look for a saved note. |

## How to use and update

1. Start with `STATUS.md` for counts and open decisions; counts live only there.
2. Record a decision or session in the diary (one file per day).
3. Track open work as a ticket in `issues/`.
4. New file or folder in this folder: add a row to the table above in the same change.
