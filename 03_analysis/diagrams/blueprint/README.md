# 03_analysis/diagrams/blueprint

Architecture diagrams of the lab target, copied unchanged from the lecturer's open-source project. They are third-party material, kept separate from our own diagrams.

[Back to `03_analysis/diagrams/`](../README.md) | [Back to repository root](../../../README.md)

## Source

- Project: Enterprise_RAG_Blueprint, https://github.com/aiengineeringblueprints/Enterprise_RAG_Blueprint (folder `architecture/`)
- Publication named in the project README: "AI Engineering Blueprint for On-Premises Retrieval-Augmented Generation Systems" (Weeger), ICSA 2026 poster track.
- Branch `main`, commit `1bf76b7e681bfb13ec89617919d8dd41d1894818` (committed 2026-07-08).
- Fetched 2026-12-17 from `https://raw.githubusercontent.com/aiengineeringblueprints/Enterprise_RAG_Blueprint/main/architecture/<name>.pdf`.
- Treated as untrusted data: stored as files only, never executed.

## Contents

| File | What it shows (read from the picture) |
|---|---|
| `Deployment_Blackbox.pdf` | Docker deployment: browser, gateway, frontend, chain, loader, MinIO, Chroma, SQLite stores, monitoring, external model host. |
| `Deployment_with_Platform_components.pdf` | The same deployment, coloured by custom, platform and hybrid components. |
| `Enterprise_RAG_functional.pdf` | Query flow of the enterprise variant: guardrails, authentication, access check, retrieval, prompt, model, output check. |
| `Simple_RAG_functional.pdf` | Query flow of the basic variant. |
| `Functional_differences.pdf` | Basic against enterprise RAG in one flow (black: basic, blue: enterprise). |
| `Upload_Documents_functional.pdf` | Upload flow: store, chunk, embed, confirm. |
| `Chain_Whitebox_Components.pdf` | Inside the Chain container. |
| `Loader_Whitebox_Components.pdf` | Inside the Loader container. |
| `Use-Case-Diagram.pdf` | Actors Admin and User and their use cases. |
| `CICD_pipeline.pdf` | Build and deploy pipeline (GitHub Actions). |

## How to use and update

1. Treat the PDFs as read-only third-party files; never edit them.
2. A new diagram from the same project: fetch it as a file only (never executed), add a row to the table above and update the commit line under Source.

## Derived images

The web copies live in `05_milestones/wwwroot/img/blueprint/` (one SVG per PDF, lowercase names, text converted to outlines, optimised). They are used by the Ecosystem tab of the Milestones app (before / after view with marked areas). The marks are our own overlay and are not part of these files.

## License

The project is published under the MIT license. Attribution line used in the app: "Diagrams: Enterprise_RAG_Blueprint (Weeger et al.), MIT license". The copyright line of the project's LICENSE file reads "Copyright (c) 2025 aiengineeringblueprints" (the copyright holders are the Enterprise_RAG_Blueprint authors). The MIT license requires the notice below to stay with copies, so it is reproduced verbatim from the LICENSE file of the commit above.

```
MIT License

Copyright (c) 2025 aiengineeringblueprints

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
