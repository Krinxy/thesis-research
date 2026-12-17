# thesis-research

Everything you read or write for the bachelor thesis on the security of Retrieval-Augmented Generation (RAG): literature, method, analysis, writing and the Milestones tracker.

> **Rule of thumb:** if it runs, it goes to the sibling repo `../red-protocol`; if you read or write it for the thesis, it goes here.

## At a glance

| | |
|---|---|
| **Working title** | *Security Aspects of Retrieval-Augmented Generation (and MCP): Threat Modeling, AI-Assisted and Manual Penetration Testing, and Mitigation Strategies* (MCP = Model Context Protocol) |
| **Research focus** | Security of RAG systems (and optionally MCP): build a threat model of a local enterprise RAG system, test it with an AI-assisted and a manual penetration-testing strand, mitigate each confirmed finding and verify the fix by re-testing. The formal research question is deliberately still open (to check, see `00_project/richtung.md`). |
| **Status (2026-12-17)** | Foundation work is far ahead of delivery; thesis text: 0 of 50 pages written. See the [progress audit](00_project/progress_audit_2026-12-17.md) (LLM audit, to be checked by the author) and the [reorg status](00_project/REORG_STATUS_2026-12-17.md). Current counts: [`00_project/STATUS.md`](00_project/STATUS.md). |

## Repository map

The folders are numbered in the order the work flows. Every folder has its own `README.md`.

| Folder | What is inside | Start here |
|---|---|---|
| [`00_project/`](00_project/) | Project steering: status and counts, direction, team brief, diary, open issues, research log | [`00_project/STATUS.md`](00_project/STATUS.md) |
| [`01_literature/`](01_literature/) | Finding and judging sources: search protocols, screening, the rating workbook, reading notes, PDFs, Zotero data | [`01_literature/paper_ratings.xlsx`](01_literature/paper_ratings.xlsx) |
| [`02_method/`](02_method/) | How the work is done: PASTA (Process for Attack Simulation and Threat Analysis) and STRIDE framework, attack methodology, manual versus AI pentest | [`02_method/framework/pasta_vorgehen.md`](02_method/framework/pasta_vorgehen.md) |
| [`03_analysis/`](03_analysis/) | Results of thinking: gap matrix, literature gaps, CVE (Common Vulnerabilities and Exposures) inventory, design (architecture, hypotheses, blueprint), diagrams | [`03_analysis/gap_matrix.md`](03_analysis/gap_matrix.md) |
| [`04_writing/`](04_writing/) | The thesis text. Writing has **not started**; `drafts/` holds notes and restructuring ideas only | [`04_writing/aufbau_checkliste.md`](04_writing/aufbau_checkliste.md) |
| [`05_milestones/`](05_milestones/) | The Milestones app: run the executable to view and enter milestones, tasks and notes | [`05_milestones/run.cmd`](05_milestones/run.cmd) |
| [`tools/`](tools/) | Scripts (Zotero, Excel, screening, link check), the old Python UI, external tool collections | [`tools/scripts/README.md`](tools/scripts/README.md) |
| [`archive/`](archive/) | Superseded indexes and reports, kept for history | [`archive/README.md`](archive/README.md) |
| `cache/` | Raw data, backups, PDFs in progress (not in git) | none |

## How the two repos fit together

| | `thesis-research` (this repo) | `red-protocol` (sibling repo) |
|---|---|---|
| **Holds** | Literature, method, analysis, writing, the Milestones app | Local lab attacks, findings, mitigations, evaluation |
| **Verb** | Read, decide, write | Run, measure, fix, re-test |
| **Hand-over** | Method and hypotheses flow into the lab | Findings, figures and numbers flow back into analysis and writing |

Findings, re-tests and figures are produced in `../red-protocol`; the thesis text only cites them. Figures are copied by hand to `04_writing/drafts/figures/`.

## Workflow

1. **Find** sources: `tools/scripts/arxiv_harvest.py`; search logs in `01_literature/search/`.
2. **Verify** metadata: `tools/scripts/verify_metadata.py`; log in `01_literature/verify.md`.
3. **Dry run** to a CSV in `01_literature/data/`, the owner approves, then `tools/scripts/zotero_push.py --apply`.
4. **Screen and read**: sheets `Ich`, `KI` and `Leseplan` in `01_literature/paper_ratings.xlsx`; one reading note per paper in `01_literature/reading-notes/`.
5. **Analyse** in `03_analysis/` (gaps, threats), using the method in `02_method/` and the findings from `../red-protocol`.
6. **Write** in `04_writing/`.
7. **Track** progress in the Milestones app (`05_milestones/`) and the diary (`00_project/diary/`).

## Getting started

Run the Milestones app (local only, no login: never expose it to a network):

```
05_milestones\run.cmd
```

`run.cmd` builds on first start (needs the .NET 10 SDK), then starts the app with this repo as the vault on the default port 8765 (`http://127.0.0.1:8765`). To start the built executable yourself with an explicit port (from the `05_milestones` folder):

```
out/win-x64/milestones.exe --vault .. --port 8810
```

More (Linux, build, options, data files): [`05_milestones/README.md`](05_milestones/README.md). Script commands: [`tools/scripts/README.md`](tools/scripts/README.md). The lab side (attack harness, figures) is described in `../red-protocol/README.md`.

## Conventions

- **Paths** in documents are repo-relative with the folder (`01_literature/data/dryrun.csv`). Check them with `python -I tools/scripts/check_links.py`.
- **Counts** live only in `00_project/STATUS.md`.
- **Language:** navigation and READMEs are English; older notes are German and stay as they are.
- **No secrets** in the repo. Keys come only from environment variables (`ZOTERO_API_KEY`, `ZOTERO_USER_ID`, `ZOTERO_LOCAL_KEY` or `ZOTERO_LOCAL_KEY_FILE`).
- **Dry run first** (CSV), push to Zotero only after the owner approves; check duplicates first (DOI, arXiv ID, title).
- **No invented content:** every number needs a source or a file; unverified items are marked "to check" or "open".
- **Rules for agents and contributors:** `CLAUDE.md`.

<details>
<summary>Nine-layer model (L1 outermost to L9 deepest) and Zotero tag prefixes</summary>

Layer names as used in `../red-protocol/README.md` (proposed, to verify against the root cause of each finding):

| Layer | Name |
|---|---|
| L1 | Organisation and supply chain |
| L2 | Model: weights and embeddings |
| L3 | RAG pipeline |
| L4 | Application and API |
| L5 | Database and index |
| L6 | Runtime and language |
| L7 | Operating system and process |
| L8 | CPU and caches |
| L9 | Memory hardware |

Zotero tag prefixes (collections live under `BA_RAG_MCP_Security/`):

| Prefix | Meaning |
|---|---|
| `owasp:` | OWASP (Open Worldwide Application Security Project) category with version, for example `owasp:LLM09:2026` |
| `stride:` | STRIDE (Spoofing, Tampering, Repudiation, Information disclosure, Denial of service, Elevation of privilege) category |
| `linddun:` | LINDDUN (privacy threat modelling) category |
| `comp:`, `tb:`, `mit:`, `ctx:` | Further prefixes; meanings in `01_literature/search/codebook.md` (to check) |
| `ev:` | Evidence type: `konzept`, `poc`, `empirisch`, `vn` |
| `src:` | Source quality: `white`, `preprint`, `grey-t1` to `grey-t3` |
| `scr:` | Screening decision: `include`, `exclude`, `unsicher` |
| `peer:` | Peer reviewed: `yes`, `no` |

</details>
