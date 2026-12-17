# documents/

This folder tracks the dependency between the two repos behind this thesis:

- **`red-protocol`** (sibling repo, `../../red-protocol`): the practical engagement —
  code review, attack modules, live-confirmed findings against
  `Enterprise_RAG_Blueprint`, and the ARTEX (agentic pentest platform) run. All
  steps are logged there under `protocol/objects/` (raw request/response logs)
  and `protocol/findings/` (write-ups).
- **`thesis-research`** (this repo): the literature side — Zotero-managed corpus,
  screening, OWASP/STRIDE/LINDDUN tagging.

`research-log.md` in this folder is the English narrative of what was done in
`red-protocol`, written for consumption by `paper-orchestra` (below) as "raw
materials" (idea + experimental log) when it comes time to draft the write-up.

## paper-orchestra/
Vendored snapshot (not a git submodule — `.git` stripped on purpose) of
[google-research/paper-orchestra](https://github.com/google-research/paper-orchestra)
(Apache-2.0), a multi-agent framework that turns raw research notes and
experiment logs into a submission-ready LaTeX manuscript (Outline → Literature
Review → Section Writing → Content Refinement → Plotting agents).

**Not installed or run.** It needs its own Conda env (Python 3.11),
`requirements.txt`, and API keys (`SEMANTIC_SCHOLAR_API_KEY` plus one of
`GEMINI_API_KEY` / `VERTEX_AI_PROJECT`+`VERTEX_AI_LOCATION` / `OPENAI_API_KEY`)
in a `.env` at its own project root — none of that is configured here. When
ready to use it: `--raw_materials_dir` would point at `research-log.md` (plus
the `red-protocol` findings/objects it references) and `--latex_template_dir`
at a template under `paper-orchestra/templates/`.

## Status
Nothing in this folder has been committed to the `thesis-research` git history
yet — per this repo's own `CLAUDE.md` rule ("Nicht committen, bevor der Autor es
sagt"). Files exist on disk only until the author says to commit.
