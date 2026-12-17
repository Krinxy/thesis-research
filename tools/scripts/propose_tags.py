"""Dry-Run: schlaegt layer:-Tags nach Titel-Schluesselwoertern vor. Schreibt nur 01_literature/data/tag_vorschlag.csv, nichts nach Zotero."""
import csv
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
RULES = [  # Reihenfolge = Prioritaet (spezifisch vor allgemein)
    ("hw", r"\b(bit[- ]?flip|rowhammer|side[- ]channel|overflow|spectre|meltdown|fpga|gpu kernel|hardware|firmware|memory safety)\b"),
    ("mcp", r"\b(mcp|model context protocol|tool[- ]poisoning|tool[- ]using|agent(s|ic)?|a2a|connector)\b"),
    ("rag", r"\b(rag|retrieval|vector (db|store|database)|knowledge base|embedding)\b"),
    ("llm", r"\b(llm|language model|jailbreak|backdoor|fine-tun|lora|prompt injection|gpt|transformer)\b"),
    ("allg-it", r"\b(threat model|stride|linddun|pasta|owasp|nist|cve|cwe|zero trust|oauth|rbac|abac|multi-?tenan|privacy|gdpr|supply chain)\b"),
]


def layer(title):
    t = title.lower()
    hits = [(name, m.group(0)) for name, rx in RULES if (m := re.search(rx, t))]
    if not hits:
        return "", "offen", ""
    names = [h[0] for h in hits]
    if "hw" in names:
        return "hw", "pruefen", hits[0][1]
    if len(set(names) - {"allg-it"}) > 1:
        return "querschnitt", "pruefen", "|".join(h[1] for h in hits)
    return names[0], "ok" if len(hits) == 1 else "pruefen", "|".join(h[1] for h in hits)


rows = []
for i in json.load(open(ROOT / "01_literature" / "data" / "zotero_library.json", encoding="utf-8"))["items"]:
    rows.append(("zotero", i["key"], i["title"], "|".join(t["tag"] for t in i.get("tags", []))))
for r in csv.DictReader(open(ROOT / "01_literature" / "data" / "dryrun_ragleak.csv", encoding="utf-8")):
    rows.append(("dryrun", r["id"], r["title"], r["tags"]))

with open(ROOT / "01_literature" / "data" / "tag_vorschlag.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.writer(f)
    w.writerow(["quelle", "id_oder_key", "title", "bestehende_tags", "layer_vorschlag", "status", "treffer", "pasta", "stride", "prof"])
    for q, k, t, tags in rows:
        l, s, h = layer(t)
        w.writerow([q, k, t, tags, f"layer:{l}" if l else "", s, h, "", "", ""])
print(len(rows), "Zeilen")
