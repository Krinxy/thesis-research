# 02_method

Method: how threats are modelled (PASTA and STRIDE) and how attacks are carried out and compared (manual versus AI-assisted). The practical engagement itself lives in the sibling repo `../red-protocol`. Files in German, except `02_method/literature_waves.md` (English).

[Back to repository root](../README.md)

## Contents

| File or folder | Purpose | Open it when |
|---|---|---|
| [`02_method/attack_methodology.md`](attack_methodology.md) | Attack methodology (pentest playbook, 2026-10-13) for RAG + MCP + agents: four phases per test round (mapping first), bridge between literature and lab. | You plan a test round. |
| [`02_method/pentest_manuell_vs_ki.md`](pentest_manuell_vs_ki.md) | Method note (2026-12-09) on combining AI-assisted and manual pentesting for a RAG and vector-DB stack; sources [Q1] to [Q39] listed in section 6; research only, no tests. | You write about AI versus manual pentesting. |
| [`02_method/framework/`](framework/) | PASTA and STRIDE framework notes, see `02_method/framework/README.md`. | You want to see how the threat model is structured. |
| [`02_method/literature_waves.md`](literature_waves.md) | Method note (2026-12-17) on researching literature in waves (collect, read, collect ...): stocks C and R, switching and stop rules (proposals), wave log, predator-prey analogy, reconstruction of waves 1 to 7, current position, talking points for the supervisor. Data: `05_milestones/data/waves.js` via `tools/scripts/export_waves.py`. | When planning the next search or reading round, or explaining the literature method. |

## How to use and update

1. Threat model: start in `framework/`; attack planning: `attack_methodology.md`.
2. New method note: add a row to the table above.
3. Lab results go to `../red-protocol`, not here.
