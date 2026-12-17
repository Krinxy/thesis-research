# Progress audit 2026-12-17

Audit by LLM agent, 2026-12-17, to be checked by the author

Read-only audit of `thesis-research` and `red-protocol`. Every number below comes from a file; the file path is given in the same row or in `05_milestones/data/progress.js` (machine-readable twin of this report, same numbers). Judgements (status of a work package, material readiness, strand stage scores) are mine and are labelled. Nothing was changed except this file, `progress.js` and one README line.

How I measured: I extracted `PH`, `MS`, `CH`, `OPEN`, `AREAS` from `05_milestones/wwwroot/index.html` with node (read only; 9 milestones including MV, 88 work packages), then checked each work package against the files on disk. I did not trust `REORG_STATUS_2026-12-17.md`, `STATUS.md` or the READMEs unless a file backed the claim.

## Status rules (used for every work package)

- done: the app's own 'done' criterion is met by a file.
- partial: an artifact exists and covers at least about 10 percent of the criterion, but the criterion is not met.
- open: only a stub, a draft, a pending owner decision, or less than about 10 percent exists.
- not started: no artifact at all.
- Milestone percent = (done + 0.5 x partial) / number of work packages. Open and not started count 0. This is generous for weak partials (for example the screening rows); read the evidence column.
- The app itself shows no progress: `.milestones/state.json` has 0 of 88 work packages ticked.

## 1. Answer in short

**Overall position.** Foundation work is far ahead of delivery. Literature, CVE inventory and a manual attack lab with 15 findings exist. Nothing exists on the AI strand, the post-mitigation phase, the comparison, or the thesis text. Milestones M1-M8 average 23 percent by my formula (work-package weighted: 23 percent). Pages written: 0 of 50.

| Milestone | Phase | Percent (formula) | done / partial / open / not started |
|---|---|---|---|
| M1 Literature search and screening (PRISMA) | D1 Discover | 23 | 0 / 5 / 4 / 2 |
| M2 Evidence: CVEs and practice | D1 Discover | 33 | 0 / 6 / 2 / 1 |
| M3 Define problem and hypothesis | D2 Define | 28 | 1 / 3 / 3 / 2 |
| MV Later: reference architecture with MCP | D3 Develop | 25 | 0 / 1 / 1 / 0 |
| M4 Design the method (PASTA) | D3 Develop | 39 | 1 / 9 / 4 / 0 |
| M5 Experiments (strand A AI, strand B manual) | D3 Develop | 25 | 0 / 7 / 4 / 3 |
| M6 Mitigation and evaluation | D4 Deliver | 14 | 1 / 1 / 3 / 6 |
| M7 Thesis text (IEEE style) | D4 Deliver | 5 | 0 / 1 / 2 / 8 |
| M8 Revise and submit | D4 Deliver | 14 | 1 / 0 / 1 / 5 |

**Manual strand (ESTIMATE 47 percent).** Pre phase is largely done on paper: 16 harness modules, 15 finding files (14 confirmed live, FIND-011 likely confounded), 6 false-positive review documents, 15 mitigation files. Post phase is at zero: 0 patches applied, 0 re-tests. The raw run logs behind the findings are not on this machine (17 run folders referenced, 0 present).

**AI strand (ESTIMATE 9 percent).** 0 findings, 0 stored runs, 0 post. One documented ARTEX attempt: with qwen2.5 3B and 7B on local CPU the planner never dispatched a worker and 0 requests reached the target (resourcing negative result). The defined path human -> MCP -> ARTEX has no MCP piece anywhere in the files.

**Pages (ESTIMATE).** Target 50, written 0. Source material is about 35 percent ready (budget-weighted), so about 32.45 of 50 page-equivalents have no usable source yet. Chapter 5 can today only hold the pre-mitigation half.

**Top 5 risks** (full list in section 6):
1. Strand AI is empty and the defined MCP path was never built. Verdict: blocks: research question RQ2 (AI vs manual), M5 strand A, M6 comparison A8, Ch5.4.
2. Post phase not started and currently not runnable here. Verdict: blocks: M6, Ch5.3 before/after, the supervisor's 'empirically validated hardened variant'.
3. Raw run evidence is missing, so no finding number can be re-checked. Verdict: blocks: citing numbers and repeatability claims (Ch4.5, Ch5); does not block redoing the runs.
4. The 'manual' label may not match who actually produced the findings. Verdict: blocks: the manual-versus-AI comparison until the author clarifies; I did not reclassify anything.
5. Thesis text is 0 of 50 pages and no submission date exists in any file. Verdict: blocks: M7 and M8, and everything that depends on a schedule.

## 2. Milestones and work packages

Paths in the evidence column are repo-prefixed. Where the app still points to a pre-reorg path, I used the current path as evidence and named the dead path in the note (14 dead paths in total, see risk 9).

### M1 Literature search and screening (PRISMA) (D1 Discover), 23 percent

| # | Work package | Status | Evidence | Note |
|---|---|---|---|---|
| 1 | Define research question and search blocks | partial | `thesis-research/01_literature/search/search_protocol.md` | Three blocks and strings A-F exist, dated 2026-10-13, file says 'partly outdated'. Time window is only a proposal. RQ1-RQ4 are named but not defined in the file; RQ drafts exist only inside the app (index.html TH_SUB_DRAFT). |
| 2 | Build and test a search string per database | partial | `thesis-research/01_literature/search/search_protocol.md`; `thesis-research/tools/scripts/pilot_search.py` | arXiv only (1 of 6 databases). Best union D+E+F: recall 33/43 = 77 percent against a reference set that was itself found by similar searches (file says: circular). IEEE, ACM, Springer, Semantic Scholar, Google Scholar not run. |
| 3 | Grey-literature method and OWASP sources | partial | `thesis-research/03_analysis/quellen_p2_p3.md`; `thesis-research/01_literature/data/dryrun_p2p3.csv`; `thesis-research/01_literature/screening/screening_kriterien.md` | 13 vendor primary sources with access date exist. Selection rules for grey literature are still listed as open in screening_kriterien.md ('Offen (Autor)'). Multivocal-review method not checked. |
| 4 | Run the search and log it | partial | `thesis-research/01_literature/search/suchlog_pasta_llm.md`; `thesis-research/01_literature/search/suchlog_reverse_engineering.md`; `thesis-research/01_literature/search/suchlog_threatmodeling_ext.md` | Three search logs (arXiv API, Crossref, OpenAlex; Semantic Scholar gave HTTP 429 per 00_project/issues/map.md). No cache/ folder on disk, so raw exports are absent and the log numbers cannot be recounted here. |
| 5 | Move hits into Zotero | partial | `thesis-research/tools/scripts/zotero_push.py`; `thesis-research/01_literature/data/dryrun_p2p3.csv`; `thesis-research/01_literature/data/zotero_library.json`; `thesis-research/01_literature/verify.md` | STATUS.md says 518 items after the 13 vendor sources; the export zotero_library.json holds 482; the screening corpus holds 556 rows. 83 PASTA-round items were not pushed (sync pending). verify.md has 30 entries 'no metadata source'. Numbers disagree, see risks. |
| 6 | Freeze screening criteria | open | `thesis-research/01_literature/screening/screening_kriterien.md` | File is titled 'Entwurf, vom Autor zu bestaetigen', has no version or date, and its 'Offen (Autor)' list (time window, languages, grey literature, minimum reading depth) is unresolved. The AI screening already ran against this draft. |
| 7 | Own title/abstract screening | open | `thesis-research/01_literature/paper_ratings.xlsx`; `thesis-research/05_milestones/data/papers.js` | 23 of 556 rows have an own verdict (20 include, 3 unsicher), ids 1-23 only = 4.1 percent. The star field of 2 rows holds Excel dates (e.g. '2026-05-05'), i.e. corrupted values. |
| 8 | Compare own verdicts with AI screening | open | `thesis-research/05_milestones/data/papers.js`; `thesis-research/tools/legacy-app/dashboard.html` | Only the same 23 rows are comparable; 23 of 23 decisions are identical. That is not a kappa and n is tiny (first seed papers). No deviation list, no agreement figure for the method chapter. |
| 9 | Full-text eligibility check | open | `thesis-research/01_literature/reading-notes/`; `thesis-research/01_literature/pdfs/` | 36 reading notes for 429 include+unsicher rows = 8.4 percent; all notes are AI readings, unverified (STATUS.md). Only 3 PDFs are in the repo. Of 192 include rows with 4-5 AI stars, 162 are abstract-only. |
| 10 | Collect PRISMA numbers | not started | (none found) | No PRISMA table found: grep for 'PRISMA' in 02_method, 01_literature, 03_analysis (md) returns no table. Needs the screening and search steps above first. |
| 11 | PRISMA flow diagram (A2) | not started | (none found) | No A2 file and no script. The app points at red-protocol/writing/plots.py, which does not exist (dead path). |

### M2 Evidence: CVEs and practice (D1 Discover), 33 percent

| # | Work package | Status | Evidence | Note |
|---|---|---|---|---|
| 1 | CVE inventory with spot checks at the original | partial | `thesis-research/03_analysis/vektordb_cves.md`; `thesis-research/05_milestones/data/cves.js` | 71 rows (7 memory-safety, 3 borderline, 35 other core-product, 26 integration layer). Only the memory-safety rows were cross-checked against a second source; pages were read through a summarising fetch tool (file section 0). Access date 2026-12-09. |
| 2 | Add missing products (Elasticsearch/OpenSearch k-NN, Milvus, Weaviate) | partial | `thesis-research/03_analysis/vektordb_cves.md`; `thesis-research/00_project/richtung.md` | Milvus (14 entries) and Weaviate (5) are in. Elasticsearch/OpenSearch is listed as not covered in the file's own limits (section 6, point 6). |
| 3 | Check CWE class per entry against NVD/GHSA | partial | `thesis-research/03_analysis/vektordb_cves.md` | Done for the 7 memory-safety rows; other rows rely on the single cited source. One known mismatch is documented (Qdrant CVE-2023-38975 carries CWE-120 but is a denial of service). |
| 4 | Evaluation: memory-safety share per year with n (A5) | partial | `thesis-research/03_analysis/vektordb_cves.md` | Section 6 gives class counts (7 of 44 = 16 percent; 7 of 30 CVEs = 23 percent) and the year split of the 7 (2023:1, 2025:1, 2026:5), but no per-year share with n and no chart A5. |
| 5 | Cited AI-versus-manual studies: check numbers at the original | partial | `thesis-research/02_method/pentest_manuell_vs_ki.md`; `thesis-research/00_project/diary/2026-12-09.md` | 6 of 6 spot checks confirmed (diary 2026-12-09). The note cites 39 sources; 6 were checked. |
| 6 | Partner sources made citable | partial | `thesis-research/00_project/richtung.md` | Table of the partner's paper, poster and bachelor thesis exists; paper and poster were read via text extraction only, sections 6.3 and 7 in the original. |
| 7 | Read include papers with 4-5 stars in full text | open | `thesis-research/01_literature/reading-notes/`; `thesis-research/05_milestones/data/papers.js` | 192 include rows have 4-5 AI stars; 30 were read in full text, 162 are abstract-only. STATUS.md itself says the rest are probably rated too high. |
| 8 | Check gaps L1-L17 with a negative search | open | `thesis-research/03_analysis/luecken_aus_volltext.md`; `thesis-research/01_literature/search/negative_search_method.md` | File states: checked only against the 36 notes, no negative search done. |
| 9 | Write the one-page evidence summary | not started | (none found) | No such page exists. vektordb_cves.md section 6 is raw material only. |

### M3 Define problem and hypothesis (D2 Define), 28 percent

| # | Work package | Status | Evidence | Note |
|---|---|---|---|---|
| 1 | Build the gap matrix | partial | `thesis-research/03_analysis/gap_matrix.md` | 26 lines, dated 2026-10-13 ('partly outdated'). Built on the then 296-source corpus (consistent_attack_pattern.md); the corpus is now 556 rows. |
| 2 | Evidence and counter-evidence per gap | partial | `thesis-research/03_analysis/literature_gaps.md`; `thesis-research/03_analysis/luecken_aus_volltext.md` | Gap candidates L1-L17 exist, marked 'checked only against 36 notes, no negative search'. |
| 3 | owasp:/stride: assignment (author) | not started | `thesis-research/00_project/STATUS.md` | STATUS.md 2026-10-24: stride:, owasp:, prof: tags intentionally empty, to be set by the author. |
| 4 | Weaken the hypothesis and add a test criterion | partial | `thesis-research/00_project/richtung.md`; `thesis-research/03_analysis/vektordb_cves.md` | The inventory concludes the strong hypothesis is not supported (7 of 44). richtung.md still lists it as 'to check'. No explicit test criterion written. |
| 5 | Research question in one sentence plus sub-questions | open | `thesis-research/05_milestones/wwwroot/index.html`; `thesis-research/00_project/richtung.md` | Only a draft in the app (TH_RQ_DRAFT, TH_SUB_DRAFT: RQ1-RQ3). richtung.md says the question stays open on purpose. |
| 6 | Decide profiles P1-P3 (or P1 only) | open | `thesis-research/00_project/STATUS.md` | Open decision, box unticked. The lab only covers P1 (local, red-protocol/README.md). |
| 7 | Fix scope and non-goals | done | `red-protocol/README.md`; `red-protocol/CLAUDE.md` | Scope section (local docker-compose only, allowed ports, no third parties, no real secrets) and Security rules exist. |
| 8 | Contribution in 2-3 points | open | `red-protocol/method/decisions.md` | decisions.md lists 3 candidate niche statements marked 'your call to lock in'; none chosen. |
| 9 | Draft abstract points 1-3 | not started | (none found) | No abstract text exists. |

### MV Later: reference architecture with MCP (D3 Develop), 25 percent

| # | Work package | Status | Evidence | Note |
|---|---|---|---|---|
| 1 | Clarify state of the reference architecture (Enterprise_RAG_Blueprint) | partial | `red-protocol/method/target/setup.md`; `red-protocol/attack/profiles/targetconfig.py` | Setup documented and used on 2026-11-22. The Blueprint repo is not at ../Enterprise_RAG_Blueprint on this machine; no pinned commit hash is written down (setup.md only says how to read it). App path red-protocol/target/setup.md is dead. |
| 2 | Add MCP and agentic part to the architecture | open | `thesis-research/03_analysis/diagrams/dfd_referenzarchitektur.puml`; `thesis-research/03_analysis/design/architecture_sketch.md` | MCP only appears as 'planned' in the DFD. architecture_sketch.md designs a different lab (pgvector, Keycloak, OPA, MCP server), never built. red-protocol/attack has no MCP code (grep). |

### M4 Design the method (PASTA) (D3 Develop), 39 percent

| # | Work package | Status | Evidence | Note |
|---|---|---|---|---|
| 1 | Stage 1 Objectives | partial | `thesis-research/02_method/framework/pasta_vorgehen.md`; `red-protocol/method/pasta/01_02_define_objectives_and_technical_scope/def.md` | Per-profile draft in pasta_vorgehen.md section 6 (2026-10-24, 'proposal for discussion'); 17-line stage file in red-protocol. |
| 2 | Stage 2 Technical scope | partial | `thesis-research/02_method/framework/pasta_vorgehen.md`; `red-protocol/method/target/setup.md` | Same draft; target setup documented. App path red-protocol/target/setup.md is dead. |
| 3 | Stage 3 Decomposition | partial | `thesis-research/03_analysis/design/architecture_sketch.md`; `red-protocol/method/pasta/03_04_application_decomposition_and_threat_analysis/def.md`; `red-protocol/method/target/code-findings.md` | Trust boundaries TB1-TB6 sketched for the designed lab; code-level target reading (36 lines) for the real lab. The two describe different systems. |
| 4 | Stage 3 DFD with trust boundaries (A3) | partial | `thesis-research/03_analysis/diagrams/dfd_referenzarchitektur.puml` | 27-line PlantUML source matching the Blueprint (Chroma, MCP marked planned). No rendered figure file found. |
| 5 | Stage 4 STRIDE/LINDDUN threat catalogue | open | `thesis-research/02_method/framework/eingrenzung_stride.md` | Draft only. Grep for threat IDs 'T-0xx' finds no catalogue in either repo. |
| 6 | Stage 4 choose STRIDE level, threats per component | open | `thesis-research/00_project/STATUS.md` | Open decision (suggestion: level 4) still unticked. |
| 7 | Stage 5 map threats to CWE/CVE | partial | `red-protocol/method/pasta/05_vulnerability_analysis/owasp.md`; `thesis-research/03_analysis/vektordb_cves.md` | 30-line table with pre-test CWE/CVSS estimates for the harness modules; CVE inventory exists. No threat-to-CWE table covering a threat catalogue (none exists). |
| 8 | Stage 6 attack tree per main goal (A7) | partial | `red-protocol/method/pasta/06_attack_modeling/registry.md`; `thesis-research/03_analysis/design/consistent_attack_pattern.md` | 10 attack-category definitions (about 580 lines in method/pasta/06_attack_modeling) and a negative-search note; no attack-tree figure. |
| 9 | Stage 6 order payload library by IDs | done | `red-protocol/method/pasta/06_attack_modeling/registry.md`; `red-protocol/README.md`; `red-protocol/attack/modules/` | ID scheme in README, registry.md, 16 modules. |
| 10 | Stage 7 choose risk scale | open | `red-protocol/method/pasta/07_risk_impact_analysis/def.md`; `thesis-research/00_project/STATUS.md` | OWASP Risk Rating versus CVSS still an open decision; findings use informal severity words. |
| 11 | Fix hypotheses before the runs | partial | `thesis-research/03_analysis/design/redteam_hypotheses.md`; `red-protocol/method/target/code-findings.md` | H1-H6 (MCP-centred, dated 2026-10-13) exist but none of the 15 findings maps to them. The executed runs follow code findings from reading the Blueprint source. |
| 12 | Scope document: allowlist, test window, stop rule | partial | `red-protocol/README.md`; `red-protocol/CLAUDE.md` | Allowlist (ports, compose network) exists. No test window or stop rule found (grep abort/stop rule/test window). |
| 13 | Fix metrics (findings per hour, true/false positives, time to find) | partial | `thesis-research/02_method/pentest_manuell_vs_ki.md` | Metric table is a proposal in a research note (section 'Messgroessen'); ground-truth idea needs a third party to seed vulnerabilities. |
| 14 | Written comparison design A versus B | open | `thesis-research/02_method/pentest_manuell_vs_ki.md` | Same target, time and lab state are not fixed anywhere; with 0 AI runs the design was never exercised. |

### M5 Experiments (strand A AI, strand B manual) (D3 Develop), 25 percent

| # | Work package | Status | Evidence | Note |
|---|---|---|---|---|
| 1 | Choose and justify the gap to realise | partial | `red-protocol/method/target/code-findings.md`; `thesis-research/03_analysis/design/redteam_hypotheses.md` | Executed set follows code findings of the Blueprint; recommended main strand H3 (ingestion -> injection -> tool -> cross-tenant) was not executed. FIND-004 (cross-role leak) is the closest to the supervisor's cross-tenant example. |
| 2 | Start lab, record target versions | partial | `red-protocol/method/target/setup.md` | Compose ports and local Ollama model (qwen2.5:3b-instruct) documented; no commit hash or pgvector/Chroma version table. Blueprint repo not on this machine. App path red-protocol/target/setup.md is dead. |
| 3 | Baseline snapshot of the lab | open | `red-protocol/method/target/setup.md` | Only a volume-reset recipe exists (docker volume rm rag_vectordb); no snapshot. |
| 4 | Strand A: freeze tool, model and prompt | open | `red-protocol/attack/ai/ARTEX_INTEGRATION.md` | ARTEX setup notes exist. No frozen profile, and the owner's definition (human -> MCP -> ARTEX) has no MCP piece: no MCP code in red-protocol/attack. |
| 5 | Strand A: runs per hypothesis with run ID | open | `red-protocol/attack/ai/ARTEX_INTEGRATION.md`; `thesis-research/04_writing/drafts/full_attack_atlas.tex` | 1 documented ARTEX attempt (2 model sizes): 0 worker intents dispatched, 0 requests reached the target. Reported as a resourcing negative result. 0 run folders in attack/ai/pre/runs. |
| 6 | Strand A: count findings and false alarms | not started | `red-protocol/attack/ai/README.md` | 0 findings are 'Found by: ai' (findings-index.md). |
| 7 | Strand B: code review of critical paths, lab notebook | partial | `red-protocol/method/target/code-findings.md`; `red-protocol/method/templates/experiment.template.md` | Code review notes exist; the lab-notebook template exists (new), no filled notebook found. |
| 8 | Strand B: fuzzing harness for parser and index inputs | not started | (none found) | No fuzzing code in red-protocol (grep fuzz/asan in attack and method finds nothing). |
| 9 | Strand B: ASan/UBSan build and runs | not started | (none found) | None found. The harness only talks HTTP to the Blueprint (Python). |
| 10 | Strand B: manual tests per attack-tree leaf | partial | `red-protocol/attack/modules/`; `red-protocol/attack/findings/findings-index.md` | 16 modules, 15 findings, 17 run folders referenced. method/target/code-findings.md lists 6 open code findings never attacked (RE-002, GB-001, GB-002, SC-001, MISC-001, MISC-002; method/qwen-todo.md). |
| 11 | Verify hits: reproduce, second run | partial | `red-protocol/attack/findings/fp-check/`; `red-protocol/attack/findings/fp-check/devils-advocate-13.md` | 6 verification documents (5 findings: 004, 005, 006, 009, 014, plus a devil's-advocate pass over 13). FIND-009 has 2 runs. 15 findings, 0 raw logs on disk to re-read. |
| 12 | Create FIND-xxx with severity on the chosen scale | partial | `red-protocol/attack/findings/findings-index.md` | 15 finding files with severity, layer, found-by. Severity scale not chosen (decision open); layers marked 'proposed, to verify' (FIND-007, 011, 013 open). |
| 13 | Iteration: new hypotheses from each result | partial | `red-protocol/method/qwen-todo.md`; `red-protocol/attack/findings/FIND-011.md` | Examples exist (RP-002 -> RP-003, FIND-011 sweep, ASI-001 recheck) but no hypothesis log. |
| 14 | Secure raw data (logs, hashes, versions) | open | `red-protocol/evaluation/experiment_data.json`; `red-protocol/.gitignore` | Run logs are gitignored and absent: 17 run folders are referenced, 0 exist on this machine, in the 2026-12-17 backup, or in git. experiment_data.json says every value is 'verified: false'. |

### M6 Mitigation and evaluation (D4 Deliver), 14 percent

| # | Work package | Status | Evidence | Note |
|---|---|---|---|---|
| 1 | Name the cause (CWE) per finding | partial | `red-protocol/mitigation/`; `red-protocol/attack/findings/` | All 15 mitigation files have a root-cause section (file:line); CWE appears in 12 of the 15 mitigation files and in 2 of 15 finding files. |
| 2 | List mitigation options per finding | done | `red-protocol/mitigation/README.md` | 15 of 15 mitigation files with fix options in a fixed section order. |
| 3 | Apply the chosen mitigation | not started | `red-protocol/mitigation/README.md` | 0 patches applied: all 15 files say 'Patch: not applied'. Chosen fix is 'open' in 7 files (FIND-001, 002, 003, 007, 009, 011, 014); FIND-004 says 'option 1 or option 2' (ambiguous); the other 7 are derived from the finding text, not ranked by the owner. |
| 4 | Document the hardened architecture variant | not started | (none found) | None found. |
| 5 | Re-test with the same payload, before/after | not started | `red-protocol/attack/manual/post/README.md`; `red-protocol/attack/ai/post/README.md` | 0 re-test files; both post READMEs say 'No post run exists yet'. Planned: FIND-004, 005, 006, 009, 014. |
| 6 | Residual risk per finding (stage 7) | open | `red-protocol/mitigation/README.md` | A 'Residual risk' section exists in each file but many read 'to check'; no scale to rate against. |
| 7 | Evaluation A versus B: numbers, limits, n=1 (A8) | not started | `red-protocol/evaluation/figures/fig2_severity_manual_vs_ai.png` | fig2 shows an empty AI group (0 findings by ai). |
| 8 | Mitigation overview: finding, measure, re-test (A10) | open | `red-protocol/mitigation/README.md`; `red-protocol/evaluation/figures/fig3_pre_vs_post_status.png` | Index table and fig3 exist, but every re-test cell is hatched 'not re-tested'. |
| 9 | Risk matrix (A9) | not started | (none found) | No impact-times-likelihood figure. fig1 is layer by severity, not a risk matrix. |
| 10 | Answer to the research question in three sentences | not started | (none found) | Research question not fixed (M3). |
| 11 | Optional: derive a blueprint | open | `thesis-research/03_analysis/design/secure_blueprint.md` | 127-line design note dated 2026-10-13, before any result; optional per the app. |

### M7 Thesis text (IEEE style) (D4 Deliver), 5 percent

| # | Work package | Status | Evidence | Note |
|---|---|---|---|---|
| 1 | Outline scaffold and IEEE citation style | partial | `thesis-research/05_milestones/wwwroot/index.html`; `thesis-research/04_writing/aufbau_checkliste.md` | Outline CH in the app (Abstract + 6 chapters); checklist has all 8 rows unticked. IEEE decided; LaTeX template not set up (index.html OPEN list). References: only 13 BibTeX entries in 04_writing/drafts/references.bib. |
| 2 | Chapter 2 Theoretical background | not started | `thesis-research/04_writing/README.md` | 04_writing/README.md: writing has not started. No thesis text. |
| 3 | Chapter 2.6 Related work | not started | (none found) | Depends on M1 numbers (none). |
| 4 | Chapter 3 Design | not started | (none found) | No text. |
| 5 | Chapter 4 Implementation and chapter 5 Evaluation | open | `thesis-research/04_writing/drafts/thesis_paper.tex`; `thesis-research/04_writing/drafts/full_attack_atlas.tex` | Two LaTeX drafts (11 and 12 PDF pages, about 4700 and 4400 words by my count), produced with a multi-agent paper tool and a different framing (OWASP confirmation). Per the app's own rule AI drafts are raw material only; 0 pages credited. |
| 6 | Assumptions and limits section | not started | (none found) | No text. |
| 7 | Introduction | not started | (none found) | No text. |
| 8 | Conclusion and outlook | not started | (none found) | No text. |
| 9 | Abstract | not started | (none found) | No text. |
| 10 | Figures A1-A10 final, each with source and script | open | `red-protocol/evaluation/figures/CAPTIONS.md`; `thesis-research/03_analysis/diagrams/` | Of A1-A10 none exists as a final file. Related: 2 PlantUML sources (A3, A4 precursors), 7 evaluation figures not numbered A1-A10. |
| 11 | Quality check: source per claim, number from data, every AI sentence read | not started | (none found) | Not applicable yet. |

### M8 Revise and submit (D4 Deliver), 14 percent

| # | Work package | Status | Evidence | Note |
|---|---|---|---|---|
| 1 | verify.md has no open line | open | `thesis-research/01_literature/verify.md` | 335 entries; 30 'no metadata source', 10 title mismatches. |
| 2 | Check bibliography against Zotero | not started | (none found) | No bibliography yet. |
| 3 | check_links.py with no errors | done | `thesis-research/tools/scripts/check_links.py` | I ran it read-only on 2026-12-17: 0 broken references. Must be re-run at submission. |
| 4 | Spelling and layout | not started | (none found) | External step. |
| 5 | Proof reading by the supervisor | not started | (none found) | External step. |
| 6 | Incorporate corrections | not started | (none found) | External step. |
| 7 | Submission | not started | (none found) | No submission date found in any file. |

## 3. Strands: manual and ai, pre and post

Definitions as given by the owner and written in `red-protocol/CLAUDE.md`: manual = we look at the system ourselves with pentest tools and the Python harness; ai = human -> MCP -> ARTEX, an AI agent checks the system on its own and the attack is logged.

| Count | manual pre | manual post | ai pre | ai post |
|---|---|---|---|---|
| Attack runs/logs on disk | 0 (17 run folders referenced) | 0 | 0 | 0 |
| Documented attempts | harness runs 2026-11-22/23 (per findings) | none | 1 ARTEX attempt, 2 model sizes, 0 requests to target | none |
| Experiment records (filled lab notebook) | 0 found (template only) | 0 | 0 | 0 |
| Findings found by | 15 (14 confirmed live, 1 likely confounded) | not applicable | 0 | not applicable |
| Findings by severity (low-medium counted as low) | critical 5, high 4, medium 4, low 2 | | | |
| Verification documents | 6 (5 findings + devil's advocate) | | 0 | |
| Mitigation files | | 15 (shared numbering) | | 0 (nothing found by ai) |
| Mitigation with chosen fix | | 8 set (derived from finding text), 7 open, FIND-004 ambiguous | | 0 |
| Mitigations applied | | 0 | | 0 |
| Re-tests done | | 0 (planned: FIND-004, 005, 006, 009, 014) | | 0 |

Why ai is 0: `red-protocol/attack/ai/README.md` says no AI-mode run is stored and no finding is 'Found by: ai'. `attack/ai/ARTEX_INTEGRATION.md` and the atlas draft say the single run stalled for hardware reasons (3B model: 23 minutes without dispatching a worker; 7B model: over 20 minutes, then a low-memory kill event). `--mode ai` in `attack/main.py` only selects a folder; it does not start an agent. ARTEX (`C:\Users\domin\Documents\ARTEX`) and the target (`../Enterprise_RAG_Blueprint`) are not present on this machine.

Stage scores (ESTIMATE, mean of 8 equal-weight stages, 0..1, my judgement from the evidence in the notes):

| Stage | manual | ai | Basis |
|---|---|---|---|
| 1 design and hypotheses | 0.6 | 0.3 | manual: 10 PASTA attack-category definitions and code-findings.md exist, but pre-registered hypotheses H1-H6 are not what was run. ai: only the definition plus ARTEX_INTEGRATION.md; no goals, no hypotheses, no MCP piece. |
| 2 tooling and lab | 0.8 | 0.4 | manual: 16 modules + harness + target setup (Blueprint repo not on this machine). ai: ARTEX built and two integration gotchas solved, but planner never dispatched work; ARTEX repo (C:\Users\domin\Documents\ARTEX) not found here; no MCP. |
| 3 pre runs executed | 0.6 | 0.0 | manual: 17 run folders referenced, 0 exist on disk (claimed but not verifiable, so credited 0.6). ai: 1 attempt, 0 requests reached the target, 0 valid runs. |
| 4 findings recorded | 0.9 | 0.0 | manual: 15 files, 14 confirmed live, 1 likely confounded (FIND-011). ai: 0. |
| 5 false-positive verification | 0.35 | 0.0 | manual: 6 verification documents covering 5 of 15 findings plus a devil's-advocate pass. ai: nothing to verify. |
| 6 mitigation chosen and applied | 0.27 | 0.0 | manual: 15 files, chosen fix set in 8 (derived from finding text), 7 open, 0 applied (credit = 0.5 x 8/15). ai: no ai finding, so nothing to mitigate. |
| 7 post re-test | 0.0 | 0.0 | 0 re-test files in either strand; both post READMEs say none exists. |
| 8 evaluation | 0.25 | 0.0 | manual: 3 live pre/post figures (post part empty) + 4 figures with typed-in unverified values. ai: fig2 AI group is empty; A8 comparison impossible. |
| mean | 47 percent | 9 percent | |

## 4. Writing estimate for about 50 pages (ESTIMATE)

Assumption: ESTIMATE. 50 pages = body chapters Abstract + 1..6 of the app outline (index.html CH), A4, IEEE-style with figures and tables, excluding title page, table of contents, bibliography and appendix. Budget split is my assumption: Ch2 13 (heaviest, related work of 15+ pages gets its own section per the KIT guidance in 04_writing/aufbau_checkliste.md), Ch3 9, Ch5 13, Ch4 8, Ch1 4, Ch6 2.5, Abstract 0.5. writtenPages is 0 everywhere: 04_writing/README.md says writing has not started; the two LaTeX drafts (11 + 12 PDF pages, AI-produced, other framing) are raw material per the app's own rule and are not credited as pages. materialPercent per chapter = budget-weighted share of its sub-parts for which a source file exists (verified or not); sub-part percentages are my judgement from the evidence list.

| Chapter | Budget pages | Written pages | Material readiness | Material pages |
|---|---|---|---|---|
| Abstract | 0.5 | 0 | 0 percent | 0.0 |
| 1 Introduction | 4.0 | 0 | 24 percent | 0.98 |
| 2 Theoretical background | 13.0 | 0 | 46 percent | 6.03 |
| 3 Requirements analysis and design | 9.0 | 0 | 44 percent | 3.92 |
| 4 Implementation | 8.0 | 0 | 42 percent | 3.38 |
| 5 Evaluation | 13.0 | 0 | 25 percent | 3.25 |
| 6 Conclusion and outlook | 2.5 | 0 | 0 percent | 0.0 |
| Total | 50.0 | 0 | 35 percent | 17.55 |

Sub-part budgets behind the percentages (all percentages are my judgement from the evidence list; they count material that exists as a file, verified or not):

- Abstract: whole abstract: 0.5 p at 0 percent. Evidence: `thesis-research/05_milestones/wwwroot/index.html`. Needs results; none of the result chapters exists.
- 1 Introduction: 1.1 motivation: 1.5 p at 45 percent; 1.2 objective, research question, contribution: 1.5 p at 20 percent; 1.3 structure: 1.0 p at 0 percent. Evidence: `thesis-research/00_project/richtung.md`, `thesis-research/03_analysis/vektordb_cves.md`, `red-protocol/method/decisions.md`, `thesis-research/03_analysis/research_sources_2026-12-17.md`. Motivation figures exist (CVE inventory, owner-supplied sources unverified). Research question only a draft in the app; contribution candidates not locked.
- 2 Theoretical background: 2.1 RAG and vector databases: 2.0 p at 50 percent; 2.2 MCP and agents: 1.5 p at 45 percent; 2.3 vulnerabilities and CVEs: 2.0 p at 70 percent; 2.4 threat modeling PASTA/STRIDE/LINDDUN: 2.0 p at 50 percent; 2.5 penetration testing manual and AI: 1.5 p at 50 percent; 2.6 related work / PRISMA: 4.0 p at 30 percent. Evidence: `thesis-research/01_literature/reading-notes/`, `thesis-research/05_milestones/data/papers.js`, `thesis-research/03_analysis/vektordb_cves.md`, `thesis-research/02_method/framework/pasta_vorgehen.md`, `thesis-research/02_method/pentest_manuell_vs_ki.md`, `thesis-research/03_analysis/gap_matrix.md`. Weighted heaviest (KIT guidance: related work of about 15 pages or more gets its own section; checklist in 04_writing/aufbau_checkliste.md). Most material is AI reading, unverified; PRISMA numbers missing.
- 3 Requirements analysis and design: 3.1 use case and target system: 1.0 p at 60 percent; 3.2 requirements (supervisor input): 1.0 p at 50 percent; 3.3 data basis (corpus, CVE inventory): 1.5 p at 60 percent; 3.4 reference architecture with MCP, DFD, trust boundaries: 2.5 p at 35 percent; 3.5 approach: Double Diamond, PASTA, metrics: 3.0 p at 35 percent. Evidence: `red-protocol/method/target/setup.md`, `thesis-research/00_project/richtung.md`, `thesis-research/03_analysis/diagrams/dfd_referenzarchitektur.puml`, `thesis-research/02_method/framework/pasta_vorgehen.md`, `thesis-research/02_method/pentest_manuell_vs_ki.md`, `red-protocol/method/pasta/`. PASTA stage drafts and DFD source exist; STRIDE catalogue, risk scale and MCP architecture missing; architecture_sketch.md describes a lab that was not built.
- 4 Implementation: 4.1 lab setup: 1.5 p at 70 percent; 4.2 strand A AI pentest: 2.0 p at 10 percent; 4.3 strand B manual pentest: 2.5 p at 75 percent; 4.4 implement mitigations: 1.5 p at 10 percent; 4.5 repeatability (run IDs, logs): 0.5 p at 20 percent. Evidence: `red-protocol/method/target/setup.md`, `red-protocol/attack/modules/`, `red-protocol/attack/ai/ARTEX_INTEGRATION.md`, `red-protocol/mitigation/README.md`, `thesis-research/04_writing/drafts/full_attack_atlas.tex`. Manual strand well documented but raw logs are missing; AI strand = one failed setup attempt; mitigations are proposals only.
- 5 Evaluation: 5.1 criteria and metrics: 1.5 p at 40 percent; 5.2 test setup: 1.5 p at 50 percent; 5.3 results per finding, before/after: 4.0 p at 25 percent; 5.4 comparison A versus B: 3.0 p at 0 percent; 5.5 error analysis: 1.5 p at 30 percent; assumptions and limits: 1.5 p at 30 percent. Evidence: `red-protocol/attack/findings/findings-index.md`, `red-protocol/evaluation/findings_export.json`, `red-protocol/evaluation/figures/`, `red-protocol/attack/findings/fp-check/`, `red-protocol/evaluation/experiment_data.json`. Pre-mitigation material only (15 findings, 3 live figures). Post phase and AI comparison have 0 data; typed-in experiment values are flagged unverified.
- 6 Conclusion and outlook: 6.1 conclusion: 1.5 p at 0 percent; 6.2 outlook: 1.0 p at 0 percent. Evidence: none. Depends on results that do not exist yet.

Formula (ESTIMATE): materialGapPages = sum over chapters of budgetPages_i x (1 - materialPercent_i/100). Remaining writing effort in days = materialGapPages / pagesPerDay_material + materialReadyPages / pagesPerDay_rewrite, where both rates are the owner's own parameters (no rate is recorded in any file). Empirical work (strand A, applying and re-testing mitigations) is not page-based and comes on top.

- Pages remaining: 50 (written 0).
- Material gap: 32.45 page-equivalents with no source yet; 17.55 page-equivalents that can be rewritten from existing material (and that material is mostly AI reading, unverified, so every claim needs a source check).
- Illustration only (rates are placeholders, no rate exists in any file): 0.5 p/day from scratch and 1.0 p/day rewrite gives 82.5 days; 1.0 p/day from scratch and 2.0 p/day rewrite gives 41.2 days; 1.5 p/day from scratch and 3.0 p/day rewrite gives 27.5 days.
- Chapters 4 and 5 can only be written to budget if strand A (AI) and the post phase produce data; with today's data Ch5 can only contain the pre-mitigation half. Ch2-Ch3 material is mostly AI reading and unverified.
- Not counted as written text: `04_writing/drafts/thesis_paper.tex` (11 PDF pages, about 4700 words) and `full_attack_atlas.tex` (12 PDF pages, about 4400 words). They are AI-produced material with a different framing (OWASP confirmation); the app's own rule says AI drafts are raw material only. They help Ch4/Ch5 material readiness, not the page count.

## 5. Figures and statistics

### Figures that exist

| Path | What | Chapter |
|---|---|---|
| `red-protocol/evaluation/figures/fig1_findings_by_layer.png` | Findings per layer L1-L9 stacked by severity (live from finding files; PDF twin exists) | 5 |
| `red-protocol/evaluation/figures/fig2_severity_manual_vs_ai.png` | Severity split manual vs ai (AI group empty: 0 findings by ai) | 5 |
| `red-protocol/evaluation/figures/fig3_pre_vs_post_status.png` | Pre status and post re-test per finding (all re-test cells empty); precursor of A10 | 5 |
| `red-protocol/evaluation/figures/asi001_comparison.png` | ASI-001 vs PI-001 injection success with Wilson intervals (typed values, verified=false) | 4 |
| `red-protocol/evaluation/figures/re001_disk_growth.png` | RE-001 orphaned data before/after 10 uploads (2 points, verified=false) | 4 |
| `red-protocol/evaluation/figures/rp003_comparison.png` | RP-002 vs RP-003 top-k hit rate incl. confounded large-corpus bar (verified=false) | 5 |
| `red-protocol/evaluation/figures/rp003_embedding_pca.png` | RP-003 embedding PCA with hill-climb path (precomputed data rp003_pca_data.json) | 4 |
| `red-protocol/evaluation/status_report.pdf` | Generated status report PDF (hard-coded module table, to verify per evaluation/README.md) | none |
| `thesis-research/03_analysis/diagrams/dfd_referenzarchitektur.puml` | DFD with trust boundaries TB1-TB3 (PlantUML source, no rendered file) = A3 precursor | 3 |
| `thesis-research/03_analysis/diagrams/arbeitsteilung.puml` | Division of labour human/AI (PlantUML source, no rendered file) = A4 precursor | 2 |
| `thesis-research/04_writing/drafts/figures/severity_bar.png` | Older severity bar (copy of superseded plot; 4 further older PNG copies in the same folder) | none |
| `red-protocol/evaluation/plots/severity_bar.png` | Superseded 200 dpi plots (5 PNG), kept until owner deletes (evaluation/README.md) | none |
| `thesis-research/04_writing/drafts/thesis_paper.tex` | 12 TikZ attack pipeline figures inside the draft (not exported files); the atlas draft has 9 more | 4 |
| `thesis-research/05_milestones/wwwroot/m/attacks.js` | App Attacks tab charts rendered live in the browser (not exported files); same for papers.js, cves.js, research.js | none |

### Figures the thesis still needs (A1-A10 from the app, plus gaps I found)

| Figure | Chapter | Status |
|---|---|---|
| A1 Double Diamond with phases and milestones | 1 | sketch only inside the app, no file |
| A2 PRISMA flow diagram | 2.6 | blocked: no PRISMA numbers, script path in app is dead |
| A3 DFD with trust boundaries (render + review TB list) | 3.4 | source exists, not rendered, MCP part is 'planned' |
| A4 division of labour human/AI in pentest | 2.5 | source exists (arbeitsteilung.puml), not rendered |
| A5 CVEs by CWE class and language (bars, n shown) | 2.3 | data exists (cves.js, 71 rows), chart not made |
| A6 gap matrix heatmap | 2.6 | table exists (gap_matrix.md, outdated), no heatmap |
| A7 attack tree per main goal | 3 | text definitions exist, no figure |
| 9-layer model figure (L1-L9) with findings mapped | 3 or 5 | table in red-protocol/README.md only; fig1 covers counts |
| PASTA 7-stage figure | 2.4 | image source from the author, origin to clarify (richtung.md) |
| Lab architecture / C2-C3 container map | 4.1 | only TikZ inside the draft |
| A8 findings per hour, true/false positives, AI vs manual | 5.4 | blocked: 0 AI runs, no timing data on either strand |
| A9 risk matrix (impact x likelihood) | 5.3 | blocked: risk scale undecided |
| A10 mitigation overview: finding, measure, re-test | 5.3 | table + fig3 exist but re-test column empty |
| Pre vs post effect per finding (needs post data) | 5.3 | blocked: 0 patches applied |

### Statistics that exist

| Statistic | Value | Source |
|---|---|---|
| papers in screening corpus | 556 | thesis-research/05_milestones/data/papers.js; sheets Ich and KI of thesis-research/01_literature/paper_ratings.xlsx have 556 data rows each |
| papers by AI decision (include / unsicher / exclude) | 255 / 174 / 127 | thesis-research/05_milestones/data/papers.js (STATUS.md log says 256/173/127, before one deep-read change) |
| papers with an own decision (Ich sheet) | 23 of 556 (20 include, 3 unsicher) | thesis-research/05_milestones/data/papers.js |
| AI reading depth: abstract only / full-text note / title or context only | 468 / 36 / 52 | thesis-research/05_milestones/data/papers.js |
| AI stars 1/2/3/4/5 | 98/118/134/201/5 | thesis-research/05_milestones/data/papers.js |
| papers by AI topic RAG / Threat Modeling / Agent / MCP / other | 63 / 69 / 156 / 95 / 173 | thesis-research/05_milestones/data/papers.js |
| include+unsicher rows vs full-text reading notes | 429 vs 36 (8.4 percent) | thesis-research/01_literature/reading-notes/ |
| include rows with 4-5 AI stars that are abstract-only | 162 of 192 | thesis-research/05_milestones/data/papers.js |
| PDFs stored in repo | 3 | thesis-research/01_literature/pdfs/ |
| CVE/advisory inventory rows by group (memory-safety / borderline / other core / integration layer) | 7 / 3 / 35 / 26 (total 71) | thesis-research/05_milestones/data/cves.js |
| memory-safety share of core-product entries | 7 of 44 (16 percent); 7 of 30 with CVE id (23 percent) | thesis-research/03_analysis/vektordb_cves.md section 6 |
| memory-safety entries by year | 2023: 1, 2025: 1, 2026: 5 | thesis-research/03_analysis/vektordb_cves.md section 6 |
| findings total / found by manual / found by ai | 15 / 15 / 0 | red-protocol/attack/findings/findings-index.md |
| findings by severity (low-medium counted as low, CAPTIONS.md rule) | critical 5, high 4, medium 4, low 2 | red-protocol/attack/findings/findings-index.md; rule in red-protocol/evaluation/figures/CAPTIONS.md |
| findings by layer | L2 2, L3 6, L4 5, L5 1, L6 1; L1, L7, L8, L9: 0 (all layers 'proposed, to verify') | red-protocol/attack/findings/findings-index.md |
| harness modules | 16 | red-protocol/attack/modules/ |
| run folders referenced in docs / present on disk | 17 / 0 | red-protocol/attack/findings/; red-protocol/evaluation/experiment_data.json note says runs/ is empty in this checkout; also absent from the backup tgz and from git HEAD |
| false-positive verification documents | 6 (5 findings + devil's advocate over 13) | red-protocol/attack/findings/fp-check/ |
| mitigation files / patches applied / re-tests | 15 / 0 / 0 | red-protocol/mitigation/README.md |
| mitigations with 'Chosen fix: open' | 7 (FIND-001, FIND-002, FIND-003, FIND-007, FIND-009, FIND-011, FIND-014); FIND-004 reads 'option 1 or option 2' | red-protocol/mitigation/ |
| unit tests | 11 (evaluation only: 7 findings table, 4 Wilson interval); none for attack modules or literature scripts | red-protocol/evaluation/test_findings_table.py; red-protocol/evaluation/test_wilson_interval.py |
| evaluation figures (PDF+PNG) | 7 | red-protocol/evaluation/figures/ |
| LaTeX draft PDF pages (thesis_paper / full_attack_atlas) | 11 / 12 | thesis-research/04_writing/drafts/thesis_paper.pdf; thesis-research/04_writing/drafts/full_attack_atlas.pdf |
| milestone work packages (M1-M8 + MV) | 88; done 4, partial 33, open 24, not started 27 | thesis-research/05_milestones/wwwroot/index.html (MS array); statuses are this audit's judgement |
| work packages ticked in the app | 0 of 88 | thesis-research/.milestones/state.json |
| milestone work-package paths that no longer exist | 14 | thesis-research/05_milestones/wwwroot/index.html (checked against disk) |
| uncommitted changed paths (git status --short lines) thesis-research / red-protocol | 446 / 141 | git status in both repos on 2026-12-17 |
| verify.md entries / 'no metadata source' / title mismatch | 335 / 30 / 10 | thesis-research/01_literature/verify.md |
| Zotero item count: STATUS.md claim vs library export | 518 vs 482 | thesis-research/00_project/STATUS.md; thesis-research/01_literature/data/zotero_library.json |
| BibTeX entries in drafts | 13 | thesis-research/04_writing/drafts/references.bib |

## 6. Risks and contradictions

Risks 1-5 are the top 5 by what they block. Each risk has a verdict: blocks or does not block.

1. **Strand AI is empty and the defined MCP path was never built.** Verdict: blocks: research question RQ2 (AI vs manual), M5 strand A, M6 comparison A8, Ch5.4. 0 ai findings, 0 stored ai runs, 1 documented attempt with 0 requests to the target (hardware limit with 3B/7B local models). The owner's definition is human -> MCP -> ARTEX; no file contains an MCP component for it, and the lab has no MCP either (MV open). --mode ai in the harness is only a folder switch. Evidence: `red-protocol/attack/ai/README.md`, `red-protocol/attack/ai/ARTEX_INTEGRATION.md`, `red-protocol/attack/findings/findings-index.md`, `thesis-research/04_writing/drafts/full_attack_atlas.tex`.

2. **Post phase not started and currently not runnable here.** Verdict: blocks: M6, Ch5.3 before/after, the supervisor's 'empirically validated hardened variant'. 0 of 15 mitigations applied, 0 re-test files, chosen fix open for 7 (FIND-001, 002, 003, 007, 009, 011, 014), FIND-004 ambiguous. ../Enterprise_RAG_Blueprint (target) and C:\Users\domin\Documents\ARTEX are not present on this machine, so no re-run is possible from this checkout. The disclosure path for the upstream project is still an undecided owner call. Evidence: `red-protocol/mitigation/README.md`, `red-protocol/attack/manual/post/README.md`, `red-protocol/method/decisions.md`.

3. **Raw run evidence is missing, so no finding number can be re-checked.** Verdict: blocks: citing numbers and repeatability claims (Ch4.5, Ch5); does not block redoing the runs. 17 run folders are cited by name; 0 exist in the checkout, in the 2026-12-17 backup, or in git HEAD (runs are gitignored). experiment_data.json marks every plotted value verified=false and says it was typed in from notes. Several bars are n=1 (ASI-001 0/1, RP-002 0/1). FIND-011 is likely confounded yet counted in the 15. Evidence: `red-protocol/evaluation/experiment_data.json`, `red-protocol/.gitignore`, `red-protocol/attack/findings/FIND-001.md`.

4. **The 'manual' label may not match who actually produced the findings.** Verdict: blocks: the manual-versus-AI comparison until the author clarifies; I did not reclassify anything. Owner definition: manual = we look ourselves with pentest tools and the Python harness. methodology.md ('Orchestration protocol: User -> Claude -> Qwen/subagents -> Target') and thesis_paper.tex section 1 describe an LLM-orchestrated engagement with sub-agents producing the 15 findings. Both cannot be fully true; the baseline for the comparison is at risk. To be checked by the author. Evidence: `red-protocol/method/methodology.md`, `thesis-research/04_writing/drafts/thesis_paper.tex`, `red-protocol/CLAUDE.md`.

5. **Thesis text is 0 of 50 pages and no submission date exists in any file.** Verdict: blocks: M7 and M8, and everything that depends on a schedule. writtenPages = 0 (see writing estimate). The two LaTeX drafts are explicitly 'not the thesis'. STATUS.md log ends 2026-11-01, the only diary file is 2026-12-09, the app has 0 of 88 work packages ticked. grep for deadline/Abgabe/submission date in 00_project and both READMEs finds only the partner's thesis date. Evidence: `thesis-research/04_writing/README.md`, `thesis-research/04_writing/drafts/README.md`, `thesis-research/00_project/STATUS.md`.

6. **Literature method is not yet defensible as systematic.** Verdict: blocks: PRISMA claim, Ch2.6, M1 closure. Criteria are an unfrozen draft; search ran on arXiv (plus Crossref/OpenAlex metadata) only; own screening 23 of 556; 23 of 23 agreement is not a kappa; full-text notes 36 of 429; 162 of 192 high-star includes abstract-only; 2 own star values are Excel dates. Evidence: `thesis-research/01_literature/screening/screening_kriterien.md`, `thesis-research/01_literature/search/search_protocol.md`, `thesis-research/05_milestones/data/papers.js`.

7. **Design documents and executed lab describe different systems.** Verdict: blocks: any claim about MCP or about the designed hypotheses H1-H6; does not block the Blueprint results. Design: pgvector + row-level security, MCP server, Keycloak, OPA, hypotheses H1-H6 around MCP. Executed: Enterprise_RAG_Blueprint with Chroma, qwen2.5:3b via Ollama, no MCP, hypotheses from code reading. The title says 'and MCP', the supervisor lists MCP extension as a prerequisite. Evidence: `thesis-research/03_analysis/design/architecture_sketch.md`, `thesis-research/03_analysis/design/redteam_hypotheses.md`, `red-protocol/method/target/setup.md`, `thesis-research/02_method/pentest_manuell_vs_ki.md`.

8. **Numbers that disagree between files.** Verdict: does not block; fix before citing. Zotero 518 (STATUS) vs 482 (export) vs 556 (corpus rows). AI decisions 256/173/127 (STATUS) vs 255/174/127 (papers.js); 5-star papers 4 (STATUS) vs 5 (papers.js). Phase labels PH list 7 chapters (Ch. 4 Method ... Ch. 7) but the CH outline has 6. The mitigation/README.md index shows a fix for FIND-001, 002, 003 and 014 while the files say 'open'. U+2014 still in 6 thesis-research md and 49 red-protocol md/py files (REORG file says about 6 and about 58). Evidence: `thesis-research/00_project/STATUS.md`, `thesis-research/01_literature/data/zotero_library.json`, `thesis-research/05_milestones/data/papers.js`, `thesis-research/05_milestones/wwwroot/index.html`, `red-protocol/mitigation/README.md`.

9. **Milestone plan and app wiring are stale in places.** Verdict: does not block the thesis; blocks the app showing correct evidence. 14 of 88 work packages point to pre-reorg paths (red-protocol/protocol/..., red-protocol/target/setup.md, red-protocol/writing/plots.py). Program.cs DataNames did not list 'progress' when I started (so /data/progress.js would have returned 404); at the end of the audit someone else had added it (I did not touch Program.cs). The exe in 05_milestones/out was built earlier and needs a rebuild to serve progress.js and the new modules (to verify). Evidence: `thesis-research/05_milestones/wwwroot/index.html`, `thesis-research/05_milestones/Program.cs`.

10. **Thesis philosophy reaches down to hardware, findings stop at L6.** Verdict: does not block; limits the claim. L1, L7, L8, L9: 0 findings; only FIND-014 (event-loop blocking, L6) touches the timing/resource idea; no fuzzing, no ASan, no cancel-request race test in the harness. Layers are proposed; FIND-007, 011, 013 layer undecided. Evidence: `red-protocol/attack/findings/findings-index.md`, `thesis-research/00_project/REORG_STATUS_2026-12-17.md`.

11. **ARTEX provenance and credited CVEs contradict each other.** Verdict: blocks: citing ARTEX or its 'found CVEs'. Upstream is named BaaRai/ARTEX (richtung.md), Autumn-27/ARTEX (ARTEX_INTEGRATION.md) and 'Hoodinformatik' (richtung.md). richtung.md credits ARTEX with 5 CVEs; thesis_paper.tex says re-checking did not support it (at most one weak, unverified link). Licence AGPL-3.0 and press coverage of misuse are noted in the draft. Evidence: `thesis-research/00_project/richtung.md`, `red-protocol/attack/ai/ARTEX_INTEGRATION.md`, `thesis-research/04_writing/drafts/thesis_paper.tex`.

12. **Nothing is committed since the reorganisation.** Verdict: does not block; loss risk. 446 changed paths in thesis-research and 141 in red-protocol versus last commits on 2026-12-09 and 2026-11-26; safety net is only the three tgz backups in Documents/_backups. Evidence: `thesis-research/00_project/REORG_STATUS_2026-12-17.md`.

13. **Weak statistics base for the evaluation.** Verdict: does not block; limits claims. Single-run bars with Wilson intervals spanning most of the axis (CAPTIONS.md says no rate is established); 11 unit tests cover only the evaluation helpers; no test for attack modules, export scripts or the screening pipeline. Evidence: `red-protocol/evaluation/experiment_data.json`, `red-protocol/evaluation/figures/CAPTIONS.md`, `red-protocol/evaluation/test_wilson_interval.py`.

## 7. Cross-review questions and answers

- What would break this audit? A work-package status is a judgement against the app's own 'done' text; where that text is missing I used the title. A different reader may rate a few partial/open items differently, which moves a milestone by a few points but not the picture (0 pages, 0 ai runs, 0 re-tests).
- What was not tested? I did not re-run any attack, build the app, run the unit tests, open the xlsx beyond row counts, or check any web source. The Excel sheets were counted through `papers.js` (generated 2026-12-17 09:21, after the workbook's last save at 07:38). PDF page counts come from the PDF page tree, not from compiling the LaTeX.
- Which assumption is unverified? That `papers.js` equals the workbook; that the 17 run folders ever existed on another machine; that Blueprint and ARTEX exist elsewhere; that the 50-page body definition matches the university's rules (no template or page rule found in the files).

Verdict on the project's own status claims: NEEDS-WORK. REORG_STATUS says restructuring is done and that is true for structure (`check_links.py` reports 0 broken references, I ran it). It says nothing about thesis progress, and STATUS.md has no entry after 2026-11-01.

## 8. What to do first (suggestion, owner decides)

1. Decide whether the AI strand can run at all (hosted model for ARTEX, other hardware) and whether MCP is in or out; this fixes the title and RQ2.
2. Recover or re-create the raw run logs for the 15 findings; until then no finding number can be cited.
3. Decide the 7 open fixes (FIND-001, 002, 003, 007, 009, 011, 014) and the risk scale, then apply fixes to a patched copy and re-test.
4. Write down who produced the manual findings (human versus LLM-orchestrated) before comparing strands.
5. Freeze screening criteria, finish own screening, then compute the PRISMA numbers; set a submission date.

