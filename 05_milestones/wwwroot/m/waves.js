/* Research waves (tab "Research waves", group Knowledge): literature work in waves, collect then read then collect, until saturation.
   Presenter style: one hero line, two big numbers, a chart of the stocks over the waves, switching rules as cards, details on click.
   Data: window.WAVES (05_milestones/data/waves.js, made by tools/scripts/export_waves.py; this module loads it itself because index.html
   has no script tag for it). Method: 02_method/literature_waves.md. The predator-prey picture is an analogy, not a model fit.
   Saved state (through sv()): S.wv_rules (own thresholds, override the proposals from waves.js), S.wv_log (manually logged waves,
   shown as "manual entry"). UI-only state (selected wave) lives in SEL. CSS prefix: wv-. */
(function () {
  "use strict";
  window.EXT = window.EXT || [];

  var SEL = "";
  var DATA = { state: "idle" };           // idle | loading | ready | failed
  var PHASE = { collect: "Collect", read: "Read" };

  var CSS = [
    ".wv-wrap{font:13px/1.5 var(--font-sans);color:var(--ink);max-width:1180px;margin-top:12px}",
    ".wv-wrap *{box-sizing:border-box}",
    ".wv-card{background:var(--surface);border:1px solid var(--line);border-radius:var(--rad-lg);padding:14px 18px;margin-bottom:14px;min-width:0}",
    ".wv-kick{font:600 11px/1.4 var(--font-sans);letter-spacing:.06em;text-transform:uppercase;color:var(--mute)}",
    ".wv-hero h3{margin:4px 0 4px;font:650 22px/1.3 var(--font-sans);color:var(--ink)}",
    ".wv-sub{color:var(--ink-2);font-size:13px;margin:0 0 12px;max-width:860px}",
    ".wv-big{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px}",
    ".wv-tile{background:var(--surface-alt);border:1px solid var(--line);border-radius:var(--rad);padding:10px 14px;min-width:0}",
    ".wv-tile b{display:block;font:700 44px/1.1 var(--font-sans);font-variant-numeric:tabular-nums;color:var(--ink)}",
    ".wv-tile.c{border-left:4px solid var(--acc)}.wv-tile.r{border-left:4px solid var(--ok)}",
    ".wv-tile span{display:block;color:var(--ink-2);font-size:13px}",
    ".wv-tile small{display:block;color:var(--mute);font-size:12px}",
    ".wv-mini{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}",
    ".wv-mini div{border:1px solid var(--line);border-radius:var(--rad-sm);padding:4px 10px;font-size:12px;color:var(--ink-2);background:var(--surface)}",
    ".wv-mini b{font-variant-numeric:tabular-nums;color:var(--ink);margin-right:4px}",
    ".wv-ch{display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 12px;margin:0 0 8px}",
    ".wv-ch h4{margin:0;padding:0;border:0;font:650 13px/1.3 var(--font-sans);text-transform:none;letter-spacing:0;color:var(--ink)}",
    ".wv-legend{display:flex;flex-wrap:wrap;gap:4px 16px;color:var(--ink-2);font-size:12px;margin-left:auto}",
    ".wv-legend i{display:inline-block;width:18px;height:0;border-top:3px solid var(--acc);vertical-align:middle;margin-right:6px}",
    ".wv-legend i.r{border-top-color:var(--ok)}.wv-legend i.p{border-top:2px dashed var(--mute)}",
    ".wv-svg{display:block;width:100%;height:auto}",
    ".wv-svg text{font-family:var(--font-sans);fill:var(--mute);font-size:11px}",
    ".wv-svg .wv-band{cursor:pointer}",
    ".wv-svg .wv-band:focus{outline:none}",
    ".wv-svg .wv-band:focus rect.bg,.wv-svg .wv-band.sel rect.bg{stroke:var(--acc);stroke-width:1.5}",
    ".wv-svg .wv-band:hover rect.bg{fill:var(--surface-hover)}",
    ".wv-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}",
    ".wv-chip{border:1px solid var(--line);background:var(--surface);color:var(--ink);border-radius:var(--rad-sm);padding:3px 10px;font:12px/1.5 var(--font-sans);cursor:pointer}",
    ".wv-chip:hover{background:var(--surface-hover)}",
    ".wv-chip.sel{border-color:var(--acc);background:var(--acc-soft)}",
    ".wv-chip em{font-style:normal;color:var(--mute);margin-left:6px}",
    ".wv-det{margin-top:12px;border-top:1px solid var(--line);padding-top:12px}",
    ".wv-det h5{margin:0 0 4px;font:650 14px/1.4 var(--font-sans);color:var(--ink)}",
    ".wv-det dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin:8px 0}",
    ".wv-det dt{color:var(--mute);font-size:11px;text-transform:uppercase;letter-spacing:.05em}",
    ".wv-det dd{margin:0;font:600 16px/1.3 var(--font-sans);font-variant-numeric:tabular-nums}",
    ".wv-det p{margin:6px 0;color:var(--ink-2);max-width:900px}",
    ".wv-det ul{margin:4px 0 0;padding-left:18px;color:var(--ink-2)}",
    ".wv-det code,.wv-meth code{font-family:var(--font-mono);font-size:12px;color:var(--ink-2)}",
    ".wv-tag{display:inline-block;margin-left:8px;border:1px solid var(--line-strong);border-radius:var(--rad-sm);padding:0 6px;font-size:10.5px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:var(--ink-2)}",
    ".wv-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px;margin-bottom:14px}",
    ".wv-cards .wv-card{margin:0}",
    ".wv-card h4{margin:0 0 6px;padding:0;border:0;font:650 13px/1.3 var(--font-sans);text-transform:none;letter-spacing:0;color:var(--ink)}",
    ".wv-card p{margin:0 0 8px;color:var(--ink-2)}",
    ".wv-rule{display:grid;grid-template-columns:minmax(0,1fr) 76px;gap:8px;align-items:center;margin:6px 0;color:var(--ink-2)}",
    ".wv-rule input,.wv-form input,.wv-form select,.wv-form textarea{background:var(--surface-alt);border:1px solid var(--line-strong);border-radius:var(--rad-sm);padding:4px 8px;color:var(--ink);font:13px/1.4 var(--font-sans);min-width:0;width:100%}",
    ".wv-rule input{font-variant-numeric:tabular-nums;text-align:right}",
    ".wv-rule input:focus,.wv-form input:focus,.wv-form select:focus,.wv-form textarea:focus{outline:2px solid var(--acc);outline-offset:1px}",
    ".wv-st{display:flex;gap:8px;align-items:baseline;margin:6px 0;color:var(--ink-2)}",
    ".wv-pill{flex:none;border-radius:999px;padding:0 8px;font:600 11px/1.7 var(--font-sans);background:var(--surface-alt);color:var(--ink-2);border:1px solid var(--line)}",
    ".wv-pill.ok{background:var(--ok-bg);color:var(--ok);border-color:var(--ok)}",
    ".wv-pill.err{background:var(--err-bg);color:var(--err);border-color:var(--err)}",
    ".wv-btn{border:1px solid var(--line-strong);background:var(--surface-alt);color:var(--ink);border-radius:var(--rad-sm);padding:4px 12px;font:600 12px/1.5 var(--font-sans);cursor:pointer}",
    ".wv-btn:hover{background:var(--surface-hover)}",
    ".wv-btn.go{background:var(--acc-solid);color:var(--acc-solid-ink);border-color:var(--acc-solid)}",
    ".wv-form{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px 10px;align-items:end}",
    ".wv-form label{display:block;color:var(--mute);font-size:11px;text-transform:uppercase;letter-spacing:.05em;margin-bottom:2px}",
    ".wv-form .w2{grid-column:1/-1}",
    ".wv-err{color:var(--err);min-height:18px;margin:6px 0 0;font-size:12px}",
    ".wv-man{margin:10px 0 0;padding:0;list-style:none}",
    ".wv-man li{display:flex;gap:10px;align-items:baseline;padding:4px 0;border-top:1px solid var(--line);color:var(--ink-2)}",
    ".wv-man button{margin-left:auto;border:0;background:transparent;color:var(--err);cursor:pointer;font:12px var(--font-sans)}",
    ".wv-meth{color:var(--mute);font-size:12px;margin:2px 0 0}",
    ".wv-empty{border:1px dashed var(--line-strong);border-radius:var(--rad);padding:16px;color:var(--ink-2)}"
  ].join("\n");

  function esc(v) { return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function num(v) { var n = Math.floor(+v); return isFinite(n) && n >= 0 ? n : 0; }
  function save() { if (typeof sv === "function") sv(); }
  function css() {
    if (document.getElementById("wv-css")) return;
    var st = document.createElement("style");
    st.id = "wv-css";
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  /* ----- state ----- */
  function rules() {
    var base = (window.WAVES && window.WAVES.rules) || {};
    var own = (typeof S === "object" && S && S.wv_rules) || {};
    var out = {};
    Object.keys(base).forEach(function (k) { out[k] = base[k]; });
    Object.keys(own).forEach(function (k) { out[k] = own[k]; });
    return out;
  }
  function manual() { return typeof S === "object" && S && Array.isArray(S.wv_log) ? S.wv_log : []; }

  /* Merge exported and manual waves in date order; stocks of manual waves are added as deltas, exported ones keep their own deltas. */
  function series() {
    var W = window.WAVES, items = [], prev = { C: 0, R: 0, pending: 0 }, run = { C: 0, R: 0, pending: 0 };
    (W.waves || []).forEach(function (w, i) { items.push({ w: w, manual: false, ord: i }); });
    manual().forEach(function (m, i) { items.push({ w: m, manual: true, ord: 1000 + i }); });
    items.sort(function (a, b) { return a.w.start < b.w.start ? -1 : a.w.start > b.w.start ? 1 : a.ord - b.ord; });
    return items.map(function (it) {
      var w = it.w;
      if (it.manual) {
        run.C += num(w.screenedIn) - num(w.read);
        run.R += num(w.read);
        run.pending += Math.max(0, num(w.collected) - num(w.screenedIn));
      } else {
        run.C += w.C - prev.C; run.R += w.R - prev.R; run.pending += w.pending - prev.pending;
        prev = { C: w.C, R: w.R, pending: w.pending };
      }
      var yp = it.manual ? (num(w.collected) ? Math.round(1000 * num(w.screenedIn) / num(w.collected)) / 10 : null) : w.yieldPct;
      return { w: w, manual: it.manual, C: Math.max(0, run.C), R: run.R, P: run.pending, yieldPct: yp };
    });
  }

  function position(rows) {
    var cur = window.WAVES.current, last = rows[rows.length - 1] || { C: cur.C, R: cur.R, P: cur.pending };
    var shift = last.C - cur.C, r = rules();
    var pri = Math.max(0, cur.cPriority + shift);
    var phase = pri < num(r.collectBelow) ? "collect" : "read";
    return { C: last.C, R: last.R, P: last.P, pri: pri, phase: phase, cur: cur, r: r };
  }

  function satState(rows, r) {
    var ys = rows.filter(function (x) { return x.w.phase === "collect" && x.yieldPct != null; }).map(function (x) { return x.yieldPct; });
    var q = Math.max(1, num(r.quietWaves)), tail = ys.slice(-q);
    return { tail: tail, saturated: tail.length >= q && tail.every(function (y) { return y < +r.yieldBelowPct; }) };
  }

  /* ----- chart ----- */
  function chart(rows) {
    var W = 960, H = 300, L = 44, Rr = 12, T = 26, B = 46, n = rows.length, bw = (W - L - Rr) / n, ph = H - T - B;
    var max = 10;
    rows.forEach(function (x) { max = Math.max(max, x.C + x.P, x.R); });
    max = Math.ceil(max / 50) * 50;
    function y(v) { return T + ph - ph * v / max; }
    function bx(i) { return L + i * bw; }
    var s = '<svg class="wv-svg" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Candidates and read papers over the waves">';
    [0, 0.5, 1].forEach(function (f) {
      var v = Math.round(max * f);
      s += '<line x1="' + L + '" x2="' + (W - Rr) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="var(--line)" stroke-width="1"/><text x="' + (L - 6) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + v + "</text>";
    });
    rows.forEach(function (x, i) {
      var id = esc(x.w.id), isR = x.w.phase === "read";
      s += '<g class="wv-band' + (SEL === x.w.id ? " sel" : "") + '" data-w="' + id + '" tabindex="0" role="button" aria-label="' + esc(x.w.label) + '">' +
        '<rect class="bg" x="' + bx(i) + '" y="' + T + '" width="' + bw + '" height="' + ph + '" fill="' + (isR ? "var(--acc-soft)" : "var(--surface-alt)") + '" stroke="var(--line)" stroke-width="1"/>' +
        '<text x="' + (bx(i) + bw / 2) + '" y="' + (T - 8) + '" text-anchor="middle">' + (isR ? "read" : "collect") + (x.manual ? " (manual)" : "") + "</text>" +
        '<text x="' + (bx(i) + bw / 2) + '" y="' + (H - 26) + '" text-anchor="middle" style="fill:var(--ink-2);font-weight:600">' + id + "</text>" +
        '<text x="' + (bx(i) + bw / 2) + '" y="' + (H - 11) + '" text-anchor="middle">' + esc((x.w.start || "").slice(2, 10)) + "</text></g>";
    });
    function path(key, extra) {
      var pts = [[L, 0]];
      rows.forEach(function (x, i) { pts.push([bx(i) + bw, extra ? x[key] + x.P : x[key]]); });
      return pts.map(function (p, i) { return (i ? "L" : "M") + p[0].toFixed(1) + " " + y(p[1]).toFixed(1); }).join(" ");
    }
    function area(key) { return path(key) + " L" + (bx(n - 1) + bw).toFixed(1) + " " + y(0) + " L" + L + " " + y(0) + " Z"; }
    s += '<path d="' + area("C") + '" fill="var(--acc)" fill-opacity=".14" stroke="none" pointer-events="none"/>';
    s += '<path d="' + area("R") + '" fill="var(--ok)" fill-opacity=".22" stroke="none" pointer-events="none"/>';
    s += '<path d="' + path("C", true) + '" fill="none" stroke="var(--mute)" stroke-width="1.5" stroke-dasharray="5 4" pointer-events="none"/>';
    s += '<path d="' + path("C") + '" fill="none" stroke="var(--acc)" stroke-width="2.5" pointer-events="none"/>';
    s += '<path d="' + path("R") + '" fill="none" stroke="var(--ok)" stroke-width="2.5" pointer-events="none"/>';
    rows.forEach(function (x, i) {
      var cx = bx(i) + bw;
      s += '<circle cx="' + cx + '" cy="' + y(x.C) + '" r="4" fill="var(--acc)" pointer-events="none"/><circle cx="' + cx + '" cy="' + y(x.R) + '" r="4" fill="var(--ok)" pointer-events="none"/>';
    });
    var last = rows[n - 1];
    s += '<text x="' + (W - Rr - 8) + '" y="' + (y(last.C) - 8) + '" text-anchor="end" style="fill:var(--acc);font-weight:600">C ' + last.C + "</text>";
    s += '<text x="' + (W - Rr - 8) + '" y="' + (y(last.R) - 8) + '" text-anchor="end" style="fill:var(--ok);font-weight:600">R ' + last.R + "</text>";
    return s + "</svg>";
  }

  /* ----- details ----- */
  function details(rows) {
    var x = rows.filter(function (r) { return r.w.id === SEL; })[0];
    if (!x) return '<div class="wv-det"><p class="wv-sub">Click a wave in the chart or in the list to see counts, files and open points.</p></div>';
    var w = x.w, src = (w.source || []).map(function (p) { return "<li><code>" + esc(p) + "</code></li>"; }).join("");
    return '<div class="wv-det"><h5>' + esc(w.id) + " - " + esc(w.label) + (x.manual ? '<span class="wv-tag">manual entry</span>' : "") + "</h5>" +
      '<div class="wv-kick">' + esc(PHASE[w.phase] || w.phase) + " wave, " + esc(w.start) + (w.end && w.end !== w.start ? " to " + esc(w.end) : "") + "</div>" +
      "<dl><div><dt>Collected (new)</dt><dd>" + num(w.collected) + "</dd></div><div><dt>Screened in</dt><dd>" + num(w.screenedIn) + "</dd></div>" +
      "<div><dt>Screened-in share</dt><dd>" + (x.yieldPct == null ? "n/a" : x.yieldPct + " %") + "</dd></div><div><dt>Read</dt><dd>" + num(w.read) + "</dd></div>" +
      "<div><dt>C after wave</dt><dd>" + x.C + "</dd></div><div><dt>R after wave</dt><dd>" + x.R + "</dd></div><div><dt>Pending after wave</dt><dd>" + x.P + "</dd></div></dl>" +
      (w.note ? "<p>" + esc(w.note) + "</p>" : "") + (src ? "<div class=\"wv-kick\">Files</div><ul>" + src + "</ul>" : "") + "</div>";
  }

  function chips(rows) {
    return '<div class="wv-chips">' + rows.map(function (x) {
      return '<button type="button" class="wv-chip' + (SEL === x.w.id ? " sel" : "") + '" data-w="' + esc(x.w.id) + '">' + esc(x.w.id) + "<em>" + esc(x.w.phase === "read" ? "read" : "collect") + "</em></button>";
    }).join("") + "</div>";
  }

  /* ----- cards ----- */
  function ruleInput(key, label, r, step) {
    return '<label class="wv-rule"><span>' + label + '</span><input type="number" min="0" step="' + (step || 1) + '" data-rule="' + key + '" value="' + esc(r[key]) + '"></label>';
  }
  function rulesCards(p, sat) {
    var r = p.r, due = p.pri < num(r.collectBelow);
    var a = '<div class="wv-card"><h4>Start next collection when ...</h4><p>one of three triggers fires. Thresholds are proposals; change them here.</p>' +
      ruleInput("collectBelow", "priority backlog below", r) + ruleInput("minStars", "priority = AI stars at least", r) +
      ruleInput("gapTrigger", "or gap candidates without candidate, at least", r) +
      '<p class="wv-sub" style="margin:8px 0 0">Third trigger: a source type, layer or threat category has no sources at all.</p></div>';
    var b = '<div class="wv-card"><h4>Stop when saturated ...</h4><p>a collection wave brings few new relevant items, several times in a row, and nothing new for the gap matrix.</p>' +
      ruleInput("yieldBelowPct", "screened-in share below (%)", r) + ruleInput("quietWaves", "in this many collection waves in a row", r) +
      '<p class="wv-sub" style="margin:8px 0 0">Also required: no new concept or threat category. <button type="button" class="wv-btn" id="wv-reset">Reset thresholds</button></p></div>';
    var c = '<div class="wv-card"><h4>Where we stand against the rules</h4>' +
      '<div class="wv-st"><span class="wv-pill ' + (due ? "err" : "ok") + '">' + (due ? "due" : "not due") + "</span><span>Backlog trigger: priority backlog " + p.pri + " against threshold " + num(r.collectBelow) + ".</span></div>" +
      '<div class="wv-st"><span class="wv-pill">to check</span><span>Gap trigger: ' + p.cur.gapCandidates + ' gap candidates (luecken_aus_volltext.md); coverage against the backlog not checked yet.</span></div>' +
      '<div class="wv-st"><span class="wv-pill ' + (sat.saturated ? "err" : "ok") + '">' + (sat.saturated ? "saturated" : "not saturated") + "</span><span>Last " + sat.tail.length + " screened-in shares: " + (sat.tail.length ? sat.tail.join(" %, ") + " %" : "none") + " (AI abstract verdict, unverified).</span></div></div>";
    return '<div class="wv-cards">' + a + b + c + "</div>";
  }

  /* ----- manual log ----- */
  function logForm() {
    var today = new Date().toISOString().slice(0, 10), m = manual();
    var list = m.length ? '<ul class="wv-man">' + m.map(function (x, i) {
      return "<li><b>" + esc(x.id) + "</b><span>" + esc(x.label) + "</span><span class=\"wv-sub\">" + esc(x.phase) + ", " + esc(x.start) + "</span><button type=\"button\" data-del=\"" + i + "\" aria-label=\"Delete entry\">Delete</button></li>";
    }).join("") + "</ul>" : "";
    return '<div class="wv-card"><div class="wv-ch"><h4>Log a new wave</h4><span class="wv-sub">Saved in this app (S.wv_log), shown in the chart as manual entry.</span></div>' +
      '<form class="wv-form" id="wv-form" novalidate>' +
      '<div class="w2"><label for="wv-l">Label</label><input id="wv-l" maxlength="120" placeholder="for example: Wave 8: snowballing on the 10 best papers"></div>' +
      '<div><label for="wv-p">Phase</label><select id="wv-p"><option value="collect">Collect</option><option value="read">Read</option></select></div>' +
      '<div><label for="wv-d">Date</label><input id="wv-d" type="date" value="' + today + '"></div>' +
      '<div><label for="wv-c">Collected (new)</label><input id="wv-c" type="number" min="0" value="0"></div>' +
      '<div><label for="wv-s">Screened in</label><input id="wv-s" type="number" min="0" value="0"></div>' +
      '<div><label for="wv-r">Read</label><input id="wv-r" type="number" min="0" value="0"></div>' +
      '<div class="w2"><label for="wv-n">Note</label><input id="wv-n" maxlength="300" placeholder="trigger, search log file, open points"></div>' +
      '<div><button type="submit" class="wv-btn go">Add wave</button></div></form><p class="wv-err" id="wv-err" role="alert"></p>' + list + "</div>";
  }
  function addWave(root) {
    var g = function (id) { return root.querySelector("#" + id).value.trim(); }, err = root.querySelector("#wv-err");
    var label = g("wv-l"), d = g("wv-d"), n = ["wv-c", "wv-s", "wv-r"].map(function (id) { return +g(id); });
    if (!label) { err.textContent = "Please enter a label."; return; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || isNaN(Date.parse(d))) { err.textContent = "Please enter a valid date."; return; }
    if (n.some(function (v) { return !isFinite(v) || v < 0 || Math.floor(v) !== v; })) { err.textContent = "Counts must be whole numbers, zero or more."; return; }
    if (n[1] > n[0] && g("wv-p") === "collect") { err.textContent = "Screened in cannot be larger than collected."; return; }
    S.wv_log = manual();
    var n = S.wv_log.length + 1, used = S.wv_log.map(function (x) { return x.id; });
    while (used.indexOf("M" + n) >= 0) n++;
    var id = "M" + n;
    S.wv_log.push({ id: id, label: label, phase: g("wv-p"), start: d, end: d, collected: n[0], screenedIn: n[1], read: n[2], note: g("wv-n"), source: [] });
    SEL = id;
    save();
    render();
  }

  /* ----- render ----- */
  function load() {
    if (DATA.state === "loading") return;
    DATA.state = "loading";
    var s = document.createElement("script");
    s.src = "/data/waves.js?_=" + Date.now();
    s.onload = function () { s.remove(); DATA.state = window.WAVES ? "ready" : "failed"; render(); };
    s.onerror = function () { s.remove(); DATA.state = "failed"; render(); };
    document.head.appendChild(s);
  }

  function render() {
    var root = document.getElementById("vwaves");
    if (!root) return;
    css();
    if (!window.WAVES || !(window.WAVES.waves || []).length) {
      if (DATA.state === "idle") { load(); }
      root.innerHTML = '<div class="wv-wrap"><div class="wv-empty"><b>' + (DATA.state === "failed" ? "No wave data found." : "Loading wave data ...") + "</b><p>" +
        (DATA.state === "failed" ? "Run <code>python -I tools/scripts/export_waves.py</code> to create <code>05_milestones/data/waves.js</code>, then reload." : "") + "</p></div></div>";
      return;
    }
    var rows = series(), p = position(rows), sat = satState(rows, p.r), cur = p.cur;
    var head = p.phase === "read" ? "Reading (wolves catch up)" : "Collecting (sheep run low)";
    var why = p.phase === "read" ? "More candidates than read papers: the reading phase continues until the priority backlog falls below " + num(p.r.collectBelow) + " or the gap review asks for new sources."
      : "The priority backlog (" + p.pri + ") is below " + num(p.r.collectBelow) + ": time for the next collection wave.";
    var h = '<div class="wv-wrap"><div class="wv-card wv-hero"><div class="wv-kick">Research waves</div><h3>Current phase: ' + head + "</h3><p class=\"wv-sub\">" + esc(why) + "</p>" +
      '<div class="wv-big"><div class="wv-tile c"><b>' + p.C + "</b><span>C: screened-in, not yet read (sheep)</span><small>AI abstract verdict, unverified</small></div>" +
      '<div class="wv-tile r"><b>' + p.R + "</b><span>R: read, with a reading note (wolves)</span><small>AI full-text notes, unverified</small></div></div>" +
      '<div class="wv-mini"><div><b>' + p.pri + "</b>priority backlog (stars " + esc(p.r.minStars) + "+)</div><div><b>" + cur.cUnsure + "</b>unread, verdict to check</div><div><b>" + p.P + "</b>collected, not screened</div><div><b>" + cur.rOwner + "</b>marked read by the author</div></div></div>";
    h += '<div class="wv-card"><div class="wv-ch"><h4>Candidates and read papers over the waves</h4><div class="wv-legend"><span><i></i>C unread candidates</span><span><i class="r"></i>R read</span><span><i class="p"></i>C plus not screened</span></div></div>' +
      chart(rows) + chips(rows) + details(rows) + "</div>";
    h += rulesCards(p, sat) + logForm();
    h += '<p class="wv-meth">Method: <code>02_method/literature_waves.md</code>. Predator-prey is an analogy for the rhythm, not a model fit: R never falls, only C swings. Generated ' + esc(window.WAVES.generated) + ", " + cur.sheetRows + " sheet rows.</p></div>";
    root.innerHTML = h;
    wire(root);
  }

  function wire(root) {
    function pick(el) { SEL = el.getAttribute("data-w"); render(); }
    root.querySelectorAll("[data-w]").forEach(function (el) {
      el.onclick = function () { pick(el); };
      el.onkeydown = function (ev) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); pick(el); } };
    });
    root.querySelectorAll("[data-rule]").forEach(function (el) {
      el.onchange = function () {
        var v = +el.value;
        if (!isFinite(v) || v < 0) { render(); return; }
        S.wv_rules = S.wv_rules || {};
        S.wv_rules[el.getAttribute("data-rule")] = v;
        save();
        render();
      };
    });
    var rs = root.querySelector("#wv-reset");
    if (rs) rs.onclick = function () { delete S.wv_rules; save(); render(); };
    var f = root.querySelector("#wv-form");
    if (f) f.onsubmit = function (ev) { ev.preventDefault(); addWave(root); };
    root.querySelectorAll("[data-del]").forEach(function (b) {
      b.onclick = function () { manual().splice(+b.getAttribute("data-del"), 1); save(); render(); };
    });
  }

  window.EXT.push({ view: "vwaves", label: "Research waves", group: "Knowledge", after: "Research", desc: "Collect and read in waves until saturation.", fn: function () { if (window.WAVES) DATA.state = "ready"; else if (DATA.state === "failed") DATA.state = "idle"; render(); } });
})();
