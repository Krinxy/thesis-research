/* Figures: redrawn sketches A1, A3, A4 in framed figure panels, the figure plan table and the sketch pad.
   Replaces the tab "Figures". Data: FIG, SRC, PH, MS, PC, rSk(), skBind() of the main script.
   State: S.f0..S.f9 (figure plan checkboxes), S.sk (sketch pad). */
(function () {
  var CSS = [
    ".lxf-intro{margin:0 0 6px;color:var(--mute);font-size:13.5px;max-width:78ch}",
    ".lxf-fig{margin:0 0 26px;border:1px solid var(--line);border-radius:var(--rad-lg);background:var(--surface);overflow:hidden}",
    ".lxf-fh{display:flex;align-items:baseline;gap:12px;padding:10px 18px;border-bottom:1px solid var(--line);background:var(--surface-alt)}",
    ".lxf-fh b{font:600 12px var(--font-mono);color:var(--acc)}",
    ".lxf-fh span{font-size:14px;font-weight:600;color:var(--ink)}",
    ".lxf-panel{padding:18px 20px 8px}",
    ".lxf-panel svg{display:block;width:100%;height:auto}",
    ".lxf-fig figcaption{padding:10px 18px 14px;color:var(--mute);font-size:12.5px;line-height:1.55;border-top:1px solid var(--line)}",
    ".lxf-fig figcaption b{color:var(--ink-2)}",
    ".lxf-fig code{font:12px var(--font-mono);color:var(--ink-2)}",
    ".lxf-box{fill:var(--surface);stroke:var(--line-strong);stroke-width:1.5}",
    ".lxf-box.h{stroke:var(--acc)}",
    ".lxf-box.a{stroke:var(--ok)}",
    ".lxf-box.p{stroke-dasharray:6 4}",
    ".lxf-box.u{fill:var(--surface-alt)}",
    ".lxf-t{font:500 13px var(--font-sans);fill:var(--ink);text-anchor:middle}",
    ".lxf-t.s{font-size:11px;fill:var(--mute)}",
    ".lxf-ph{font:700 15px var(--font-sans);text-anchor:middle}",
    ".lxf-sm{font:500 12px var(--font-sans);fill:var(--mute);text-anchor:middle}",
    ".lxf-rl{font:700 11px var(--font-sans);letter-spacing:.07em;fill:var(--mute)}",
    ".lxf-v{font:600 13.5px var(--font-sans);fill:var(--ink);text-anchor:middle}",
    ".lxf-e{fill:none;stroke:var(--mute);stroke-width:1.7}",
    ".lxf-e.d{stroke-dasharray:6 4}",
    ".lxf-el{font:500 11px var(--font-sans);fill:var(--mute)}",
    ".lxf-z{fill:none;stroke:var(--tb-stroke);stroke-width:1.5;stroke-dasharray:7 5}",
    ".lxf-zt{font:600 11.5px var(--font-sans);fill:var(--tb-stroke)}",
    ".lxf-lane{fill:var(--surface-alt);stroke:var(--line);stroke-width:1}",
    ".lxf-lt{font:700 13px var(--font-sans)}",
    ".lxf-rule{stroke:var(--line);stroke-width:1}",
    ".lxf-tw{overflow-x:auto;border:1px solid var(--line);border-radius:var(--rad);background:var(--surface)}",
    ".lxf-t2{width:100%;border-collapse:collapse;font-size:13.5px;line-height:1.5}",
    ".lxf-t2 th{padding:9px 14px;text-align:left;font:700 11px var(--font-sans);letter-spacing:.07em;text-transform:uppercase;color:var(--mute);background:var(--surface-alt);border-bottom:1px solid var(--line)}",
    ".lxf-t2 td{padding:10px 14px;vertical-align:top;border-top:1px solid var(--line)}",
    ".lxf-t2 tr:first-child td{border-top:0}",
    ".lxf-t2 tr:hover td{background:var(--surface-hover)}",
    ".lxf-t2 td.k{width:44px;text-align:center}",
    ".lxf-t2 td.i{width:56px;font:600 12.5px var(--font-mono);color:var(--acc);white-space:nowrap}",
    ".lxf-t2 td.d{font-size:12.5px;color:var(--ink-2)}",
    ".lxf-t2 td.d code{font:12px var(--font-mono)}",
    ".lxf-pill{display:inline-block;margin-left:8px;padding:0 8px;border-radius:9px;border:1px solid var(--ok);background:var(--ok-bg);color:var(--ok);font:600 10.5px var(--font-sans);letter-spacing:.04em;text-transform:uppercase;vertical-align:1px}",
    ".lxf-rules{margin:14px 0 0;padding:0 0 0 18px;color:var(--mute);font-size:13px;line-height:1.6}",
    ".lxf-pad .ch2{display:none}",
    ".lxf-pad .sk{margin:0}",
    ".lxf-pad .tool{margin-bottom:10px}",
    ".lxf-pad .sk svg{border-radius:var(--rad-lg);box-shadow:none}"
  ].join("");

  /* English display text for the German FIG rows (same order as FIG): [title, chapter, data, source idea]. */
  var FIG_EN = [
    ["Double Diamond with phases and milestones", "Ch. 1.1", "Sketch below", "Design Council, Double Diamond (source still to check)"],
    ["PRISMA flow diagram: found, duplicates, excluded, included", "Ch. 2.6", "01_literature/paper_ratings.xlsx, Zotero", "PRISMA 2020 Statement (Page et al.; source still to check)"],
    ["Architecture of the target RAG as a data flow diagram with trust boundaries", "Ch. 3.4", "red-protocol/README.md (ports), 03_analysis/design/architecture_sketch.md", "Enterprise_RAG_Blueprint (Weeger et al.), PASTA stage 3"],
    ["Division of work between human and AI in the pentest", "Ch. 2.5", "02_method/pentest_manuell_vs_ki.md", "arXiv 2512.09882 (ARTEMIS, confirmed in the spot check), arXiv 2611.35470"],
    ["CVEs by CWE class and implementation language (bars)", "Ch. 2.3", "03_analysis/vektordb_cves.md", "NVD, GitHub Security Advisories, arXiv 2506.02617 (bugs in vector DBs)"],
    ["Gap matrix as a heatmap: classes of related work against gaps", "Ch. 2.6", "03_analysis/gap_matrix.md", "own corpus analysis"],
    ["Attack tree per main goal (e.g. cross-tenant leakage)", "Ch. 3", "03_analysis/design/consistent_attack_pattern.md", "OWASP LLM Top 10, OWASP MCP Top 10"],
    ["Findings per hour, true and false positives: AI versus manual", "Ch. 5", "red-protocol/protocol/objects/", "own runs"],
    ["Risk matrix of the findings (impact times likelihood)", "Ch. 5", "red-protocol/protocol/findings/", "OWASP Risk Rating (source still to check)"],
    ["Mitigation overview: finding, measure, retest result", "Ch. 5.3", "red-protocol/protocol/mitigations/", "own runs"]
  ];
  var RULES_EN = [
    "Every figure is produced by a script in the repo (template: red-protocol/writing/plots.py, scientific_palette.py), not by hand.",
    "Every figure has a caption, a source and the file with the raw data.",
    "Statistics: give count, range and uncertainty; with small sample sizes no percentages without n.",
    "Every source is in Zotero, metadata verified (verify.md); web sources with access date.",
    "Own findings as FIND-xxx with a run log, never only claimed in the text."
  ];
  var CHAPTERS = ["Ch. 2, 3", "Ch. 1", "Ch. 4, 5", "Ch. 5 to 7"];
  var DRAWN = { A1: 1, A3: 1, A4: 1 };

  function esc(v) { return e(String(v == null ? "" : v).split(String.fromCharCode(8212)).join(" - ")); }
  function ensureCss() {
    if (document.getElementById("lxf-css")) return;
    var st = document.createElement("style");
    st.id = "lxf-css"; st.textContent = CSS; document.head.appendChild(st);
  }
  function fx(i, k, orig) { return FIG.length === FIG_EN.length ? FIG_EN[i][k] : orig; }

  /* SVG building blocks. */
  function marker(id) {
    return '<defs><marker id="' + id + '" markerWidth="10" markerHeight="10" refX="9" refY="5" orient="auto" markerUnits="userSpaceOnUse"><path d="M0,0 L10,5 L0,10 z" fill="var(--mute)"/></marker></defs>';
  }
  function lines(x, y, parts, cls) {
    var n = parts.length, y0 = y - (n - 1) * 8;
    return parts.map(function (p, i) { return '<text class="lxf-t ' + (cls || "") + '" x="' + x + '" y="' + (y0 + i * 16 + 4.5) + '">' + esc(p) + "</text>"; }).join("");
  }
  function box(x, y, w, h, text, cls) {
    return '<rect class="lxf-box ' + (cls || "") + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="8"/>' + lines(x + w / 2, y + h / 2, String(text).split("|"));
  }
  function edge(d, mk, dashed) { return '<path class="lxf-e' + (dashed ? " d" : "") + '" d="' + d + '" marker-end="url(#' + mk + ')"/>'; }
  function label(x, y, t, anchor) { return '<text class="lxf-el" x="' + x + '" y="' + y + '"' + (anchor ? ' text-anchor="' + anchor + '"' : "") + ">" + esc(t) + "</text>"; }
  function zone(x, y, w, h, t) { return '<rect class="lxf-z" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="10"/><text class="lxf-zt" x="' + (x + 12) + '" y="' + (y + h - 10) + '">' + esc(t) + "</text>"; }

  /* A1: two diamonds, phase names above, milestones and chapters in aligned rows below. */
  function svgA1() {
    var x0 = 150, hw = 195, cols = [], keys = ["D1", "D2", "D3", "D4"], s = "";
    [x0, x0 + 4 * hw / 2 + 40].forEach(function (x, d) {
      var top = 60, mid = 118, bot = 176, ka = keys[d * 2], kb = keys[d * 2 + 1];
      s += '<polygon points="' + x + "," + mid + " " + (x + hw) + "," + top + " " + (x + hw) + "," + bot + '" fill="' + PC[ka] + '" fill-opacity=".16" stroke="' + PC[ka] + '" stroke-width="1.6" stroke-linejoin="round"/>' +
        '<polygon points="' + (x + hw) + "," + top + " " + (x + 2 * hw) + "," + mid + " " + (x + hw) + "," + bot + '" fill="' + PC[kb] + '" fill-opacity=".16" stroke="' + PC[kb] + '" stroke-width="1.6" stroke-linejoin="round"/>';
      cols.push(x + hw / 2, x + hw * 1.5);
    });
    keys.forEach(function (k, i) {
      var ms = MS.filter(function (m) { return m[2] === k; }).map(function (m) { return m[0]; }).join(" ");
      s += '<text class="lxf-ph" x="' + cols[i] + '" y="26" fill="' + PC[k] + '">' + esc(PH[k][0]) + '</text><text class="lxf-sm" x="' + cols[i] + '" y="44">' + (i % 2 ? "convergent" : "divergent") + "</text>" +
        '<text class="lxf-v" x="' + cols[i] + '" y="222">' + esc(ms) + '</text><text class="lxf-v" x="' + cols[i] + '" y="252" style="font-weight:500;fill:var(--ink-2)">' + CHAPTERS[i] + "</text>";
    });
    s += '<line class="lxf-rule" x1="10" x2="1040" y1="196" y2="196"/><line class="lxf-rule" x1="10" x2="1040" y1="236" y2="236"/><text class="lxf-rl" x="12" y="222">MILESTONES</text><text class="lxf-rl" x="12" y="252">CHAPTERS</text>';
    return '<svg viewBox="0 0 1050 270" role="img" aria-label="Double Diamond with phases, milestones and thesis chapters">' + s + "</svg>";
  }

  /* A3: data flow diagram with three trust boundaries; nodes and edges follow dfd_referenzarchitektur.puml. */
  function svgA3() {
    var m = "lxf-ah3", s = marker(m);
    s += zone(122, 46, 156, 126, "TB1  User to application") + zone(290, 46, 600, 282, "TB2  Application to data storage") + zone(905, 46, 195, 282, "TB3  MCP and external (planned)");
    s += box(8, 82, 88, 56, "User", "u") + box(134, 80, 132, 60, "Frontend|:8501") + box(310, 80, 130, 60, "Chain API|:8000") + box(520, 80, 130, 60, "LLM") +
      box(310, 232, 130, 60, "Vector Store|(Chroma)") + box(520, 232, 130, 60, "Loader API|:8002") + box(730, 232, 130, 60, "MinIO :9000") +
      box(927, 80, 150, 60, "MCP-Server", "p") + box(927, 220, 150, 60, "Tools/APIs", "p");
    s += edge("M96,110 H132", m) + edge("M266,110 H308", m) + edge("M440,110 H518", m) + edge("M375,140 V230", m) + edge("M520,262 H442", m) + edge("M650,262 H728", m);
    s += edge("M375,78 V22 H1002 V78", m, 1) + edge("M1002,140 V218", m, 1);
    s += label(384, 192, "retrieval") + label(481, 254, "indexing", "middle") + label(1010, 184, "planned") + label(384, 16, "planned");
    return '<svg viewBox="0 0 1110 340" role="img" aria-label="Data flow diagram of the reference architecture with three trust boundaries">' + s + "</svg>";
  }

  /* A4: two swim lanes (human, AI); six steps in order, orthogonal connectors between the lanes. */
  function svgA4() {
    var m = "lxf-ah4", s = marker(m), X = [176, 330, 484, 638, 792, 946], W = 134, Y = 176, C = 208;
    s += '<rect class="lxf-lane" x="4" y="14" width="1082" height="132" rx="10"/><rect class="lxf-lane" x="4" y="158" width="1082" height="132" rx="10"/>';
    s += '<text class="lxf-lt" x="18" y="40" fill="var(--acc)">Human</text><text class="lxf-el" x="18" y="58">understands what</text><text class="lxf-el" x="18" y="72">is searched for</text>';
    s += '<text class="lxf-lt" x="18" y="184" fill="var(--ok)">AI</text><text class="lxf-el" x="18" y="202">does the</text><text class="lxf-el" x="18" y="216">laborious part</text>';
    s += box(X[0], 56, W, 64, "Hypothesis from|the threat model", "h") + box(X[1], Y, W, 64, "Recon, enumeration,|payload runs,|fuzz evaluation", "a") +
      box(X[2], 56, W, 64, "Check hits,|root cause (CWE)", "h") + box(X[3], Y, W, 64, "Variations and|retest|automatically", "a") +
      box(X[4], 56, W, 64, "Read retest,|rate result", "h") + box(X[5], 56, W - 6, 64, "Decide|mitigation", "h");
    s += edge("M" + (X[0] + 40) + ",120 V" + C + " H" + X[1], m) + edge("M" + (X[1] + W) + "," + C + " H" + (X[2] + 40) + " V120", m) +
      edge("M" + (X[2] + 94) + ",120 V" + C + " H" + X[3], m) + edge("M" + (X[3] + W) + "," + C + " H" + (X[4] + 40) + " V120", m) + edge("M" + (X[4] + W) + ",88 H" + X[5], m);
    return '<svg viewBox="0 0 1090 330" role="img" aria-label="Division of work between human and AI">' + s +
      '<text class="lxf-sm" x="545" y="316">Strand B (human only) runs as a comparison on the same target in the same time.</text></svg>';
  }

  /* Figure panel: header strip with number and title, drawing, caption with source. */
  function figure(id, svg, source) {
    var i = FIG.findIndex(function (f) { return f[0] === id; }), title = fx(i, 0, FIG[i][1]);
    return '<figure class="lxf-fig" id="lxf-' + id + '"><div class="lxf-fh"><b>Figure ' + id + "</b><span>" + esc(title) + '</span></div><div class="lxf-panel">' + svg + "</div>" +
      "<figcaption><b>Figure " + id + ":</b> " + esc(title) + ". " + source + "</figcaption></figure>";
  }

  function drawn() {
    return figure("A1", svgA1(), "Generated from the phase and milestone data of this page (no separate source file).") +
      figure("A3", svgA3(), "Source: <code>03_analysis/diagrams/dfd_referenzarchitektur.puml</code>. Draft from the README of red-protocol (ports); the MCP part is dashed because the reference architecture with MCP is not settled yet (milestone MV).") +
      figure("A4", svgA4(), "Source: <code>03_analysis/diagrams/arbeitsteilung.puml</code>.");
  }

  function plan() {
    var rows = FIG.map(function (f, i) {
      return '<tr><td class="k"><input type="checkbox" id="f' + i + '" data-f="f' + i + '" aria-label="Figure ' + esc(f[0]) + ' done" ' + (S["f" + i] ? "checked" : "") + '></td><td class="i">' + esc(f[0]) + "</td>" +
        "<td><label for=\"f" + i + '">' + esc(fx(i, 0, f[1])) + "</label>" + (DRAWN[f[0]] ? '<span class="lxf-pill">sketch above</span>' : "") + "</td>" +
        '<td class="d">' + esc(fx(i, 1, f[2])) + '</td><td class="d">' + esc(fx(i, 2, f[3])) + '</td><td class="d">' + esc(fx(i, 3, f[4])) + "</td></tr>";
    }).join("");
    var rules = SRC.length === RULES_EN.length ? RULES_EN : SRC;
    return '<div class="lxf-tw"><table class="lxf-t2"><thead><tr><th></th><th>ID</th><th>Figure</th><th>Chapter</th><th>Data</th><th>Source idea</th></tr></thead><tbody>' + rows + "</tbody></table></div>" +
      '<ul class="lxf-rules">' + rules.map(function (r) { return "<li>" + esc(r) + "</li>"; }).join("") + "</ul>";
  }

  /* Sketch pad drawing (replaces skSvg of the main script): connectors run from box border to box border and sit under the boxes. */
  function exitPoint(a, b) {
    var cx = a.x + a.w / 2, cy = a.y + a.h / 2, dx = b.x + b.w / 2 - cx, dy = b.y + b.h / 2 - cy;
    if (!dx && !dy) return [cx, cy];
    var t = Math.min(dx ? a.w / 2 / Math.abs(dx) : Infinity, dy ? a.h / 2 / Math.abs(dy) : Infinity);
    return [cx + dx * t, cy + dy * t];
  }
  function padEdge(byId, g) {
    var a = byId[g[0]], b = byId[g[1]];
    if (!a || !b) return "";
    var p = exitPoint(a, b), q = exitPoint(b, a);
    return '<line x1="' + p[0] + '" y1="' + p[1] + '" x2="' + q[0] + '" y2="' + q[1] + '" stroke="var(--mute)" stroke-width="1.6" ' + (g[2] ? 'stroke-dasharray="5 3" ' : "") + 'marker-end="url(#ah)"/>';
  }
  function padNode(n) {
    if (n.bd) return '<g data-n="' + n.id + '"><rect x="' + n.x + '" y="' + n.y + '" width="' + n.w + '" height="' + n.h + '" rx="8" fill="none" stroke="var(--tb-stroke)" stroke-width="1.5" stroke-dasharray="6 4"/><text x="' + (n.x + 8) + '" y="' + (n.y + 16) + '" font-size="11" font-weight="600" fill="var(--tb-stroke)">' + esc(n.t) + "</text></g>";
    var hot = skPend === n.id, stroke = hot ? "var(--acc)" : n.dash ? "var(--mute)" : "var(--acc)";
    return '<g data-n="' + n.id + '" style="cursor:move"><rect x="' + n.x + '" y="' + n.y + '" width="' + n.w + '" height="' + n.h + '" rx="7" fill="var(--surface)" stroke="' + stroke + '" stroke-width="' + (hot ? 2.8 : 1.6) + '"' + (n.dash ? ' stroke-dasharray="5 3"' : "") + "/>" +
      '<text x="' + (n.x + n.w / 2) + '" y="' + (n.y + n.h / 2 + 4) + '" text-anchor="middle" font-size="12" font-weight="500" fill="var(--ink)">' + esc(n.t) + "</text></g>";
  }
  function padSvg() {
    var s = skNodes(), byId = {};
    s.n.forEach(function (n) { byId[n.id] = n; });
    return '<svg id="sks" viewBox="0 0 700 360">' + DEFS + s.n.filter(function (n) { return n.bd; }).map(padNode).join("") + s.e.map(function (g) { return padEdge(byId, g); }).join("") +
      s.n.filter(function (n) { return !n.bd; }).map(padNode).join("") + "</svg>";
  }

  function padHint() {
    var n = S.sk && S.sk.n ? S.sk.n.length : 0;
    return n ? "" : '<p class="lxf-intro">The pad is empty. Add components with "+ Component" or start from "Reference architecture template".</p>';
  }

  function render() {
    var root = document.getElementById("v5");
    if (!root) return;
    ensureCss();
    window.skSvg = padSvg; /* rSk() calls skSvg() by name */
    window.r5 = render; /* skBind() calls r5() by name after every sketch pad change */
    root.innerHTML = "<h4>First sketches</h4><p class=\"lxf-intro\">Generated from data on this page and redrawn as vector figures. They are drafts for the thesis figures, not final plots.</p>" + drawn() +
      "<h4>Figure plan with source ideas</h4>" + plan() + '<h4>Sketch pad</h4>' + padHint() + '<div class="lxf-pad">' + rSk() + "</div>";
    root.querySelectorAll("[data-f]").forEach(function (x) { x.onchange = function () { S[x.dataset.f] = x.checked; sv(); }; });
    skBind();
  }

  window.EXT = window.EXT || [];
  window.EXT.push({ replace: "Figures", fn: render });
})();
