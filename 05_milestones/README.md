# Milestones

Local project control room in C#/.NET 10 for the bachelor thesis on RAG security. It bundles milestones, tasks, timeline, research, notes and meetings. It runs only on your machine and keeps its data as plain files in the vault (the parent folder, the `thesis-research` repo). Multi-project support is not done yet.

[Back to repository root](../README.md)

## Run

Easiest: double-click `run.cmd` (Windows) or run `./run.sh` (Linux). It builds on first use and starts the app with the parent folder as the vault.

Manually, Windows:

```powershell
.\out\win-x64\milestones.exe --vault .. --port 8765
```

Linux:

```sh
./out/linux-x64/milestones --vault .. --port 8765
```

The app opens at `http://127.0.0.1:8765`. Options: `--vault <folder>`, `--port <n>`, `--ui <html file>` (serve a UI file from disk while developing), `--no-open`.

On first start `.milestones/config.json` and `.milestones/state.json` are created in the vault. If an old `.accelerator/` folder exists, its files are copied over once (nothing is overwritten or deleted).

## Build

With the .NET 10 SDK:

```sh
dotnet publish -c Release -r win-x64 -o out/win-x64
dotnet publish -c Release -r linux-x64 -o out/linux-x64
```

Both outputs are self-contained single files. `wwwroot/index.html`, `wwwroot/milestones.css`, the optional data copies in `wwwroot/data/` and all modules in `wwwroot/m/` and images in `wwwroot/img/` are embedded. The project file is `Milestones.csproj`; the assembly name is `milestones`.

## Where data lives

| What | Where |
| --- | --- |
| App state (checkmarks, tasks, notes, meetings) | `<vault>/.milestones/state.json` |
| Config (repos for the journal, diary folder) | `<vault>/.milestones/config.json` |
| Generated paper and CVE data | `<vault>/05_milestones/data/papers.js`, `cves.js` (otherwise the embedded copies) |
| Notes saved to the vault | `<vault>/00_project/notes/*.md` |
| Meetings saved to the vault | `<vault>/00_project/meetings/*.md` |
| Diary (read only) | `<vault>/00_project/diary/*.md` |

The data files are produced by `tools/scripts/export_data.py` in the vault.

## UI

The left navigation (collapsible groups, unchanged structure, English labels): Overview (Start), Knowledge (Layer model, Literature, Paper explorer, CVE inventory, Puzzle, Glossary), Planning (Journey, Milestones, Status), Practice (Ecosystem, Skills map, Measurement), Documentation (Notes, Meetings, Diary), Create (Outline, Figures, Collection) and Reports (Supervisor view). New tabs are added in the `TABS` array in `wwwroot/index.html` or as modules in `wwwroot/m/`.

- Layer model: nine levels (L1 outermost to L9 deepest). A sticky bar shows the current level; step with the buttons or the `[` and `]` keys.
- Notes: Markdown editor with optional live preview, visible save state (top bar and per note), `Ctrl+S` saves immediately. "Save to vault" writes a file under `00_project/notes/`.
- Press `/` to focus the search.

## Assets

Third-party icons used in the UI (source, author, license) are listed in `ASSETS.md`.

Images: `wwwroot/img/<dir>/<name>.svg|png` (lowercase `[a-z0-9-]` names) are embedded and served at `/assets/img/<dir>/<name>` (embedded resources only, strict name check, SVG with a restrictive Content-Security-Policy). `wwwroot/img/blueprint/` holds the lecturer's Enterprise_RAG_Blueprint diagrams (MIT license, source and license text in `03_analysis/diagrams/blueprint/README.md`), used by the Ecosystem tab (`wwwroot/m/ecosystem.js`).

## Protection and limits

The app binds to `127.0.0.1` only and has no login. Do not expose it to a network. The server checks the Host and Origin headers, rejects cross-site requests (`Sec-Fetch-Site`), requires the `X-App` header on POST and sends `X-Content-Type-Options: nosniff` and `Cross-Origin-Resource-Policy: same-origin`. File writes are limited to Markdown files under `00_project/notes/` and `00_project/meetings/`.
