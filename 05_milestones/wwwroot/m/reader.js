/* Reader: open a vault source note, mark passages, file them automatically in the Puzzle.
   Sources: GET /api/sources, GET /api/source?id=<id>. State: S.rd_marks[sourceId] = [{id,quote,start,end,note,ch,type,t}], S.rd_cur.
   A mark is also appended to S.ps in the exact format of the Puzzle tab ({id,src,text,why,type,stage,ch}); the mark id is the piece id. */
(function () {
  var MAX_QUOTE = 1500, LLM_NOTE = "research_sources_2026-12-17";
  var ST = { sources: null, err: "", cur: null, text: "", docErr: "", token: 0, pending: null, filter: "" };
  var CSS = [
    ".rd-wrap{display:grid;grid-template-columns:270px minmax(0,1fr);gap:16px;align-items:start;color:var(--ink);font-size:13.5px}",
    "@media(max-width:900px){.rd-wrap{grid-template-columns:1fr}}",
    ".rd-side{position:sticky;top:12px;display:grid;gap:12px;max-height:calc(100vh - 24px);grid-template-rows:minmax(120px,1fr) minmax(120px,1fr)}",
    ".rd-panel{border:1px solid var(--line);background:var(--surface);border-radius:var(--rad);display:flex;flex-direction:column;min-height:0}",
    ".rd-panel>h4{margin:0;padding:8px 10px;font-size:13px;border-bottom:1px solid var(--line);display:flex;justify-content:space-between;gap:8px;align-items:baseline}",
    ".rd-panel>h4 small{color:var(--mute);font-weight:400}",
    ".rd-panel input[type=search],.rd-panel input[type=text]{margin:8px 8px 0;width:calc(100% - 16px);box-sizing:border-box;background:var(--surface-alt);color:var(--ink);border:1px solid var(--line-strong);border-radius:var(--rad-sm);padding:5px 8px;font:13px var(--font-sans)}",
    ".rd-scroll{overflow:auto;padding:6px;min-height:0;display:grid;gap:3px;align-content:start}",
    ".rd-src{display:flex;justify-content:space-between;gap:6px;align-items:baseline;width:100%;text-align:left;background:transparent;color:var(--ink);border:1px solid transparent;border-radius:var(--rad-sm);padding:5px 8px;font:13px var(--font-sans);cursor:pointer}",
    ".rd-src:hover{background:var(--surface-hover)}",
    ".rd-src[aria-current=true]{background:var(--acc-soft);border-color:var(--acc)}",
    ".rd-src span:first-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
    ".rd-badge{font:600 10.5px var(--font-mono);padding:0 6px;border-radius:var(--rad-sm);border:1px solid var(--line-strong);color:var(--mute);background:var(--surface-alt);white-space:nowrap}",
    ".rd-badge.n{color:var(--acc);border-color:var(--acc);background:var(--acc-soft)}",
    ".rd-badge.w{color:var(--warn);border-color:var(--warn);background:var(--warn-bg)}",
    ".rd-mk-item{border:1px solid var(--line);border-left:3px solid var(--warn);border-radius:var(--rad-sm);padding:6px 8px;background:var(--surface-alt);display:grid;gap:3px}",
    ".rd-mk-item q{quotes:none;color:var(--ink);font-size:12.5px;overflow-wrap:anywhere}",
    ".rd-mk-item small{color:var(--mute);font-size:11.5px}",
    ".rd-mk-item .rd-acts{display:flex;gap:6px}",
    ".rd-btn{background:var(--surface);color:var(--ink);border:1px solid var(--line-strong);border-radius:var(--rad-sm);padding:2px 9px;font:12px var(--font-sans);cursor:pointer}",
    ".rd-btn:hover{background:var(--surface-hover)}",
    ".rd-btn.go{background:var(--acc-solid);color:var(--acc-solid-ink);border-color:var(--acc-solid)}",
    ".rd-btn.del{color:var(--err);border-color:var(--err)}",
    ".rd-path{font:12px var(--font-mono)}",
    ".rd-main{min-width:0;display:grid;gap:10px}",
    ".rd-head h3{margin:0 0 2px;font-size:18px}.rd-head p{margin:0;color:var(--mute);font-size:12.5px}",
    ".rd-banner{border:1px solid var(--warn);background:var(--warn-bg);border-radius:var(--rad);padding:8px 12px;font-size:12.5px}",
    ".rd-banner b{color:var(--warn)}",
    ".rd-info{border:1px solid var(--line);background:var(--surface-alt);border-radius:var(--rad);padding:8px 12px;font-size:12.5px;color:var(--ink-2)}",
    ".rd-err{border:1px solid var(--err);background:var(--err-bg);border-radius:var(--rad);padding:8px 12px;font-size:12.5px}",
    ".rd-doc{border:1px solid var(--line);background:var(--surface);border-radius:var(--rad);padding:18px 24px;line-height:1.62;overflow-wrap:anywhere;min-height:200px}",
    ".rd-doc h1{font-size:20px;margin:0 0 10px}.rd-doc h2{font-size:17px;margin:20px 0 8px}.rd-doc h3{font-size:15px;margin:16px 0 6px}",
    ".rd-doc p{margin:0 0 9px;max-width:96ch}.rd-doc ul,.rd-doc ol{margin:0 0 10px;padding-left:22px}",
    ".rd-doc code{font:12.5px var(--font-mono);background:var(--surface-alt);border:1px solid var(--line);padding:0 4px;border-radius:var(--rad-sm)}",
    ".rd-doc pre{background:var(--surface-alt);border:1px solid var(--line);border-radius:var(--rad-sm);padding:8px 10px;overflow:auto}",
    ".rd-doc blockquote{margin:0 0 10px;padding:4px 12px;border-left:3px solid var(--line-strong);color:var(--ink-2)}",
    ".rd-doc table{border-collapse:collapse;margin:0 0 12px;font-size:12.5px;display:block;overflow:auto}",
    ".rd-doc th,.rd-doc td{border:1px solid var(--line);padding:4px 8px;text-align:left;vertical-align:top}",
    ".rd-doc th{background:var(--surface-alt)}.rd-doc td p,.rd-doc th p{margin:0}",
    ".rd-doc a{color:var(--acc)}",
    "mark.rd-mk{background:var(--warn-bg);color:inherit;border-bottom:2px solid var(--warn);border-radius:2px;padding:0}",
    "mark.rd-mk.flash{outline:2px solid var(--acc);outline-offset:1px}",
    ".rd-tb{position:fixed;z-index:60;width:min(520px,calc(100vw - 16px));box-sizing:border-box;background:var(--surface);color:var(--ink);border:1px solid var(--line-strong);border-radius:var(--rad);padding:8px 10px;box-shadow:0 6px 22px rgba(0,0,0,.4);display:grid;gap:6px;font:13px var(--font-sans)}",
    ".rd-tb[hidden]{display:none}",
    ".rd-tb .rd-q{color:var(--mute);font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
    ".rd-tb .rd-row{display:flex;gap:6px;flex-wrap:wrap}",
    ".rd-tb select,.rd-tb input{flex:1 1 140px;min-width:0;background:var(--surface-alt);color:var(--ink);border:1px solid var(--line-strong);border-radius:var(--rad-sm);padding:4px 6px;font:12.5px var(--font-sans)}",
    ".rd-tb input.rd-note{flex:1 1 100%}",
    ".rd-empty{color:var(--mute);padding:8px;font-size:12.5px}"
  ].join("");

  function esc(v) { return e(String(v == null ? "" : v)); }
  function peek(id) { return (S.rd_marks && S.rd_marks[id]) || []; }
  function marksOf(id) { S.rd_marks = S.rd_marks || {}; return S.rd_marks[id] || (S.rd_marks[id] = []); }
  function chapters() { return typeof chs === "function" ? chs() : []; }
  function pieceTypes() { return typeof PT !== "undefined" ? PT : [["Behauptung"]]; }
  function typeLabel(k) { return typeof PTL !== "undefined" && PTL[k] ? PTL[k] : k; }
  function $(id) { return document.getElementById(id); }

  /* Markdown: ACC.md has no tables, so table blocks are rendered here and the rest goes through ACC.md. */
  function cell(s) { return ACC.md(s.trim()).replace(/^<p>/, "").replace(/<\/p>$/, ""); }
  function tableHtml(rows) {
    var cells = function (r) { return r.trim().replace(/^\||\|$/g, "").split("|"); };
    var head = cells(rows[0]), body = rows.slice(/^\s*\|?[\s:|-]+\|?\s*$/.test(rows[1] || "") ? 2 : 1);
    return "<table><thead><tr>" + head.map(function (c) { return "<th>" + cell(c) + "</th>"; }).join("") + "</tr></thead><tbody>" +
      body.map(function (r) { return "<tr>" + cells(r).map(function (c) { return "<td>" + cell(c) + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table>";
  }
  function renderDoc(text) {
    var out = "", buf = [], tbl = [];
    var flush = function () { if (buf.length) out += ACC.md(buf.join("\n")); buf = []; };
    var flushT = function () { if (tbl.length) out += tableHtml(tbl); tbl = []; };
    String(text).split(/\r?\n/).forEach(function (l) {
      if (/^\s*\|.*\|\s*$/.test(l)) { flush(); tbl.push(l); } else { flushT(); buf.push(l); }
    });
    flush(); flushT();
    return out;
  }

  /* Offsets into the rendered text (textContent of the doc element). */
  function textNodes(root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), list = [], n, pos = 0;
    while ((n = w.nextNode())) { list.push({ node: n, start: pos }); pos += n.nodeValue.length; }
    return list;
  }
  function resolve(root, m) {
    var full = root.textContent;
    if (full.slice(m.start, m.end) === m.quote) return [m.start, m.end];
    var i = full.indexOf(m.quote);
    return i >= 0 ? [i, i + m.quote.length] : null;
  }
  function wrapRange(root, start, end, id, title) {
    var segs = textNodes(root).filter(function (t) { return t.start < end && t.start + t.node.nodeValue.length > start; });
    segs.forEach(function (t) {
      var a = Math.max(start, t.start) - t.start, b = Math.min(end, t.start + t.node.nodeValue.length) - t.start, n = t.node;
      if (b <= a) return;
      if (b < n.nodeValue.length) n.splitText(b);
      var mid = a > 0 ? n.splitText(a) : n, mk = document.createElement("mark");
      mk.className = "rd-mk"; mk.dataset.rd = id; if (title) mk.title = title;
      mid.parentNode.insertBefore(mk, mid); mk.appendChild(mid);
    });
  }
  function paintMarks(root, list) {
    var lost = {};
    list.forEach(function (m) {
      var r = resolve(root, m);
      if (r) wrapRange(root, r[0], r[1], m.id, m.note || ""); else lost[m.id] = true;
    });
    return lost;
  }

  /* Rendering of the three panels. */
  function paintList() {
    var el = $("rd-list"); if (!el) return;
    if (ST.err) { el.innerHTML = '<div class="rd-err">' + esc(ST.err) + "</div>"; return; }
    if (!ST.sources) { el.innerHTML = '<div class="rd-empty">Loading sources...</div>'; return; }
    var q = ST.filter.toLowerCase(), items = ST.sources.filter(function (s) { return !q || s.id.toLowerCase().indexOf(q) >= 0; });
    el.innerHTML = items.length ? items.map(function (s) {
      var n = peek(s.id).length, llm = s.id === LLM_NOTE;
      return '<button type="button" class="rd-src" data-open="' + esc(s.id) + '" aria-current="' + (s.id === ST.cur) + '" title="' + esc(s.path) + '"><span>' + esc(s.id) + "</span><span>" +
        (llm ? '<span class="rd-badge w">LLM</span> ' : "") + (n ? '<span class="rd-badge n">' + n + "</span>" : "") + "</span></button>";
    }).join("") : '<div class="rd-empty">No source matches.</div>';
    var c = $("rd-count"); if (c) c.textContent = ST.sources.length + " files";
  }
  function head() {
    var s = ST.sources && ST.sources.filter(function (x) { return x.id === ST.cur; })[0];
    if (!s) return '<div class="rd-head"><h3>Reader</h3><p>Select a source on the left. Select text in it to mark a passage; marks are filed in the Puzzle tab automatically.</p></div>';
    return '<div class="rd-head"><h3>' + esc(s.id) + '</h3><p><span class="rd-path">' + esc(s.path) + "</span></p></div>" +
      (s.id === LLM_NOTE ? '<div class="rd-banner"><b>LLM reading, unverified.</b> This file was written by an LLM agent reading the sources; the author has not verified it. Check every number and quote against the original before citing.</div>' : "") +
      '<div class="rd-info">This is a note file from the vault, not the original source. Passages you mark are quotes from this note, and the note may itself be an unverified AI reading.</div>';
  }
  function paintDoc() {
    var h = $("rd-head"), d = $("rd-doc"); if (!h || !d) return;
    h.innerHTML = head();
    if (!ST.cur) { d.innerHTML = '<p class="rd-empty">No source open.</p>'; paintMarkList({}); return; }
    if (ST.docErr) { d.innerHTML = '<div class="rd-err">' + esc(ST.docErr) + "</div>"; paintMarkList({}); return; }
    var y = window.scrollY;
    d.innerHTML = renderDoc(ST.text);
    paintMarkList(paintMarks(d, peek(ST.cur)));
    window.scrollTo(0, y);
  }
  function paintMarkList(lost) {
    var el = $("rd-marks"); if (!el) return;
    var list = ST.cur ? peek(ST.cur) : [], cn = chapters();
    var c = $("rd-mcount"); if (c) c.textContent = list.length;
    el.innerHTML = list.length ? list.map(function (m) {
      var ch = m.ch >= 0 && cn[m.ch] ? cn[m.ch][0] : "Pool";
      return '<div class="rd-mk-item"><q>' + esc(m.quote.length > 140 ? m.quote.slice(0, 140) + "..." : m.quote) + "</q>" + (m.note ? "<small>" + esc(m.note) + "</small>" : "") +
        "<small>" + esc(typeLabel(m.type)) + " | " + esc(ch) + (lost[m.id] ? " | not found in text" : "") + '</small><div class="rd-acts">' +
        (lost[m.id] ? "" : '<button type="button" class="rd-btn" data-jump="' + m.id + '">Jump</button>') +
        '<button type="button" class="rd-btn del" data-del="' + m.id + '" title="Also removes the piece from the Puzzle">Delete</button></div></div>';
    }).join("") : '<div class="rd-empty">No marks yet. Select text in the document.</div>';
  }

  /* Loading. */
  function getJson(url) {
    return fetch(url, { cache: "no-store" }).then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); });
  }
  function loadSources() {
    if (ST.sources) return;
    getJson("/api/sources").then(function (a) {
      ST.sources = Array.isArray(a) ? a : []; ST.err = "";
      if (!ST.cur && S.rd_cur && ST.sources.some(function (s) { return s.id === S.rd_cur; })) openSource(S.rd_cur); else paintList();
    }).catch(function (x) { ST.err = "Could not load sources: " + x.message; paintList(); });
  }
  function openSource(id) {
    var tok = ++ST.token; ST.cur = id; ST.text = ""; ST.docErr = ""; S.rd_cur = id; hideBar(); paintList();
    var d = $("rd-doc"); if (d) d.innerHTML = '<p class="rd-empty">Loading...</p>';
    getJson("/api/source?id=" + encodeURIComponent(id)).then(function (o) {
      if (tok !== ST.token) return;
      ST.text = String(o.text || ""); paintDoc(); window.scrollTo(0, 0);
    }).catch(function (x) { if (tok !== ST.token) return; ST.docErr = "Could not load " + id + ": " + x.message; paintDoc(); });
  }

  /* Selection toolbar. */
  function bar() {
    var b = $("rd-tb");
    if (b) return b;
    b = document.createElement("div"); b.id = "rd-tb"; b.className = "rd-tb"; b.hidden = true; b.setAttribute("role", "dialog"); b.setAttribute("aria-label", "Mark passage");
    document.body.appendChild(b);
    b.onclick = function (ev) {
      var a = ev.target.getAttribute && ev.target.getAttribute("data-act");
      if (a === "mark") addMark(); else if (a === "cancel") hideBar();
    };
    b.onkeydown = function (ev) { if (ev.key === "Enter" && ev.target.id === "rd-nt") addMark(); };
    return b;
  }
  function hideBar() { var b = $("rd-tb"); if (b) b.hidden = true; ST.pending = null; }
  function showBar(p, rect) {
    var b = bar(), cn = chapters();
    ST.pending = p;
    b.innerHTML = '<div class="rd-q">Mark: "' + esc(p.quote.length > 90 ? p.quote.slice(0, 90) + "..." : p.quote) + '"</div><div class="rd-row"><select id="rd-ch" aria-label="Chapter"><option value="-1">Pool (no chapter yet)</option>' +
      cn.map(function (c, i) { return '<option value="' + i + '">' + esc(c[0]) + "</option>"; }).join("") + '</select><select id="rd-ty" aria-label="Type">' +
      pieceTypes().map(function (t) { return '<option value="' + esc(t[0]) + '">' + esc(typeLabel(t[0])) + "</option>"; }).join("") +
      '</select><input class="rd-note" id="rd-nt" type="text" placeholder="Why does this matter? (optional note)" aria-label="Note"></div><div class="rd-row"><button type="button" class="rd-btn go" data-act="mark">Mark and file in Puzzle</button><button type="button" class="rd-btn" data-act="cancel">Cancel</button></div>';
    b.hidden = false;
    var w = b.offsetWidth, h = b.offsetHeight;
    b.style.left = Math.max(8, Math.min(rect.left, window.innerWidth - w - 8)) + "px";
    var top = rect.bottom + 10 + h > window.innerHeight ? rect.top - h - 10 : rect.bottom + 10;
    b.style.top = Math.max(8, Math.min(top, window.innerHeight - h - 8)) + "px";
  }
  function onSelect() {
    var d = $("rd-doc"), sel = window.getSelection();
    if (!d || !d.offsetParent || !ST.cur || !sel || sel.rangeCount === 0 || sel.isCollapsed) return;
    var r = sel.getRangeAt(0);
    if (!d.contains(r.startContainer) || !d.contains(r.endContainer)) return;
    var raw = r.toString(), lead = raw.length - raw.replace(/^\s+/, "").length, quote = raw.trim();
    if (!quote) return;
    if (quote.length > MAX_QUOTE) { var b = bar(); b.innerHTML = '<div class="rd-q">Selection too long (' + quote.length + " characters, maximum " + MAX_QUOTE + "). Mark a shorter passage.</div>"; b.hidden = false; b.style.left = "16px"; b.style.top = "16px"; ST.pending = null; return; }
    var pre = document.createRange(); pre.selectNodeContents(d); pre.setEnd(r.startContainer, r.startOffset);
    var start = pre.toString().length + lead;
    showBar({ quote: quote, start: start, end: start + quote.length }, r.getBoundingClientRect());
  }
  function addMark() {
    var p = ST.pending; if (!p || !ST.cur) return;
    var ch = parseInt($("rd-ch").value, 10), type = $("rd-ty").value, note = $("rd-nt").value.trim();
    S.ps = S.ps || [];
    var id = Date.now(); while (S.ps.some(function (x) { return x.id === id; }) || marksOf(ST.cur).some(function (x) { return x.id === id; })) id++;
    S.ps.push({ id: id, src: ST.cur.slice(0, 40), text: p.quote, why: note, type: type, stage: "-", ch: ch });
    marksOf(ST.cur).push({ id: id, quote: p.quote, start: p.start, end: p.end, note: note, ch: ch, type: type, t: Date.now() });
    sv(); hideBar();
    var s = window.getSelection(); if (s) s.removeAllRanges();
    paintDoc(); paintList();
  }
  function delMark(id) {
    if (!window.confirm("Delete this mark? The piece is also removed from the Puzzle tab.")) return;
    S.rd_marks[ST.cur] = marksOf(ST.cur).filter(function (m) { return String(m.id) !== id; });
    S.ps = (S.ps || []).filter(function (x) { return String(x.id) !== id; });
    sv(); paintDoc(); paintList();
  }
  function jump(id) {
    var m = document.querySelector('#rd-doc mark[data-rd="' + id + '"]'); if (!m) return;
    m.scrollIntoView({ block: "center", behavior: "smooth" });
    document.querySelectorAll('#rd-doc mark[data-rd="' + id + '"]').forEach(function (x) { x.classList.add("flash"); setTimeout(function () { x.classList.remove("flash"); }, 1600); });
  }

  /* Global listeners, bound once. */
  var bound = false;
  function bindGlobal() {
    if (bound) return; bound = true;
    document.addEventListener("mouseup", function (ev) { var b = $("rd-tb"); if (b && b.contains(ev.target)) return; setTimeout(onSelect, 0); });
    document.addEventListener("keyup", function (ev) { if (ev.shiftKey && ev.key.indexOf("Arrow") === 0) onSelect(); });
    document.addEventListener("mousedown", function (ev) { var b = $("rd-tb"); if (b && !b.hidden && !b.contains(ev.target)) hideBar(); });
    document.addEventListener("keydown", function (ev) { if (ev.key === "Escape") hideBar(); });
  }

  function render() {
    var root = $("vreader"); if (!root) return;
    if (!$("rd-css")) { var s = document.createElement("style"); s.id = "rd-css"; s.textContent = CSS; document.head.appendChild(s); }
    bindGlobal(); hideBar();
    root.innerHTML = '<div class="rd-wrap"><aside class="rd-side"><section class="rd-panel"><h4>Sources <small id="rd-count"></small></h4><input type="search" id="rd-filter" placeholder="Filter by id" aria-label="Filter sources" value="' + esc(ST.filter) + '"><div class="rd-scroll" id="rd-list"></div></section>' +
      '<section class="rd-panel"><h4>Marks in this source <small id="rd-mcount">0</small></h4><div class="rd-scroll" id="rd-marks"></div></section></aside>' +
      '<div class="rd-main"><div id="rd-head"></div><article class="rd-doc" id="rd-doc"></article></div></div>';
    root.onclick = function (ev) {
      var t = ev.target.closest("[data-open],[data-jump],[data-del]"); if (!t) return;
      if (t.dataset.open) openSource(t.dataset.open); else if (t.dataset.jump) jump(t.dataset.jump); else delMark(t.dataset.del);
    };
    $("rd-filter").oninput = function (ev) { ST.filter = ev.target.value; paintList(); };
    paintList(); paintDoc();
    if (ST.sources) { if (!ST.cur && S.rd_cur) openSource(S.rd_cur); } else loadSources();
  }

  window.EXT = window.EXT || [];
  window.EXT.push({ view: "vreader", label: "Reader", fn: render, desc: "Open a source note, mark passages, and file them in the Puzzle automatically", group: "Knowledge", after: "Paper explorer" });
})();
