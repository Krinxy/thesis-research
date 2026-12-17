# Research sources: three owner-supplied items (2026-12-17)

**LLM reading (Claude, unverified by the author).** This file was produced by an LLM agent reading the sources on 2026-12-17. Numbers were checked against the fetched text where noted, but nothing here has been verified by the thesis author. Check every number and quote against the original before citing.

Method note: Source 1 was fetched twice (an LLM-summarised fetch plus the raw HTML, whose table and key sentences were string-matched). Source 2 was only reachable through Crossref metadata (ACM returned HTTP 403). Source 3 was downloaded as PDF and read in full as text.

---

## Summary table

| # | Source | Type | Fits the owner's description? | Thesis relevance |
|---|--------|------|-------------------------------|------------------|
| 1 | ProjectDiscovery blog, "The Vulnerability Curve Bent With the AI Curve" | Grey literature (vendor blog) | Yes for CVE history; the AI link is only a timing correlation | Motivation, with caveats |
| 2 | ACM TIST, DOI 10.1145/3862903, "ATs-RAG" | Peer-reviewed journal article (full text NOT read) | **No.** It is not about mathematics or Riemann | Related work: RAG for CTI / ATT&CK |
| 3 | Aravind, "Prompt Injection Attacks in LLMs", sagescholar.in | Grey literature (student-run platform, narrative review) | Yes (prompt injection) | Threat taxonomy and defense overview, via its primary sources |

---

## Source 1: ProjectDiscovery blog

### Verified metadata
- Title: "The Vulnerability Curve Bent With the AI Curve" (page og:title appends "ProjectDiscovery Blog")
- Author: Prince Chaddha
- Date: Jun 18, 2026 (raw page text: "Jun 18, 2026 · Prince Chaddha")
- Publisher/venue: ProjectDiscovery company blog
- URL: https://projectdiscovery.io/blog/the-vulnerability-curve-bent-with-the-ai-curve
- Type: **grey literature, vendor blog.** No peer review. The post promotes the vendor's own product (Neo), so the framing is commercially motivated.

### Summary
The post argues that CVE volume, known-exploited counts, zero-days and the speed of exploitation all changed shape in the same years that LLMs and agentic coding became widespread (2022 to 2026). It builds this from a table of annual CVE counts queried from the vendor's own tool (vulnx), plus third-party figures from Mandiant, Google Threat Intelligence Group, Edgescan, Sonatype and others. It concludes that "AI sits on both sides of the chart": it inflated discovery, and the same capability now powers the agents that must find and triage vulnerabilities. It also covers the NVD enrichment backlog and malicious open-source packages. The AI link is argued by timing; no causal analysis is shown.

### Key numbers (from the post; section names as on the page)

**Section 1, "The volume went vertical"** (table, "Rows confirmed by vulnx data"; 2026 is partial, through Jun 3):

| Year | Published CVEs | CISA KEV | vKEV | Critical | High |
|---|---|---|---|---|---|
| 2018 | 17,964 | 57 | 151 | 2,489 | 7,369 |
| 2019 | 18,645 | 83 | 183 | 2,502 | 7,067 |
| 2020 | 18,941 | 96 | 182 | 2,510 | 7,591 |
| 2021 | 21,469 | 146 | 256 | 2,397 | 8,359 |
| 2022 | 25,814 | 92 | 247 | 3,562 | 9,542 |
| 2023 | 30,361 | 108 | 285 | 3,450 | 9,614 |
| 2024 | 40,131 | 98 | 389 | 3,444 | 13,451 |
| 2025 | 49,458 | 123 | 392 | 3,579 | 15,868 |
| 2026* | 30,550 | 49 | 146 | 2,906 | 11,187 |

(Table string-matched against the raw page for 2018 to 2025 rows.)
- Quote: "The steepest single jumps, 2023→2024 (+32%) and 2024→2025 (+23%), land exactly on the agentic-coding and reasoning-model wave."
- Quote: "At ~5 months it was already over 60% of all of 2025." (2026 partial year)
- My check: 40,131/30,361 = +32.2%; 49,458/40,131 = +23.2%. Consistent with the table.

**Section 4, "Time-to-exploit went negative"** (Mandiant mean time from disclosure to first observed exploit):
- 2018-2019: 63 days; 2020-2021: 44 days; 2021-2022: 32 days; 2023: 5 days (120 hours); 2024: about -1 day; 2025: about -7 days; 2026 (projected): about -13 days, "the linear trend extrapolated one year".
- Caveat in the post: "The headline 5 days for 2023 is outlier-adjusted, Mandiant removed 15 statistical outliers. With them included, the 2023 average is 47 days." The negative 2024 and 2025 values depend on outlier handling.
- Quote: "AI systems generate working CVE exploits in ~10-15 minutes at ~$1-3 per attempt." Also: "The CVE-Genie framework reproduced 51% of all 2024-2025 CVEs with verified exploits at an average $2.77 each. GPT-4 exploited 87% of tested CVEs from the description alone." These are second-hand; I did not open the primary papers.

**Section 3, zero-days:** Mandiant split of exploited bugs: "In 2021-22 the split was 38% n-day to 62% zero-day. By 2023 it had moved to 30/70" (string-matched). Google GTIG yearly zero-day counts (for example 106 in 2021) came only from the summarised fetch.

**Section 6, NVD backlog:** "CVE submissions had risen +263% from 2020 to 2025"; "NIST enriched about 42,000 CVEs in 2025"; backlog "over 27,000 by the end of 2025"; April 2026 "moving everything older than March 2026 to 'Not Scheduled'" (string-matched).

**Section 7, supply chain:** malicious open-source packages 512,847 (2024), 454,648 (2025); "catalogued total past 1.35 million". Cost figures ($46B in 2023, $60B in 2025, about $69B in 2026, $138B by 2031) are described by the post as "projections, not measured losses" (string-matched).

**Not string-matched in the raw text** (only from the LLM-summarised fetch): Edgescan remediation of about 55-61 days; "roughly 60% of breaches" with an existing patch; Log4j 13% of downloads; 223,000 cumulative CVEs; Linux kernel CNA counts (310 in 2023, 4,362 in 2024, 4,334 in 2025). Treat as unconfirmed.

### Limitations and quality
- Vendor blog, not peer-reviewed; ends by promoting the vendor's product.
- CVE counts come from the vendor's own tool (vulnx), not directly from NVD/CVE.org. CVE count growth also reflects process changes (for example the Linux kernel becoming a CVE Numbering Authority). If the unconfirmed kernel counts above are right, they alone would explain about 4,000 of the roughly 9,800 CVE jump from 2023 to 2024. This is my inference, not a claim of the post, and it weakens a causal "AI inflated discovery" reading.
- The AI link is a timing correlation ("the same three years that gave us ChatGPT, GPT-4, reasoning models and agentic coding" per the summarised fetch). No causal evidence.
- Third-party numbers (Mandiant, Google, Sonatype, Edgescan, CVE-Genie) are re-reported, not independently shown. Defender and attacker metrics are measured differently, so the "exposure gap" is illustrative only.
- 2026 values are partial or extrapolated.

### Use in the thesis
- Motivation paragraph on CVE volume growth 2018 to 2025: cite CVE.org / NVD directly where possible.
- Use the post as a pointer to primary sources (Mandiant Time-to-Exploit 2023, GTIG zero-day reviews, CVE-Genie, Sonatype) and cite those.
- Do not use it for a causal "AI causes more CVEs" claim.

---

## Source 2: ACM DOI 10.1145/3862903

### Access
- `https://dl.acm.org/doi/epdf/10.1145/3862903`: **HTTP 403 Forbidden.**
- `https://dl.acm.org/doi/10.1145/3862903`: **HTTP 403 Forbidden.**
- Crossref `https://api.crossref.org/works/10.1145/3862903`: OK (metadata and abstract only). **I did NOT read the full text.** Everything below comes from Crossref.

### Verified metadata (Crossref)
- Title: "ATs-RAG: A Customized Retrieval-Augmented Generation Framework for Extracting Adversarial Techniques from CTI Texts"
- Authors: Jianxiao Yu, Hao Hu, Yingchang Jiang, Maomiao Xiao, Feiyang Li, Yongwei Wang, Pengcheng Liu, Yuling Liu
- Affiliations (Crossref): State Key Laboratory of Mathematical Engineering and Advanced Computing, Zhengzhou, China; Henan Key Laboratory of Information Security, China; University of the Chinese Academy of Sciences, School of Cyber Security, China
- Venue: ACM Transactions on Intelligent Systems and Technology (journal). No volume, issue or pages in the record; article number 3862903.
- Dates (Crossref assertions): received 2026-02-13, accepted 2026-10-28, published 2026-11-27
- DOI: 10.1145/3862903; publisher ACM; 38 references; cited-by count 0 at check time
- Type: **peer-reviewed journal article** (Crossref type journal-article, with received/accepted history)

### What the paper covers (from the Crossref abstract only)
The paper proposes ATs-RAG, a fine-tuned retrieval-augmented generation framework that maps unstructured cyber threat intelligence (CTI) text to MITRE ATT&CK techniques. It has three parts: a hierarchically fine-tuned retriever, a re-ranker with ATT&CK-specific instruction tuning, and a locally fine-tuned generator. Quote (abstract): "ATs-RAG significantly outperforms other baseline methods, achieving F1-score improvements of 36.60 and 33.91 percentage points over the strongest baseline at the technique and sub-technique levels, respectively". Datasets, baselines and absolute scores are in the full text, which I could not read.

### Does the "AI enables more mathematical results / Riemann" association hold?
**No evidence for it.** Title and abstract concern RAG for threat-intelligence classification. The abstract contains no mathematics, Riemann hypothesis or theorem-proving content. A possible source of the mix-up: the first-listed affiliation is "State Key Laboratory of **Mathematical** Engineering and Advanced Computing", an institute name, not a topic (my guess). Another possibility is that the owner meant a different DOI or paper; I cannot confirm either. Ask the owner which paper he meant. As a source for "AI solves more mathematical problems", this DOI is unusable.

### Limitations and quality
- ACM TIST is an established peer-reviewed journal, but this paper is very recent (published Nov 2026) with no citations yet.
- Results were not checked beyond the abstract. Gains of 36.60 and 33.91 F1 points over the strongest baseline are very large; look at which baselines and datasets were used.
- The paper uses RAG as a defensive tool. It is not about attacks on RAG.

### Use in the thesis
- Related work: RAG applied to CTI and ATT&CK mapping (relevant if the thesis maps RAG attacks onto ATT&CK-style taxonomies).
- Not a source for statistics on AI capability or mathematics.

---

## Source 3: sagescholar.in prompt injection paper

### Verified metadata
- Title: "Prompt Injection Attacks in Large Language Models: Attack Surfaces, Evaluation, and Defense Strategies. A Structured Review of Recent Research" (page header: "PROMPT INJECTION IN LARGE LANGUAGE MODELS | REVIEW PAPER")
- Author: Nuka Aravind, Department of Computer Science and Engineering, GMR Institute of Technology, Rajam, Andhra Pradesh, India
- Year: not printed on the paper. PDF creation date is 2026-11-14 (Word 2019, author field "python-docx"); the text cites sources "published between 2022 and November 2026" and an OWASP page "Accessed: Nov. 14, 2026". Year 2026 is therefore inferred.
- Length: 7 pages. URL: https://sagescholar.in/media/documents/Revised_Prompt_Injection_Research_Paper_4m7K2uC.pdf (HTTP 200, application/pdf)
- Venue: Sage Scholar. Its homepage says "A free, student-run platform where students can publish research with zero barriers", "Your paper is reviewed within 2-3 weeks by our student committee", offers an "e-certificate", and claims "50+ Papers Published". No DOI or ISSN found.
- Type: **grey literature.** Not peer-reviewed in the academic sense (student-committee review only). The paper itself is a secondary source: a structured narrative review of 26 references.

### Summary
The paper is a narrative review of prompt injection in LLM applications: RAG, coding assistants, NL-to-SQL, multimodal systems and agents. It gives an attack taxonomy by surface (direct, indirect, RAG corpus, tools/agents, code/SQL, multimodal, model supply chain), compares defense families, and summarises benchmark results (InjecAgent, AgentDojo, BIPIA). It reviews the "Meticulous Thought Defender" (fine-grained chain-of-thought detection) as prior work and ends with a nine-step defense architecture. It states clearly that it ran no new experiment.

### Key numbers and locations (all figures from cited studies, not from this paper)
- Sec. IV.B, p.3: "Mo et al. report a 94% attack-success rate for the Broken Bags attack under their experimental conditions [8]." (RAG misinformation contamination)
- Sec. IV.B, p.3: "ShadowCode reports attack success rates up to 97.9% against tested open-source Code LLMs and above 90% against tested commercial code-integrated applications using a short, non-functional perturbation [6]."
- Sec. IV.B, p.3: Prompt-to-SQL (Pedro et al. [7]): vulnerabilities in five real-world LLM-integrated applications after evaluating seven LLMs.
- Sec. IV.A, p.3: "83.9% of the analyzed papers focus on that boundary" (the prompt interface), with no paper in that corpus on tool-boundary attacks [1] (Woesle and Buettner).
- Sec. IV.C, p.3: InjecAgent "1,054 test cases involving 17 user tools and 62 attacker tools"; "ReAct-prompted GPT-4 was vulnerable in 24%" of cases [24]. AgentDojo "97 realistic tasks and 629 security test cases" [23].
- Sec. I, p.1: "OWASP classifies prompt injection as LLM01 in its 2025 Top 10 for Large Language Model Applications [26]."
- Sec. VIII, p.5: nine-step defense sequence; design rule: "an LLM may recommend an action, but it should not be the only component that decides whether the action is authorized."
- Tables: attack surface / delivery path / consequence (Sec. II, p.2); defense families (Sec. V, p.4).
- Honest self-limits (Sec. III p.2, Sec. IX p.5): attack-success rates "should not be compared as if they were measured under one common experiment"; "not a systematic review or a meta-analysis"; no new experiment.

### Spot checks I ran (Crossref, DOIs from the paper's reference list)
Resolved with matching titles and venues: ShadowCode (IEEE TDSC, 2026), Broken Bags (IEEE Access, 2025), Woesle and Buettner SLR (IEEE Access, 2026), Meticulous Thought Defender (IEEE Access, 2025), Yi et al. BIPIA (ACM SIGKDD 2025). The reference list therefore appears real. **The specific numbers (94%, 97.9%, 24%, 83.9%, 1,054, 629) were NOT checked against the primary papers.**

### Limitations and quality
- Low venue quality for academic citation: student-run platform, student committee review, no DOI. Use it as a finding aid, not as authoritative evidence.
- Narrative review without a recorded search protocol; 26 curated sources. The paper says it started from "the 20 references in the supplied five-page report", so part of the source set derives from an earlier student report.
- Several references are arXiv preprints (Greshake, HouYi, AgentDojo, InjecAgent, Instruction Hierarchy, Neural Exec). Greshake et al. (arXiv:2302.12173) is the foundational indirect prompt injection paper and should be cited directly.
- Many references are 2026 IEEE Access papers; this mega-journal has comparatively light review, so read the primary papers.

### Use in the thesis
- Threat-taxonomy scaffold: the attack-surface table (Sec. II) and defense-family table (Sec. V) give a starting structure for a RAG-specific taxonomy. Re-derive each row from primary sources.
- Reading list: [8] Broken Bags, [20] Greshake, [22] BIPIA, [23] AgentDojo, [24] InjecAgent, [25] Instruction Hierarchy, [26] OWASP LLM01:2025, reviews [1] to [5]. Cite those, not the sagescholar paper.
- Supports a thesis argument about non-comparable attack-success rates and the need for reproducible evaluation (Sec. III, VII.4).

---

## Unverified items and open questions
1. Source 2 full text was not accessible (HTTP 403 on both ACM URLs). Only Crossref metadata and abstract were read.
2. The owner's "Riemann / AI and mathematics" association does not match DOI 10.1145/3862903. Ask the owner whether another DOI was meant.
3. Blog numbers not string-matched in the raw page (Edgescan, 60% of breaches, Log4j 13%, 223,000, GTIG counts, Linux kernel CNA counts) came only from an LLM-summarised fetch.
4. Blog third-party claims (CVE-Genie 51%, GPT-4 87%, Mandiant time-to-exploit) need the primary papers.
5. Sagescholar numbers were not checked against their primary papers.
6. The Linux-kernel-CNA confound in Source 1 is my inference; check it (for example via CVE.org statistics) before the thesis argues for or against an AI-driven CVE increase.
