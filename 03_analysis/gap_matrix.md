# Gap-Matrix (aktualisiert 13.10.2026, Phase 2)

> Stand 13.10.2026, teils überholt (Quellenzahl, Tags). Aktueller Zählstand: 00_project/STATUS.md.

Legende: ● gut belegt · ◐ teilweise/einzeln · ○ nicht gefunden · Nummern = Zeilen in `01_literature/data/sources.csv`. Änderungen gegenüber Phase 1 sind mit (neu) oder (korrigiert) markiert.

| Bedrohung (OWASP) | Mitigation | Empirisch V/N | Enterprise/On-Prem/Multi-Tenant | Threat Modeling | LINDDUN/DSGVO | Lückentyp |
|---|---|---|---|---|---|---|
| Indirekte Prompt Injection über Dokumente (LLM01:2026, ASI01) | ● | ◐ STRIDE-AI 80->15 % (#37); Arceo 80,0 %/62,2 % -> 0 % gated (#2, korrigiert) | ◐ | ● (#36, #1, #37) | ◐ DSK-OH nennt keine Prompt Injection (#48, neu) | Empirical (kombinierte Architektur) |
| Cross-Tenant-Leakage im Vector Store (LLM09:2026) | ● | ● Arceo 0 % gated (#2), 0,2 % vs 0 % (#32) | ● | ◐ | ◐ DSK-OH: Mandantentrennung/Rechte-Rollenkonzept (#48, neu) | weitgehend geschlossen; nur Kontrollbedingung |
| **Tool-vermittelte Offenlegung** (Tools mit Agent-Credentials; ASI03, LLM03:2026, MCP02/07) (neu als eigene Zeile) | ◐ architektonisch (#2), Intent-Autorisierung (#55, nicht MCP) | ○ in #2 ausdrücklich nicht gemessen | ◐ (#2 Cloud-Modell, 3 synthetische Tenants) | ◐ | ○ (DSK-OH deckt Tool-Layer nicht ab) | **Empirical + Population/Context (Hauptlücke)** |
| Confused Deputy / Token Passthrough (MCP07, ASI03) | ● normativ (#62: "MUST NOT accept tokens not issued for the MCP server") | ○ für nutzergebundene Tokens in RAG-Pipeline | ◐ (#19, #15, #54) | ◐ | ○ | Empirical + Practical-Knowledge Conflict: Spec fordert Auth, Praxis: 40,55 % ohne Auth, alle 119 OAuth-Server fehlerhaft (#53, neu) |
| MCP-Protokoll-Härtung (Attestierung, Nachrichtenauth) (MCP03/07) (neu) | ◐ | ● MCPSec 52,8 -> 12,4 % (#52) | ○ | ◐ | ○ | Replikation/Übertragung auf Multi-Tenant |
| Tool Poisoning / Rug Pull / Shadowing (MCP03, ASI04) | ◐ | ◐ (#52) | ○ | ● (#3, #4) | ○ | Empirical |
| Tenant-übergreifende Interferenz in geteiltem Zustand (neu) | ◐ | ● Tenant-Scoping 54/60 -> 0/60 (#57, LLM-Gateway) | ● | ○ | ○ | Übertragung auf RAG/MCP |
| RAG-Poisoning (LLM05:2026, ASI06) | ◐ | ◐ | ○ | ◐ | ○ | Evidence, Population |
| Embedding Inversion (LLM09:2026) | ◐ | ◐ | ○ | ○ | ◐ | nur modellieren |
| Supply Chain MCP-Server (MCP04, ASI04) | ● | ◐ | ○ | ◐ | ○ | Population/Context |
| Auditability/Logging (MCP08) | ◐ | ○ | ◐ | ◐ | ◐ | Empirical, Theoretical |
| Zero-Click-Exfiltration in Produktion (EchoLeak #61, neu) | ◐ | ○ | ● (Enterprise-Produkt) | ◐ | ○ | Beleg für Relevanz |
| DSGVO Art. 5/25/32 für RAG | ◐ DSK-OH (#48) | ○ | ◐ | ○ | ◐ | Methodological; DSK deckt RAG, nicht Tool-Layer |

## Lückenaussage (Entwurf)
Nicht belegt ist eine **gemessene Härtung der Tool-Schicht (MCP) in einer Multi-Tenant-On-Prem-RAG-Architektur**, in der der Vector-Store-Prefilter bereits wirkt, aber ein Service-Account-Pfad weiterhin Cross-Tenant-Zugriff zulässt. Abgrenzung: Raciti (#1, kein RAG/Multi-Tenancy im Zenodo-Material), Arceo & Narsing (#2, Tool-Disclosure ungemessen, Cloud-Modell), MCPSec (#52, Protokollebene), IGAC (#55, kein MCP), Cooldown Landmines (#57, kein RAG/MCP), DSK-OH (#48, kein Tool-Layer).

Offen bis zum Volltext: Raciti (#1) und BSI-Leitfaden (#50).
