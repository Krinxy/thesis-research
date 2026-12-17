# 00_project/issues

Local Markdown issue tracker. One initiative per folder; tickets are `issues/<NN>-<slug>.md`, one file each, starting at `01`. Status is in each ticket's header (needs-triage, needs-info). Convention: `00_project/issues/issue-tracker.md`.

[Back to `00_project/`](../README.md) | [Back to repository root](../../README.md)

## Current initiative

PASTA literature search (map: `00_project/issues/map.md`, status 2026-10-22).

- Decisions so far: rounds 1 to 6 pushed to Zotero; sources searched: arXiv, Crossref, OpenAlex (Semantic Scholar returned HTTP 429); PASTA stages 1, 2, 5 thinly covered.
- Open question: is grey literature (OWASP, ENISA, BSI, NIST) enough for stages 1 and 2, and how many of the 116 sources use PASTA in the full text.

## Contents

| File | Purpose | Open it when |
|---|---|---|
| [`00_project/issues/issue-tracker.md`](issue-tracker.md) | Rules of the local tracker (folder layout, ticket format). | Before creating a ticket. |
| [`00_project/issues/map.md`](map.md) | Map of the PASTA literature search: decisions so far, open fog, helper material. Kept as is. | You want the state of the search. |
| [`00_project/issues/issues/01-offene-metadaten.md`](issues/01-offene-metadaten.md) | Re-check 41 sources with status unverified or title mismatch (needs-triage). | Cleaning metadata. |
| [`00_project/issues/issues/02-pasta-volltext-check.md`](issues/02-pasta-volltext-check.md) | Check PASTA relevance of sources in the full text (needs-triage). | Before the gap matrix. |
| [`00_project/issues/issues/03-grey-literature-stufe-1-2.md`](issues/03-grey-literature-stufe-1-2.md) | Stage 1/2: standards and grey literature (OWASP, ENISA, BSI, NIST) (needs-triage). | Extending the search. |
| [`00_project/issues/issues/04-semantic-scholar-ieee-acm.md`](issues/04-semantic-scholar-ieee-acm.md) | Extend search to Semantic Scholar, IEEE, ACM (needs-triage). | Extending the search. |
| [`00_project/issues/issues/05-booksection-support.md`](issues/05-booksection-support.md) | Support `bookSection` in the push script and add 2 book chapters (needs-triage). | Adding book chapters. |
| [`00_project/issues/issues/06-gap-matrix-stufen.md`](issues/06-gap-matrix-stufen.md) | Extend the gap matrix with PASTA stages 1 to 7; blocked by 02 and 03 (needs-triage). | After 02 and 03. |
| [`00_project/issues/issues/08-ghidra-mcp-server-analyse.md`](issues/08-ghidra-mcp-server-analyse.md) | Analyse MCP server binaries and packages with Ghidra, stage 5 (needs-triage). | Planning reverse-engineering work. |

## How to use and update

1. Read `issue-tracker.md` for the ticket format.
2. Create the ticket as `issues/<NN>-<slug>.md` with the next free number.
3. Set the status in the ticket header.
4. Add a row to the table above.
