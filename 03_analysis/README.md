# 03_analysis/

Analysis results built on the literature: gap matrix, literature gaps, source inventories, design documents and diagrams. Files in German; many are dated drafts (counts may be outdated, see `00_project/STATUS.md`).

| File/Folder | What it is | When to open it |
|---|---|---|
| `03_analysis/gap_matrix.md` | Gap matrix (2026-10-13, phase 2): threat vs mitigation, empirical evidence, enterprise/on-prem, threat modeling, LINDDUN/GDPR, gap type. | To see where research is missing. |
| `03_analysis/literature_gaps.md` | Literature density and gaps named explicitly in surveys (phase 4, 2026-10-13); 87 new sources (IDs 79 to 165). | For the evidence behind the gaps. |
| `03_analysis/luecken_aus_volltext.md` | Gaps derived from the full-text reading notes (draft 2026-11-01); notes are AI readings, to verify before citing. | After reading notes are updated. |
| `03_analysis/research_phase2.md` | Phase 2 research (2026-10-13): corrections to the phase 1 report, nearby literature, GDPR, measurement design. | To see what changed after phase 1. |
| `03_analysis/paper_ragleak.md` | RAGLeak (arXiv 2610.25937) mapped onto the PASTA grid (2026-10-24). | When using RAGLeak. |
| `03_analysis/quellen_p2_p3.md` | Primary sources for P2 (hosted model API) and P3 (provider ecosystem), retrieved 2026-10-24, with confidence levels. | For P2/P3 claims. |
| `03_analysis/vektordb_cves.md` | Inventory of published CVEs and advisories for vector databases and ANN libraries (access 2026-12-09, web research only); feeds the milestones data via `tools/scripts/export_data.py`. | For vulnerability evidence. |
| `03_analysis/vendor_relevanz.md` | Relevance of `tools/vendor/` for the thesis (2026-11-01). | To decide which vendor material to use. |
| `03_analysis/research_sources_2026-12-17.md` | LLM reading (unverified) of three owner-supplied sources: ProjectDiscovery CVE-curve blog, ATs-RAG (ACM TIST, DOI 10.1145/3862903), sagescholar prompt-injection review. Metadata, key numbers with location, quality. | Before citing statistics or these sources. |
| `03_analysis/design/` | Lab architecture, red-team hypotheses, attack pattern, secure blueprint, see `03_analysis/design/README.md`. | Before building the lab. |
| `03_analysis/diagrams/` | PlantUML diagrams and the lecturer's blueprint diagrams (PDF, MIT license), see `03_analysis/diagrams/README.md`. | For figures. |
| `03_analysis/tool_repos_2026-12-17.md` | LLM reading (unverified) of three GitHub repos: RedTeam-Tools, ArtexPot, sapper-v2. Metadata, summary, thesis relevance, risks, recommendation. | Before listing these under Literature > GitHub & tools. |
| `03_analysis/tool_repos_2026-12-17.json` | Same data as JSON (one object per repo, `verified_by_author: false`). | For scripted use in the literature list. |
