# tools/legacy-app

Old local Python web UI ("Thesis Desk"), replaced by `05_milestones/`. Kept for reference. Listens on `127.0.0.1` only, needs nothing but `openpyxl`.

[Back to `tools/`](../README.md) | [Back to repository root](../../README.md)

## Contents

| File | Purpose | Open it when |
|---|---|---|
| [`tools/legacy-app/server.py`](server.py) | Small web server; runs only allow-listed scripts from `tools/scripts/`. | You start or audit the old UI. |
| [`tools/legacy-app/index.html`](index.html) | The UI (overview, reading, Zotero, Excel, checks). | Same. |
| [`tools/legacy-app/dashboard.html`](dashboard.html) | "Screening" dashboard: list sorted by AI stars, reading pane with abstract, AI verdict next to the author's verdict from the Excel; read-only. | You review screening results visually. |
| [`tools/legacy-app/start.cmd`](start.cmd) | Double-click starts the server and opens the browser. | Quickest way to launch. |

## How to use

Start from a terminal, then open `http://127.0.0.1:8765` (dashboard at `/dashboard`):

```
python -X utf8 -I tools/legacy-app/server.py
```

The buttons run:

- Zotero check (`tools/scripts/zotero_push.py` dry run) and Zotero create (only after a confirmation dialog).
- Excel (`tools/scripts/build_leseplan.py`, `tools/scripts/build_screening.py`).
- Checks (`tools/scripts/check_links.py`).

There is deliberately no commit or delete button. Protection: loopback only, Host/Origin and `X-App` header checks, allow-lists for scripts, CSV names and paths.

> The Milestones app uses the same default port 8765; do not run both at once.
