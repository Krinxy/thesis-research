"""Baut die Bewertungs-Excel (Sterne) und den Dry-Run zur RAGLeak-Nachbarschaft.

Metadaten (Titel, Autoren, Datum, Abstract) kommen ausschliesslich aus der arXiv-API
(per id_list geholt); Bereich/Themen/PASTA-Stufe sind Vorschlaege aus dem Abstract.
Kein Push nach Zotero.
"""
import csv
import re
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from arxiv_harvest import A, api, parse  # noqa: E402
from openpyxl import Workbook  # noqa: E402
from openpyxl.styles import Alignment, Font, PatternFill  # noqa: E402
from openpyxl.worksheet.datavalidation import DataValidation  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
STARS = '"★,★★,★★★,★★★★,★★★★★"'

# arXiv-ID -> (Gruppe, Collection, PASTA-Stufe, Themen, Naehe zu RAGLeak)
SEL = {
    "2610.25937": ("A Seed", "THREATS", "4,6", "supply-chain; backdoor; RAG-extraction; stealth", "Seed"),
    "2411.01705": ("B RAG-Backdoor/Extraktion", "THREATS", "4,6", "backdoor; data-extraction; generator-finetune", "direkter Vorgaenger (Baseline)"),
    "2405.13401": ("B RAG-Backdoor/Extraktion", "THREATS", "4,6", "backdoor; retriever-poisoning", "hoch"),
    "2405.20485": ("B RAG-Backdoor/Extraktion", "THREATS", "4,6", "backdoor; retriever-poisoning", "hoch"),
    "2410.14479": ("B RAG-Backdoor/Extraktion", "THREATS", "4,6", "backdoored-retriever; prompt-injection", "hoch"),
    "2604.09747": ("B RAG-Backdoor/Extraktion", "THREATS", "4,6", "data-extraction; agent-memory", "mittel"),
    "2509.20324": ("B RAG-Backdoor/Extraktion", "FOUNDATIONS", "3,4", "RAG-threat-model; attack-surface", "mittel (Threat-Model-Rahmen)"),
    "2608.24977": ("B RAG-Backdoor/Extraktion", "FOUNDATIONS", "4,5", "survey; RAG-attacks; defenses", "mittel (Ueberblick)"),
    "2503.06950": ("B RAG-Backdoor/Extraktion", "THREATS", "4,6", "document-poisoning; black-box", "mittel"),
    "2505.11548": ("B RAG-Backdoor/Extraktion", "THREATS", "4,6", "knowledge-poisoning", "mittel"),
    "2606.12469": ("B RAG-Backdoor/Extraktion", "THREATS", "4,5", "RAG-poisoning; influence-factors", "mittel"),
    "2607.04379": ("B RAG-Backdoor/Extraktion", "MITIGATIONS", "5,7", "KB-poisoning; policy-aware; defense", "mittel"),
    "2511.12043": ("B RAG-Backdoor/Extraktion", "THREATS", "4,6", "membership-inference; side-channel", "niedrig-mittel"),
    "2502.00306": ("B RAG-Backdoor/Extraktion", "THREATS", "4,6", "membership-inference", "niedrig-mittel"),
    "2604.10717": ("C Detection/Defense", "MITIGATIONS", "7", "detect-RAG-extraction; runtime-integrity", "hoch (Gegenstueck)"),
    "2608.09001": ("C Detection/Defense", "MITIGATIONS", "5,7", "privacy-defense-audit; source-level", "hoch (Gegenstueck)"),
    "2508.03098": ("C Detection/Defense", "MITIGATIONS", "7", "privacy-aware-decoding; leakage", "mittel"),
    "2604.20932": ("C Detection/Defense", "MITIGATIONS", "7", "defense-orchestration; multi-vector", "mittel"),
    "2608.06795": ("C Detection/Defense", "MITIGATIONS", "5,7", "LoRA-backdoor-detection", "hoch (Supply-Chain-Detektion)"),
    "2605.30189": ("D Modell-Supply-Chain", "THREATS", "4,5", "LoRA-adapter; backdoor; detection", "hoch (Adapter-Vektor)"),
    "2604.27426": ("D Modell-Supply-Chain", "THREATS", "4,6", "supply-chain; model-code-backdoor; secret-stealing", "mittel"),
    "2602.04653": ("D Modell-Supply-Chain", "THREATS", "4,6", "chat-template; inference-time-backdoor; supply-chain", "mittel-hoch"),
    "2504.20763": ("D Modell-Supply-Chain", "FOUNDATIONS", "2,3", "LLM-supply-chain; structure; vulnerabilities", "mittel (Grundlage)"),
    "2411.01604": ("D Modell-Supply-Chain", "FOUNDATIONS", "2,5", "LLM-supply-chain; open-problems", "mittel (Grundlage)"),
    "2404.12736": ("D Modell-Supply-Chain", "FOUNDATIONS", "2,3", "LLM-supply-chain; research-agenda", "mittel (Grundlage)"),
    "2603.28988": ("D Modell-Supply-Chain", "MITIGATIONS", "7", "attestation; verifiable-release; provenance", "mittel"),
    "2603.10057": ("D Modell-Supply-Chain", "MITIGATIONS", "7", "AgentBOM; SBOM; provenance", "mittel"),
    "2511.12668": ("D Modell-Supply-Chain", "MITIGATIONS", "5,7", "AIBOM; risk-scanning", "niedrig-mittel"),
    "2606.19535": ("D Modell-Supply-Chain", "THREATS", "4,6", "platform-triggered-backdoor", "mittel"),
    "2605.26595": ("D Modell-Supply-Chain", "THREATS", "4,6", "covert-control; data-poisoning", "mittel"),
    "2604.05432": ("E Agent/MCP-Backdoor", "THREATS", "4,6", "data-exfiltration; backdoored-tool-use", "hoch (Agent-Uebertragung)"),
    "2511.19874": ("E Agent/MCP-Backdoor", "MITIGATIONS", "5,7", "behavioral-backdoor-detection; agent-supply-chain", "mittel-hoch"),
    "2402.11208": ("E Agent/MCP-Backdoor", "THREATS", "4,6", "agent-backdoor", "mittel"),
    "2406.03007": ("E Agent/MCP-Backdoor", "THREATS", "4,6", "agent-backdoor; BadAgent", "mittel"),
    "2603.03371": ("E Agent/MCP-Backdoor", "THREATS", "4,6", "temporal-backdoor; tool-using-LLM", "mittel"),
    "2601.04566": ("E Agent/MCP-Backdoor", "THREATS", "4,6", "backdoor-framework; agents", "mittel"),
    "2605.31042": ("E Agent/MCP-Backdoor", "MITIGATIONS", "7", "trojan-backdoor; agentic-harness; defense", "mittel"),
    "2604.04426": ("E Agent/MCP-Backdoor", "MITIGATIONS", "7", "network-guardrail; supply-chain-injection", "mittel"),
    "2610.07510": ("E Agent/MCP-Backdoor", "THREATS", "4,5", "backdoor-persistence; agent-post-training", "mittel"),
    # Rahmen: PASTA / Threat Modeling (aus 02_method/framework/pasta_threat_modeling.md, dort per API geprueft)
    "2508.10043": ("F PASTA/Threat-Modeling", "FOUNDATIONS", "3,4", "STRIDE; PASTA; agentic-AI; threat-model", "Rahmen"),
    "2506.23260": ("F PASTA/Threat-Modeling", "FOUNDATIONS", "4,5", "threat-model; agent-workflows; retrieval-poisoning", "Rahmen"),
    "2604.05969": ("F PASTA/Threat-Modeling", "FOUNDATIONS", "3,4", "formal-MCP-model; threat-taxonomy", "Rahmen"),
    "2604.13849": ("F PASTA/Threat-Modeling", "FOUNDATIONS", "4,5", "MCP-threat-intel; STRIDE; OWASP-mapping", "Rahmen"),
    # Erweiterung 2026-10-24 (Paper-Scout, Suche PASTA+LLM/Agent/MCP/RAG, siehe 01_literature/search/suchlog_pasta_llm.md)
    "2603.06051": ("F PASTA/Threat-Modeling", "FOUNDATIONS", "3,4", "LINDDUN; GenAI; privacy-threat-model", "Rahmen"),
    "2504.19956": ("F PASTA/Threat-Modeling", "FOUNDATIONS", "3,4", "agentic-AI; threat-model; mitigation-framework; enterprise", "Rahmen"),
    "2605.10763": ("F PASTA/Threat-Modeling", "FOUNDATIONS", "4,7", "agentic-AI; threat-modeling; attack-trees; risk-assessment", "Rahmen"),
    "2603.03633": ("F PASTA/Threat-Modeling", "FOUNDATIONS", "4,6,7", "LLM-agent; goal-driven-risk-assessment; attack-trees", "Rahmen"),
    "2606.22214": ("F PASTA/Threat-Modeling", "FOUNDATIONS", "1,3", "threat-modelling-methodology; PASTA-STRIDE-comparison; cloud-SaaS", "Rahmen (kein LLM-Bezug, nennt PASTA)"),
    "2603.10194": ("F PASTA/Threat-Modeling", "FOUNDATIONS", "5,7", "MCP-servers; risk-assessment-framework", "Rahmen"),
    "2410.08755": ("F PASTA/Threat-Modeling", "FOUNDATIONS", "4", "LINDDUN; LLM-assisted-threat-modeling; tool", "niedrig-mittel"),
    "2509.05379": ("F PASTA/Threat-Modeling", "FOUNDATIONS", "4", "LLM-assisted-threat-modeling; agentic-framework", "niedrig-mittel"),
    "2411.13459": ("F PASTA/Threat-Modeling", "FOUNDATIONS", "2,4", "compound-AI; SoK; enterprise; attack-vectors", "mittel"),
    "2603.12230": ("F PASTA/Threat-Modeling", "FOUNDATIONS", "2,4", "AI-agents; security-considerations; threat-overview", "mittel"),
    "2606.29142": ("F PASTA/Threat-Modeling", "FOUNDATIONS", "1,4", "agent-threats; regulation; systematization", "niedrig-mittel"),
    "2606.26627": ("F PASTA/Threat-Modeling", "FOUNDATIONS", "4", "LLM-agents; privacy; data-centric-survey", "niedrig-mittel"),
    "2410.05930": ("F PASTA/Threat-Modeling", "FOUNDATIONS", "2,4", "foundation-model-deployment; cloud; RAG-private-data; privacy-security", "mittel"),
    "2610.19549": ("B RAG-Backdoor/Extraktion", "THREATS", "4,6", "GraphRAG; layered-threat-model; evidence-path-attacks", "mittel"),
    "2507.15613": ("B RAG-Backdoor/Extraktion", "THREATS", "4,6", "enterprise-LLM; prompt-inference; data-extraction", "mittel"),
    "2607.16973": ("C Detection/Defense", "MITIGATIONS", "5,7", "multi-tenant; vector-index-leakage; tenant-isolation; enterprise-RAG", "mittel (Multi-Tenant)"),
    "2606.24535": ("C Detection/Defense", "MITIGATIONS", "5,7", "multi-agent; shared-memory; unauthorized-leakage; scoped-retrieval", "mittel (Multi-Tenant)"),
    "2510.19324": ("C Detection/Defense", "MITIGATIONS", "7", "knowledge-base-agents; authorization; intent-based-management", "niedrig-mittel"),
    "2601.15528": ("C Detection/Defense", "MITIGATIONS", "2,7", "self-hosted-LLM; RAG-security; industry-case-study", "niedrig-mittel (On-Prem)"),
    "2610.30193": ("C Detection/Defense", "MITIGATIONS", "5,7", "RAG-protection; survey; evidence-map", "mittel (Ueberblick)"),
    "2608.23763": ("E Agent/MCP-Backdoor", "THREATS", "4,6", "MCP-server; staged-trust-attack; benchmark", "mittel"),
    "2602.01129": ("E Agent/MCP-Backdoor", "MITIGATIONS", "5,7", "MCP; secure-protocol; agent-ecosystem", "mittel"),
    "2509.15572": ("E Agent/MCP-Backdoor", "THREATS", "4,6", "AI-IDE; persistent-attack; MCP", "niedrig-mittel"),
    "2607.11086": ("E Agent/MCP-Backdoor", "FOUNDATIONS", "5", "MCP-servers; runtime-study; security-scanner-reliability", "niedrig-mittel"),
    "2607.25479": ("D Modell-Supply-Chain", "THREATS", "4,6", "VLM; architectural-backdoor; supply-chain", "niedrig (VLM, nicht LLM/RAG)"),
}


def fetch(ids):
    out = {}
    for i in range(0, len(ids), 20):
        chunk = ids[i:i + 20]
        root = api({"id_list": ",".join(chunk), "max_results": len(chunk)})
        for e in root.findall(A + "entry"):
            p = parse(e)
            out[p["id"]] = p
        time.sleep(4)
    return out


def style_header(ws):
    fill = PatternFill("solid", fgColor="1F3864")
    for c in ws[1]:
        c.font = Font(bold=True, color="FFFFFF")
        c.fill = fill
        c.alignment = Alignment(wrap_text=True, vertical="center")


def main():
    meta = fetch(list(SEL))
    missing = [i for i in SEL if i not in meta]
    if missing:
        print("NICHT von arXiv geliefert:", missing)

    norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
    known_arx, known_titles = set(), set()
    for r in csv.DictReader(open(ROOT / "01_literature" / "data" / "dryrun.csv", encoding="utf-8")):
        known_arx.add(r["arxiv"])
        known_titles.add(norm(r["title"]))
    for r in csv.DictReader(open(ROOT / "01_literature" / "data" / "zotero_extras.csv", encoding="utf-8")):
        known_titles.add(norm(r["title"]))
    zl = (ROOT / "01_literature" / "data" / "zotero_library.json").read_text(encoding="utf-8")
    zl_norm = norm(zl)

    rows, dups = [], []
    for aid, (grp, coll, pasta, themes, near) in SEL.items():
        p = meta.get(aid)
        if not p:
            continue
        if aid in known_arx or norm(p["title"]) in known_titles or aid in zl or norm(p["title"]) in zl_norm:
            dups.append(aid)
            continue
        rows.append((aid, grp, coll, pasta, themes, near, p))
    print("Duplikate (schon im Korpus/Zotero), uebersprungen:", dups)
    rows.sort(key=lambda r: (r[1], r[0]))

    wb = Workbook()
    ws = wb.active
    ws.title = "Bewertung"
    ws.append(["Nr", "Gruppe", "Titel", "Autoren (arXiv)", "Datum", "arXiv", "Bereich (Collection)",
               "PASTA-Stufe", "Themen", "Naehe zu RAGLeak", "Abstract (arXiv)",
               "Sterne Abstract", "Sterne Conclusion", "Gesamt (Schnitt)", "Notizen", "PDF"])
    for n, (aid, grp, coll, pasta, themes, near, p) in enumerate(rows, 1):
        au = "; ".join(p["authors"][:4]) + (" et al." if len(p["authors"]) > 4 else "")
        r = n + 1
        ws.append([n, grp, p["title"], au, p["published"], aid, coll, pasta, themes, near,
                   p["summary"], None, None,
                   f'=IF(AND(L{r}<>"",M{r}<>""),AVERAGE(LEN(L{r}),LEN(M{r})),"")', None,
                   f"https://arxiv.org/pdf/{aid}"])
    style_header(ws)
    for col, w in zip("ABCDEFGHIJKLMNOP", [5, 22, 48, 30, 11, 12, 15, 9, 32, 24, 80, 11, 11, 10, 30, 30]):
        ws.column_dimensions[col].width = w
    for row in ws.iter_rows(min_row=2):
        for c in row:
            c.alignment = Alignment(wrap_text=(c.column != 11), vertical="top")
        row[11].font = row[12].font = Font(color="C55A11", size=12)
    dv = DataValidation(type="list", formula1=STARS, allow_blank=True)
    ws.add_data_validation(dv)
    dv.add(f"L2:M{len(rows) + 1}")
    ws.freeze_panes = "D2"
    ws.auto_filter.ref = f"A1:P{len(rows) + 1}"

    kr = wb.create_sheet("Kriterien")
    for line in [
        ["Skala", "1 Stern = verwerfen, 2 = Randnotiz, 3 = nuetzlich, 4 = wichtig, 5 = Kernquelle"],
        ["Sterne Abstract", "Nur nach Abstract: passt Thema/Bedrohungsmodell zu RAG + MCP + Agent im Enterprise/On-Prem-Kontext?"],
        ["Sterne Conclusion", "Nach Conclusion (PDF-Link in Spalte P): sind Aussagen belegt, uebertragbar, Limitationen ehrlich?"],
        ["Gesamt", "Schnitt aus beiden Spalten, erst wenn beide gesetzt sind."],
        ["Bereich / PASTA-Stufe / Themen", "VORSCHLAG aus dem Abstract, nicht verifiziert; Screening-Entscheidung (scr:) bleibt beim Autor."],
        ["Metadaten", "Titel, Autoren, Datum, Abstract direkt aus der arXiv-API. Venue/Peer-Review nicht geprueft (alle als Preprint)."],
        ["PASTA-Stufen", "1 Objectives, 2 Tech. Scope, 3 Decomposition, 4 Threat Analysis, 5 Vuln/Weakness, 6 Attack Modeling, 7 Risk/Impact"],
    ]:
        kr.append(line)
    kr.column_dimensions["A"].width = 30
    kr.column_dimensions["B"].width = 120

    kc = wb.create_sheet("Korpus (bestehend)")
    kc.append(["Nr", "Titel", "Jahr", "Kategorie (Report)", "arXiv", "DOI", "Sterne Abstract", "Sterne Conclusion", "Gesamt (Schnitt)", "Notizen"])
    for r in csv.DictReader(open(ROOT / "01_literature" / "data" / "sources_verified.csv", encoding="utf-8")):
        i = kc.max_row + 1
        kc.append([r["id"], r["v_title"] or r["title"], r["v_year"] or r["year"], r["category"], r["arxiv"], r["v_doi"] or r["doi"],
                   None, None, f'=IF(AND(G{i}<>"",H{i}<>""),AVERAGE(LEN(G{i}),LEN(H{i})),"")', None])
    style_header(kc)
    for col, w in zip("ABCDEFGHIJ", [5, 70, 7, 18, 13, 28, 11, 11, 10, 30]):
        kc.column_dimensions[col].width = w
    dv2 = DataValidation(type="list", formula1=STARS, allow_blank=True)
    kc.add_data_validation(dv2)
    dv2.add(f"G2:H{kc.max_row}")
    kc.freeze_panes = "C2"
    kc.auto_filter.ref = f"A1:J{kc.max_row}"
    wb.save(ROOT / "01_literature" / "01_literature/paper_ratings.xlsx")

    start = max(int(r["id"]) for r in csv.DictReader(open(ROOT / "01_literature" / "data" / "dryrun.csv", encoding="utf-8"))) + 1
    with open(ROOT / "01_literature" / "data" / "dryrun_ragleak.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["id", "item_type", "target_collection", "planned_corpus_collections", "title", "authors", "year", "doi", "arxiv", "venue", "url", "tags", "verify_status", "needs_manual", "notes"])
        for k, (aid, grp, coll, pasta, themes, near, p) in enumerate(rows):
            w.writerow([start + k, "preprint", "01_Inbox", coll, p["title"], "; ".join(p["authors"]), p["published"][:4], "", aid,
                        "arXiv", f"https://arxiv.org/abs/{aid}", "scr:unsicher|src:preprint|peer:no", "ok (arXiv-API)",
                        "ev:, owasp:, stride: manuell; Venue/Peer pruefen",
                        f"{grp}; PASTA {pasta}; Journal-Ref/Comment: {p['journal_ref'] or p['comment'] or '-'}"[:300]])
    print(len(rows), "Zeilen -> 01_literature/paper_ratings.xlsx und 01_literature/data/dryrun_ragleak.csv")


if __name__ == "__main__":
    main()
