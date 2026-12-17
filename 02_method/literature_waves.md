# Literature research in waves (collect, then read, then collect again)

Method note, 2026-12-17. English. Working draft of the author's method idea, written by an LLM agent from the repo files; not reviewed by the author. Counts are a snapshot of 2026-12-17 (current counts: the view "Research waves" in `05_milestones`, data file `05_milestones/data/waves.js`, made by `tools/scripts/export_waves.py`; project counts: `00_project/STATUS.md`). Anything that could not be confirmed from a file is marked "to check". Related methods are named only, never cited: they are marked "to check / cite after verification".

## 1. The idea in one paragraph

Literature research does not run in a straight line. We collect many candidate papers (the "sheep"), then read some of them in full (the "wolves" that eat the sheep). Reading shows what is missing and what is no longer needed, so we collect again, with sharper questions. Then we read again. The work swings back and forth between two phases, a collection phase and a reading phase, until a new collection round hardly brings anything new. That is the stop rule (saturation). The owner's picture: sheep and wolves, predator and prey, that rise and fall in waves.

Terms used here (the repo also uses "phase" and "round" in other meanings):
- **Wave**: one block of work with one purpose, either `collect` or `read`. Dated, logged, counted.
- **Phase** in this note means the current mode of work (collection phase or reading phase). Not to be confused with "Phase 1 to 10" in `01_literature/data/sources.csv` (numbered research sessions of wave 1) or "Recherchephase 2" in `03_analysis/research_phase2.md` (verification of wave 1 sources).
- **Round**: a single search round inside a wave (for example the six PASTA rounds of wave 2).

## 2. Stocks and flows

| Symbol | Name | Definition (as counted in this repo) | Where it is counted |
|---|---|---|---|
| C | Candidates | Papers that passed screening (AI abstract verdict `include` in sheet `KI` of `01_literature/paper_ratings.xlsx`, exported to `05_milestones/data/papers.js`) and have no reading note yet. | `waves.js`: `current.C` |
| C_pri | Priority candidates | Part of C with AI stars at or above `minStars` (default 4). Realistic reading queue. | `current.cPriority` |
| P | Pending | Collected, but not yet screened: items in a dry-run CSV that are not in the screening sheet (grey round, red-protocol sources). Not part of C until screened. | `current.pending` |
| R | Read | Papers with a reading note `01_literature/reading-notes/<arXiv-ID>.md` (full text, written by an AI agent, unverified by the author). | `current.R` |
| R_own | Read by the author | Rows the author marked as read in sheet `Ich` (`me.read` = y in `papers.js`). Kept apart from R, never added. | `current.rOwner` |

Flows:
- **Collection** adds to P (new, deduplicated items), screening moves screened-in items from P to C: C goes up.
- **Reading** moves items from C to R: C goes down, R goes up.
- Items screened out leave the system (counted in the PRISMA table, section 4).

Formulas (my own definitions, not from a source):

```
C(t)  = screened_in(t) - read_of_screened_in(t)        # stock of unread candidates
R(t)  = number of reading notes at time t              # never falls
yield(wave) = screened_in(wave) / screened(wave)        # share of a collection wave that survives screening
```

Two honest limits of the numbers:
1. The AI screening (all 556 sheet rows, 2026-11-01) was done after waves 1 to 4. The split of "screened in" per wave is therefore attributed afterwards by looking up each sheet row in the dry-run CSV of its wave (arXiv ID, DOI, URL, or normalised title; first wave wins; all 556 rows were matched). The shape of C before 2026-11-01 is a reconstruction, not a measurement.
2. Screening and reading are AI work, unverified. In the full-text round, 17 of 30 papers lost stars compared with the abstract verdict (`00_project/STATUS.md`, 2026-11-01). C is therefore probably an overestimate of the really relevant backlog.

## 3. Switching rules (proposals, owner can tune)

The thresholds below are **proposals**, not derived from data. They are stored in `waves.js` under `rules` and can be changed in the view (browser state `S.wv_rules`) or in `DEFAULT_RULES` in `tools/scripts/export_waves.py`.

| Rule | Condition (default) | Effect |
|---|---|---|
| Backlog trigger | C_pri < X, X = 30 (about five reading batches of size 6, the batch size of the reading plan in `00_project/STATUS.md`) | End the reading phase, start a collection wave. |
| Gap trigger | At least G = 3 gap candidates in `03_analysis/luecken_aus_volltext.md` (L1 to L17) or `03_analysis/literature_gaps.md` have no candidate left in C | Start a targeted collection wave for those gaps (negative search, `01_literature/search/negative_search_method.md`). |
| Coverage trigger | A source type, layer or threat category of the gap matrix (`03_analysis/gap_matrix.md`) has no sources at all (example: grey literature before 2026-12-17) | Start a collection wave for that type. |
| Reading cap | A reading phase also ends after a fixed reading budget (set by the author, for example a number of batches) even if C_pri is still above X | Avoids reading forever when C is large. |
| Saturation (stop) | A collection wave screens in fewer than Y = 10 percent of its screened items, in Q = 2 collection waves in a row, AND adds no new concept or threat category to the gap matrix | Stop collecting. Only reading and writing continue. |
| Final check | Before stopping: one backward and forward snowballing round on the 10 most relevant read papers finds nothing new that passes screening | The stop is confirmed. |

Reading order inside a reading phase: highest AI stars first, but the author decides (screening stays with the author, `CLAUDE.md`).

How the rules were checked against the data (reconstruction, section 6): the screened-in share per collection wave was 41.8 percent (wave 1), 38.5 (wave 2), 57.1 (wave 3), 72.0 (wave 4). It did not fall, so there is no saturation signal yet. The share is high because later waves were targeted scouts. The share is measured with the AI abstract verdict, so it is not independent evidence. Waves 5 to 7 have no screening yet (yield: not measurable).

## 4. How each wave is logged

For every wave, in the same change:
1. **Search log** `01_literature/search/suchlog_<topic>_<date>.md`: date, sources searched (databases not searched are named), query strings as run, counts per query (reported hits, retrieved, new after deduplication, taken over), limits. Examples: `suchlog_pasta_llm.md`, `suchlog_grey_2026-12-17.md`.
2. **Dry-run CSV** in `01_literature/data/` with report IDs continuing after the highest ID so far (`01_literature/data/README.md`). Not pushed to Zotero before the author approves (`CLAUDE.md`).
3. **Counts per stage** (PRISMA-like flow, mapping to the PRISMA 2020 flow diagram: to check):

| Stage | What we count | Where it comes from |
|---|---|---|
| Identification | Hits reported by the search tool (`total`) | search log |
| After deduplication | New candidates (`collected`) | search log, dry-run CSV rows |
| Screening | Rows in the screening sheet (`inSheet`) | `05_milestones/data/papers.js` |
| Screened in | AI verdict `include` (`screenedIn`) | sheet `KI` (to be confirmed by the author in sheet `Ich`) |
| Full text | Reading notes (`read`) | `01_literature/reading-notes/` |
| Synthesis | Used in the gap matrix or a thesis chapter | `03_analysis/gap_matrix.md`, `04_writing/` (not counted yet: to check) |

4. **Wave entry** in `WAVE_SPECS` of `tools/scripts/export_waves.py` (id, label, phase, start, end, CSV rows, source files, note), then `python -I tools/scripts/export_waves.py`. Counts are then computed; only dates and notes are written by hand.
5. **Diary or STATUS entry** (`00_project/STATUS.md`) with the trigger that started the wave.
6. A wave can also be entered by hand in the app (view "Research waves", form "Log a new wave"). Such entries are marked "manual entry" and live only in the app state until they are moved into `WAVE_SPECS`.

## 5. The analogy to predator and prey (Lotka-Volterra)

In plain words: in a field with sheep and wolves, the sheep multiply by themselves. The more sheep there are, the more the wolves eat and the faster the wolves multiply. Then the sheep become rare, the wolves starve, and the sheep recover. The result is two curves that rise and fall one after the other, shifted in time. In the literature work: the more candidates are waiting, the more reading is possible and necessary; when the pile is gone, we need new candidates.

Formula box (**analogy only, not a model fit; no parameter was estimated; no claim about real dynamics**):

```
Textbook predator-prey (Lotka-Volterra), x = prey, y = predators:
    dx/dt =  a x  -  b x y          prey grow by themselves, are eaten in proportion to x*y
    dy/dt =  d x y -  g y           predators grow by eating, die off by themselves

Our reading, x = C (unread candidates), y = R-effort (reading):
    dC/dt =  a C  -  b C R          "a C": snowballing, each paper cites more papers; "b C R": reading removes candidates
    dR/dt =  d C R                  reading effort rises while there is something to read
```

Where the analogy is wrong, and why the supervisor should hear it from us first:
1. **R never dies.** A reading note stays. R only rises, in steps (reading phase), and is flat in collection phases. What swings is C (a sawtooth: jumps up in collection waves, falls in reading waves) and the mode of work. The "wolves" are better read as reading capacity and attention, which is limited and not growing with C.
2. **Candidates do not multiply on their own.** C grows because we decide to run a search, not by a natural growth rate. Snowballing is the one mechanism close to "a C".
3. **We steer it.** The switching rules of section 3 are a thermostat: a threshold switches the mode. The cycle length depends on the thresholds, not on predator-prey parameters.
4. **Capacity is fixed.** One person (plus AI agents) reads at a limited speed per week; the term `b C R` suggests that more candidates mean faster reading, which is false beyond the capacity limit.

So the picture is a good way to explain the rhythm (collect, read, collect) and to justify the switching rules, but it is not a model of the process.

## 6. Waves reconstructed from the repo (snapshot 2026-12-17)

Dates come from the search logs, `00_project/STATUS.md` and the original commit subjects of the git history (the restructure commit of 2026-12-17 re-added many files, so file dates are not used). Counts are computed by `tools/scripts/export_waves.py`. "to check" = not confirmable from a file.

| Wave | Phase | Dates | Collected (new) | Screened in (AI) | Read | C after | R after | Files | Open points |
|---|---|---|---|---|---|---|---|---|---|
| W1 Source report and research phases 1 to 10 | collect | 2026-10-07 to 2026-10-13 | 340 | 142 of 340 (41.8 %) | 0 | 142 | 0 | `archive/report_phase1.md`, `01_literature/data/sources.csv`, `01_literature/data/dryrun.csv` (ids 1 to 340), `03_analysis/research_phase2.md`, `03_analysis/literature_gaps.md` | Start date is the placeholder report. 28 sources with empty phase note: to check. |
| W2 PASTA source rounds 1 to 6 incl. snowballing | collect | 2026-10-22 | 96 | 37 of 96 (38.5 %) | 0 | 179 | 0 | `01_literature/data/dryrun.csv` (ids 341 to 440), `00_project/STATUS.md` | Six rounds from commit subjects (16, 20, 9, 18, 11, 22). STATUS.md mentions 83 PASTA rows from a laptop: relation to the 96 to check. |
| W3 RAGLeak neighbourhood, PASTA search strings, vendor primary sources | collect | 2026-10-24 | 81 (68 arXiv + 13 web) | 40 of 70 in sheet (57.1 %) | 0 | 219 | 0 | `01_literature/search/suchlog_pasta_llm.md` (32 strings), `01_literature/data/dryrun_ragleak.csv`, `01_literature/data/dryrun_p2p3.csv`, `03_analysis/quellen_p2_p3.md` | 11 web rows are not in the screening sheet. P2/P3 CSV was built 2026-11-01: to check. |
| W4 Threat-modeling extension and reverse-engineering scouts | collect | 2026-11-01 | 50 (25 + 25) | 36 of 50 (72.0 %) | 0 | 255 | 0 | `01_literature/search/suchlog_threatmodeling_ext.md`, `01_literature/search/suchlog_reverse_engineering.md`, `01_literature/data/dryrun_tm_ext.csv`, `01_literature/data/dryrun_re.csv` | Order against R1 on the same day: to check. |
| R1 Reading phase 1 | read | 2026-11-01 to 2026-11-04 | 0 | all 556 sheet rows screened on abstracts (255 include, 174 unsicher, 127 exclude) | 36 | 220 | 36 | `01_literature/reading-notes/`, `03_analysis/luecken_aus_volltext.md`, `01_literature/paper_ratings.xlsx`, `00_project/STATUS.md` | Notes are AI readings. End date is the last xlsx edit: to check. Author marked 23 rows read in sheet `Ich`. |
| W5 Red-protocol related sources | collect | 2026-11-26 | 5 | not screened (pending) | 0 | 220 | 36 | `01_literature/data/dryrun_redprotocol.csv` | Date from the original commit: to check. |
| W6 Targeted note: AI-assisted versus manual pentesting | collect | 2026-12-09 | 39 source ids (upper bound) | not screened | 0 | 220 | 36 | `02_method/pentest_manuell_vs_ki.md`, `03_analysis/vektordb_cves.md` | Distinct sources fewer than ids: to check. Not in a dry-run CSV. |
| W7 Grey literature round | collect | 2026-12-17 | 40 (+3 owner-supplied sources and 3 tool repositories, counted apart) | not screened (pending) | 0 | 220 | 36 | `01_literature/search/suchlog_grey_2026-12-17.md`, `01_literature/data/dryrun_grey_2026-12-17.csv`, `03_analysis/research_sources_2026-12-17.md`, `03_analysis/tool_repos_2026-12-17.md`, `03_analysis/tool_repos_2026-12-17.json` | Trigger to check with the author. Column L1 to L9 in the log is the layer model, not the gap list L1 to L17. |

Check: waves 1 to 4 attribute 340 + 96 + 70 + 50 = 556 sheet rows, equal to the number of rows in `papers.js`. Of the 255 AI includes, 142 + 37 + 40 + 36 = 255.

What the reconstruction shows:
- Four collection waves in a row (2026-10-07 to 2026-11-01), then one reading wave. The first wave pair (W1, W2) was bigger than all later waves together in item count; reading started only after the fourth wave. That is the "too many sheep" situation the owner describes.
- Since the reading wave there were three more collection waves (W5 to W7) with no reading in between. By the proposed backlog rule they were not due: nothing was read after R1, so C_pri has stayed at 162. They are better explained by the coverage trigger (new source type or question). Whether the author saw it that way: to check.
- Mixed rhythm: collection is cheap and fast (one day per wave), reading is slow. A natural pattern is several collection waves per reading phase unless the rules above stop that.

## 7. Where we stand and the next trigger

- **Phase now: reading phase** (C much larger than R).
- C = 220 unread AI-included papers (162 with AI stars 4 or more, 58 with 3 stars), 173 more unread with verdict `unsicher`, P = 45 collected but not screened (W5 5 + W7 40), R = 36 reading notes, author-marked read: 23. Numbers from `waves.js`, 2026-12-17.
- **Next trigger**, whichever comes first:
  1. Backlog trigger: C_pri below 30. That needs about 132 more reads (22 batches of 6): not a realistic early event, so the reading cap (section 3) should be set by the author.
  2. Gap trigger: run the gap review of `03_analysis/luecken_aus_volltext.md` (L1 to L17, so far checked only against the 36 notes, no negative search) against C. If three or more gaps have no candidate in C, start a targeted wave. This check has not been done: to check.
  3. Coverage trigger: any layer or threat category in `03_analysis/gap_matrix.md` with no source.
- **Proposed next steps** (owner decides): screen the 45 pending items; read the next batches from C_pri (highest AI stars, owner confirms); update `03_analysis/luecken_aus_volltext.md` after each batch; re-run `python -I tools/scripts/export_waves.py`.

## 8. How to explain it in 60 seconds

"I do not search once and then read. I work in waves. In a collection wave I search and screen new candidates, like new sheep on the meadow. In a reading phase I read them in full and write notes, like wolves catching up. Reading shows me what is missing, so I collect again with sharper questions. Until now there were four collection waves, one reading wave and three smaller collection waves, so there are many more candidates than read papers: 220 screened-in candidates against 36 reading notes. So I am in a reading phase now. I switch back to collecting when the priority backlog falls below a threshold or when the reading shows gaps that no candidate covers. I stop when a new collection wave brings less than about one in ten new relevant papers, twice in a row, and nothing new for the gap matrix. The thresholds are proposals that I tune with you. The predator-prey picture only explains the rhythm; it is not a model."

## 9. Five questions the supervisor may ask

1. **Is this a real method, or a description of what you happened to do?**
   It is a description turned into rules: wave boundaries, thresholds and a stop rule are written down before the next wave and logged per wave. It is close to iterative search plus snowballing as used in systematic reviews (named only: Wohlin snowballing guidelines, PRISMA 2020 for reporting iterative searches; both to check / cite after verification). The thresholds are proposals, not validated; I would justify them in the thesis as a documented choice, not as a result.
2. **How do you know that it is enough?**
   Stop rule: fewer than about 10 percent new relevant items in two collection waves in a row, and no new concept or threat category for the gap matrix (saturation as discussed in qualitative research and in review stopping rules; to check / cite after verification). Today there is no saturation signal: the screened-in share per wave was 41.8, 38.5, 57.1 and 72.0 percent, measured with an unverified AI abstract verdict. Waves 5 to 7 are not screened yet.
3. **The predator-prey picture says wolves die. Your reading notes do not. Is the model wrong?**
   As a model, yes, and we say so: R never falls, only C swings (a sawtooth) and the mode of work changes. The picture is used to explain the rhythm and the need for switching rules, with a formula that is marked as an analogy; nothing was fitted.
4. **You still had 220 unread candidates and collected 40 grey sources on 2026-12-17. Does that not break your own rule?**
   By the backlog rule alone, yes, it was not due. It fits the coverage trigger (a source type, standards and vendor research, was missing from the corpus), and the 40 items stay pending until screened, so they do not inflate C. What triggered it exactly: to check with the author. If the rule is meant to be strict, the answer is to add the coverage trigger explicitly, as in section 3.
5. **How reliable are the numbers?**
   Counts are computed from files (dry-run CSVs, `papers.js`, reading notes) and reconcile (556 sheet rows, 255 includes). But: screening and reading notes are AI work, unverified; abstract-level includes were too generous (17 of 30 lost stars after full text); search covered arXiv by title and abstract plus a manual grey round, other databases (Google Scholar, Semantic Scholar, IEEE, ACM, Springer) were not searched (`01_literature/search/suchlog_pasta_llm.md`); wave dates before 2026-11-01 come from commit subjects. The numbers show the rhythm, not a measured recall.

## 10. Related established methods (names only, to check / cite after verification)

- Snowballing (backward and forward citation search) as described in the guidelines by Wohlin: to check / cite after verification.
- PRISMA 2020 (reporting flow of identification, screening, inclusion; handling of iterative or updated searches): to check / cite after verification.
- Saturation as a stopping idea in qualitative research and in search stopping rules for systematic reviews: to check / cite after verification.
- Lotka-Volterra predator-prey equations (only as the analogy of section 5): to check / cite after verification if used in the thesis text.

## 11. Open points

- Author to confirm or change the thresholds X, G, Y, Q and the reading cap (section 3).
- Author to confirm the wave dates marked "to check" and what triggered waves 5 to 7.
- Gap review against C (gap trigger) is not done.
- Pending items (W5, W7) are not screened; W6 sources are in no dry-run CSV.
- Counts in this file are a snapshot; update section 6 or point readers to the view after each wave.
