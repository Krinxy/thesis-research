"""Lokale Oberflaeche fuer die Literatur-Werkzeuge (nur 127.0.0.1, ausser openpyxl keine Abhaengigkeiten).

Start:  python -X utf8 -I tools/legacy-app/server.py        dann http://127.0.0.1:8765
Fuehrt nur freigegebene Skripte aus tools/scripts/ aus. Schreiben nach Zotero nur mit Bestaetigung und nur,
wenn der Dry-Run mindestens einen neuen Eintrag meldet. Kein Commit-Knopf (Commit macht der Autor).
"""
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

ROOT = Path(__file__).resolve().parents[2]
APP = Path(__file__).resolve().parent
PORT = 8765
XLSX = ROOT / "01_literature" / "01_literature/paper_ratings.xlsx"
DIRS = {"00_project", "01_literature", "02_method", "03_analysis", "04_writing", "05_milestones", "tools"}
PY = [sys.executable, "-X", "utf8", "-I"]


def run(args, timeout=300):
    try:
        p = subprocess.run(PY + args, cwd=ROOT, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=timeout)
        return {"ok": p.returncode == 0, "code": p.returncode, "out": (p.stdout + p.stderr).strip()}
    except subprocess.TimeoutExpired:
        return {"ok": False, "code": -1, "out": f"Abbruch nach {timeout} s (Zeitlimit)."}


def git(*a):
    p = subprocess.run(["git", *a], cwd=ROOT, capture_output=True, text=True, encoding="utf-8", errors="replace")
    return p.stdout.strip()


def zotero_total():
    try:
        r = urllib.request.urlopen(urllib.request.Request("http://localhost:23119/api/users/0/items/top?limit=1",
                                                          headers={"Zotero-API-Version": "3"}), timeout=4)
        return int(r.headers["Total-Results"])
    except Exception:
        return None


def csv_files():
    out = []
    for p in sorted((ROOT / "data").glob("dryrun*.csv")):
        n = max(0, sum(1 for _ in open(p, encoding="utf-8")) - 1)
        out.append({"name": p.name, "rows": n})
    return out


def open_wb(**kw):
    from openpyxl import load_workbook
    tmp = Path(tempfile.mkdtemp()) / "x.xlsx"
    shutil.copy(XLSX, tmp)  # Kopie, damit eine in Excel geoeffnete Datei nicht stoert
    return load_workbook(tmp, **kw)


def excel_status():
    try:
        wb = open_wb(read_only=True)
        res = {}
        for name in ("Ich", "KI"):
            rows = list(wb[name].iter_rows(min_row=2, values_only=True))
            res[name] = {"zeilen": sum(1 for r in rows if r[1]), "entschieden": sum(1 for r in rows if len(r) > 9 and r[9])}
        res["batches"] = len({r[0] for r in wb["Leseplan"].iter_rows(min_row=2, values_only=True) if r[0]})
        return res
    except Exception as e:
        return {"fehler": f"Excel nicht lesbar: {e}"}


def batch(n):
    wb = open_wb(read_only=True)
    rows, labels = [], []
    for r in wb["Leseplan"].iter_rows(min_row=2, values_only=True):
        if not r[0]:
            continue
        if r[0] not in labels:
            labels.append(r[0])
        if r[0] == f"Batch {n:02d}":
            m = re.search(r"01_literature/reading-notes/[\w.\-]+\.md", str(r[12] or ""))
            rows.append({"pos": r[1], "titel": r[2], "arxiv": r[5] or "", "pdf": r[6] or "", "gruppe": r[7] or "",
                         "status": r[10] or "offen", "notiz": m.group(0) if m else ""})
    return {"n": n, "total": len(labels), "rows": rows}


def _key(ident, titel):
    return (ident or "").strip().lower() or re.sub(r"\W+", "", (titel or "").lower())


def papers():
    """Blaetter Ich und KI zusammengefuehrt (Schluessel: arXiv/DOI bzw. Titel). Nur lesend."""
    wb = open_wb(read_only=True)
    ki = {}
    for r in wb["KI"].iter_rows(min_row=2, values_only=True):
        if r[1]:
            ki[_key(r[2], r[1])] = r
    out = []
    for r in wb["Ich"].iter_rows(min_row=2, values_only=True):
        if not r[1]:
            continue
        k = _key(r[2], r[1])
        a = ki.get(k) or (None,) * 13
        out.append({"key": k, "nr": r[0], "titel": r[1], "ident": r[2] or "", "herkunft": r[3] or "",
                    "ki": {"gelesen": a[4], "thema": a[5], "gemischt": a[6], "redteam": a[7], "evidenz": a[8],
                           "entscheidung": a[9], "sterne": a[10], "begruendung": a[11], "lesetiefe": a[12]},
                    "ich": {"gelesen": r[4], "thema": r[5], "gemischt": r[6], "redteam": r[7], "evidenz": r[8],
                            "entscheidung": r[9], "sterne": r[10], "begruendung": r[11]}})
    return {"mtime": XLSX.stat().st_mtime, "rows": out}


def abstract_for(ident):
    try:
        ab = json.load(open(ROOT / "cache" / "abstracts.json", encoding="utf-8"))
    except Exception:
        return {"abstract": "", "note": ""}
    a = ab.get(ident) or ab.get(ident.lower()) or {}
    note = f"01_literature/reading-notes/{ident}.md"
    return {"abstract": a.get("summary", ""), "note": note if (ROOT / note).exists() else ""}


def do_zotero(csv_name, apply):
    if not re.fullmatch(r"dryrun[a-z0-9_]*\.csv", csv_name) or not (ROOT / "01_literature" / "data" / csv_name).exists():
        return {"ok": False, "out": "Unbekannte CSV-Datei."}
    dry = run(["tools/scripts/zotero_push.py", "--csv", csv_name, "--ids", "all"], 180)
    m = re.search(r"(\d+) neu, (\d+) Duplikate", dry["out"])
    neu, dup = (int(m.group(1)), int(m.group(2))) if m else (None, None)
    if not apply:
        return {**dry, "neu": neu, "dup": dup}
    if not neu:
        return {"ok": False, "out": "Nichts anzulegen (0 neu), es wurde nichts geschrieben.\n" + dry["out"][:400], "neu": neu, "dup": dup}
    res = run(["tools/scripts/zotero_push.py", "--csv", csv_name, "--ids", "all", "--apply"], 300)
    return {**res, "neu": neu, "dup": dup}


def api_post(d):
    a = d.get("action")
    if a == "zotero_dry":
        return do_zotero(str(d.get("csv", "")), False)
    if a == "zotero_apply":
        if d.get("confirm") is not True:
            return {"ok": False, "out": "Bestaetigung fehlt."}
        return do_zotero(str(d.get("csv", "")), True)
    if a == "leseplan":
        n = int(d.get("size", 6))
        return run(["tools/scripts/build_leseplan.py", str(n)]) if 1 <= n <= 30 else {"ok": False, "out": "Batchgroesse 1 bis 30."}
    if a == "screening":
        return run(["tools/scripts/build_screening.py"])
    if a == "screening_status":
        return run(["tools/scripts/screening_status.py"])
    if a == "screening_merge":
        return run(["tools/scripts/merge_screening.py"])
    if a == "links":
        return run(["tools/scripts/check_links.py"])
    if a == "git":
        s = git("status", "--short")
        return {"ok": True, "out": (f"{len(s.splitlines())} geaenderte Pfade\n" + s) if s else "Arbeitsverzeichnis sauber."}
    if a == "open":
        kind, path = d.get("kind"), str(d.get("path", ""))
        if kind == "excel":
            os.startfile(XLSX)
            return {"ok": True, "out": "01_literature/paper_ratings.xlsx wird geoeffnet."}
        if kind == "dir" and path in DIRS:
            os.startfile(ROOT / path)
            return {"ok": True, "out": f"Ordner {path}/ wird geoeffnet."}
        if kind == "note" and re.fullmatch(r"01_literature/reading-notes/[\w.\-]+\.md", path) and (ROOT / path).exists():
            os.startfile(ROOT / path)
            return {"ok": True, "out": f"{path} wird geoeffnet."}
        return {"ok": False, "out": "Pfad nicht freigegeben."}
    return {"ok": False, "out": "Unbekannte Aktion."}


class H(BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def _ok_host(self):
        host = self.headers.get("Host", "")
        origin = self.headers.get("Origin")
        good = (f"http://127.0.0.1:{PORT}", f"http://localhost:{PORT}")
        return host in (f"127.0.0.1:{PORT}", f"localhost:{PORT}") and (origin is None or origin in good)

    def _send(self, code, body, ctype="application/json; charset=utf-8"):
        b = body if isinstance(body, bytes) else json.dumps(body, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(b)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(b)

    def do_GET(self):
        if not self._ok_host():
            return self._send(403, {"error": "Host nicht erlaubt"})
        u = urlparse(self.path)
        if u.path == "/":
            return self._send(200, (APP / "index.html").read_bytes(), "text/html; charset=utf-8")
        if u.path == "/api/status":
            return self._send(200, {"zotero": zotero_total(), "git": len(git("status", "--short").splitlines()),
                                    "excel": excel_status(), "csv": csv_files()})
        if u.path == "/dashboard":
            return self._send(200, (APP / "dashboard.html").read_bytes(), "text/html; charset=utf-8")
        if u.path == "/api/version":
            return self._send(200, {"mtime": XLSX.stat().st_mtime})
        if u.path == "/api/papers":
            try:
                return self._send(200, papers())
            except Exception as e:
                return self._send(200, {"error": f"Excel nicht lesbar (zu, speichern oder kurz warten): {e}"})
        if u.path == "/api/abstract":
            return self._send(200, abstract_for(parse_qs(u.query).get("id", [""])[0]))
        if u.path == "/api/batch":
            try:
                return self._send(200, batch(int(parse_qs(u.query).get("n", ["1"])[0])))
            except Exception as e:
                return self._send(200, {"error": f"Leseplan nicht lesbar: {e}"})
        self._send(404, {"error": "nicht gefunden"})

    def do_POST(self):
        if not self._ok_host() or self.headers.get("X-App") != "thesis-desk":
            return self._send(403, {"error": "nicht erlaubt"})
        try:
            d = json.loads(self.rfile.read(int(self.headers.get("Content-Length", 0))) or b"{}")
            self._send(200, api_post(d))
        except Exception as e:
            self._send(200, {"ok": False, "out": f"Fehler: {e}"})


if __name__ == "__main__":
    print(f"Thesis Desk laeuft auf http://127.0.0.1:{PORT}  (Strg+C beendet)")
    ThreadingHTTPServer(("127.0.0.1", PORT), H).serve_forever()
