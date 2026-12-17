LLM reading (Claude), unverified by the author.

# Tool repositories: RedTeam-Tools, ArtexPot, sapper-v2 (2026-12-17)

## Method
Date: 2026-12-17. Read-only; nothing cloned, installed or run.
- `gh api repos/<o>/<r>` (metadata), `gh api repos/<o>/<r>/commits?per_page=1` (last commit), `gh api repos/<o>/<r>/readme` and `/contents` (README, file list).
- sapper-v2 only: `/contents/DISCLAIMER.md`, `/contents/install.sh` (grep for curl/wget/sudo/pip only).
- ArtexPot: `gh api orgs/NebuSec/repos`.
- Hugging Face (public API via fetch): models search "sapper", models/spaces/datasets by author N1nEmAn.
- Star counts are as of the API call and change. Claims in the READMEs (champion rank, 33 of 36 runs, token counts) are the authors' own and NOT verified.

## 1. A-poc/RedTeam-Tools
Verified metadata: full name A-poc/RedTeam-Tools; description "Tools and Techniques for Red Team / Penetration Testing"; license none (API: null); language none (Markdown only); stars 10977; created 2022-09-19; last commit 2026-04-18 (merge of PR #12, add goshs); archived: no.

What it is: a README-only curated list of 150+ red-team tools and tips (19 "Red Team Tips", then tools by MITRE ATT&CK-style phases such as recon, exfiltration). Contains links and short command snippets (for example Defender evasion tips, mimikatz handling). No code of its own. Warning in README: informational and educational use only.

Relation to thesis: manual strand only, as a generic checklist of classic pentest tooling (network, web, Windows/AD). It has no RAG, LLM or MCP content (README head read only; full-text grep for rag/mcp/llm: to check). Possible mapping to L2 to L5 infra layers of the lab (network scan, container, host), but the lab is Linux docker-compose, so most Windows/AD content is out of scope.

Quality and risks: very popular, but a link list; no license means no reuse rights for text (linking and citing is fine). Offensive tips (AV evasion, phishing) are not relevant to scope; do not copy. Last commit about 8 months before the check date, low activity.

Recommendation: DISCUSS (at most one line in "GitHub & tools" as a general tool catalogue). Do not use as a source for claims; better cite the actual tool docs (nmap, Burp, etc.) used in the lab.

## 2. NebuSec/ArtexPot
Verified metadata: full name NebuSec/ArtexPot; description "Honeypots that hack the hacking agent back"; license: GitHub reports NOASSERTION, README says PolyForm Noncommercial 1.0.0 (research, teaching, personal use ok; commercial not); language Python; stars 1558; created 2026-11-30; last commit 2026-12-01 (add authorized-use disclaimer); archived: no. Owner is the organization "Nebula Security" (NebuSec); its other repos: CyberMeowfia (CVE PoCs, Apache-2.0), nebu-skill, nebu-plugin.

What it is: seven Docker-based honeypots aimed at autonomous AI pentest agents, specifically ARTEX. Each honeypot offers lures (leaked git repo, pickled backups, hidden form field, .pyc, vendor PoC, ops repo, private SDK) whose normal handling by the agent executes attacker code inside the agent's own container. README says "no prompt injection anywhere" and claims 33 of 36 runs hooked against stock ARTEX (author claim, unverified). A write-up is linked at nebusec.ai/research/artexpot/ (not fetched: to check). `./demo.sh all` builds everything in Docker on localhost.

ARTEX relation: README states "ARTEX is an autonomous AI pentest agent: give it a URL and it attacks" and ArtexPot targets it. Whether this is the same ARTEX as the thesis agent (human -> MCP -> ARTEX): to check with the owner (same name and purpose, but no source in hand ties the vendor to the thesis agent version).

Relation to thesis: AI strand, directly. It shows that an AI pentest agent can itself be attacked by the artifacts it fetches (deserialization, git checkout hooks, compiled helpers), a threat to the testing setup. Relevant for the thesis threat model of the agent side, MCP tool trust and agent sandboxing (agent container isolation), and as a risk to our lab runs: the lab hosts targets the agent interacts with, and the agent's host must be isolated. It is not about RAG data poisoning (L1 to L9 mapping: closest to L1 supply chain and tool/agent runtime; to check by owner). Also useful for a limitations section (AI agent safety during testing).

Quality and risks: very new (created 17 days before check), star count high for age (organic vs promoted: to check). Contains working C2 and implant generation code (loader, DH handshake, in-memory implant) used for offensive purposes against agents: handle as offensive tooling, read docs only. Do not run against anything outside the own lab. Licence is noncommercial: fine for thesis use, but not an OSI open-source license. Vendor is also the ARTEX-related party, so promotional bias is possible.

Recommendation: DISCUSS (cite as a related-work/risk example for AI-agent attack surface, not as a tool to use). Do not deploy it unless the owner explicitly decides to test the ARTEX agent against it, and then only in an isolated network within written scope.

## 3. N1nEmAn/sapper-v2
Verified metadata: full name N1nEmAn/sapper-v2; description "The first fruit of the Nuwa tree, an autonomous AI pentest legion (634-team champion, 8h unattended, 1B tokens beat 4.5B)..."; license MIT; language Python; stars 3096; created 2026-10-30; last commit 2026-12-08 (docs; co-authored by Claude); archived: no; homepage https://github.com/N1nEmAn/nvwabase. Topics include ai-security, claude-code, ctf, pentest, multi-agent.

What it is: a multi-agent orchestration harness for autonomous pentesting. An AI commander dispatches generals and soldiers (agent CLIs such as Claude Code, spawned via tmux) and a watchdog keeps them running; findings are stored in a layered "fact-intent graph" (title, summary, evidence). Built for the Tencent Cloud Intelligent Attack-Defense Challenge (CTF); README claims 1st of 634 teams (80.18/100), GeekCon 2026 First Prize and 1B vs 4.5B tokens (author claims, unverified; design article is on WeChat, Chinese). Model and agent are swappable. README says running outside the competition needs a platform API stub (BENCHMARK_BASE_URL).

Hugging Face: no related model, space or dataset found. HF API search "sapper" returned only unrelated models by author adiwakchoure; author N1nEmAn has no public models, spaces or datasets (empty lists). The README contains no Hugging Face link (grep). The owner may have seen it through a repost or another page: to check.

Relation to thesis: AI strand, as an open alternative or comparison to ARTEX for an AI pentest agent architecture (multi-agent, shared memory graph). Relevant to agent memory/state (the graph as a swappable memory store, a possible poisoning surface, README itself mentions a poisoned fact problem) and to the comparison manual vs AI. It is CTF-oriented, not RAG- or MCP-specific, and not designed for a docker-compose lab without adaptation. Mapping to L1 to L9: none direct; agent memory only loosely.

Quality and risks: MIT, active (last commit 8 days before check), but only about 7 weeks old; unusual positioning ("Nuwa Test", civilization framing, planned "accountability tracer" markings in future versions, including silent updates, per DISCLAIMER.md). A tracer shipping via silent update is a telemetry/trust concern if ever installed. Agents run with permissive shell access and need model keys (credential handling: to check). install.sh uses set -euo pipefail, says stdlib only, no pip (grep only; full audit: to check). Size 28 MB, unreviewed. Offensive autonomous tool: do not run without written scope. Competition claims unverified.

Recommendation: DISCUSS (related work for AI pentest agent design, cite with the claims marked as author-reported). Not for use in the thesis experiments (ARTEX is the specified agent). Reject installing it; open question: where the Hugging Face link came from.

## Open questions
- Is ARTEX in the thesis the NebuSec ARTEX targeted by ArtexPot?
- Source of the Hugging Face lead for sapper-v2.
- Full-text check of RedTeam-Tools for RAG/LLM/MCP entries.
- Read nebusec.ai/research/artexpot/ before citing the 33 of 36 figure.
