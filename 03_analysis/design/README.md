# 03_analysis/design

Design documents: lab architecture, red-team hypotheses, the central attack-pattern finding and the secure blueprint. All four are drafts dated 2026-10-13, content in German.

[Back to `03_analysis/`](../README.md) | [Back to repository root](../../README.md)

## Contents

| File | Purpose | Open it when |
|---|---|---|
| [`03_analysis/design/architecture_sketch.md`](architecture_sketch.md) | Smallest on-prem system (Docker Compose, local open-weight models) in which agent-mediated cross-tenant escalation via the MCP tool layer can be reproduced and measured per hardening level. Used by the other three files. | Before building or describing the lab. |
| [`03_analysis/design/redteam_hypotheses.md`](redteam_hypotheses.md) | Red-team hypotheses H1 to H4 for RAG + MCP + agents, with rules of engagement (own lab only). Builds on `03_analysis/design/architecture_sketch.md`, `01_literature/data/sources.csv`, `02_method/attack_methodology.md`, `03_analysis/design/consistent_attack_pattern.md`. | You plan attack experiments. |
| [`03_analysis/design/consistent_attack_pattern.md`](consistent_attack_pattern.md) | Result of the negative search (`01_literature/search/negative_search_method.md`): the recurring pattern across single defence layers; the central claim of the thesis. | You need the core argument. |
| [`03_analysis/design/secure_blueprint.md`](secure_blueprint.md) | How to run a RAG/MCP/agent system as securely as possible: classic infrastructure topics (Docker, secrets, identity, databases, network, formats) applied to the architecture, with sources. | You plan mitigations. |

Diagrams for this architecture: `03_analysis/diagrams/`.

## How to use and update

1. Start with `architecture_sketch.md`; the other files build on it.
2. Change the architecture only together with the hypotheses that depend on it.
3. Add a row to the table above for every new file.
