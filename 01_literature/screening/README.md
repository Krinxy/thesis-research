# 01_literature/screening

Screening of sources: criteria, runbook and the central agent prompt. Files in German.

> AI results go into sheet `KI` of `01_literature/paper_ratings.xlsx`. The author's own sheet `Ich` is never touched by the AI.

[Back to `01_literature/`](../README.md) | [Back to repository root](../../README.md)

## Contents

| File | Purpose | Open it when |
|---|---|---|
| [`01_literature/screening/screening_kriterien.md`](screening_kriterien.md) | Inclusion and exclusion criteria (draft, to be confirmed by the author). | You judge a paper or change a criterion. |
| [`01_literature/screening/screening_ablauf.md`](screening_ablauf.md) | Runbook of the AI screening (steps with the scripts in `tools/scripts/`). | You run a screening round. |
| [`01_literature/screening/screening_prompt.md`](screening_prompt.md) | Single source of the agent instruction; the task to an agent is only "read this file and process package NN". | You change the screening line or brief an agent. |

## How to use and update

1. Change a criterion only in `screening_kriterien.md`, then adjust `screening_prompt.md`.
2. Run a round as described in `screening_ablauf.md`.
3. Add a row to the table above for every new file.
