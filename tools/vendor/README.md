# tools/vendor

Third-party code and third-party prompts, taken over unchanged, not written by us.

[Back to `tools/`](../README.md) | [Back to repository root](../../README.md)

## Contents

| Folder | Purpose | Source, license and version |
|---|---|---|
| [`tools/vendor/mattpocock-skills/`](mattpocock-skills/) | Skill collection for agents; reference and template only. | https://github.com/mattpocock/skills (MIT, license in the folder), commit `5beb35b040e3de97e54fa9e386d7e42d15c295c2` of 2026-10-19, without `.git`. |
| [`tools/vendor/reverse-engineering-skills/ghidra/`](reverse-engineering-skills/ghidra/) | Ghidra headless skill; contains shell and Java scripts, read: no network calls. | https://github.com/mitsuhiko/agent-stuff (Apache-2.0), commit `0865c849befd2021490679f96a8dee58c84ac857` of 2026-09-27. |
| [`tools/vendor/reverse-engineering-skills/reverse-engineering/`](reverse-engineering-skills/reverse-engineering/) | `SKILL.md` from `skills/security/reverse-engineering`. | https://github.com/mohitmishra786/low-level-dev-skills (MIT), commit `bdc58472fa9f309ed1b3f7d985a0d8e9bd8f4608` of 2026-06-27. |

## Notes

- The skills are instructions to agents. Read them before activating them (plugin or `npx skills add`); do not adopt them blindly. Here they are only reference and template.
- Relevant for the thesis research in `mattpocock-skills`: `skills/engineering/research`, `to-tickets`, `triage`, `wayfinder`, `code-review`, `skills/productivity/grilling`.
- `reverse-engineering-skills/` is reference and template only, not activated. Use only on your own or approved binaries, for example MCP server packages for the threat analysis.
- Deliberately not taken over: `zhaoxuya520/reverse-skill` (MIT, about 15 MB, contains Kali, Burp and CTF sandbox toolkits, mostly Chinese; scope not checked). Review single parts if needed.

## How to update

1. Update `mattpocock-skills`: clone again and replace the folder.
2. Record the new commit, date and license in the table above.
3. Never edit vendored files in place.
