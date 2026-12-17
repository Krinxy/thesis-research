# 02_method/framework

Threat-modeling framework notes: PASTA (Process for Attack Simulation and Threat Analysis, 7 stages) and where STRIDE fits. Files in German, drafts, to be confirmed by the author.

[Back to `02_method/`](../README.md) | [Back to repository root](../../README.md)

## Contents

| File | Purpose | Open it when |
|---|---|---|
| [`02_method/framework/pasta_threat_modeling.md`](pasta_threat_modeling.md) | PASTA frame for the threat analysis: the 7 stages (from the author's slide) and their meaning for the thesis. | You want to see what each PASTA stage means here. |
| [`02_method/framework/pasta_vorgehen.md`](pasta_vorgehen.md) | PASTA procedure for RAG + MCP + agents in three profiles (P1 on-prem, P2 hosted model API, P3 provider ecosystem): stages 3 to 6 once on a shared reference architecture, stages 1, 2, 7 per profile (draft 2026-10-24). | You do the threat model. |
| [`02_method/framework/eingrenzung_stride.md`](eingrenzung_stride.md) | Where STRIDE sits in PASTA (main place: stage 4, open) and how to narrow the sources (draft 2026-10-24). Some referenced pages were unreachable when written. | You decide on STRIDE and source scope. |

## How to use and update

1. Read `pasta_threat_modeling.md` first, then `pasta_vorgehen.md`.
2. Changes to a stage or to the STRIDE placement need the author's confirmation (all files are drafts).
3. Add a row to the table above for every new file.
