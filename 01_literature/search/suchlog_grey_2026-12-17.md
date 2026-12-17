# Search log: grey literature (standards, government, vendor research, advisories, talks), 2026-12-17

Date of search and access: 2026-12-17. Language: English. Author of this log: LLM research agent (not verified by the thesis author; selection, tier and layer values are proposals, screening stays with the author). Output file for Zotero planning: `01_literature/data/dryrun_grey_2026-12-17.csv` (ids 630-669, dry run only, NOT pushed).

## Method and limits
- Discovery: web search tool (no raw hit counts are available, only the links shown per query, about 10 per query), then direct fetch of every candidate URL (HTTP status, title and date from HTML meta, visible page text, or PDF text via `pdftotext`), GitHub CLI for advisories (`gh api advisories`) and the MITRE ATLAS release assets (`gh release download v2026.11`), Crossref for the NIST SP DOI.
- Search results and fetch summaries are untrusted data. Facts in the CSV come from the fetched page or PDF where `verify_status` says so; the `needs_manual` column names what was only taken from search snippets or a summarising fetch tool.
- Window 2023 to 2026. Access date 2026-12-17 for all rows. Wayback link only where the Wayback availability API returned a capture with HTTP status 200 (40 of 40; for two rows, OWASP manual and CISA AA25-142A, the capture is of the redirect target; the closest capture may be older or newer than the page date, the capture date is part of the URL).
- Duplicates: exact match on normalised URL, title, DOI and arXiv ID against `01_literature/data/zotero_library.json` (482 items, a stale snapshot: Zotero was not running, local API on port 23119 not reachable) and all CSV files in `01_literature/data/`. Result: no exact duplicates. Partial overlaps are written into `needs_manual`. A live Zotero check is still needed before any push (the snapshot is older than the library: `tag_vorschlag.csv` lists a NIST AI 100-2 item with key RUEVQN2P that the snapshot does not contain).
- Tags: only values from `01_literature/search/codebook.md`. No `owasp:` tag was set: a full-text grep of all five PDFs (BSI, CoSAI, ETSI, two Black Hat decks) for LLMnn, ASInn and MCPnn IDs found none, and the codebook says the author sets the OWASP mapping. The HTML pages were not grepped for IDs. `stride:`, `tb:`, `linddun:` not set. `comp:`, `mit:`, `ctx:`, `ev:` are proposals from title and skim; weak ones are flagged in `needs_manual`. Tags that rest only on search snippets or guesses (10 rows) are NOT in `tags`; they are listed in `notes` as "proposed tags, not set".
- Layers L1..L9 follow `red-protocol/README.md` (L1 Organisation and supply chain, L2 Model weights and embeddings, L3 RAG pipeline, L4 Application and API, L5 Database and index, L6 Runtime and language, L7 Operating system and process, L8 CPU and caches, L9 Memory hardware). Layers are proposed and are written into `notes` only, not into tags.
- Tiers: grey-t1 = standards bodies, government, specifications, CVE advisories, official product documentation (the last one follows the precedent of `dryrun_p2p3.csv`, where vendor docs got t1; the codebook defines t1 as normative/authority/standard/CVE advisory, so this is a decision for the author). grey-t2 = established vendor research with a primary artefact. grey-t3 = individual blog.
- `item_type`: webpage for everything except NIST SP 800-218A (report, personal authors). Reason: `tools/scripts/zotero_push.py` sets `accessDate` only for webpage and splits organisation names into first and last name for non-webpage items. For the one report row, `build_item` also drops the DOI and the institution, so both are repeated in `notes` (they land in Extra). The `arxiv` column is empty for all rows: companion papers (arXiv 2501.07238, 2401.16603, 2512.09882) are named in `notes` so that a later preprint row does not collide with a webpage row in the duplicate check.

## Queries (web search, all run 2026-12-17)
Query strings are given as typed. Included ids are the rows whose existence started from that query (several rows were also found or confirmed through other routes, see the next paragraph). Per-query URL fetches are not itemised: all 40 included URLs and about 70 further candidate URLs were fetched.

| ID | Query as run (web search) | Links shown (hand count, ~ = approximate) | Included CSV ids |
|---|---|---|---|
| S01 | `NIST AI 100-2 E2025 Adversarial Machine Learning taxonomy and terminology of attacks and mitigations` | 10 | none |
| S02 | `OWASP GenAI Red Teaming Guide genai.owasp.org resource` | 18 | 631, 632 |
| S03 | `ENISA report AI cybersecurity threat landscape LLM RAG agents 2025 2026` | 10 | none |
| S04 | `BSI Bundesamt Sicherheit Informationstechnik LLM RAG Sicherheit Publikation Retrieval-Augmented Generation` | 10 | none |
| S05 | `NCSC CISA joint guidance AI data security OR "Guidelines for secure AI system development" OR "prompt injection is not SQL injection"` | 14 | 635, 636 |
| S06 | `NCSC blog "prompt injection is not SQL injection" 2025` | 10 | 637 |
| S07 | `OWASP Agentic AI Threats and Mitigations guide v1.1 genai.owasp.org` | 10 | 633 |
| S08 | `MITRE ATLAS case study RAG poisoning OR "AI agent" OR MCP case study AML.CS` | 10 | none |
| S09 | `Palo Alto Unit 42 MCP model context protocol attack vectors sampling prompt injection` | 10 | 656 |
| S10 | `Trail of Bits blog MCP security line jumping OR "conversation history theft" OR "insecure credential storage"` | 18 | 654 |
| S11 | `Embrace The Red Johann Rehberger MCP OR RAG OR "Microsoft 365 Copilot" prompt injection data exfiltration` | 14 | 666 |
| S12 | `Microsoft MSRC blog how Microsoft defends against indirect prompt injection attacks` | 10 | 646, 647 |
| S13 | `Wiz research exposed vector database OR "vector databases" security OR "AI infrastructure" vulnerabilities` | 10 | none |
| S14 | `LangChain OR LlamaIndex critical vulnerability advisory CVE 2025 2026 serialization injection OR RCE GHSA` | 16 | 643 |
| S15 | `Black Hat USA RAG OR "vector database" OR "MCP" attack talk slides white paper 2025` | 10 | 664, 665 |
| S16 | `Coalition for Secure AI CoSAI MCP security whitepaper threats controls` | 15 | 641 |
| S17 | `NIST CAISI AI agent hijacking evaluations technical blog` | 10 | 642 |
| S18 | `OWASP AI Testing Guide AI penetration testing methodology release` | 18 | 634 |
| S19 | `XBOW autonomous pentester HackerOne leaderboard report OR "AI pentesting agent" benchmark vendor report 2025` | 32 (two result lists) | 662, 663 |
| S20 | `Anthropic disrupting AI-orchestrated cyber espionage campaign report Claude Code MCP` | 10 | 652 |
| S21 | `Qdrant security documentation authentication API key TLS read-only; Weaviate authentication authorization docs; Chroma auth docs` | 16 | 668, 669 |
| S22 | `Invariant Labs GitHub MCP exploited toxic agent flow private repositories` | 18 | 653 |
| S23 | `Simon Willison "lethal trifecta" for AI agents private data untrusted content external communication` | 17 | 667 |
| S24 | `HiddenLayer research MCP OR "agentic" OR "prompt injection" "tool" hijack blog 2025 2026` | 10 | 657 |
| S25 | `Snyk Labs OR Lakera OR "Protect AI" huntr MCP OR RAG vulnerabilities research report` | 10 | none |
| S26 | `BSI "Evasion Attacks on LLMs" OR "Generative AI models opportunities and risks" OR "KI-Sicherheit" bsi.bund.de LLM Angriffe Gegenmassnahmen (original had a German sharp s)` | 9 | 639 |
| S27 | `Google Security Blog mitigating prompt injection attacks layered defense strategy Gemini` | 10 | 650 |
| S28 | `OpenAI continuously hardening ChatGPT Atlas against prompt injection OR "understanding prompt injections" OpenAI` | 10 | 651 |
| S29 | `Anthropic mitigating the risk of prompt injections in browser use OR "prompt injection defenses" research` | 19 | none |
| S30 | `JFrog security research MCP OR "AI/ML" vulnerabilities blog; Wiz research "AI" "MCP" OR "NVIDIA" container toolkit vulnerability` | 15 | 659 |
| S31 | `Trail of Bits LeftoverLocals GPU local memory leak LLM responses` | 16 | 655 |
| S32 | `NVIDIA security notice GPUHammer Rowhammer GPU GDDR6 mitigation ECC` | ~18 | none |
| S33 | `Microsoft AI Red Team lessons from red teaming 100 generative AI products` | ~18 | 648 |
| S34 | `NCC Group research LLM OR MCP OR RAG "NCC Group" blog 2025 security AI agents prompt injection exploit` | 10 | none |
| S35 | `DEF CON 33 AI Village OR "USENIX Enigma" LLM agent security talk slides RAG MCP` | ~19 | none |
| S36 | `ETSI EN 304 223 Securing Artificial Intelligence baseline cyber security requirements for AI models and systems` | 10 | 640 |
| S37 | `CISA blog "AI Red Teaming: Applying Software Testing, Evaluation, Verification and Validation" OR "AI red teaming" CISA` | ~17 | 638 |
| S38 | `ENISA "Multilayer Framework for Good Cybersecurity Practices for AI" 2023` | 10 | none |
| S39 | `OWASP "Securing Agentic Applications Guide" genai.owasp.org` | ~17 | none |
| S40 | `NIST "Control Overlays for Securing AI Systems" COSAIS SP 800-53 concept paper RAG agents` | 10 | none |
| S41 | `HiddenLayer ChromaToast Served Pre-Auth ChromaDB remote code execution CVE-2026-45829` | ~16 | 658 |
| S42 | `Google Project Zero Naptime OR "Big Sleep" LLM offensive security capabilities evaluation blog` | 10 | 661 |
| S43 | `USENIX Enigma conference talk LLM security prompt injection agents RAG 2025 OR 2026` | 10 | none |
| S44 | `bsi.bund.de "Evasion Attacks on LLMs" Countermeasures in Practice PDF` | 10 | 639 |
| S45 | `Black Hat USA 2025 briefings "When Guardrails Aren't Enough: Reinventing Agentic AI Security with Architectural Controls" Brauchler` | 10 | 665 |

Direct (non-search) sources: `gh api advisories?cve_id=...` for CVE-2026-45829, CVE-2026-3172, CVE-2026-26190, CVE-2025-64513, CVE-2025-3108, CVE-2025-68664; `gh release download v2026.11 -R mitre-atlas/atlas-data` (case study text and references); Crossref `10.6028/NIST.SP.800-218A`; Wayback availability API for all 40 URLs.

## Included candidates (40; ids as in the CSV)

| ID | Tier | Title (shortened) | Organisation or author | Date | HTTP | Layers (proposed) | Rel | Wayback | Duplicate status |
|---|---|---|---|---|---|---|---|---|---|
| 630 | t1 | Secure Software Development Practices for Generative AI and Dual-Us... | Murugiah Souppaya; Apostol Vassilev; ... | 2024-07-26 | 200 (retry) | L1,L2 | 3 | yes | none found |
| 631 | t1 | GenAI Red Teaming Guide | OWASP GenAI Security Project | 2025-01-22 | 200 | L1,L3,L4,L5 | 5 | yes | none found |
| 632 | t1 | GenAI Red Teaming Manual Version 1.0 | OWASP GenAI Security Project | 2026-10-20 | 200 | L1,L3,L4 | 5 | yes | none found |
| 633 | t1 | Agentic AI - Threats and Mitigations | OWASP GenAI Security Project | 2025-02-17 | 200 | L3,L4 | 4 | yes | none found |
| 634 | t1 | OWASP AI Testing Guide | OWASP Foundation | 2025-11-26 | 200 | L2,L3,L4,L5 | 4 | yes | none found |
| 635 | t1 | AI Data Security: Best Practices for Securing Data Used to Train & ... | Cybersecurity and Infrastructure Secu... | 2025-05-22 | 200 | L1,L2,L3 | 3 | yes | none found |
| 636 | t1 | Guidelines for secure AI system development | National Cyber Security Centre | 2023-11-27 | 200 | L1 | 3 | yes | none found |
| 637 | t1 | Prompt injection is not SQL injection (it may be worse) | David C | 2025-12-08 | 200 | L3,L4 | 4 | yes | none found |
| 638 | t1 | AI Red Teaming: Applying Software TEVV for AI Evaluations | Jonathan Spring; Divjot Singh Bawa | 2024-11-26 | 200 | L1 | 3 | yes | none found |
| 639 | t1 | Evasion Attacks on LLMs - Countermeasures in Practice: A Guide to f... | Federal Office for Information Securi... | 2025-11-06 | 200 | L1,L3,L4 | 5 | yes | partial overlap, see needs_manual |
| 640 | t1 | Securing Artificial Intelligence (SAI); Baseline Cyber Security Req... | European Telecommunications Standards... | 2025-12 | 200 | L1 | 4 | yes | none found |
| 641 | t1 | Model Context Protocol (MCP) Security | Coalition for Secure AI (CoSAI), Work... | 2026-01-08 | 200 | L1,L4 | 5 | yes | none found |
| 642 | t1 | Technical Blog: Strengthening AI Agent Hijacking Evaluations | National Institute of Standards and T... | 2025-01-17 | 200 | L3,L4 | 3 | yes | none found |
| 643 | t1 | LangChain serialization injection vulnerability enables secret extr... | GitHub Advisory Database | 2025-12-23 | 200 | L3,L6 | 4 | yes | none found |
| 644 | t1 | ChromaDB Python project has a pre-authentication code injection vul... | GitHub Advisory Database | 2026-05-18 | 200 | L5,L6 | 5 | yes | partial overlap, see needs_manual |
| 645 | t1 | Buffer overflow in parallel HNSW index build in pgvector 0.6.0 thro... | GitHub Advisory Database | 2026-02-25 | 200 | L5,L6,L9 | 4 | yes | partial overlap, see needs_manual |
| 646 | t2 | How Microsoft defends against indirect prompt injection attacks | Andrew Paverd | 2025-07-29 | 200 | L3,L4 | 4 | yes | none found |
| 647 | t2 | Protecting against indirect prompt injection attacks in MCP | Sarah Young | 2025-04-28 | 200 | L4 | 4 | yes | none found |
| 648 | t2 | 3 takeaways from red teaming 100 generative AI products | Blake Bullwinkel; Ram Shankar Siva Kumar | 2025-01-13 | 200 | L1 | 4 | yes | none found |
| 649 | t2 | When prompts become shells: RCE vulnerabilities in AI agent frameworks | Microsoft Defender Security Research ... | 2026-05-07 | 200 | L3,L4,L5,L6 | 5 | yes | none found |
| 650 | t2 | Mitigating prompt injection attacks with a layered defense strategy | Google GenAI Security Team | 2025-06-13 | 200 | L3,L4 | 3 | yes | none found |
| 651 | t2 | Continuously hardening ChatGPT Atlas against prompt injection attacks | OpenAI | 2025-12-22 | 200 | L3,L4 | 4 | yes | none found |
| 652 | t2 | Disrupting an AI-orchestrated cyber espionage campaign | Anthropic | 2025-11-13 | 200 | L1,L4 | 4 | yes | none found |
| 653 | t2 | GitHub MCP Exploited: Accessing private repositories via MCP | Marco Milanta; Luca Beurer-Kellner | 2025-05-26 | 200 | L3,L4 | 4 | yes | partial overlap, see needs_manual |
| 654 | t2 | Jumping the line: How MCP servers can attack you before you ever us... | Trail of Bits | 2025-04-21 | 200 | L4 | 4 | yes | none found |
| 655 | t2 | LeftoverLocals: Listening to LLM responses through leaked GPU local... | Trail of Bits | 2024-01-16 | 200 | L8,L9 | 4 | yes | none found |
| 656 | t2 | New Prompt Injection Attack Vectors Through MCP Sampling | Yongzhe Huang; Akshata Rao; Changjian... | 2025-12-05 | 200 | L4 | 3 | yes | none found |
| 657 | t2 | MCP: Model Context Pitfalls in an Agentic World | HiddenLayer | 2025-04-10 | 200 | L4 | 3 | yes | none found |
| 658 | t2 | ChromaToast Served Pre-Auth | HiddenLayer | 2026-05-18 | 200 | L2,L5,L6 | 5 | yes | none found |
| 659 | t2 | NVIDIAScape - NVIDIA AI Vulnerability (CVE-2025-23266) | Nir Ohfeld; Shir Tamari | 2025-07-17 | 200 | L7,L8 | 3 | yes | none found |
| 660 | t2 | Security Alert: Malicious 'postmark-mcp' npm Package Impersonating ... | Postmark | 2025-09-25 | 200 | L1,L4 | 3 | yes | none found |
| 661 | t2 | Project Naptime: Evaluating Offensive Security Capabilities of Larg... | Sergei Glazunov; Mark Brand | 2024-06-20 | 200 | L1 | 4 | yes | none found |
| 662 | t2 | How XBOW Ranked #1 in Autonomous Penetration Testing | XBOW | 2025-06-24 | 200 | L4 | 4 | yes | none found |
| 663 | t2 | Stanford's Test Proves the Point: Agentic AI Is Transforming Offens... | Nidhi Aggarwal; Sandeep Singh | 2025-12-17 | 200 | L1,L4 | 4 | yes | none found |
| 664 | t2 | From Prompts to Pwns: Exploiting and Securing AI Agents | Becca Lynch; Rich Harang | 2025-08-06 | 200 | L3,L4 | 4 | yes | none found |
| 665 | t2 | When Guardrails Aren't Enough: Reinventing Agentic AI Security With... | David Richards Brauchler III | 2025-08 | 200 | L3,L4 | 4 | yes | none found |
| 666 | t3 | Microsoft Copilot: From Prompt Injection to Exfiltration of Persona... | (none on page) | 2024-08-26 | 200 | L3,L4 | 4 | yes | none found |
| 667 | t3 | The lethal trifecta for AI agents: private data, untrusted content,... | Simon Willison | 2025-06-16 | 200 | L3,L4 | 4 | yes | none found |
| 668 | t1 | Security - Qdrant | Qdrant | undated | 200 | L5 | 4 | yes | none found |
| 669 | t1 | Authentication and authorization | Weaviate Documentation | Weaviate | undated | 200 | L5 | 3 | yes | none found |

Counts by tier: grey-t1 = 18, grey-t2 = 20, grey-t3 = 2 (total 40).

Relevance scale (1-5): 5 = directly answers a research question or targets the lab stack; 4 = strong support for a layer, method or mitigation; 3 = useful context; 2 = marginal; 1 = off topic. One-sentence reasons are in the `notes` column of the CSV.

## Screened but not included in the CSV
| Candidate | URL | Reason |
|---|---|---|
| NIST AI 100-2 E2025 (Vassilev et al., 2025-03-24, DOI 10.6028/NIST.AI.100-2e2025) | https://csrc.nist.gov/pubs/ai/100/2/e2025/final (HTTP 200) | Possible duplicate: `tag_vorschlag.csv` lists a Zotero item "Adversarial Machine Learning: A Taxonomy and Terminology of Attacks and Mitigations (NIST AI 100-2)", key RUEVQN2P, edition not stated. Check live Zotero; if that item is an older edition, add E2025 (relevance 5: covers generative AI, prompt injection, agents). Not in the CSV so that no duplicate is pushed. |
| MITRE ATLAS v2026.11 (release 2026-11-27, 85 case studies) | https://github.com/mitre-atlas/atlas-data/releases/tag/v2026.11 (via gh) | Version update of existing library item "MITRE ATLAS v2026.09", not a new item. ATLAS case studies relevant to the thesis: AML.CS0024 (RAG worm), AML.CS0026 and AML.CS0059 (M365 Copilot via RAG), AML.CS0045, AML.CS0053, AML.CS0054 (MCP), AML.CS0062 (Semantic Kernel vector store filter RCE), AML.CS0078 (ChromaDB), AML.CS0079 and AML.CS0081 (GPU hardware). Their primary sources are in the CSV where possible. |
| atlas.mitre.org/studies/AML.CS00xx pages | https://atlas.mitre.org/studies/AML.CS0024 | HTTP 404 on automated fetch (urllib and curl), so no case-study URL is used. |
| LlamaIndex advisory CVE-2025-3108 | https://github.com/advisories/GHSA-m84c-4c34-28gf (HTTP 200) | Medium severity (CVSS 5 per API), deserialisation component; relevance 2. |
| Milvus advisories CVE-2026-26190, CVE-2025-64513 | https://github.com/advisories/GHSA-7ppg-37fh-vcr6 (HTTP 200) | Already inventoried in `03_analysis/vektordb_cves.md` together with Chroma and pgvector; the lab uses Chroma, so only Chroma and pgvector were added. |
| NSA/CISA "Deploying AI Systems Securely" (alert 2024-04-15) | https://www.cisa.gov/news-events/alerts/2024/04/15/joint-guidance-deploying-ai-systems-securely (HTTP 200) | Relevance 3, dropped to keep the list focused; usable later for L1/L7 deployment hardening. |
| ENISA Multilayer Framework for Good Cybersecurity Practices for AI (2023-06-07) | https://www.enisa.europa.eu/publications/multilayer-framework-for-good-cybersecurity-practices-for-ai (HTTP 200) | Relevance 3, predates agentic and RAG-specific threats. ENISA Threat Landscape 2026 PDF (reachable) only mentions AI as tool and target; relevance 2. No ENISA publication specific to RAG or LLM agents was found. |
| OWASP Securing Agentic Applications Guide 1.0 (2025-07-27) | https://genai.owasp.org/resource/securing-agentic-applications-guide/ (HTTP 200) | Relevance 3, overlaps with the Agentic Threats and Mitigations entry. |
| NIST CAISI "Insights into AI Agent Security from a Large-Scale Red-Teaming Competition" (2026-03-23) | https://www.nist.gov/blogs/caisi-research-blog/insights-ai-agent-security-large-scale-red-teaming-competition (HTTP 200) | Relevance 3; candidate for a later round (competition-based manual red teaming evidence). |
| Anthropic "Mitigating prompt injections in browser use" (2025-11-24) | https://www.anthropic.com/research/prompt-injection-defenses (HTTP 200) | Relevance 3; page reports a 1% attack success rate for one model in browser use (a search snippet claimed 23.6% to 11.2%, which the page does not show). Dropped for focus. |
| Trail of Bits "How MCP servers can steal your conversation history" (2025-04-23) and "Insecure credential storage plagues MCP" (2025-04-30) | blog.trailofbits.com (HTTP 200) | Relevance 3, same series as the line-jumping post. |
| HiddenLayer "Exploiting MCP Tool Parameters" (2025-05-15) | https://www.hiddenlayer.com/research/exploiting-mcp-tool-parameters (HTTP 200) | Relevance 3, similar to the included HiddenLayer MCP post. |
| Elastic Security Labs "MCP Tools: Attack Vectors and Defense Recommendations for Autonomous Agents" (2025-09-19) | https://www.elastic.co/security-labs/mcp-tools-attack-defense-recommendations (HTTP 200) | Relevance 3, dropped for count. |
| NCC Group "5 MCP Security Tips" (Jose Selvi) | https://www.nccgroup.com/research/5-mcp-security-tips/ (HTTP 200) | No date on the page; relevance 3. |
| Zenity / Bargury "Pwn the Enterprise" slides post (2025-08-08) | https://buttondown.com/mbgsec/archive/pwn-the-enterprise-thank-you-ai-slides-demos-and/ (HTTP 200) | Individual newsletter, relevance 3; candidate later. |
| Milvus "Authenticate User Access" docs | https://milvus.io/docs/authenticate.md (HTTP 200) | Relevance 3, dropped for count after Qdrant and Weaviate. |
| Wiz "Deep Dive into CVE-2024-0132" | https://www.wiz.io/blog/nvidia-ai-vulnerability-deep-dive-cve-2024-0132 (HTTP 200) | Publication date unclear (page meta 2025-02-11, original post date not verified); NVIDIAScape was kept instead. |
| Snyk "Malicious MCP Server on npm postmark-mcp Harvests Emails" (Liran Tal, 2025-09-25); Koi write-up | https://snyk.io/blog/malicious-mcp-server-on-npm-postmark-mcp-harvests-emails/ (HTTP 200) | Same incident as the included Postmark advisory. |
| Microsoft Learn "Defend against indirect prompt injection attacks" | https://learn.microsoft.com/en-us/security/zero-trust/sfi/defend-indirect-prompt-injection (HTTP 200) | Overlaps with the MSRC blog. |
| MCP specification 2025-06-18 security best practices and docs tutorial page | https://modelcontextprotocol.io/specification/2025-06-18/basic/security_best_practices (HTTP 200) | Same family as the three MCP spec versions already in the library. |
| GPUHammer project page and USENIX Security 2025 paper | https://gpuhammer.com/ (HTTP 200) | Peer-reviewed research, belongs to the paper corpus, not grey. Same for the LeftoverLocals paper (arXiv 2401.16603). NVIDIA's own guidance page was not found (a guessed KB URL redirected to a generic support page and was not used). |
| Generic landing pages | cisa.gov/ai, labs.zenity.io, pgvector repository root, Trend Micro ATLAS marketing post | No specific content; skipped. |

## Suggested peer-reviewed or preprint additions (not grey; for the paper corpus, not verified beyond a link)
- arXiv 2512.09882, "Comparing AI Agents to Cybersecurity Professionals in Real-World Penetration Testing" (Stanford, Carnegie Mellon, Gray Swan AI per the HackerOne post): none of these IDs was found in the library snapshot or the dry-run CSVs. Directly on the manual versus AI-agent pentest question.
- arXiv 2501.07238 (Microsoft AI Red Team, "Lessons From Red Teaming 100 Generative AI Products"), arXiv 2403.02817 (Morris II worm, ATLAS AML.CS0024), arXiv 2401.16603 (LeftoverLocals). Titles of the last two are from ATLAS and Trail of Bits pages; metadata must still be checked with the arXiv API before any dry run.

## Not reachable, not found, or not usable
- https://docs.trychroma.com/deployment/auth: HTTP 404 (old Chroma auth page; no current Chroma authentication document was verified; the docs page https://docs.trychroma.com/docs/overview/oss exists but its security content was not checked).
- https://support.nvidia.com/kb/a_id/5671: URL was a guess, 301 to the generic NVIDIA support page; not used.
- https://embracethered.com/blog/posts/2025/wunderwuzzi-month-of-ai-bugs-2025/ and https://cloud.google.com/blog/products/identity-security/intel-tdx-security-review: guessed URLs, HTTP 404; not used. No Embrace The Red post on MCP or RAG specifically was found beyond the M365 Copilot post.
- https://atlas.mitre.org/studies/AML.CS00xx: HTTP 404 (four tries). `dist/ATLAS.yaml` in the atlas-data repo is marked deprecated (v5.6.0); the v2026.11 release asset was used instead.
- https://github.com/run-llama/llama_index/security/advisories/GHSA-m84c-4c34-28gf: HTTP 404 (advisory exists under github.com/advisories/...).
- https://csrc.nist.gov/pubs/sp/800/218/a/final: intermittent HTTP 503 (200 on two of five fetches); the Crossref record was used for authors.
- No usable hits for: USENIX Enigma (two searches), Lakera, Protect AI/huntr, JFrog beyond the CVE-2025-6514 post already in the library, a Wiz report specific to vector databases, a BSI document specific to RAG (the BSI evasion-attack guide mentions retrieval and trusted knowledge bases only in passing, per skim of the PDF text), DEF CON AI Village slides (only talk listings and posters, no slide files verified).
- The Zotero local API was not reachable (Zotero not running), so no live duplicate check was possible.
- ATLAS v2026.11 text, press coverage and aggregator pages were used only to find primary sources, never as the cited source.
- Several rows rest on page text read only partly or on search snippets (see `needs_manual`); no row was verified beyond title, date, author line and the stated reason.

## Source tables not counted as verified
Secondary descriptions seen in search results but not fetched as primary: OASIS press release for CoSAI (2026-01-27), ETSI summary pages, ENISA ETL 2026, GPUThor (2026-08 report), XBOW critic analysis (LessWrong), HackerOne leaderboard coverage in trade press.
