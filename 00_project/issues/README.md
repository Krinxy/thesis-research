# 00_project/issues/

Local Markdown issue tracker. One initiative per folder; tickets are `issues/<NN>-<slug>.md`, one file each, starting at `01`. Status is in each ticket's header (needs-triage, needs-info). Convention: `00_project/issues/issue-tracker.md`.

Current initiative: PASTA literature search (map: `00_project/issues/map.md`, status 2026-10-22). Decisions so far: rounds 1 to 6 pushed to Zotero; sources searched: arXiv, Crossref, OpenAlex (Semantic Scholar returned HTTP 429); PASTA stages 1, 2, 5 thinly covered. Open question: is grey literature (OWASP, ENISA, BSI, NIST) enough for stages 1/2, and how many of the 116 sources use PASTA in the full text.

| File/Folder | What it is | When to open it |
|---|---|---|
| `00_project/issues/issue-tracker.md` | Rules of the local tracker (folder layout, ticket format). | Before creating a ticket. |
| `00_project/issues/map.md` | Map of the PASTA literature search: decisions so far, open fog, helper material. Kept as is. | To see the state of the search. |
| `00_project/issues/issues/01-offene-metadaten.md` | Re-check 41 sources with status unverified or title mismatch (needs-triage). | When cleaning metadata. |
| `00_project/issues/issues/02-pasta-volltext-check.md` | Check PASTA relevance of sources in the full text (needs-triage). | Before the gap matrix. |
| `00_project/issues/issues/03-grey-literature-stufe-1-2.md` | Stage 1/2: standards and grey literature (OWASP, ENISA, BSI, NIST) (needs-triage). | When extending the search. |
| `00_project/issues/issues/04-semantic-scholar-ieee-acm.md` | Extend search to Semantic Scholar, IEEE, ACM (needs-triage). | When extending the search. |
| `00_project/issues/issues/05-booksection-support.md` | Support `bookSection` in the push script and add 2 book chapters (needs-triage). | When adding book chapters. |
| `00_project/issues/issues/06-gap-matrix-stufen.md` | Extend the gap matrix with PASTA stages 1 to 7; blocked by 02 and 03 (needs-triage). | After 02 and 03. |
| `00_project/issues/issues/08-ghidra-mcp-server-analyse.md` | Analyse MCP server binaries/packages with Ghidra, stage 5 (needs-triage). | When planning reverse-engineering work. |
