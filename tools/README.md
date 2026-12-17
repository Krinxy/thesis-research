# tools

Helper code. Only `tools/scripts/` is part of the thesis workflow.

[Back to repository root](../README.md)

## Contents

| Folder | Purpose | Open it when |
|---|---|---|
| [`tools/scripts/`](scripts/) | Python scripts for the literature pipeline, see `tools/scripts/README.md`. | You run or change a pipeline step. |
| [`tools/legacy-app/`](legacy-app/) | Old Python web UI, replaced by `05_milestones/`; kept for reference. See `tools/legacy-app/README.md`. | Rarely. |
| [`tools/paper-orchestra/`](paper-orchestra/) | External paper-writing pipeline (PaperOrchestra, Google Cloud AI Research), third-party code; not part of the thesis. | Only if you evaluate automated paper writing. |
| [`tools/vendor/`](vendor/) | Third-party skill collections (`mattpocock-skills`, `reverse-engineering-skills`), unchanged; not part of the thesis. See `tools/vendor/README.md`. | Only as reference material. |

## How to use and update

1. New script: put it in `tools/scripts/` and add a row to `tools/scripts/README.md`.
2. Third-party code stays unchanged in its own folder (`vendor/`, `paper-orchestra/`).
3. Add a row to the table above for every new folder.
