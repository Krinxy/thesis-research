# tools/scripts

Python helpers for the literature pipeline (search, verification, Zotero, screening).

[Back to `tools/`](../README.md) | [Back to repository root](../../README.md)

## How to run

```
python -I tools/scripts/<script>.py
```

- In the console set `PYTHONIOENCODING=utf-8`.
- Paths are relative to the repo root; data lives in `01_literature/data/`, intermediate files in `cache/` (not in the repo).
- Scripts that write to Zotero are dry runs unless `--apply` is set.

## Pipeline order

1. **Sources:** `01_literature/data/sources.csv`; extend with `arxiv_harvest.py`, check recall with `pilot_search.py`.
2. **Verify:** `verify_metadata.py` -> `01_literature/data/sources_verified.csv`, log `01_literature/verify.md`.
3. **Dry run:** `build_dryrun.py` -> `01_literature/data/dryrun.csv`; web sources via `build_p2p3_dryrun.py`.
4. **Push:** `zotero_push.py` (dry run first, `--apply` after approval).
5. **Tags:** `zotero_export.py` -> `propose_tags.py` -> `apply_layer_tags.py` / `apply_layer_manual.py`.
6. **Excel:** `build_ragleak_excel.py` -> `01_literature/paper_ratings.xlsx`, then `build_leseplan.py`, `build_screening.py`.

Steps 5 and 6 interlock in practice (`build_ragleak_excel.py` needs the snapshot from `zotero_export.py`). `ads_enrich.py` is optional.

## Contents

| File | Purpose | Open it when |
|---|---|---|
| [`tools/scripts/arxiv_harvest.py`](arxiv_harvest.py) | arXiv candidate search from a query file; also imported by `tools/scripts/build_ragleak_excel.py` (do not remove). | Scouting new papers. |
| [`tools/scripts/pilot_search.py`](pilot_search.py) | Recall of search strings D/E/F against known sources. | Checking a search string. |
| [`tools/scripts/verify_metadata.py`](verify_metadata.py) | Verifies metadata via arXiv API and Crossref. | After a new source list arrives. |
| [`tools/scripts/build_dryrun.py`](build_dryrun.py) | Builds the dry-run CSV (item type, tags, target collection). | One-off, first 340 sources. |
| [`tools/scripts/build_p2p3_dryrun.py`](build_p2p3_dryrun.py) | Dry run for P2/P3 web sources (live title, Wayback snapshot). | Adding web sources. |
| [`tools/scripts/build_ragleak_excel.py`](build_ragleak_excel.py) | Builds the rating Excel and dry run for the RAGLeak neighbourhood. | Historical; only for a new report as source. |
| [`tools/scripts/build_leseplan.py`](build_leseplan.py) | Adds the sheet "Leseplan" to `01_literature/paper_ratings.xlsx`. | Planning the next reading batch. |
| [`tools/scripts/build_screening.py`](build_screening.py) | Builds sheets `Ich` and `KI` in `01_literature/paper_ratings.xlsx`, keeps manual input. | After new dry-run CSVs. |
| [`tools/scripts/prepare_screening.py`](prepare_screening.py) | Fetches abstracts (arXiv, OpenAlex), writes packages for AI screening. | Before AI screening. |
| [`tools/scripts/screening_status.py`](screening_status.py) | Checks each package for completeness and schema; reports open rows. | During AI screening. |
| [`tools/scripts/merge_screening.py`](merge_screening.py) | Merges AI results into empty cells of sheet `KI`. | After AI screening. |
| [`tools/scripts/apply_deep_verdicts.py`](apply_deep_verdicts.py) | Writes full-text verdicts into sheet `KI`. | After full-text reading. |
| [`tools/scripts/zotero_push.py`](zotero_push.py) | Creates dry-run rows in Zotero `01_Inbox` (duplicate check by DOI/arXiv ID/title). | Pushing sources to Zotero. |
| [`tools/scripts/zotero_export.py`](zotero_export.py) | Exports a Zotero snapshot to `01_literature/data/zotero_library.json` and `01_literature/data/zotero_extras.csv`. | After a Zotero sync. |
| [`tools/scripts/propose_tags.py`](propose_tags.py) | Proposes `layer:` tags from title keywords. | Historical (tags already set). |
| [`tools/scripts/apply_layer_tags.py`](apply_layer_tags.py) | Applies proposed `layer:` tags to Zotero (dry run unless `--apply`). | Historical. |
| [`tools/scripts/apply_layer_manual.py`](apply_layer_manual.py) | Manual `layer:`/`scope:rand` assignment with hard-coded item keys. | Historical; check before reuse. |
| [`tools/scripts/ads_enrich.py`](ads_enrich.py) | NASA ADS lookup per arXiv ID (venue, peer check); needs `ADS_API_TOKEN`, untested. | Optional. |
| [`tools/scripts/check_links.py`](check_links.py) | Checks that every repo path named in Markdown exists. | After moving or renaming files. |
| [`tools/scripts/build_journey.py`](build_journey.py) | Indexes git history of the thesis repos and `00_project/diary/*.md` into `05_milestones/data/journey.js` (read-only). | Feeds the milestones view. |
| [`tools/scripts/export_data.py`](export_data.py) | Exports papers (from `01_literature/paper_ratings.xlsx`) and the CVE inventory (from `03_analysis/vektordb_cves.md`) to `05_milestones/data/` (read-only); `--cves-only` skips the papers (no `openpyxl` needed). | Feeds the milestones view. |
| [`tools/scripts/export_library.py`](export_library.py) | Exports the Zotero snapshot `01_literature/data/zotero_library.json` and the optional `03_analysis/tool_repos_2026-12-17.json` to `05_milestones/data/library.js` (read-only). Optional `--candidates <csv>` (repeatable; default every `01_literature/data/dryrun_grey_*.csv`) adds dry-run rows not yet in Zotero as items flagged `candidate`; rows duplicating a library URL or title are skipped and counted. | Feeds the milestones Literature page. |
| [`tools/scripts/apply_ich_to_zotero.py`](apply_ich_to_zotero.py) | Transfers decisions from sheet `Ich` (column J of `01_literature/paper_ratings.xlsx`) to Zotero: sets the `scr:` tag and moves the item from `01_Inbox` to `02_Screening/<Include, Unsicher or Exclude>`. Dry run writes `01_literature/data/dryrun_ich_zotero.csv`; Zotero only with `--apply`. | After the author has decided in sheet `Ich`. |
| [`tools/scripts/export_redprotocol.py`](export_redprotocol.py) | Exports red-protocol attacks and thesis research sources to `05_milestones/data/attacks.js` and `05_milestones/data/research.js` (read-only; optional path to red-protocol as argument; standard library only; attack modules are parsed with `ast`, never imported). | Feeds the Attacks and Research tabs of the milestones view. |
| [`tools/scripts/export_waves.py`](export_waves.py) | Reconstructs the literature waves (collect and read phases; hand-curated list with file references, counts computed from `01_literature/data/*.csv`, `05_milestones/data/papers.js` and `01_literature/reading-notes/`) and writes `05_milestones/data/waves.js` (read-only); method: `02_method/literature_waves.md`. | Feeds the Research waves view; re-run after a new search round or reading batch. |

## How to update

1. New script: add a row to the table above in the same change (file, purpose, when to open it).
2. Scripts that write to Zotero must stay dry runs by default.
3. After moving or renaming files run `python -I tools/scripts/check_links.py` from the repo root.
