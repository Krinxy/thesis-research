/* Shared list component (window.LIBUI) and the paper explorer. Prefix: lib.
   LIBUI is defined here because papers.js is the first module loaded; library.js and cves.js resolve it at render time.
   Data: window.PAPERS (from the screening sheet). Own state: S.lib_pp[id] = { read: "yes|no|abs", scan: "ai|human|both|none" }. */
(function () {
  "use strict";
  var U = window.LIBUI = window.LIBUI || {};
  U.st = U.st || {};

  /* ---------- helpers ---------- */
  U.nodash = function (v) { return String(v == null ? "" : v).replace(/\u2014/g, "-"); };
  U.esc = function (v) { return U.nodash(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;"); };
  U.chev = '<svg class="lib-chev" viewBox="0 0 16 16" width="10" height="10" aria-hidden="true"><path d="M5.5 3l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  U.ext = '<svg viewBox="0 0 16 16" width="11" height="11" aria-hidden="true" style="vertical-align:-1px"><path d="M6 3H3.5v9.5H13V10M9 3h4v4M13 3L7.5 8.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  U.sortIco = function (dir) { return '<svg viewBox="0 0 10 10" width="8" height="8" aria-hidden="true" style="margin-left:4px"><path d="' + (dir > 0 ? "M5 2l3.5 6h-7z" : "M5 8L1.5 2h7z") + '" fill="currentColor"/></svg>'; };
  U.link = function (url, text) {
    if (!/^https?:\/\//i.test(url || "")) return "";
    return '<a class="lib-a" href="' + U.esc(url) + '" target="_blank" rel="noopener noreferrer">' + U.esc(text || url) + " " + U.ext + "</a>";
  };
  U.dot = function (kind, text) { return '<span class="lib-st"><i class="lib-d lib-d-' + kind + '"></i>' + U.esc(text) + "</span>"; };
  U.seg = function (list, cur, attrs) {
    return '<span class="lib-seg lib-seg-s" role="group">' + list.map(function (o) {
      return '<button type="button" ' + attrs + ' data-v="' + U.esc(o.v) + '" aria-pressed="' + (cur === o.v) + '"' + (o.title ? ' title="' + U.esc(o.title) + '"' : "") + (o.cls && cur === o.v ? ' class="' + o.cls + '"' : "") + ">" + U.esc(o.label) + "</button>";
    }).join("") + "</span>";
  };
  U.kv = function (rows) {
    var out = rows.filter(function (r) { return r[1] !== "" && r[1] != null; }).map(function (r) {
      return "<dt>" + U.esc(r[0]) + "</dt><dd>" + (r[2] ? r[1] : U.esc(r[1])) + "</dd>";
    }).join("");
    return out ? '<dl class="lib-kv">' + out + "</dl>" : "";
  };

  /* ---------- styles (one block for LIBUI and all three pages) ---------- */
  U.css = function () {
    if (document.getElementById("lib-css")) return;
    var st = document.createElement("style");
    st.id = "lib-css";
    st.textContent = [
      ".lib{font:13px/1.45 var(--font-sans);color:var(--ink);width:100%}",
      ".lib button{font:inherit;min-height:0;box-shadow:none;margin:0}",
      ".lib-lbl{font-size:10.5px;letter-spacing:.09em;text-transform:uppercase;color:var(--mute);font-weight:700}",
      ".lib-top{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin:0 0 10px}",
      ".lib-seg{display:inline-flex;border:1px solid var(--line-strong);border-radius:var(--rad-sm);overflow:hidden;background:var(--surface)}",
      ".lib-seg button{border:0;border-right:1px solid var(--line);background:transparent;color:var(--ink-2);padding:5px 12px;cursor:pointer;display:inline-flex;gap:7px;align-items:baseline;font-size:12.5px;line-height:1.3}",
      ".lib-seg button:last-child{border-right:0}",
      ".lib-seg button:hover{background:var(--surface-hover);color:var(--ink)}",
      ".lib-seg button[aria-pressed=true]{background:var(--acc-solid);color:var(--acc-solid-ink);font-weight:600}",
      ".lib-seg button small{font-size:11px;opacity:.8;font-variant-numeric:tabular-nums}",
      ".lib-seg-s button{padding:2px 8px;font-size:11.5px}",
      ".lib-seg-s button.lib-dim[aria-pressed=true]{opacity:.7;font-style:italic}",
      ".lib-bar{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:0 0 6px}",
      ".lib-q{flex:1 1 280px;max-width:520px;min-width:200px;padding:6px 10px;border:1px solid var(--line-strong);border-radius:var(--rad-sm);background:var(--surface);color:var(--ink);font:inherit}",
      ".lib-q:focus-visible,.lib-grp:focus-visible{outline:2px solid var(--acc);outline-offset:1px}",
      ".lib-grp{padding:5px 8px;border:1px solid var(--line-strong);border-radius:var(--rad-sm);background:var(--surface);color:var(--ink);font:inherit}",
      ".lib-gl{display:inline-flex;align-items:center;gap:6px}",
      ".lib-cnt{margin-left:auto;color:var(--ink-2);font-variant-numeric:tabular-nums}",
      ".lib-clear{border:1px solid var(--line-strong);background:transparent;color:var(--ink-2);border-radius:var(--rad-sm);padding:4px 10px;cursor:pointer}",
      ".lib-clear:hover{background:var(--surface-hover);color:var(--ink)}",
      ".lib-note{color:var(--mute);font-size:12px;margin:0 0 10px}",
      ".lib-note b{color:var(--ink-2);font-weight:600}",
      ".lib-chips{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 8px;min-height:0}",
      ".lib-chip{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--line-strong);background:var(--acc-soft);color:var(--ink);border-radius:var(--rad-sm);padding:1px 4px 1px 8px;font-size:12px;cursor:pointer}",
      ".lib-chip i{font-style:normal;color:var(--mute);font-weight:700;padding:0 3px}",
      ".lib-body{display:grid;grid-template-columns:236px minmax(0,1fr);gap:14px;align-items:start}",
      "@media (max-width:1480px){.lib-body{grid-template-columns:1fr}.lib-rail{position:static;max-height:none;overflow:visible;columns:3 210px;column-gap:0}.lib-f{break-inside:avoid}}",
      ".lib-rail{position:sticky;top:68px;max-height:calc(100vh - 80px);overflow-y:auto;overflow-x:hidden;border:1px solid var(--line);border-radius:var(--rad);background:var(--surface)}",
      ".lib-fh{display:flex;align-items:center;gap:6px;padding:7px 10px;cursor:pointer;border-top:1px solid var(--line);user-select:none}",
      ".lib-f{border-top:1px solid var(--line)}.lib-f:first-child{border-top:0}.lib-f>.lib-fh{border-top:0}",
      ".lib-fh:hover{background:var(--surface-hover)}",
      ".lib-fh .lib-chev{transition:transform .12s;flex:none;color:var(--mute)}",
      ".lib-fh[aria-expanded=true] .lib-chev{transform:rotate(90deg)}",
      ".lib-fh .lib-sel{margin-left:auto;font-size:11px;color:var(--acc);font-weight:700}",
      ".lib-fb{padding:0 0 6px}",
      ".lib-fall{display:block;width:100%;text-align:left;border:0;background:transparent;color:var(--acc);padding:3px 10px 3px 24px;cursor:pointer;font-size:12px}",
      ".lib-fall:hover{text-decoration:underline}",
      ".lib-fv{display:flex;width:100%;justify-content:space-between;gap:8px;border:0;background:transparent;color:var(--ink-2);padding:2px 10px 2px 24px;cursor:pointer;text-align:left;font-size:12.5px}",
      ".lib-fv:hover{background:var(--surface-hover);color:var(--ink)}",
      ".lib-fv[aria-pressed=true]{background:var(--acc-soft);color:var(--ink);font-weight:600}",
      ".lib-fv .n{color:var(--mute);font-variant-numeric:tabular-nums;font-weight:400}",
      ".lib-fv .t{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      ".lib-card{border:1px solid var(--line);border-radius:var(--rad);background:var(--surface);overflow:hidden}",
      ".lib-tbl{width:100%;border-collapse:collapse;table-layout:fixed}",
      ".lib-tbl th{text-align:left;font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;color:var(--mute);font-weight:700;padding:7px 8px;border-bottom:1px solid var(--line-strong);background:var(--surface-alt);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;user-select:none}",
      ".lib-tbl th[data-sort]{cursor:pointer}",
      ".lib-tbl th[data-sort]:hover{color:var(--ink)}",
      ".lib-tbl th[aria-sort]{color:var(--ink)}",
      ".lib-tbl td{padding:6px 8px;border-bottom:1px solid var(--line);vertical-align:top;overflow-wrap:anywhere}",
      ".lib-tbl .c{text-align:center}.lib-tbl .r{text-align:right;font-variant-numeric:tabular-nums}",
      ".lib-row{cursor:pointer}",
      ".lib-row:hover{background:var(--surface-hover)}",
      ".lib-row.open{background:var(--surface-alt)}",
      ".lib-row:focus-visible{outline:2px solid var(--acc);outline-offset:-2px}",
      ".lib-row .lib-chev{transition:transform .12s;color:var(--mute);margin-top:4px}",
      ".lib-row.open .lib-chev{transform:rotate(90deg);color:var(--ink)}",
      ".lib-t{font-weight:600;color:var(--ink);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}",
      ".lib-row.open .lib-t{-webkit-line-clamp:unset;display:block}",
      ".lib-s{color:var(--mute);font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
      ".lib-mono{font-family:var(--font-mono);font-size:12px}",
      ".lib-mute{color:var(--mute)}",
      ".lib-st{display:inline-flex;align-items:center;gap:6px;white-space:nowrap}",
      ".lib-d{display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--mute);flex:none}",
      ".lib-d-ok{background:var(--ok)}.lib-d-warn{background:var(--warn)}.lib-d-err{background:var(--err)}.lib-d-acc{background:var(--acc)}.lib-d-off{background:transparent;border:1.5px solid var(--mute)}",
      ".lib-gh td{background:var(--surface-alt);border-bottom:1px solid var(--line-strong);padding:6px 8px;cursor:pointer;user-select:none}",
      ".lib-gh:hover td{background:var(--surface-hover)}",
      ".lib-gh .lib-chev{margin-right:8px;transition:transform .12s;color:var(--mute)}",
      ".lib-gh.open .lib-chev{transform:rotate(90deg)}",
      ".lib-gh b{font-size:12.5px}.lib-gh .n{margin-left:8px;color:var(--mute);font-variant-numeric:tabular-nums}",
      ".lib-dr>td{padding:0;background:var(--surface-alt);border-bottom:1px solid var(--line-strong)}",
      ".lib-detail{padding:12px 16px 14px 30px;max-width:1100px}",
      ".lib-detail h5{margin:12px 0 4px;font-size:10.5px;letter-spacing:.09em;text-transform:uppercase;color:var(--mute);font-weight:700}",
      ".lib-detail h5:first-child{margin-top:0}",
      ".lib-detail p{margin:0 0 6px;color:var(--ink-2);white-space:pre-line}",
      ".lib-kv{display:grid;grid-template-columns:150px minmax(0,1fr);gap:3px 14px;margin:0 0 8px}",
      ".lib-kv dt{color:var(--mute);font-size:12px}.lib-kv dd{margin:0;color:var(--ink);overflow-wrap:anywhere;white-space:pre-line}",
      ".lib-cmp{width:100%;border-collapse:collapse;margin:0 0 8px}",
      ".lib-cmp th{text-align:left;font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;color:var(--mute);padding:4px 10px 4px 0;border-bottom:1px solid var(--line-strong)}",
      ".lib-cmp td{padding:4px 12px 4px 0;border-bottom:1px solid var(--line);vertical-align:top;white-space:pre-line;overflow-wrap:anywhere}",
      ".lib-cmp td:first-child{color:var(--mute);width:110px;white-space:nowrap;font-size:12px}",
      ".lib-cmp .diff{background:var(--warn-bg)}",
      ".lib-tag{display:inline-block;border:1px solid var(--line-strong);border-radius:var(--rad-sm);padding:0 6px;margin:0 4px 4px 0;font-family:var(--font-mono);font-size:11.5px;color:var(--ink-2)}",
      ".lib-badge{display:inline-block;border:1px solid var(--warn);background:var(--warn-bg);color:var(--ink);border-radius:var(--rad-sm);padding:0 7px;font-size:11px;font-weight:600}",
      ".lib-a{color:var(--acc);text-decoration:none}.lib-a:hover{text-decoration:underline}",
      ".lib-more{display:block;margin:10px auto;border:1px solid var(--line-strong);background:var(--surface);color:var(--ink);border-radius:var(--rad-sm);padding:6px 16px;cursor:pointer}",
      ".lib-more:hover{background:var(--surface-hover)}",
      ".lib-empty{padding:28px 16px;text-align:center;color:var(--mute)}",
      ".lib-key{margin:0 0 10px;color:var(--ink-2);font-size:12px}.lib-key summary{cursor:pointer;color:var(--ink-2)}.lib-key p{margin:6px 0 0;max-width:900px}"
    ].join("\n");
    document.head.appendChild(st);
  };

  /* ---------- explorer ---------- */
  var TAIL = /^(n\/a|\(|Not )/, TOPN = 6;
  function openMap(list) { var m = {}; (list || []).forEach(function (k) { m[k] = true; }); return m; }
  function Explorer(root, cfg) {
    this.root = root;
    this.cfg = cfg;
    var s = U.st[cfg.key] = U.st[cfg.key] || { q: "", sel: {}, sort: cfg.sort || null, group: cfg.group || "", open: {}, gc: {}, fx: {}, fo: openMap(cfg.open), shown: 150, seg: cfg.seg ? cfg.seg.def || "" : "" };
    this.s = s;
  }
  var P = Explorer.prototype;

  P.prepare = function () {
    var cfg = this.cfg, items = cfg.items;
    this.hay = items.map(function (x) { return U.nodash(cfg.search(x)).toLowerCase(); });
    this.fv = {};
    var self = this;
    cfg.facets.forEach(function (f) {
      self.fv[f.id] = items.map(function (x) { var v = f.get(x); return Array.isArray(v) ? v : [v]; });
    });
    this.byId = {};
    items.forEach(function (x, i) { self.byId[cfg.id(x)] = i; });
  };

  P.passes = function (i, skipF, skipSeg) {
    var s = this.s, cfg = this.cfg;
    if (s.q && !s.q.split(/\s+/).every(function (t) { return this.hay[i].indexOf(t) >= 0; }, this)) return false;
    if (cfg.seg && !skipSeg && s.seg && cfg.seg.get(cfg.items[i]) !== s.seg) return false;
    for (var k = 0; k < cfg.facets.length; k++) {
      var f = cfg.facets[k], sel = s.sel[f.id];
      if (f.id === skipF || !sel) continue;
      if (!this.fv[f.id][i].some(function (v) { return sel[v]; })) return false;
    }
    return true;
  };

  P.indices = function () {
    var out = [];
    for (var i = 0; i < this.cfg.items.length; i++) if (this.passes(i, null, false)) out.push(i);
    return out;
  };

  P.columns = function () { return typeof this.cfg.columns === "function" ? this.cfg.columns(this.s) : this.cfg.columns; };

  P.sorted = function (idx) {
    var s = this.s, col = s.sort && this.columns().filter(function (c) { return c.id === s.sort.id; })[0];
    if (!col || !col.sort) return idx;
    var items = this.cfg.items, dir = s.sort.dir;
    function key(i) { var v = col.sort(items[i]); return v === "" || v == null ? null : v; }
    return idx.slice().sort(function (a, b) {
      var x = key(a), y = key(b);
      if (x === null && y === null) return a - b;
      if (x === null) return 1;
      if (y === null) return -1;
      var c = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), "en", { numeric: true, sensitivity: "base" });
      return c ? c * dir : a - b;
    });
  };

  P.facetCounts = function (f) {
    var m = {}, n = this.cfg.items.length;
    for (var i = 0; i < n; i++) {
      if (!this.passes(i, f.id, false)) continue;
      this.fv[f.id][i].forEach(function (v) { m[v] = (m[v] || 0) + 1; });
    }
    return m;
  };

  /* ----- render parts ----- */
  P.renderSeg = function () {
    var cfg = this.cfg, s = this.s, el = this.el.seg;
    if (!cfg.seg) { el.innerHTML = ""; return; }
    var m = {}, total = 0;
    for (var i = 0; i < cfg.items.length; i++) if (this.passes(i, null, true)) { var k = cfg.seg.get(cfg.items[i]); m[k] = (m[k] || 0) + 1; total++; }
    var list = [{ v: "", label: cfg.seg.all || "All", n: total }].concat(cfg.seg.list.map(function (v) { return { v: v, label: v, n: m[v] || 0 }; }));
    el.innerHTML = '<span class="lib-seg" role="group" aria-label="' + U.esc(cfg.seg.label || "Kind") + '">' + list.map(function (o) {
      return '<button type="button" data-seg="' + U.esc(o.v) + '" aria-pressed="' + (s.seg === o.v) + '">' + U.esc(o.label) + " <small>" + o.n + "</small></button>";
    }).join("") + "</span>";
  };

  P.facetHtml = function (f) {
    var s = this.s, sel = s.sel[f.id] || {}, nsel = Object.keys(sel).length, open = !!s.fo[f.id];
    var head = '<div class="lib-fh" role="button" tabindex="0" data-fo="' + U.esc(f.id) + '" aria-expanded="' + open + '">' + U.chev + '<span class="lib-lbl">' + U.esc(f.label) + "</span>" + (nsel ? '<span class="lib-sel">' + nsel + "</span>" : "") + "</div>";
    if (!open) return head;
    var counts = this.facetCounts(f), keys = Object.keys(counts);
    Object.keys(sel).forEach(function (v) { if (keys.indexOf(v) < 0) { keys.push(v); counts[v] = 0; } });
    var order = f.sort || "count";
    keys.sort(function (a, b) {
      if (Array.isArray(order)) { var x = order.indexOf(a), y = order.indexOf(b); x = x < 0 ? 99 : x; y = y < 0 ? 99 : y; if (x !== y) return x - y; }
      var ta = TAIL.test(a), tb = TAIL.test(b);
      if (ta !== tb) return ta ? 1 : -1;
      if (order === "key") return a.localeCompare(b, "en", { numeric: true });
      if (order === "keydesc") return b.localeCompare(a, "en", { numeric: true });
      return counts[b] - counts[a] || a.localeCompare(b, "en", { numeric: true });
    });
    var vl = f.vl || function (v) { return v; }, all = !!(s.fx && s.fx[f.id]), cap = keys.length > TOPN + 2 && !all;
    var vis = cap ? keys.filter(function (v, i) { return i < TOPN || sel[v]; }) : keys;   /* an active filter is never hidden */
    var more = cap ? '<button type="button" class="lib-fall" data-fx="' + U.esc(f.id) + '">Show all ' + keys.length + "</button>" : all && keys.length > TOPN + 2 ? '<button type="button" class="lib-fall" data-fx="' + U.esc(f.id) + '">Show top ' + TOPN + "</button>" : "";
    return head + '<div class="lib-fb">' + (keys.length ? vis.map(function (v) {
      return '<button type="button" class="lib-fv" data-f="' + U.esc(f.id) + '" data-v="' + U.esc(v) + '" aria-pressed="' + !!sel[v] + '"><span class="t">' + U.esc(vl(v)) + '</span><span class="n">' + counts[v] + "</span></button>";
    }).join("") + more : '<div class="lib-mute" style="padding:2px 24px">no values</div>') + "</div>";
  };

  P.renderRail = function () {
    var top = this.el.rail.scrollTop, self = this;
    this.el.rail.innerHTML = this.cfg.facets.map(function (f) { return '<div class="lib-f">' + self.facetHtml(f) + "</div>"; }).join("");
    this.el.rail.scrollTop = top;
  };

  P.activeFilters = function () {
    var s = this.s, out = [];
    this.cfg.facets.forEach(function (f) {
      Object.keys(s.sel[f.id] || {}).forEach(function (v) { out.push({ f: f.id, v: v, text: f.label + ": " + (f.vl ? f.vl(v) : v) }); });
    });
    return out;
  };

  P.renderChips = function () {
    var act = this.activeFilters(), s = this.s;
    this.el.chips.innerHTML = act.map(function (a) {
      return '<button type="button" class="lib-chip" data-cf="' + U.esc(a.f) + '" data-cv="' + U.esc(a.v) + '" title="Remove filter">' + U.esc(a.text) + "<i>x</i></button>";
    }).join("");
    this.el.clear.hidden = !(act.length || s.q);
  };

  P.cellHtml = function (c, x) { return '<td class="' + (c.cls || "") + '">' + c.html(x) + "</td>"; };

  P.rowHtml = function (i, cols) {
    var cfg = this.cfg, x = cfg.items[i], id = U.esc(cfg.id(x)), open = !!this.s.open[cfg.id(x)], self = this;
    var tr = '<tr class="lib-row' + (open ? " open" : "") + '" data-rid="' + id + '" tabindex="0" aria-expanded="' + open + '"><td>' + U.chev + "</td>" + cols.map(function (c) { return self.cellHtml(c, x); }).join("") + "</tr>";
    if (open) tr += '<tr class="lib-dr" data-rid="' + id + '"><td colspan="' + (cols.length + 1) + '"><div class="lib-detail">' + cfg.detail(x) + "</div></td></tr>";
    return tr;
  };

  P.groupRows = function (idx) {
    var g = this.cfg.groups && this.cfg.groups.filter(function (o) { return o.id === this.s.group; }, this)[0];
    if (!g) return [{ rows: idx }];
    var map = {}, items = this.cfg.items;
    idx.forEach(function (i) { var v = g.get(items[i]); (Array.isArray(v) ? v : [v]).forEach(function (k) { (map[k] = map[k] || []).push(i); }); });
    var keys = Object.keys(map).sort(function (a, b) {
      if (g.order) { var x = g.order.indexOf(a), y = g.order.indexOf(b); x = x < 0 ? 99 : x; y = y < 0 ? 99 : y; if (x !== y) return x - y; }
      return map[b].length - map[a].length || a.localeCompare(b, "en", { numeric: true });
    });
    return keys.map(function (k) { return { key: k, label: g.vl ? g.vl(k) : k, rows: map[k], gid: g.id + ":" + k }; });
  };

  P.renderTable = function (idx) {
    var s = this.s, cols = this.columns(), self = this, left = s.shown, html = "";
    var head = '<th style="width:26px"></th>' + cols.map(function (c) {
      var on = s.sort && s.sort.id === c.id;
      return "<th" + (c.sort ? ' data-sort="' + c.id + '"' : "") + (on ? ' aria-sort="' + (s.sort.dir > 0 ? "ascending" : "descending") + '"' : "") + ' style="' + (c.w ? "width:" + c.w : "") + '" class="' + (c.cls || "") + '">' + U.esc(c.label) + (on ? U.sortIco(s.sort.dir) : "") + "</th>";
    }).join("");
    this.groupRows(this.sorted(idx)).forEach(function (g) {
      var closed = g.gid && s.gc[g.gid];
      if (g.gid) html += '<tr class="lib-gh' + (closed ? "" : " open") + '" data-gh="' + U.esc(g.gid) + '"><td colspan="' + (cols.length + 1) + '">' + U.chev + "<b>" + U.esc(g.label) + '</b><span class="n">' + g.rows.length + "</span></td></tr>";
      if (closed) return;
      g.rows.forEach(function (i) { if (left > 0) { html += self.rowHtml(i, cols); left--; } });
    });
    var body = idx.length ? '<table class="lib-tbl"><thead><tr>' + head + "</tr></thead><tbody>" + html + "</tbody></table>" : '<div class="lib-empty">' + U.esc(this.cfg.items.length ? "Nothing matches these filters." : this.cfg.empty) + "</div>";
    var shownN = Math.min(s.shown, idx.length);
    this.el.main.innerHTML = '<div class="lib-card">' + body + "</div>" + (idx.length > shownN ? '<button type="button" class="lib-more" data-more>Show ' + Math.min(150, idx.length - shownN) + " more (" + (idx.length - shownN) + " hidden)</button>" : "");
  };

  P.refresh = function () {
    var idx = this.indices();
    this.renderSeg();
    this.renderRail();
    this.renderChips();
    this.el.count.textContent = idx.length + " of " + this.cfg.items.length + " " + (this.cfg.unit || "items");
    this.renderTable(idx);
  };

  P.reprepare = function () { this.prepare(); this.refresh(); };

  P.mount = function () {
    var cfg = this.cfg, s = this.s;
    this.prepare();
    var groupSel = cfg.groups ? '<label class="lib-gl lib-lbl">Group by <select class="lib-grp" aria-label="Group by"><option value="">None</option>' + cfg.groups.map(function (g) { return '<option value="' + g.id + '"' + (s.group === g.id ? " selected" : "") + ">" + U.esc(g.label) + "</option>"; }).join("") + "</select></label>" : "";
    this.root.innerHTML = '<div class="lib">' + (cfg.seg ? '<div class="lib-top"><span data-r="seg"></span></div>' : '<span data-r="seg" hidden></span>') +
      '<div class="lib-bar"><input class="lib-q" type="search" placeholder="' + U.esc(cfg.placeholder || "Search") + '" value="' + U.esc(s.q) + '" aria-label="Search">' + groupSel +
      '<button type="button" class="lib-clear" data-clear hidden>Clear filters</button><span class="lib-cnt" data-r="count"></span></div>' +
      '<div class="lib-note">' + (cfg.note || "") + "</div>" + (cfg.key_html || "") +
      '<div class="lib-chips" data-r="chips"></div><div class="lib-body"><aside class="lib-rail" data-r="rail" aria-label="Filters"></aside><div data-r="main"></div></div></div>';
    var q = function (n) { return this.root.querySelector('[data-r="' + n + '"]'); }.bind(this);
    this.el = { seg: q("seg"), count: q("count"), chips: q("chips"), rail: q("rail"), main: q("main"), clear: this.root.querySelector("[data-clear]") };
    this.refresh();
  };

  /* ----- events (bound once per root; they read root.__lib, the current explorer) ----- */
  function bind(root) {
    if (root.__libBound) return;
    root.__libBound = true;
    root.addEventListener("input", function (ev) {
      var x = root.__lib; if (!x || !ev.target.matches(".lib-q")) return;
      x.s.q = ev.target.value.trim().toLowerCase(); x.s.shown = 150; x.refresh();
    });
    root.addEventListener("change", function (ev) {
      var x = root.__lib; if (!x || !ev.target.matches(".lib-grp")) return;
      x.s.group = ev.target.value; x.s.shown = 150; x.refresh();
    });
    root.addEventListener("click", function (ev) { var x = root.__lib; if (x) x.onClick(ev); });
    root.addEventListener("keydown", function (ev) {
      var x = root.__lib; if (!x || (ev.key !== "Enter" && ev.key !== " ")) return;
      var t = ev.target;
      if (t.matches(".lib-row,.lib-fh")) { ev.preventDefault(); x.onClick({ target: t }); }
    });
  }

  P.toggleFacetValue = function (f, v) {
    var sel = this.s.sel[f] = this.s.sel[f] || {};
    if (sel[v]) delete sel[v]; else sel[v] = true;
    if (!Object.keys(sel).length) delete this.s.sel[f];
    this.s.shown = 150;
  };

  P.onClick = function (ev) {
    var t = ev.target, s = this.s, c = function (sel) { return t.closest ? t.closest(sel) : null; }, el;
    if ((el = c("[data-lib-act]"))) { var row = c("[data-rid]"); var x = this.cfg.items[this.byId[row.dataset.rid]]; this.cfg.act(x, el.dataset.libAct, el.dataset.v); this.reprepare(); return; }
    if ((el = c("[data-seg]"))) { s.seg = el.dataset.seg; s.shown = 150; return this.refresh(); }
    if ((el = c("[data-f]"))) { this.toggleFacetValue(el.dataset.f, el.dataset.v); return this.refresh(); }
    if ((el = c("[data-cf]"))) { this.toggleFacetValue(el.dataset.cf, el.dataset.cv); return this.refresh(); }
    if ((el = c("[data-fx]"))) { s.fx = s.fx || {}; s.fx[el.dataset.fx] = !s.fx[el.dataset.fx]; return this.renderRail(); }
    if ((el = c("[data-fo]"))) { s.fo[el.dataset.fo] = !s.fo[el.dataset.fo]; return this.renderRail(); }
    if ((el = c("[data-sort]"))) { var id = el.dataset.sort; s.sort = s.sort && s.sort.id === id ? { id: id, dir: -s.sort.dir } : { id: id, dir: 1 }; return this.refresh(); }
    if ((el = c("[data-gh]"))) { s.gc[el.dataset.gh] = !s.gc[el.dataset.gh]; return this.refresh(); }
    if (c("[data-more]")) { s.shown += 150; return this.refresh(); }
    if (c("[data-clear]")) { s.q = ""; s.sel = {}; this.root.querySelector(".lib-q").value = ""; return this.refresh(); }
    if (c("a,button,input,select,textarea,.lib-dr")) return;
    if ((el = c("[data-rid]"))) { s.open[el.dataset.rid] = !s.open[el.dataset.rid]; this.refresh(); }
  };

  /* cfg: key, items, id(x), search(x), facets[{id,label,get,vl,sort}], columns (array or fn(state)), groups[{id,label,get,vl,order}],
     seg{label,all,list,get,def}, detail(x), act(x,act,v), sort{id,dir}, group, note, placeholder, unit, empty */
  U.explorer = function (root, cfg) {
    U.css();
    var x = new Explorer(root, cfg);
    bind(root);
    root.__lib = x;
    x.mount();
    return x;
  };

  /* ---------- paper explorer ---------- */
  var DEC = { include: ["Include", "ok"], unsicher: ["To check", "warn"], exclude: ["Exclude", "err"] };
  var EV = { konzept: "Concept", empirisch: "Empirical", poc: "Proof of concept" };
  var AIREAD = { ja: "Yes", "nur Abstract": "Abstract only", nein: "No" };
  var READ = [{ v: "yes", label: "Yes", title: "Read" }, { v: "no", label: "No", title: "Not read" }, { v: "abs", label: "Abstract", title: "Abstract only" }];
  var READL = { yes: "Yes", no: "No", abs: "Abstract only" };
  var SCANL = { ai: "AI", human: "Human", both: "Both", none: "Nobody" };

  function sv_() { if (typeof sv === "function") sv(); }
  function ppState() { return typeof S === "object" && S ? (S.lib_pp = S.lib_pp || {}) : {}; }
  function ai(p) { return p.ai || {}; }
  function me(p) { return p.me || {}; }
  function stars(o) { return /^[1-5]$/.test(String(o.stars || "").trim()) ? Number(o.stars) : null; }
  function dec(o) { return String(o.dec || "").trim().toLowerCase(); }
  function ownScanned(p) { var m = me(p); return !!(m.dec || m.read || m.topic); }
  /* "unset" is an explicit owner choice to clear the value; without any stored value the sheet's own read mark ("y") is shown. */
  function readOf(p) { var v = (ppState()[p.id] || {}).read; return v === "unset" ? "" : v || (me(p).read === "y" ? "yes" : ""); }
  function readDerived(p) { return !(ppState()[p.id] || {}).read && me(p).read === "y"; }
  function scanOf(p) {
    var v = (ppState()[p.id] || {}).scan;
    if (v) return v;
    var a = !!dec(ai(p)), h = ownScanned(p);
    return a && h ? "both" : a ? "ai" : h ? "human" : "none";
  }
  function scanDerived(p) { return !(ppState()[p.id] || {}).scan; }
  function verdict(o) { var d = DEC[dec(o)]; return d ? U.dot(d[1], d[0]) : '<span class="lib-mute">-</span>'; }
  function agree(p) { var m = dec(me(p)), a = dec(ai(p)); return !m ? "Not rated by me" : !a ? "Not rated by AI" : m === a ? "Agree" : "Differ"; }
  function refLink(ref) {
    ref = String(ref || "").trim();
    if (/^\d{4}\.\d{4,5}(v\d+)?$/.test(ref)) return U.link("https://arxiv.org/abs/" + ref, "arXiv " + ref);
    if (/^10\.\d{4,9}\//.test(ref)) return U.link("https://doi.org/" + ref, "DOI " + ref);
    return ref ? U.esc(ref) : "";
  }
  function cmpRow(label, a, b) {
    var diff = a && b && a !== b ? ' class="diff"' : "";
    return "<tr><td>" + label + "</td><td>" + (U.esc(a) || '<span class="lib-mute">-</span>') + "</td><td" + diff + ">" + (U.esc(b) || '<span class="lib-mute">-</span>') + "</td></tr>";
  }
  function paperDetail(p) {
    var m = me(p), a = ai(p), starTxt = function (o) { var n = stars(o); return n ? n + " / 5" : ""; };
    var tab = '<table class="lib-cmp"><thead><tr><th></th><th>Own verdict</th><th>AI verdict</th></tr></thead><tbody>' +
      cmpRow("Decision", (DEC[dec(m)] || [""])[0], (DEC[dec(a)] || [a.dec || ""])[0]) + cmpRow("Rating", starTxt(m), starTxt(a)) +
      cmpRow("Topic", m.topic, a.topic) + cmpRow("Mixed topic", m.mixed, a.mixed) + cmpRow("Evidence", EV[m.ev] || m.ev, EV[a.ev] || a.ev) +
      cmpRow("Read", m.read === "y" ? "Yes" : m.read, AIREAD[a.read] || a.read) + cmpRow("Relevance", m.rt, a.rt) + cmpRow("Reasoning", m.why, a.why) + "</tbody></table>";
    var note = p.note ? '<p class="lib-mute">Sheet note: ' + U.esc(p.note) + "</p>" : "";
    var nb = window.ACC && ACC.noteBox ? ACC.noteBox("paper-" + p.id, p.title || p.id) : "";
    return '<h5>Own and AI assessment</h5>' + tab + note + '<p class="lib-mute">Reasoning and relevance text is stored in German in the sheet.</p><p>' + refLink(p.ref) + "</p>" + nb;
  }
  function paperCols() {
    return [
      { id: "title", label: "Paper", sort: function (p) { return p.title; }, html: function (p) { return '<div class="lib-t">' + U.esc(p.title) + '</div><div class="lib-s">' + U.esc(p.ref || "no reference") + (p.note ? " / " + U.esc(p.note) : "") + "</div>"; } },
      { id: "topic", label: "AI topic", w: "110px", sort: function (p) { return ai(p).topic; }, html: function (p) { return U.esc(ai(p).topic || "-"); } },
      { id: "ai", label: "AI verdict", w: "96px", sort: function (p) { return dec(ai(p)); }, html: function (p) { return verdict(ai(p)); } },
      { id: "own", label: "Own verdict", w: "108px", sort: function (p) { return dec(me(p)); }, html: function (p) { return verdict(me(p)); } },
      { id: "stars", label: "AI rating", w: "82px", cls: "r", sort: function (p) { return stars(ai(p)); }, html: function (p) { var n = stars(ai(p)); return n ? n + ' <span class="lib-mute">/ 5</span>' : '<span class="lib-mute">-</span>'; } },
      { id: "read", label: "Read", w: "160px", sort: function (p) { return readOf(p); }, html: readCell },
      { id: "scan", label: "Scanned by", w: "120px", sort: function (p) { return scanOf(p); }, html: scanCell }
    ];
  }
  function readCell(p) {
    var cls = readDerived(p) ? "lib-dim" : "";
    return U.seg(READ.map(function (o) { return { v: o.v, label: o.label, title: o.title, cls: cls }; }), readOf(p), 'data-lib-act="read"');
  }
  function scanCell(p) {
    var v = scanOf(p), on = function (k) { return v === "both" || v === k; }, cls = scanDerived(p) ? "lib-dim" : "";
    function b(k, label) { return '<button type="button" data-lib-act="scan" data-v="' + k + '" aria-pressed="' + on(k) + '" class="' + cls + '" title="' + (scanDerived(p) ? "Derived from the sheet; click to set" : "Toggle") + '">' + label + "</button>"; }
    return '<span class="lib-seg lib-seg-s" role="group">' + b("ai", "AI") + b("human", "Human") + "</span>";
  }
  function paperAct(p, act, v) {
    var pp = ppState(), o = pp[p.id] = pp[p.id] || {};
    if (act === "read") o.read = readOf(p) === v ? "unset" : v;
    if (act === "scan") {
      var cur = scanOf(p), a = cur === "both" || cur === "ai", h = cur === "both" || cur === "human";
      if (v === "ai") a = !a; else h = !h;
      o.scan = a && h ? "both" : a ? "ai" : h ? "human" : "none";
    }
    sv_();
  }
  function paperFacets() {
    return [
      { id: "ai", label: "AI verdict", get: function (p) { return (DEC[dec(ai(p))] || ["Not rated"])[0]; }, sort: ["Include", "To check", "Exclude"] },
      { id: "own", label: "Own verdict", get: function (p) { return (DEC[dec(me(p))] || ["Not rated"])[0]; }, sort: ["Include", "To check", "Exclude"] },
      { id: "agree", label: "Own vs AI", get: agree, sort: ["Agree", "Differ", "Not rated by me"] },
      { id: "read", label: "Read (mine)", get: function (p) { return READL[readOf(p)] || "Not set"; }, sort: ["Yes", "Abstract only", "No", "Not set"] },
      { id: "scan", label: "Scanned by", get: function (p) { return SCANL[scanOf(p)]; }, sort: ["AI", "Human", "Both", "Nobody"] },
      { id: "topic", label: "AI topic", get: function (p) { return ai(p).topic || "Not stated"; } },
      { id: "ev", label: "AI evidence type", get: function (p) { return EV[ai(p).ev] || ai(p).ev || "Not stated"; } },
      { id: "stars", label: "AI rating", get: function (p) { var n = stars(ai(p)); return n ? n + " / 5" : "Not rated"; }, sort: "keydesc" },
      { id: "aiRead", label: "AI reading depth", get: function (p) { return AIREAD[ai(p).read] || ai(p).read || "Not stated"; } }
    ];
  }

  window.EXT = window.EXT || [];
  window.EXT.push({
    view: "v20", label: "Paper explorer", desc: "Screen papers: owner and AI verdicts, reading status, who scanned what", group: "Knowledge", after: "Literature",
    fn: function () {
      var root = document.getElementById("v20");
      if (!root) return;
      var all = Array.isArray(window.PAPERS) ? window.PAPERS : [];
      U.explorer(root, {
        key: "papers", items: all, id: function (p) { return String(p.id); }, unit: "papers",
        search: function (p) { return [p.title, p.ref, p.note, Object.values(me(p)).join(" "), Object.values(ai(p)).join(" ")].join(" "); },
        facets: paperFacets(), open: ["ai", "own", "read", "scan"], columns: paperCols(), detail: paperDetail, act: paperAct, placeholder: "Search title, reference, topic, reasoning",
        groups: [{ id: "ai", label: "AI verdict", get: function (p) { return (DEC[dec(ai(p))] || ["Not rated"])[0]; }, order: ["Include", "To check", "Exclude"] },
          { id: "topic", label: "AI topic", get: function (p) { return ai(p).topic || "Not stated"; } }],
        note: "<b>" + all.length + " papers</b> from the screening sheet (data/papers.js, exported from 01_literature/paper_ratings.xlsx). Read and Scanned by are saved in this app; a faded value comes from the sheet (own read mark, or whoever recorded a verdict) until you set it.",
        empty: "The paper data is not loaded. Check that 05_milestones/data/papers.js exists."
      });
    }
  });
})();
