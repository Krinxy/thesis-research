"""Export red-protocol attacks and thesis research sources for the Milestones app.

Usage: python -I tools/scripts/export_redprotocol.py [path-to-red-protocol]
Writes 05_milestones/data/attacks.js and 05_milestones/data/research.js.
Reads only; nothing in red-protocol or the literature folders is modified.
Standard library only. Modules under attack/modules are parsed with ast, never imported.
"""
import ast
import datetime
import json
import re
import sys
import textwrap
from pathlib import Path

THESIS = Path(__file__).resolve().parent.parent.parent
OUT = THESIS / "05_milestones" / "data"
LLM_LABEL = "LLM reading (unverified)"
FOLDER_PREFIX = {
    "prompt_injection": "PI", "authz_bypass": "AUTHZ", "resource_exhaustion": "RE",
    "supply_chain": "SC", "guardrail_bypass": "GB", "path_traversal": "PT",
    "rag_poisoning": "RP", "agentic_hijack": "ASI", "document_parser_attacks": "DP",
    "vector_embedding_leakage": "VE",
}  # ID scheme of red-protocol/README.md, mapped from the category folder
PREFIXES = "|".join(sorted(FOLDER_PREFIX.values(), key=len, reverse=True))
SEV_RANK = {"critical": 5, "high": 4, "medium": 3, "low-medium": 2, "low": 1}
EXCERPT_CAP = 60


def read(path):
    return Path(path).read_text(encoding="utf-8-sig").replace("\r\n", "\n")


def js(name, **assignments):
    body = "".join("window.%s=%s;\n" % (k, json.dumps(v, ensure_ascii=True)) for k, v in assignments.items())
    with open(OUT / name, "w", encoding="utf-8", newline="\n") as fh:
        fh.write(body)


def sections(md, level="## "):
    """Split Markdown at headings of one level: (intro, [(heading, body)])."""
    parts = re.split(r"^%s(.*)$" % re.escape(level), md, flags=re.M)
    return parts[0], [(parts[i].strip(), parts[i + 1].strip("\n")) for i in range(1, len(parts), 2)]


def section_md(md, name):
    for heading, body in sections(md)[1]:
        if heading.lower().startswith(name.lower()):
            return body.strip()
    return ""


def plain_links(md):
    """ACC.md renders only https links; show relative links as label plus path."""
    return re.sub(r"\[([^\]]+)\]\((?!https?://)([^)]+)\)", r"\1 (`\2`)", md)


def table_rows(md):
    rows = [[c.strip() for c in line.strip().strip("|").split("|")]
            for line in md.split("\n") if line.strip().startswith("|")]
    return [r for r in rows if not all(re.fullmatch(r":?-{2,}:?", c) for c in r)]


class FindingParser:
    KEYS = {"Severity": "severity", "Layer": "layer", "Found by": "foundBy", "Category": "category",
            "Code finding": "codeFinding", "Confirmed by": "confirmedBy"}

    def __init__(self, rp):
        self.rp = rp
        self.index = self._index()

    def _index(self):
        rows = table_rows("\n".join(l for l in read(self.rp / "attack/findings/findings-index.md").split("\n")
                                    if l.startswith("|")))
        out, head = {}, []
        for r in rows:
            if r[0] == "ID":
                head = r
            elif r[0].startswith("FIND-") and head:
                out[r[0]] = dict(zip(head, [re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", c).replace("**", "") for c in r]))
        return out

    def _headers(self, md):
        found, key = {}, None
        for line in md.split("\n")[:80]:
            m = re.match(r"^- (%s):\s*(.*)$" % "|".join(self.KEYS), line)
            if m:
                key = self.KEYS[m.group(1)]
                found[key] = m.group(2).strip()
            elif key and line.startswith("  "):
                found[key] += " " + line.strip()
            else:
                key = None
        return found

    @staticmethod
    def _severity(raw):
        m = re.match(r"(critical|high|low-medium|medium|low)", raw.lower())
        level = m.group(1) if m else ""
        return {"raw": raw, "level": level, "rank": SEV_RANK.get(level, 0)}

    @staticmethod
    def _layer(raw):
        m = re.match(r"(L[1-9])\s*\((.*?)\)", raw)
        return {"code": m.group(1) if m else "", "name": m.group(2) if m else "", "raw": raw}

    def _mitigation(self, fid):
        path = self.rp / "mitigation" / (fid + ".md")
        if not path.exists():
            return None
        md = read(path)
        status = re.search(r"^- Status:\s*(.*)$", md, flags=re.M)
        return {"file": "mitigation/%s.md" % fid, "status": status.group(1).strip() if status else "",
                "md": plain_links(md), "references": plain_links(section_md(md, "References")),
                "verification": plain_links(section_md(md, "Verification"))}

    def _retests(self, fid):
        return [m for m in ("manual", "ai") if (self.rp / "attack" / m / "post" / (fid + ".md")).exists()]

    def parse(self, path):
        md, fid = read(path), path.stem
        h = self._headers(md)
        title = re.match(r"# FIND-\d+:\s*(.*)", md)
        row = self.index.get(fid, {})
        return {"id": fid, "title": title.group(1).strip() if title else fid,
                "severity": self._severity(h.get("severity", "")), "layer": self._layer(h.get("layer", "")),
                "foundBy": h.get("foundBy", ""), "categoryHeader": h.get("category", ""),
                "codeFinding": h.get("codeFinding", ""), "confirmedBy": h.get("confirmedBy", ""),
                "preStatus": row.get("Pre status", ""), "postStatus": row.get("Post status", ""),
                "indexFoundBy": row.get("Found by", ""), "postRetests": self._retests(fid),
                "reproductionMd": plain_links(section_md(md, "Reproduction")),
                "md": plain_links(md), "mitigation": self._mitigation(fid)}


class ModuleParser:
    def parse(self, path):
        src = read(path)
        tree = ast.parse(src)
        cls = next((n for n in tree.body if isinstance(n, ast.ClassDef)), None)
        lines = src.split("\n")
        mod = {"file": path.name, "class": cls.name if cls else "", "attackId": "", "name": "",
               "moduleDoc": ast.get_docstring(tree) or "", "classDoc": (ast.get_docstring(cls) or "") if cls else "",
               "excerpt": [], "truncated": False, "endpoints": self._endpoints(tree)}
        if cls:
            self._fill(mod, cls, lines)
        return mod

    @staticmethod
    def _path_of(arg):
        """URL path of a string argument: constant "/x" or the text after the last placeholder of an f-string."""
        if isinstance(arg, ast.JoinedStr):
            arg = arg.values[-1] if arg.values else None
        text = arg.value if isinstance(arg, ast.Constant) and isinstance(arg.value, str) else ""
        return text if re.fullmatch(r"/[a-z][a-z0-9_-]*", text) else ""

    def _endpoints(self, tree):
        """HTTP paths the module calls (request/get/post with a literal path), in order, no duplicates."""
        found = []
        for node in ast.walk(tree):
            if isinstance(node, ast.Call) and isinstance(node.func, ast.Attribute) and node.func.attr in ("request", "get", "post", "put", "delete"):
                for arg in node.args:
                    p = self._path_of(arg)
                    if p and p not in found:
                        found.append(p)
        return found

    def _fill(self, mod, cls, lines):
        used = 0
        for node in cls.body:
            self._ids(mod, node)
            kind = self._marked(node)
            if not kind:
                continue
            code = textwrap.dedent("\n".join(lines[node.lineno - 1:node.end_lineno]))
            n = code.count("\n") + 1
            if used + n > EXCERPT_CAP:
                mod["truncated"] = True
                break
            used += n
            mod["excerpt"].append({"kind": kind, "lines": "%d-%d" % (node.lineno, node.end_lineno), "code": code})

    @staticmethod
    def _marked(node):
        if isinstance(node, ast.Assign) and all(isinstance(t, ast.Name) and t.id.isupper() for t in node.targets):
            return "constant"
        if isinstance(node, ast.FunctionDef) and node.name.startswith("_payload"):
            return "payload method"
        return ""

    @staticmethod
    def _ids(mod, node):
        if not (isinstance(node, ast.FunctionDef) and node.name == "__init__"):
            return
        for sub in ast.walk(node):
            if isinstance(sub, ast.Assign) and isinstance(sub.value, ast.Constant):
                for t in sub.targets:
                    if isinstance(t, ast.Attribute) and t.attr in ("attack_id", "name"):
                        mod["attackId" if t.attr == "attack_id" else "name"] = str(sub.value.value)


class AttackExporter:
    def __init__(self, rp):
        self.rp = rp
        self.registry = self._registry()
        self.findings = [FindingParser(rp).parse(p) for p in sorted((rp / "attack/findings").glob("FIND-*.md"))]
        mp = ModuleParser()
        self.modules = [mp.parse(p) for p in sorted((rp / "attack/modules").glob("*.py")) if p.name != "__init__.py"]

    def _registry(self):
        out = {}
        for r in table_rows(read(self.rp / "method/pasta/06_attack_modeling/registry.md")):
            m = re.match(r"`(\w+)/`", r[0])
            if m and len(r) >= 3:
                out[m.group(1)] = {"codeFinding": r[1], "status": r[2]}
        return out

    def layers(self):
        rows = table_rows("\n".join(l for l in read(self.rp / "README.md").split("\n") if re.match(r"\| L[1-9] ", l)))
        return [{"code": r[0], "name": r[1]} for r in rows]

    def _folder_of(self, f):
        m = re.search(r"\b(%s)-\d{3}" % PREFIXES, f["codeFinding"])
        if m:
            return self._by_prefix(m.group(1)), "code finding"
        for folder, row in self.registry.items():
            if f["id"] in row["status"] or f["id"] in row["codeFinding"]:
                return folder, "registry.md"
        token = re.match(r"\w+", f["categoryHeader"])
        if token and token.group(0) in FOLDER_PREFIX:
            return token.group(0), "category header"
        raise ValueError("%s cannot be assigned to an attack category" % f["id"])

    @staticmethod
    def _by_prefix(prefix):
        return next(k for k, v in FOLDER_PREFIX.items() if v == prefix)

    def category(self, folder):
        prefix = FOLDER_PREFIX[folder]
        cdir = self.rp / "method/pasta/06_attack_modeling" / folder
        files = [{"file": "%s/%s" % (folder, p.name), "md": plain_links(read(p))}
                 for p in sorted(cdir.glob("*.md"), key=lambda p: (p.name != "def.md", p.name))]
        intro, secs = self._split_def(read(cdir / "def.md"))
        finds = []
        for f in self.findings:
            if self._folder_of(f)[0] == folder:
                finds.append(dict(f, assignedBy=self._folder_of(f)[1]))
        text = "\n".join([x["md"] for x in files] + [f["md"] for f in finds])
        h1 = re.match(r"# (.*)", read(cdir / "def.md"))
        return {"id": prefix, "folder": folder, "name": re.sub(r"\s*\(.*\)$", "", h1.group(1)) if h1 else folder,
                "registry": self.registry.get(folder, {}), "files": files,
                "definitionMd": plain_links(intro), "howMd": plain_links("\n\n".join("## %s\n\n%s" % s for s in secs)),
                "modules": [m for m in self.modules if re.match(r"%s\d+_" % prefix.lower(), m["file"])],
                "findings": finds, "arxiv": sorted(set(re.findall(r"arXiv[: ]\s*(\d{4}\.\d{4,5})", text)))}

    @staticmethod
    def _split_def(md):
        body = re.sub(r"\A# .*\n", "", md).strip("\n")
        intro, secs = sections(body)
        if not intro.strip() and secs:  # def.md opens with a heading: its first section is the definition
            return secs[0][1], secs[1:]
        return intro.strip(), secs

    def export(self):
        harness = re.search(r"`(python -m attack\.main[^`]*)`", read(self.rp / "README.md"))
        cats = [self.category(f) for f in FOLDER_PREFIX]
        assert sum(len(c["findings"]) for c in cats) == len(self.findings)
        return {"ATTACKS": cats, "ATTACK_LAYERS": self.layers(),
                "ATTACKS_META": {"built": datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds"),
                                 "source": "red-protocol (read at export time)",
                                 "harness": harness.group(1) if harness else "",
                                 "findingCount": len(self.findings)}}


class ResearchExporter:
    SOURCES = "03_analysis/research_sources_2026-12-17.md"

    def __init__(self, thesis):
        self.t = thesis
        self.text = read(thesis / self.SOURCES)

    def _summary_rows(self):
        head = self.text.split("## Summary table")[1].split("\n---")[0]
        return {r[0]: r for r in table_rows(head) if r[0].isdigit()}

    def sources(self):
        rows, out = self._summary_rows(), []
        for n, body in re.findall(r"^## Source (\d+): .*?\n(.*?)(?=^---$|\Z)", self.text, flags=re.M | re.S):
            title = re.search(r'^- Title: "(.*?)"', body, flags=re.M)
            doi = re.search(r"^- DOI: ([\d.]+/[^\s;]+)", body, flags=re.M)
            url = re.search(r"\bURL: (https?://\S+)", body)
            typ = re.search(r"^- Type: (.*)$", body, flags=re.M).group(1).lower()
            token = doi.group(1) if doi else re.search(r"//(?:www\.)?([\w-]+)\.", url.group(1)).group(1)
            label = re.search(r"^## Source %s: (.*)$" % n, self.text, flags=re.M).group(1)
            kind = "grey" if "grey" in typ else "peer-reviewed" if "peer-reviewed" in typ else "preprint" if "preprint" in typ else ""
            out.append({"kind": "source", "id": "Source %s" % n, "title": title.group(1) if title else label,
                        "label": label, "type": kind, "typeNote": rows[n][2] if n in rows else "",
                        "relevance": rows[n][4] if n in rows else "", "url": url.group(1) if url else "https://doi.org/" + doi.group(1),
                        "venue": label, "match": [token.lower()] + (["ats-rag"] if doi else []),
                        "source": LLM_LABEL, "whatItDoes": plain_links(self._first(body, ("Summary", "What the paper covers"))),
                        "keyNumbers": self._first(body, ("Key numbers",)), "quality": self._first(body, ("Limitations and quality",)),
                        "use": self._first(body, ("Use in the thesis",)), "scope": "", "aiVerdict": "",
                        "body": "## Source %s: %s\n%s" % (n, label, body.strip())})
        return out

    @staticmethod
    def _first(body, names):
        for h, b in sections(body, "### ")[1]:
            if any(h.startswith(n) for n in names):
                return b.strip()
        return ""

    def notes(self):
        verdicts = {}
        for r in table_rows(read(self.t / "01_literature/reading-notes/README.md")):
            m = re.search(r"(\d{4}\.\d{4,5})\.md", r[0])
            if m and len(r) >= 3:
                verdicts[m.group(1)] = r[2]
        return [self._note(p, verdicts) for p in sorted((self.t / "01_literature/reading-notes").glob("2*.md"))]

    def _note(self, path, verdicts):
        md, aid = read(path), path.stem
        h1 = re.match(r"# [\w.]+:\s*(.*)", md)
        blocks = {m.group(1).strip().rstrip(":"): m.group(2).strip() for m in re.finditer(
            r"^- \*\*([^*]+)\*\*(.*?)(?=^- \*\*|^## |\Z)", md, flags=re.M | re.S)}
        pick = lambda k: next((v for lab, v in blocks.items() if lab.startswith(k)), "")
        venue = re.search(r"Venue/Peer-Review:\s*([^\n]*)", md)
        scope = re.search(r"Umfang:\s*([^(;,.\n]+)", md)
        read_on = re.search(r"gelesen am (\d{4}-\d{2}-\d{2})", md)
        venue_text = venue.group(1).strip() if venue else ""
        return {"kind": "reading-note", "id": aid, "title": h1.group(1).strip() if h1 else aid, "label": aid,
                "type": "preprint" if re.search("preprint", venue_text, re.I) else "", "typeNote": venue_text,
                "venue": venue_text, "url": "https://arxiv.org/abs/" + aid, "match": ["arxiv " + aid, aid],
                "source": LLM_LABEL, "whatItDoes": pick("Fragestellung"), "keyNumbers": pick("Kernergebnis"),
                "quality": pick("Limitationen"), "scope": scope.group(1).strip() if scope else "",
                "readOn": read_on.group(1) if read_on else "", "aiVerdict": verdicts.get(aid, ""),
                "relevance": "", "use": "", "body": md}

    def stats(self, papers):
        rows, tables = [], []
        for p in (x for x in papers if x["kind"] == "source" and x["keyNumbers"]):
            self._parse_numbers(p, rows, tables)
        return rows, tables

    def _parse_numbers(self, p, rows, tables):
        loc, label, lines = "not stated", "", p["keyNumbers"].split("\n")
        for i, line in enumerate(lines):
            m = re.match(r"^\*\*(.+?)\*\*[\s:]*(.*)$", line)
            if m and (not m.group(2) or m.group(2).rstrip().endswith(":")):
                loc = label = m.group(1).rstrip(": ")
            elif m:
                rows.append(self._row(p, m.group(1), m.group(2), m.group(1).rstrip(": ")))
            elif line.startswith("|") and (i == 0 or not lines[i - 1].startswith("|")):
                block = [l for l in lines[i:] if l.startswith("|")]
                t = table_rows("\n".join(block))
                after = lines[i + len(block) + 1:i + len(block) + 2]
                note = next((a.strip("() ") for a in after if a.startswith("(Table")), "")
                tables.append({"source": p["title"], "sourceId": p["id"], "location": loc, "columns": t[0],
                               "rows": t[1:], "quality": note or "not individually flagged in the research file"})
            elif line.startswith("- "):
                body = line[2:]
                loc_m = re.match(r"^(Sec\. [^:]+|Tables|Sec\. [^:]*):\s*(.*)$", body)
                rows.append(self._row(p, label, loc_m.group(2) if loc_m else body, loc_m.group(1) if loc_m else loc))

    @staticmethod
    def _row(p, label, text, location):
        if label.lower().startswith("not string-matched"):
            location = "not stated"
            q = "not string-matched in the raw text (LLM-summarised fetch only)"
        elif "second-hand" in text:
            q = "second-hand, primary papers not opened"
        elif "string-matched" in text:
            q = "string-matched against the raw page"
        elif p["id"] == "Source 3":
            q = "cited from a primary study, not checked against it"
        else:
            q = "not individually flagged in the research file"
        refs = re.findall(r"\((Sec\. [^)]*)\)", text)
        if location == "not stated" and refs:
            location = "; ".join(refs)
        return {"statement": text.strip(), "source": p["title"], "sourceId": p["id"], "location": location, "quality": q}

    def evaluations(self):
        out = []
        for r in table_rows(read(self.t / "03_analysis/README.md")):
            path = re.search(r"`(03_analysis/[^`]+)`", r[0]) if len(r) >= 3 else None
            if path:
                out.append({"path": path.group(1), "desc": r[1], "when": r[2], "exists": (self.t / path.group(1).rstrip("/")).exists()})
        return out

    def export(self):
        papers = self.sources() + self.notes()
        stats, tables = self.stats(papers)
        return {"RESEARCH": {"built": datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds"),
                             "papers": papers, "stats": stats, "statTables": tables, "evaluations": self.evaluations()}}


def main(argv):
    rp = Path(argv[1]).resolve() if len(argv) > 1 else THESIS.parent / "red-protocol"
    OUT.mkdir(exist_ok=True)
    attacks = AttackExporter(rp).export()
    js("attacks.js", **attacks)
    research = ResearchExporter(THESIS).export()
    js("research.js", **research)
    r = research["RESEARCH"]
    print("attacks:", len(attacks["ATTACKS"]), "categories,", attacks["ATTACKS_META"]["findingCount"], "findings,",
          sum(len(c["modules"]) for c in attacks["ATTACKS"]), "modules")
    print("research:", len(r["papers"]), "papers,", len(r["stats"]), "statistics,", len(r["statTables"]), "tables,",
          len(r["evaluations"]), "evaluations")


if __name__ == "__main__":
    main(sys.argv)
