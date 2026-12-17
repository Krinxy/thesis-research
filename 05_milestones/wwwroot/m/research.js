/* Research page: the paper rating sheet as a grid (mirrors 01_literature/paper_ratings.xlsx, sheets "Ich" = owner and "KI" = AI),
   with a per-row "OK" (verified by author) and a short comment. Read only: nothing is written back to the xlsx.
   Data: window.PAPERS (grid), window.RESEARCH (reading notes and analysis files). Prefix: rsx.
   State kept in S: S.rsx_ok[id] = true, S.rsx_note[id] = "text". View state (sort, filter, tab) is not persisted. */
(function () {
  var COLS = [
    { k: "id", label: "Nr", w: 52, type: "text", num: true },
    { k: "title", label: "Title", w: 0, type: "text" },
    { k: "ref", label: "Ref", w: 96, type: "text" },
    { k: "me.read", label: "Read", w: 44, type: "sel", g: "me" }, { k: "me.topic", label: "Topic", w: 84, type: "sel", g: "me" },
    { k: "me.ev", label: "Evidence", w: 74, type: "sel", g: "me" }, { k: "me.dec", label: "Decision", w: 70, type: "sel", g: "me" },
    { k: "me.stars", label: "Stars", w: 52, type: "sel", g: "me", num: true },
    { k: "ai.read", label: "Read", w: 92, type: "sel", g: "ai" }, { k: "ai.topic", label: "Topic", w: 100, type: "sel", g: "ai" },
    { k: "ai.ev", label: "Evidence", w: 74, type: "sel", g: "ai" }, { k: "ai.dec", label: "Decision", w: 70, type: "sel", g: "ai" },
    { k: "ai.stars", label: "Stars", w: 52, type: "sel", g: "ai", num: true },
    { k: "ok", label: "OK", w: 44, type: "sel" }, { k: "note", label: "Comment", w: 130, type: "text" }
  ];
  var SHOW = {
    read: { y: "yes", ja: "yes", nein: "no", "nur Abstract": "abstract only" }, topic: { Sonstiges: "Other" },
    ev: { empirisch: "empirical", konzept: "concept", poc: "PoC" }, dec: { include: "include", exclude: "exclude", unsicher: "unsure" }
  };
  var DATE_RE = /^\d{4}-\d{2}-\d{2}/;

  var CSS = ".rsx-bar{display:flex;flex-wrap:wrap;align-items:center;gap:8px 16px;margin:0 0 8px}" +
    ".rsx-tabs{display:flex;gap:2px;border:1px solid var(--line);border-radius:var(--rad);padding:2px;background:var(--surface-alt)}" +
    ".rsx-tab{padding:5px 12px;border:0;border-radius:var(--rad-sm);background:none;color:var(--ink-2);font:600 12.5px var(--font-sans);cursor:pointer}" +
    ".rsx-tab:hover{background:var(--surface-hover)}.rsx-tab[aria-pressed=true]{background:var(--acc-soft);color:var(--acc)}" +
    ".rsx-prog{display:flex;align-items:center;gap:10px;font-size:13px}.rsx-prog b{font-size:15px}" +
    ".rsx-meter{width:160px;height:8px;border-radius:4px;background:var(--surface-alt);border:1px solid var(--line);overflow:hidden}.rsx-meter i{display:block;height:100%;background:var(--ok)}" +
    ".rsx-chip{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border:1px solid var(--line);border-radius:var(--rad-sm);background:var(--surface);color:var(--ink-2);font:12.5px var(--font-sans);cursor:pointer}" +
    ".rsx-chip:hover{background:var(--surface-hover)}.rsx-chip[aria-pressed=true]{border-color:var(--warn);background:var(--warn-bg);color:var(--warn)}" +
    ".rsx-chip.plain[aria-pressed=true]{border-color:var(--acc);background:var(--acc-soft);color:var(--acc)}" +
    ".rsx-sp{flex:1}.rsx-note{color:var(--ink-2);font-size:12.5px;margin:0 0 8px;padding:6px 10px;border:1px solid var(--warn);border-radius:var(--rad-sm);background:var(--warn-bg)}" +
    ".rsx-note b{color:var(--warn)}.rsx-cnt{color:var(--mute);font-size:12.5px}" +
    ".rsx-wrap{overflow:auto;max-height:calc(100vh - 290px);min-height:380px;border:1px solid var(--line);border-radius:var(--rad);background:var(--surface)}" +
    ".rsx-t{border-collapse:separate;border-spacing:0;table-layout:fixed;width:100%;min-width:1240px;font-size:12.5px}" +
    ".rsx-t th,.rsx-t td{padding:0 7px;border-bottom:1px solid var(--line);text-align:left;vertical-align:middle;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;box-sizing:border-box}" +
    ".rsx-t td{height:30px}.rsx-t tbody tr:hover td{background:var(--surface-hover)}" +
    ".rsx-t thead th{position:sticky;background:var(--surface-alt);z-index:2;color:var(--ink-2)}" +
    ".rsx-t thead tr.rsx-g th{top:0;height:26px;font-size:11px;letter-spacing:.05em;text-transform:uppercase;border-left:1px solid var(--line-strong);text-align:center}" +
    ".rsx-t thead tr.rsx-g th:first-child{border-left:0}.rsx-t thead tr.rsx-g th.rsx-ai{color:var(--warn)}" +
    ".rsx-t thead tr.rsx-h th{top:26px;height:30px;font-size:12px}.rsx-t thead tr.rsx-f th{top:56px;height:32px;padding:2px 4px;border-bottom:1px solid var(--line-strong)}" +
    ".rsx-t .rsx-gl{border-left:1px solid var(--line-strong)}" +
    ".rsx-s{display:flex;align-items:center;gap:4px;width:100%;border:0;background:none;color:inherit;font:600 12px var(--font-sans);cursor:pointer;padding:0;text-align:left}" +
    ".rsx-s svg{flex:none;opacity:.35}.rsx-s[data-dir] svg{opacity:1;color:var(--acc)}.rsx-s:hover svg{opacity:.8}" +
    ".rsx-t thead input,.rsx-t thead select{width:100%;box-sizing:border-box;height:24px;padding:0 4px;font-size:11.5px;color:var(--ink);background:var(--surface);border:1px solid var(--line);border-radius:var(--rad-sm)}" +
    ".rsx-t tr.rsx-diff td{background:var(--warn-bg)}.rsx-t tr.rsx-diff td:first-child{box-shadow:inset 3px 0 0 var(--warn)}" +
    ".rsx-t tr.rsx-ver td:first-child{box-shadow:inset 3px 0 0 var(--ok)}.rsx-t tr.rsx-diff.rsx-ver td:first-child{box-shadow:inset 3px 0 0 var(--warn),inset 6px 0 0 var(--ok)}" +
    ".rsx-t td.rsx-ctr{text-align:center}.rsx-t td.rsx-mute{color:var(--mute)}" +
    ".rsx-x{display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;border:0;background:none;color:var(--mute);cursor:pointer;padding:0;vertical-align:middle}" +
    ".rsx-x svg{transition:transform .12s}.rsx-x[aria-expanded=true] svg{transform:rotate(90deg)}" +
    ".rsx-ttl{cursor:pointer}.rsx-ttl:hover{color:var(--acc)}" +
    ".rsx-p{display:inline-block;padding:0 7px;border-radius:9px;font-size:11.5px;font-weight:600;line-height:18px;border:1px solid var(--line);background:var(--surface-alt);color:var(--ink-2)}" +
    ".rsx-p.include{background:var(--ok-bg);color:var(--ok)}.rsx-p.exclude{background:var(--err-bg);color:var(--err)}.rsx-p.unsicher{background:var(--warn-bg);color:var(--warn)}" +
    ".rsx-p.rsx-date{background:var(--warn-bg);color:var(--warn);cursor:help}" +
    ".rsx-t input[type=checkbox]{width:16px;height:16px;margin:0;accent-color:var(--ok);cursor:pointer;vertical-align:middle}" +
    ".rsx-t td input.rsx-c{width:100%;box-sizing:border-box;height:24px;padding:0 6px;font-size:12px;color:var(--ink);background:transparent;border:1px solid transparent;border-radius:var(--rad-sm)}" +
    ".rsx-t td input.rsx-c:hover{border-color:var(--line)}.rsx-t td input.rsx-c:focus{background:var(--surface);border-color:var(--acc);outline:none}" +
    ".rsx-t td.xr{white-space:normal;height:auto;padding:10px 0 12px;background:var(--surface-alt);overflow:visible}" +
    ".rsx-xg{position:sticky;left:14px;box-sizing:border-box;width:calc(var(--rsx-w,1200px) - 40px);display:grid;grid-template-columns:1fr 1fr;gap:14px;font-size:12.5px;line-height:1.5}.rsx-xg h5{margin:0 0 4px;font-size:11.5px;letter-spacing:.05em;text-transform:uppercase;color:var(--ink-2)}" +
    ".rsx-xg h5.rsx-ai{color:var(--warn)}.rsx-xg p{margin:0 0 6px;white-space:pre-wrap}.rsx-xg .rsx-k{color:var(--mute)}" +
    ".rsx-link{color:var(--acc);background:none;border:0;padding:0;font:inherit;cursor:pointer;text-decoration:underline}" +
    ".rsx-foot{color:var(--mute);font-size:12px;margin:8px 0 0}.rsx-empty{padding:24px;text-align:center;color:var(--mute)}" +
    /* reading notes and analysis files */
    ".rsx-tools{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 8px}.rsx-tools input{flex:1;min-width:220px}.rsx-tools input,.rsx-tools select{height:30px;padding:0 10px;color:var(--ink);background:var(--surface);border:1px solid var(--line-strong);border-radius:var(--rad-sm);font:13px var(--font-sans)}" +
    ".rsx-item{border:1px solid var(--line);border-radius:var(--rad);background:var(--surface);margin:0 0 6px}" +
    ".rsx-item>summary{cursor:pointer;padding:8px 12px;display:flex;flex-wrap:wrap;gap:4px 10px;align-items:baseline}" +
    ".rsx-title{font-weight:600;flex:1 1 55%}.rsx-badges{display:flex;gap:6px;flex-wrap:wrap;align-items:center}" +
    ".rsx-badge{display:inline-block;padding:1px 8px;border-radius:10px;font-size:11px;font-weight:600;border:1px solid var(--line);background:var(--surface-alt);color:var(--ink-2)}" +
    ".rsx-badge.peer-reviewed{background:var(--ok-bg);color:var(--ok)}.rsx-badge.grey{background:var(--warn-bg);color:var(--warn)}.rsx-badge.unverified{background:var(--err-bg);color:var(--err)}" +
    ".rsx-detail{padding:2px 16px 14px}.rsx-detail h5{margin:14px 0 4px;font-size:13px}.rsx-meta{color:var(--mute);font-size:12.5px;margin:4px 0 8px}" +
    ".rsx-cols{display:grid;grid-template-columns:1fr 1fr;gap:14px;align-items:start}@media(max-width:1000px){.rsx-cols,.rsx-xg{grid-template-columns:1fr}}" +
    ".rsx-cols>section{border:1px solid var(--line);border-radius:var(--rad);padding:6px 14px 12px;min-width:0}" +
    ".rsx-pass{border-left:3px solid var(--line-strong);padding:2px 0 2px 10px;margin:8px 0}.rsx-pass b{font-size:12px;color:var(--mute);display:block}.rsx-pass i{display:block;color:var(--mute);font-size:12.5px}" +
    ".rsx-none{color:var(--mute);font-style:italic;margin:4px 0}" +
    ".rsx-tw{overflow-x:auto;margin:8px 0 14px}.rsx-gt{border-collapse:collapse;width:100%;font-size:12.5px}" +
    ".rsx-gt th,.rsx-gt td{border-bottom:1px solid var(--line);padding:6px 9px;text-align:left;vertical-align:top}.rsx-gt th{background:var(--surface-alt);color:var(--ink-2)}" +
    ".rsx-fold{margin:10px 0 0;border:1px solid var(--line);border-radius:var(--rad-sm)}.rsx-fold>summary{cursor:pointer;padding:6px 10px;font-size:13px;font-weight:600}.rsx-fold>div{padding:0 12px 8px}" +
    ".rsx-md pre{overflow-x:auto;padding:8px 10px;border:1px solid var(--line);border-radius:var(--rad-sm);background:var(--surface-alt);font:12px/1.5 var(--font-mono)}" +
    ".rsx-md.mdv{border:0;background:none;padding:0;box-shadow:none;margin:0}" +
    ".rsx-clip{max-height:3.4em;overflow:hidden;-webkit-mask-image:linear-gradient(#000 45%,transparent);mask-image:linear-gradient(#000 45%,transparent)}.rsx-clip.open{max-height:none;-webkit-mask-image:none;mask-image:none}" +
    ".rsx-more{display:block;margin:2px 0 8px;padding:0;border:0;background:none;color:var(--acc);font:12.5px var(--font-sans);cursor:pointer}.rsx-more:hover{text-decoration:underline}" +
    "details.rsx-note,details.rsx-note[open]{padding:0;margin:0 0 8px;border:0;box-shadow:none;background:none;border-radius:0;color:var(--ink-2)}.rsx-note summary{cursor:pointer;display:flex;gap:10px;align-items:center;min-height:0;padding:2px 0}.rsx-note summary:hover{text-decoration:none}" +
    ".rsx-note .rsx-why{margin:6px 0 0;color:var(--mute);max-width:820px}.rsx-note .rsx-lnk{color:var(--acc);font-size:12.5px}";

  /* ---- text helpers (the data contains long dashes and arrows) ---- */
  function clean(v) { return String(v == null ? "" : v).replace(/\u2014/g, "-").replace(/\u2192/g, "->").replace(/\u2190/g, "<-"); }
  function esc(v) { return e(clean(v)); }
  function inl(s) { return esc(s).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>"); }
  function none(t) { return '<p class="rsx-none">' + esc(t || "not stated in the source file") + "</p>"; }
  /* Long prose collapses to its first lines; blocks with a table stay open. State lives in the view state so a re-render keeps it. */
  function clip(key, html, st) {
    if (/<table/.test(html) || html.replace(/<[^>]+>/g, "").length < 200) return html;
    var open = !!(st.more && st.more[key]);
    return '<div class="rsx-clip' + (open ? " open" : "") + '">' + html + '</div><button type="button" class="rsx-more" data-rsx-more="' + esc(key) + '" aria-expanded="' + open + '">' + (open ? "Show less" : "Show more") + "</button>";
  }
  function gtable(head, rows) {
    return '<div class="rsx-tw"><table class="rsx-gt"><thead><tr>' + head.map(function (c) { return "<th>" + inl(c) + "</th>"; }).join("") + "</tr></thead><tbody>" +
      rows.map(function (r) { return "<tr>" + r.map(function (c) { return "<td>" + inl(c) + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>";
  }
  function mdTable(lines) {
    var rows = lines.map(function (l) { return l.trim().replace(/^\||\|$/g, "").split("|").map(function (c) { return c.trim(); }); })
      .filter(function (r) { return !r.every(function (c) { return /^:?-{2,}:?$/.test(c); }); });
    return gtable(rows.shift() || [], rows);
  }
  /* ACC.md has no tables and makes one paragraph per source line: join wrapped lines, render "|" runs as a table. */
  function unwrap(lines) {
    var out = [], fence = false, block = /^\s*([-*]\s|\d+\.\s|#|>|---|```|\|)/;
    lines.forEach(function (l) {
      var prev = out.length ? out[out.length - 1] : "";
      if (/^```/.test(l)) fence = !fence;
      var join = !fence && l.trim() && !block.test(l) && prev.trim() && !/^(#|---|```|\|)/.test(prev);
      if (join) out[out.length - 1] = prev + " " + l.trim(); else out.push(l);
    });
    return out;
  }
  function md(text) {
    var lines = unwrap(clean(text).split("\n")), out = [], buf = [], fence = false, i = 0;
    function flush() { if (buf.length) { out.push(ACC.md(buf.join("\n"))); buf = []; } }
    while (i < lines.length) {
      if (/^```/.test(lines[i])) fence = !fence;
      if (!fence && /^\s*\|/.test(lines[i])) {
        var t = [];
        while (i < lines.length && /^\s*\|/.test(lines[i])) t.push(lines[i++]);
        flush(); out.push(mdTable(t));
      } else { buf.push(lines[i++]); }
    }
    flush();
    return '<div class="mdv rsx-md">' + out.join("") + "</div>";
  }

  /* ---- rows ---- */
  function rows() {
    return (Array.isArray(window.PAPERS) ? window.PAPERS : []).map(function (p) {
      var me = p.me || {}, ai = p.ai || {};
      return { id: String(p.id), n: parseInt(p.id, 10), title: p.title || "", ref: p.ref || "", comment: p.note || "", me: me, ai: ai,
        differs: !!(me.dec && ai.dec && me.dec !== ai.dec) };
    });
  }
  function raw(r, k) {
    if (k === "ok") return S.rsx_ok[r.id] ? "yes" : "no";
    if (k === "note") return S.rsx_note[r.id] || "";
    var pr = k.split(".");
    return pr.length === 2 ? String(r[pr[0]][pr[1]] || "") : String(r[k] || "");
  }
  function shown(k, v) {
    var f = k.split(".")[1];
    return (SHOW[f] && SHOW[f][v]) || v;
  }
  function sortVal(col, r) {
    var v = raw(r, col.k);
    if (col.k === "id") return r.n;
    if (col.num) { var x = parseFloat(v); return isNaN(x) || DATE_RE.test(v) ? NaN : x; }
    return v.toLocaleLowerCase("en");
  }
  function empty(v) { return v === "" || (typeof v === "number" && isNaN(v)); }
  function compare(col, dir) {
    return function (a, b) {
      var x = sortVal(col, a), y = sortVal(col, b), ex = empty(x), ey = empty(y);
      if (ex || ey) return ex === ey ? a.n - b.n : ex ? 1 : -1;   /* empty cells always last */
      var c = typeof x === "number" ? x - y : x < y ? -1 : x > y ? 1 : 0;
      return c ? c * dir : a.n - b.n;
    };
  }
  function passes(r, st) {
    if (st.differ && !r.differs) return false;
    return COLS.every(function (c) {
      var f = st.f[c.k];
      if (!f) return true;
      var v = raw(r, c.k);
      return c.type === "text" ? v.toLocaleLowerCase("en").indexOf(f.toLocaleLowerCase("en")) >= 0 : (f === "__empty" ? v === "" : v === f);
    });
  }
  function visibleRows(all, st) {
    var col = COLS.find(function (c) { return c.k === st.sort.k; });
    return all.filter(function (r) { return passes(r, st); }).sort(compare(col, st.sort.dir));
  }

  /* ---- grid markup ---- */
  var ARROW = '<svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M5 1 L9 5 L5 9" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
  function sortIcon(dir) {
    var up = '<path d="M1 7 L5 2 L9 7 Z" fill="currentColor"/>', down = '<path d="M1 3 L5 8 L9 3 Z" fill="currentColor"/>';
    return '<svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">' + (dir > 0 ? up : dir < 0 ? down : up.replace("M1 7 L5 2 L9 7 Z", "M1 4.5 L5 0.5 L9 4.5 Z") + down.replace("M1 3 L5 8 L9 3 Z", "M1 5.5 L5 9.5 L9 5.5 Z")) + "</svg>";
  }
  function head(st, all) {
    var g = '<tr class="rsx-g"><th colspan="3">Paper</th><th colspan="5" class="rsx-gl">Owner (sheet Ich)</th><th colspan="5" class="rsx-gl rsx-ai">AI (sheet KI): LLM reading, not verified</th><th colspan="2" class="rsx-gl">Review</th></tr>';
    var h = "<tr class=\"rsx-h\">" + COLS.map(function (c, i) {
      var on = st.sort.k === c.k;
      return "<th" + (c.g === "me" && c.label === "Read" || c.g === "ai" && c.label === "Read" || c.k === "ok" ? ' class="rsx-gl"' : "") + '><button type="button" class="rsx-s" data-rsx-sort="' + c.k + '"' + (on ? ' data-dir="' + st.sort.dir + '"' : "") + ' title="Sort by ' + esc(c.label) + '">' + esc(c.label) + sortIcon(on ? st.sort.dir : 0) + "</button></th>";
    }).join("") + "</tr>";
    var f = "<tr class=\"rsx-f\">" + COLS.map(function (c) {
      var gl = c.label === "Read" || c.k === "ok" ? ' class="rsx-gl"' : "";
      if (c.type === "text") return "<th" + gl + '><input type="search" data-rsx-f="' + c.k + '" value="' + esc(st.f[c.k] || "") + '" placeholder="' + (c.k === "id" ? "" : "filter") + '" aria-label="Filter ' + esc(c.label) + '"></th>';
      var vals = Array.from(new Set(all.map(function (r) { return raw(r, c.k); }))).sort(function (a, b) { return c.num ? (parseFloat(a) || 0) - (parseFloat(b) || 0) || a.localeCompare(b, "en") : a.localeCompare(b, "en"); });
      var opts = '<option value="">all</option>' + vals.map(function (v) {
        var lab = v === "" ? "(empty)" : c.k === "ok" ? (v === "yes" ? "verified" : "open") : shown(c.k, v);
        return '<option value="' + (v === "" ? "__empty" : esc(v)) + '"' + ((st.f[c.k] || "") === (v === "" ? "__empty" : v) ? " selected" : "") + ">" + esc(DATE_RE.test(v) ? v.slice(0, 10) : lab) + "</option>";
      }).join("");
      return "<th" + gl + '><select data-rsx-f="' + c.k + '" aria-label="Filter ' + esc(c.label) + '">' + opts + "</select></th>";
    }).join("") + "</tr>";
    return "<thead>" + g + h + f + "</thead>";
  }
  function pill(k, v) {
    if (!v) return "";
    var f = k.split(".")[1];
    if (f === "stars" && DATE_RE.test(v)) return '<span class="rsx-p rsx-date" title="Excel stored this cell as a date (' + esc(v.slice(0, 10)) + '): probably a typed range. To check in the xlsx.">check</span>';
    if (f === "dec") return '<span class="rsx-p ' + esc(v) + '">' + esc(shown(k, v)) + "</span>";
    return esc(shown(k, v));
  }
  function refCell(r, noteIds) {
    var arx = /^\d{4}\.\d{4,5}$/.test(r.ref), link = arx ? '<a href="https://arxiv.org/abs/' + esc(r.ref) + '" target="_blank" rel="noopener noreferrer">' + esc(r.ref) + "</a>" : esc(r.ref);
    return link + (noteIds[r.ref] ? ' <button type="button" class="rsx-link" data-rsx-goto="' + esc(r.ref) + '" title="LLM reading note for this paper">note</button>' : "");
  }
  function rowHtml(r, st, noteIds) {
    var ok = !!S.rsx_ok[r.id], open = !!st.open[r.id], cls = (r.differs ? "rsx-diff " : "") + (ok ? "rsx-ver" : "");
    var main = '<tr class="' + cls + '" data-rsx-row="' + esc(r.id) + '"><td><button type="button" class="rsx-x" data-rsx-exp="' + esc(r.id) + '" aria-expanded="' + open + '" aria-label="Show reasoning for ' + esc(r.id) + '">' + ARROW + "</button> " + esc(r.id) + "</td>" +
      '<td class="rsx-ttl" data-rsx-exp="' + esc(r.id) + '" title="' + esc(r.title) + '">' + esc(r.title) + "</td><td>" + refCell(r, noteIds) + "</td>" +
      ["me.read", "me.topic", "me.ev", "me.dec", "me.stars", "ai.read", "ai.topic", "ai.ev", "ai.dec", "ai.stars"].map(function (k, i) {
        var v = raw(r, k), gl = k === "me.read" || k === "ai.read";
        return "<td" + (gl ? ' class="rsx-gl' + (v ? "" : " rsx-mute") + '"' : v ? "" : ' class="rsx-mute"') + ">" + (v ? pill(k, v) : "-") + "</td>";
      }).join("") +
      '<td class="rsx-ctr rsx-gl"><input type="checkbox" data-rsx-ok="' + esc(r.id) + '"' + (ok ? " checked" : "") + ' aria-label="Verified by author: ' + esc(r.id) + '"></td>' +
      '<td><input class="rsx-c" type="text" data-rsx-note="' + esc(r.id) + '" value="' + esc(S.rsx_note[r.id] || "") + '" maxlength="300" aria-label="Comment for ' + esc(r.id) + '" placeholder=""></td></tr>';
    return main + (open ? expanded(r) : "");
  }
  function block(label, o, ai) {
    var t = function (name, v) { return v ? '<p><span class="rsx-k">' + name + ":</span> " + esc(v) + "</p>" : ""; };
    var body = t("Red team: what exactly", o.rt) + t("Mixed with", o.mixed) + t("Reasoning", o.why);
    return "<div><h5" + (ai ? ' class="rsx-ai"' : "") + ">" + label + "</h5>" + (body || '<p class="rsx-k">no entry in this sheet</p>') + "</div>";
  }
  function expanded(r) {
    return '<tr><td class="xr" colspan="' + COLS.length + '"><div class="rsx-xg">' + block("Owner (sheet Ich)", r.me, false) + block("AI (sheet KI), LLM reading, not verified", r.ai, true) + "</div>" +
      (r.comment ? '<p class="rsx-foot" style="position:sticky;left:14px">Sheet note: ' + esc(r.comment) + "</p>" : "") + "</td></tr>";
  }
  function noteIdMap() {
    var m = {};
    ((window.RESEARCH && window.RESEARCH.papers) || []).forEach(function (p) { if (p.kind === "reading-note") m[p.id] = true; });
    return m;
  }

  /* ---- grid view ---- */
  function counts(all) {
    var done = all.filter(function (r) { return S.rsx_ok[r.id]; }).length, diff = all.filter(function (r) { return r.differs; }).length;
    var rated = all.filter(function (r) { return r.me.dec; }).length;
    return { done: done, diff: diff, rated: rated, total: all.length };
  }
  function summary(all, shownN, st) {
    var c = counts(all), pct = c.total ? Math.round(c.done * 100 / c.total) : 0;
    return '<div class="rsx-prog"><span><b>' + c.done + "</b> of " + c.total + ' verified</span><span class="rsx-meter" role="img" aria-label="' + pct + ' percent verified"><i style="width:' + pct + '%"></i></span></div>' +
      '<span class="rsx-cnt">' + shownN + " rows shown &middot; owner decided on " + c.rated + "</span>" +
      '<button type="button" class="rsx-chip" data-rsx-differ aria-pressed="' + !!st.differ + '" title="Rows where owner and AI decisions differ (both filled in)">Decisions differ: ' + c.diff + "</button>" +
      '<button type="button" class="rsx-chip plain" data-rsx-clear>Clear filters</button>';
  }
  function tabs(st, R) {
    var list = [["grid", "Paper ratings"], ["notes", "Reading notes" + (R ? " (" + R.papers.length + ")" : "")], ["files", "Analysis files"]];
    return '<div class="rsx-tabs" role="group" aria-label="Research views">' + list.map(function (t) {
      return '<button type="button" class="rsx-tab" data-rsx-tab="' + t[0] + '" aria-pressed="' + (st.tab === t[0]) + '">' + esc(t[1]) + "</button>";
    }).join("") + "</div>";
  }
  function gridShell(all, st) {
    return '<details class="rsx-note"><summary><span class="rsx-badge unverified">LLM reading, unverified</span><span>AI columns are an LLM reading. Amber bar: owner and AI differ. Green bar: verified.</span><span class="rsx-lnk">How OK works</span></summary><p class="rsx-why">OK = you checked the row (stored in the app state as S.rsx_ok, never written back to paper_ratings.xlsx). Rows with an amber bar: owner and AI decisions differ. Green bar: verified.</p></details>' +
      '<div class="rsx-bar" data-rsx-sum></div><div class="rsx-wrap"><table class="rsx-t"><colgroup>' +
      COLS.map(function (c) { return c.w ? '<col style="width:' + c.w + 'px">' : "<col>"; }).join("") + "</colgroup>" + head(st, all) + "<tbody data-rsx-rows></tbody></table></div>" +
      '<p class="rsx-foot">Source: 01_literature/paper_ratings.xlsx, sheets Ich and KI, exported to data/papers.js by tools/scripts/export_data.py. Star cells that Excel stored as dates are shown in amber (to check).</p>';
  }
  function fillGrid(root, all, st) {
    var vis = visibleRows(all, st), ids = noteIdMap();
    root.querySelector("[data-rsx-rows]").innerHTML = vis.length ? vis.map(function (r) { return rowHtml(r, st, ids); }).join("") :
      '<tr><td colspan="' + COLS.length + '" class="rsx-empty">No row matches the filters.</td></tr>';
    root.querySelector("[data-rsx-sum]").innerHTML = summary(all, vis.length, st);
    root.querySelector(".rsx-wrap").style.setProperty("--rsx-w", root.querySelector(".rsx-wrap").clientWidth + "px");
  }

  /* ---- reading notes (LLM readings next to your own passages) ---- */
  var TYPE_LABEL = { "peer-reviewed": "peer-reviewed", preprint: "preprint", grey: "grey literature", "": "type not stated" };
  function badge(text, cls) { return '<span class="rsx-badge ' + (cls || "") + '">' + esc(text) + "</span>"; }
  function passagesFor(p) {
    return (S.ps || []).filter(function (x) { var src = String(x.src || "").toLowerCase(); return p.match.some(function (m) { return src.includes(m); }); });
  }
  function passage(x) {
    var label = typeof PTL !== "undefined" && PTL[x.type] ? PTL[x.type] : x.type;
    return '<div class="rsx-pass"><b>' + esc(label) + " &middot; " + esc(x.src) + "</b>" + esc(x.text) + (x.why ? "<i>" + esc(x.why) + "</i>" : "") + "</div>";
  }
  function llmColumn(p, idx, st) {
    return '<section><h5>LLM reading ' + badge("unverified", "unverified") + '</h5><p class="rsx-meta">' + esc(p.source) + (p.scope ? " &middot; scope: " + esc(p.scope) : "") +
      (p.readOn ? " &middot; read " + esc(p.readOn) : "") + (p.kind === "reading-note" ? " &middot; text is German, as in the source file" : "") + "</p>" +
      "<b>Key numbers</b>" + (p.keyNumbers ? clip(p.id + ":key", md(p.keyNumbers), st) : none()) + "<b>Limitations and quality</b>" + (p.quality ? clip(p.id + ":q", md(p.quality), st) : none()) +
      '<details class="rsx-fold" data-rsx-body="' + idx + '"><summary>Full reading note</summary><div></div></details></section>';
  }
  function humanColumn(p) {
    var ps = passagesFor(p);
    return '<section><h5>Human reading</h5><p class="rsx-meta">Your own passages from the Puzzle view and your notes.</p><b>Captured passages (' + ps.length + ")</b>" +
      (ps.length ? ps.map(passage).join("") : none("No passage captured for this source yet.")) + ACC.noteBox("res-" + p.id, "Own reading: " + p.title) + "</section>";
  }
  function paperItem(p, idx, open, st) {
    var meta = '<span class="rsx-badges">' + badge(TYPE_LABEL[p.type] || TYPE_LABEL[""], p.type) + (p.aiVerdict ? badge("AI verdict: " + p.aiVerdict) : "") + badge(p.id) + "</span>";
    var info = '<p class="rsx-meta"><a href="' + esc(p.url) + '" target="_blank" rel="noopener noreferrer">Open source</a>' + (p.typeNote ? " &middot; " + esc(p.typeNote) : "") + (p.relevance ? " &middot; relevance: " + esc(p.relevance) : "") + "</p>";
    return '<details class="rsx-item" data-rsx-pid="' + esc(p.id) + '"' + (open ? " open" : "") + '><summary><span class="rsx-title">' + esc(p.title) + "</span>" + meta + '</summary><div class="rsx-detail">' + info +
      "<h5>What the paper does</h5>" + (p.whatItDoes ? clip(p.id + ":what", md(p.whatItDoes), st) : none()) + '<div class="rsx-cols">' + llmColumn(p, idx, st) + humanColumn(p) + "</div></div></details>";
  }
  function notesView(R, st) {
    var q = st.q.toLocaleLowerCase("en");
    var vis = R.papers.filter(function (p) {
      return (!q || (p.title + " " + p.id + " " + p.whatItDoes).toLocaleLowerCase("en").indexOf(q) >= 0) && (!st.type || (st.type === "none" ? !p.type : p.type === st.type));
    });
    var typeOpts = [["", "All types"], ["peer-reviewed", "Peer-reviewed"], ["preprint", "Preprint"], ["grey", "Grey literature"], ["none", "Type not stated"]].map(function (o) {
      return '<option value="' + o[0] + '"' + (st.type === o[0] ? " selected" : "") + ">" + o[1] + "</option>";
    }).join("");
    return '<div class="rsx-tools"><input type="search" data-rsx-q value="' + esc(st.q) + '" placeholder="Search title, id or summary" aria-label="Search reading notes"><select data-rsx-type aria-label="Filter by type">' + typeOpts + "</select></div>" +
      '<p class="rsx-meta">' + vis.length + " of " + R.papers.length + " sources. All readings below are LLM output, not verified by the thesis author.</p>" +
      vis.map(function (p) { return paperItem(p, R.papers.indexOf(p), st.goto === p.id, st); }).join("");
  }
  function filesView(R) {
    var list = R.evaluations.map(function (x) { return ["`" + x.path + "`" + (x.exists ? "" : " (missing)"), x.desc, x.when]; });
    return '<p class="rsx-meta">Analysis files, paths relative to the thesis-research folder. Descriptions are from <code>03_analysis/README.md</code>; most files are German drafts.</p>' +
      (list.length ? gtable(["File", "What it is", "When to open it"], list) : none("No analysis file listed."));
  }

  /* ---- wiring ---- */
  function injectCss() {
    if (document.getElementById("rsx-css") || !document.head || !document.createElement) return;
    var s = document.createElement("style"); s.id = "rsx-css"; s.textContent = CSS; document.head.appendChild(s);
  }
  function initState() {
    S.rsx_ok = S.rsx_ok || {}; S.rsx_note = S.rsx_note || {};
  }
  function bind(root) {
    if (root.dataset.rsxBound) return;
    root.dataset.rsxBound = "1";
    var st = function () { return root.__rsxState; };
    root.addEventListener("click", function (ev) {
      var t = ev.target, b;
      if ((b = t.closest("[data-rsx-more]"))) {
        var k = b.dataset.rsxMore, on = !(st().more && st().more[k]), box = b.previousElementSibling;
        (st().more = st().more || {})[k] = on; box.classList.toggle("open", on); b.textContent = on ? "Show less" : "Show more"; b.setAttribute("aria-expanded", on);
        return;
      }
      if ((b = t.closest("[data-rsx-tab]"))) { st().tab = b.dataset.rsxTab; st().goto = ""; return root.__rsxRender(); }
      if ((b = t.closest("[data-rsx-goto]"))) { st().tab = "notes"; st().goto = b.dataset.rsxGoto; st().q = ""; st().type = ""; root.__rsxRender(); var d = root.querySelector('[data-rsx-pid="' + b.dataset.rsxGoto + '"]'); if (d && d.scrollIntoView) d.scrollIntoView({ block: "start" }); return; }
      if ((b = t.closest("[data-rsx-sort]"))) {
        var s = st().sort, k = b.dataset.rsxSort;
        st().sort = s.k === k ? { k: k, dir: -s.dir } : { k: k, dir: 1 };
        return root.__rsxRender();
      }
      if ((b = t.closest("[data-rsx-exp]"))) { var id = b.dataset.rsxExp; st().open[id] = !st().open[id]; return root.__rsxFill(); }
      if (t.closest("[data-rsx-differ]")) { st().differ = !st().differ; return root.__rsxFill(); }
      if (t.closest("[data-rsx-clear]")) { st().f = {}; st().differ = false; return root.__rsxRender(); }
    });
    root.addEventListener("input", function (ev) {
      var t = ev.target;
      if (t.matches("[data-rsx-f]") && t.tagName === "INPUT") { st().f[t.dataset.rsxF] = t.value; root.__rsxFill(); }
      else if (t.matches("[data-rsx-q]")) {
        st().q = t.value; root.__rsxRender();
        var i = root.querySelector("[data-rsx-q]"); i.focus(); i.setSelectionRange(i.value.length, i.value.length);
      }
    });
    root.addEventListener("change", function (ev) {
      var t = ev.target;
      if (t.matches("[data-rsx-ok]")) {
        if (t.checked) S.rsx_ok[t.dataset.rsxOk] = true; else delete S.rsx_ok[t.dataset.rsxOk];
        sv(); root.__rsxVerified(t);
      } else if (t.matches("[data-rsx-note]")) {
        var v = t.value.trim(), id = t.dataset.rsxNote;
        if (v) S.rsx_note[id] = v; else delete S.rsx_note[id];
        sv();
      } else if (t.matches("[data-rsx-f]")) { st().f[t.dataset.rsxF] = t.value === "__empty" ? "__empty" : t.value; root.__rsxFill(); }
      else if (t.matches("[data-rsx-type]")) { st().type = t.value; root.__rsxRender(); }
    });
    root.addEventListener("toggle", function (ev) {
      var d = ev.target;
      if (!d.matches || !d.matches("[data-rsx-body]") || !d.open || d.dataset.rsxDone) return;
      d.dataset.rsxDone = "1"; d.lastElementChild.innerHTML = md(window.RESEARCH.papers[+d.dataset.rsxBody].body);
    }, true);
  }

  window.EXT = window.EXT || [];
  window.EXT.push({
    view: "v23", label: "Research", group: "Knowledge", after: "Attacks",
    desc: "Paper rating sheet (owner vs AI) as a grid: tick OK when a row is verified",
    fn: function () {
      var root = document.getElementById("v23");
      if (!root) return;
      initState(); injectCss();
      var R = window.RESEARCH, all = rows();
      var st = root.__rsxState = root.__rsxState || { tab: "grid", sort: { k: "id", dir: 1 }, f: {}, open: {}, differ: false, q: "", type: "", goto: "" };
      function fill() { fillGrid(root, all, st); }
      function render() {
        var main = st.tab === "notes" ? (R ? notesView(R, st) : none("The research data is not loaded. Run tools/scripts/export_redprotocol.py."))
          : st.tab === "files" ? (R ? filesView(R) : none("The research data is not loaded.")) : (all.length ? gridShell(all, st) : none("The paper data is not loaded. Run tools/scripts/export_data.py."));
        root.innerHTML = '<div class="rsx-bar">' + tabs(st, R) + "</div>" + main;
        if (st.tab === "grid" && all.length) fill();
      }
      /* tick without rebuilding all rows, unless a filter or the sort depends on OK */
      root.__rsxVerified = function (box) {
        if (st.f.ok || st.sort.k === "ok") return fill();
        box.closest("tr").classList.toggle("rsx-ver", box.checked);
        root.querySelector("[data-rsx-sum]").innerHTML = summary(all, root.querySelectorAll("[data-rsx-row]").length, st);
      };
      root.__rsxRender = render; root.__rsxFill = fill;
      bind(root);
      render();
    }
  });
})();
