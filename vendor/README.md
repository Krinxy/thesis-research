# vendor/

Fremder Code und Fremd-Prompts, unveraendert uebernommen, nicht von uns geschrieben.

- `mattpocock-skills/`: https://github.com/mattpocock/skills (MIT, Lizenz liegt im Ordner), Stand Commit `5beb35b040e3de97e54fa9e386d7e42d15c295c2` vom 19.10.2026, ohne `.git`. Update: neu klonen und Ordner ersetzen.
- Die Skills sind Anweisungen an Agenten. Vor dem Aktivieren (Plugin/`npx skills add`) lesen, nicht blind uebernehmen. Hier liegen sie nur als Referenz und Vorlage.
- Relevant fuer die BA-Recherche: `skills/engineering/research`, `to-tickets`, `triage`, `wayfinder`, `code-review`, `skills/productivity/grilling`.
- `reverse-engineering-skills/` (nur Referenz/Vorlage, nicht aktiviert; Einsatz nur an eigenen oder freigegebenen Binaries, z. B. MCP-Server-Pakete fuer die Bedrohungsanalyse):
  - `ghidra/`: Ghidra-Headless-Skill aus https://github.com/mitsuhiko/agent-stuff (Apache-2.0), Commit `0865c849befd2021490679f96a8dee58c84ac857` vom 27.09.2026. Enthaelt Shell-/Java-Skripte, gelesen: keine Netzwerkaufrufe.
  - `reverse-engineering/`: SKILL.md aus https://github.com/mohitmishra786/low-level-dev-skills (MIT, `skills/security/reverse-engineering`), Commit `bdc58472fa9f309ed1b3f7d985a0d8e9bd8f4608` vom 27.06.2026.
  - Bewusst nicht uebernommen: `zhaoxuya520/reverse-skill` (MIT, ~15 MB, enthaelt Kali-, Burp- und CTF-Sandbox-Toolkits, grossteils chinesisch; Umfang nicht geprueft). Bei Bedarf einzeln sichten.
