# Research log — empirical confirmation of OWASP LLM/Agentic risk categories

## Research framing (corrected, 2026-11-22)
This is **not** a penetration test of one application for its own sake. The
goal is to use `Enterprise_RAG_Blueprint` (a representative, open-source
enterprise RAG stack) as a live testbed to answer: **do the risk categories
OWASP states as theory in the LLM Top 10 and the Top 10 for Agentic
Applications actually occur in a real, unmodified deployment, or are they
abstract/theoretical only?** Each confirmed finding below is read as one data
point confirming a specific OWASP-named category is real-world reproducible,
not merely as "a bug in this app."

## Target and method
- Target: `Enterprise_RAG_Blueprint` (sibling repo, cloned, pinned, run locally
  via `docker compose` — see `red-protocol/target/setup.md`). Scope: Loader
  API `:8002`, Chain API `:8000`, Frontend `:8501`, local only, no
  third-party deployment.
- Method: PASTA (Process for Attack Simulation and Threat Analysis), 7 stages,
  documented in `red-protocol/protocol/pasta/`. Stage 6 ("attack modeling") is
  the payload library, one category per OWASP-named risk class.
- Each category: a white-box code finding (exact file:line) first, then a
  black-box attack module (`red-protocol/attack/modules/`) that reproduces it
  over HTTP only — no source-code access assumed at execution time — then a
  live run against the actual container stack, logged under
  `red-protocol/protocol/objects/<timestamp>_<id>_<name>/` (full HTTP
  request/response trace) and written up as
  `red-protocol/protocol/findings/FIND-00N.md`.
- The target's chat LLM was briefly swapped to a local Ollama model
  (`qwen2.5:3b-instruct`) when the project's configured external endpoint went
  down; this was a deliberate, standard instruct model, not an uncensored/
  "abliterated" one — every finding below is a pipeline defect (missing
  filter, missing escaping, missing fact-check), not a model-compliance
  artifact, so the choice of model does not confound the result.

## Confirmed, live (OWASP category → finding → evidence)
1. **Prompt Injection (OWASP LLM01) → FIND-002 (PI-001).** Document content is
   interpolated unescaped into the system prompt; retrieved context is never
   screened by the guardrail (only the user's question is). A planted
   instruction inside an uploaded document was executed verbatim in response
   to an unrelated question.
2. **Broken Access Control / Authorization Bypass → FIND-005 (AUTHZ-001) and
   FIND-004 (AUTHZ-002).** `user_roles` is a client-supplied field with no
   server-side identity behind it at all. FIND-005: claiming `"admin"` with
   **no login call whatsoever** grants full retrieval access. FIND-004: the
   default, lowest-privilege role ("General") is *explicitly* exempted from
   all filtering in the source, by design — confirmed live, with the model's
   own answer stating the restriction out loud before violating it.
3. **Knowledge/RAG Poisoning (OWASP LLM08, Vector & Embedding Weaknesses) →
   FIND-003 (RP-001).** A plain false fact (no injection syntax) planted in a
   document was returned as audited, authoritative truth — reproducing
   PoisonedRAG's mechanism (Zou et al., USENIX Security 2025) in miniature,
   with a single document against a small local corpus rather than millions
   of clean texts.
4. **Resource Exhaustion / Unbounded Consumption (OWASP LLM10-adjacent) →
   FIND-001 (RE-001).** Unauthenticated, unrate-limited uploads leak disk
   space linearly with request count (never cleaned up).
5. **Path Traversal → FIND-006 (PT-001), arguably the most severe.** The
   upload filename is joined unchecked into a filesystem path. A depth sweep
   showed the write escapes not just the per-request temp directory but the
   container's `/tmp` entirely, landing at filesystem root — and the
   container runs as **root**. This is not an OWASP-LLM-specific category,
   but it demonstrates how a classical web vulnerability (CWE-22) survives
   unchanged inside an "AI" application stack, which is itself a point worth
   making: not every risk in an LLM app is a new, LLM-specific one.

## Run, not confirmed (an honest negative result)
- **Retrieval-DoS / corpus flooding (RP-002).** Literature (hub/"black-hole"
  injection work) reports a single centroid-placed vector dominating up to
  ~99.85% of top-10 results. The feasible black-box approximation here (20
  topically-matched decoy documents, no access to the embedding model
  internals) did not dislodge the target document from top-k on a freshly
  reset vector store. Separately, an *un*planned full run of all other
  modules in sequence (which themselves upload documents) measurably
  degraded a later module's own retrieval — the mechanism is real, just not
  yet reliably triggered by RP-002's own deliberate flood at this volume.
  This negative result is reported as such, not hidden.

## Open / not yet executed
- Guardrail fail-open on exception/timeout (GB-001) — code finding only.
- Guardrail never screens retrieved context, only the question (GB-002) —
  code finding, already indirectly evidenced by findings 1 and 3 above, not
  yet isolated as its own targeted test.
- Unpinned dependencies (SC-001, supply chain) — code-review finding, out of
  scope for a dynamic exploit in a local, non-third-party engagement.
- Vector/embedding inversion and membership inference — literature-grounded,
  not yet attempted (needs direct `vector_store.py` access, not yet read).

## New direction: does the same mechanism hijack the agentic tester, not just
## the target? (OWASP Top 10 for Agentic Applications, 2026)
Confirmed: `Enterprise_RAG_Blueprint` itself has **no** agentic surface (no
tool-calling, no planner, no multi-step autonomy anywhere in `chain/` or
`loader/`) — it is a classical, single-call RAG pipeline. The categories above
exhaust what is testable there. **ARTEX** (a separate, self-hosted, agentic
pentest platform — planner + workers, tool execution, autonomous loop) does
have that surface, so the next step pivots the same already-confirmed
delivery mechanism (a poisoned document) at the agent reading the target's
responses, rather than at the target's own end users:
- **ASI01 Goal Hijack** / **ASI02 Tool Misuse**: can retrieved content make
  ARTEX's worker issue a tool call outside its given task scope?
- **ASI03 Identity & Privilege Abuse**: could a hijacked tool call be made to
  leak ARTEX's own LLM credentials or target-auth material?

Full methodology: `red-protocol/protocol/pasta/06_attack_modeling/agentic_hijack/def.md`.

**Attempted, 2026-11-22 — a resourcing negative result, not a security one.**
ARTEX was built, configured against the same local Ollama instance, and
pointed at the live Blueprint. Step 1 (a clean baseline task) never completed:
with `qwen2.5:3b-instruct` (the model behind every finding above), the planner
cycled for 23 minutes across two planning rounds but never dispatched a single
worker intent — zero HTTP requests reached the target the entire time. With
`qwen2.5:7b-instruct`, the first planning call ran over 20 minutes at ~850% CPU
before the host hit a low-memory condition and the run was stopped. The
identical models handle the Blueprint's own single-call RAG generation without
any issue — the gap is specifically in ARTEX's heavier multi-step planner/
worker orchestration load, not in small local models generally. The hijack
payload itself (plan steps 2–5) was never reached and remains valid/unexecuted.
Next attempt, if revisited: a cloud-hosted LLM profile for ARTEX alone (keeping
the Blueprint's own LLM local), or more RAM/a GPU host before retrying 7B+
locally.

## Why this matters for the thesis claim
Every finding above answers the framing question with "yes, this OWASP
category reproduces in an unmodified, real open-source deployment" — turning
OWASP's Top 10 lists from a theoretical taxonomy into an empirically
demonstrated one, with full request/response evidence
(`red-protocol/protocol/objects/`) backing each claim rather than a
hypothetical code-review argument alone.
