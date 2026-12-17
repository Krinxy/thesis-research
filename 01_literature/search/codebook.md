# Codebuch für Zotero-Tags (Version 0.1, 13.10.2026)

> Stand 13.10.2026, teils überholt (Quellenzahl, Tags). Aktueller Zählstand: 00_project/STATUS.md.

Regeln
1. Jede Quelle erhält genau **eine Primärkategorie** (Collection unter `03_Korpus`); Mehrfachzuordnung nur über zusätzliche Collections, nicht über Tags.
2. Tags sind klein geschrieben, Format `präfix:wert`. Versionen stehen im Wert (`owasp:LLM09:2026`).
3. Im Zweifel `scr:unsicher` lassen; kein Tag ohne Beleg im Volltext oder Abstract.
4. Reliabilität: 10 % der Quellen (zufällig, Seed festhalten) nach einer Woche erneut codieren und Übereinstimmung (Cohens Kappa oder einfache Übereinstimmung) in `02_method/` protokollieren.

| Präfix | Werte | Definition und Abgrenzung |
|---|---|---|
| `scr:` | `include`, `exclude`, `unsicher` | Screening-Status. `include`: beantwortet mindestens eine RQ und erfüllt Qualitätsstufe. `exclude`: Grund in Zotero-Notiz. |
| `src:` | `white`, `preprint`, `grey-t1`, `grey-t2`, `grey-t3` | White = begutachtetes Venue. Preprint = arXiv/SSRN ohne Begutachtung. Grey-Tiers nach AACODS: t1 normativ/Behörde/Standard/CVE-Advisory, t2 Herstellerforschung mit Primärbeleg, t3 Blog/Marketing (nur Hintergrund). Tier wird vom Autor vergeben. |
| `peer:` | `yes`, `no` | Begutachtung nachgewiesen (Venue-Seite). Preprint mit späterer Annahme: `yes` erst nach Verifikation. |
| `ev:` | `konzept`, `poc`, `empirisch`, `vn` | Höchste Evidenzstufe der Quelle. `konzept`: Taxonomie/Argumentation. `poc`: einzelner Exploit/Prototyp ohne systematische Messung. `empirisch`: Messung/Benchmark/Feldstudie. `vn`: Vorher/Nachher-Messung einer Mitigation mit Kennzahlen. Gilt auch für THREATS (in-the-wild/CVE = `poc` oder `empirisch`). |
| `owasp:` | `LLM01:2026` bis `LLM10:2026`, `ASI01` bis `ASI10`, `MCP01:2025` bis `MCP10:2025` | Manuell vergeben (Denkarbeit des Autors). Mehrfach erlaubt. Alte IDs (`LLM08:2025`) nur, wenn die Quelle sie nennt, und mit Mapping-Notiz. |
| `stride:` | `S`, `T`, `R`, `I`, `D`, `E` | Bedrohungskategorie im Sinne von STRIDE, die die Quelle primär adressiert. |
| `linddun:` | `L`, `I`, `Nr`, `D`, `Dd`, `U`, `Nc` | Linking, Identifying, Non-repudiation, Detecting, Data disclosure, Unawareness, Non-compliance. |
| `comp:` | `vectorstore`, `embedding`, `llm`, `orchestrator`, `mcp-server`, `mcp-client`, `idp`, `policy`, `tooling`, `audit` | Architekturkomponente im Fokus. |
| `tb:` | `user-orch`, `orch-llm`, `orch-mcp`, `mcp-backend`, `ingest`, `tenant` | Vertrauensgrenze (siehe `03_analysis/design/architecture_sketch.md`). |
| `mit:` | `abac`, `rls`, `prefilter`, `token-exchange`, `audience-binding`, `allowlist`, `hitl`, `audit-log`, `sandbox`, `detector`, `attestation` | Mitigationstyp, falls die Quelle eine bewertet. |
| `ctx:` | `onprem`, `cloud`, `multitenant`, `single-tenant`, `enterprise`, `gdpr` | Einsatzkontext, den die Quelle tatsächlich adressiert (nicht nur nennt). |

Hinweise zur Anwendung
- `ev:vn` nur bei echter Gegenüberstellung mit/ohne Mitigation (z. B. MCPSec 52,8 % -> 12,4 %, Arceo gated/ungated).
- Zurückgezogene Quellen (z. B. 2603.07473): `scr:exclude`, Notiz "withdrawn".
- Sekundärquellen ohne Original (z. B. BSI-Leitfaden, bis das Original vorliegt): `scr:unsicher`, nicht zitieren.
