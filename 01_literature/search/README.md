# 01_literature/search

How literature was searched: protocol, tag codebook, negative-search method and the search logs. Files in German unless stated; counts in them can be outdated (current counts: `00_project/STATUS.md`).

[Back to `01_literature/`](../README.md) | [Back to repository root](../../README.md)

## Contents

| File | Purpose | Open it when |
|---|---|---|
| [`01_literature/search/search_protocol.md`](search_protocol.md) | Pilot search protocol (2026-10-13): recall check and a search string per research strand; script `tools/scripts/pilot_search.py`. | You reuse or justify a search string. |
| [`01_literature/search/codebook.md`](codebook.md) | Codebook v0.1 for Zotero tags: one primary category per source, tag rules. | You tag sources. |
| [`01_literature/search/negative_search_method.md`](negative_search_method.md) | Method to find research gaps systematically: look for the gap between two positive hits. | You look for gaps. |
| [`01_literature/search/suchlog_pasta_llm.md`](suchlog_pasta_llm.md) | Search log 2026-10-24: PASTA + LLM/agent/MCP/RAG and adjacent threat-modeling queries (arXiv API). | You want to see which queries were run. |
| [`01_literature/search/suchlog_reverse_engineering.md`](suchlog_reverse_engineering.md) | Search log 2026-11-01: reverse engineering in the LLM/agent/MCP/RAG context (group H). | Same. |
| [`01_literature/search/suchlog_threatmodeling_ext.md`](suchlog_threatmodeling_ext.md) | Search log 2026-11-01: threat-modeling extension (STRIDE, PASTA, LINDDUN, attack trees, MAESTRO, OWASP, risk). | Same. |
| [`01_literature/search/suchlog_grey_2026-12-17.md`](suchlog_grey_2026-12-17.md) | Search log 2026-12-17 (English): grey literature (standards, government, vendor research, advisories, talks): queries, candidates, screened-out items, unreachable sources. | Same. |

## How to use and update

1. Log every new search in its own `suchlog_<topic>.md` (date, queries, candidates).
2. Reuse tag rules from `codebook.md`.
3. Add a row to the table above.
