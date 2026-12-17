/* Diary as an activity view: heatmap per repo, topic bars and a journal grouped by date.
   Replaces the tab "Diary". Data: window.JOURNEY (notes, commits, topics, built) through jItems() of the main script.
   State: S.tf (topic filter, German stored value), S.tr (repo filter), S.td (day or week filter), S.dlim (rows shown). */
(function () {
  var CSS = [
    ".lxd-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin:0 0 6px}",
    "@media(max-width:900px){.lxd-stats{grid-template-columns:repeat(2,minmax(0,1fr))}}",
    ".lxd-stat{padding:14px 18px;border:1px solid var(--line);border-radius:var(--rad);background:var(--surface)}",
    ".lxd-stat b{display:block;font:650 28px/1.1 var(--font-sans);letter-spacing:-.02em;color:var(--ink)}",
    ".lxd-stat span{display:block;margin-top:3px;color:var(--mute);font-size:12.5px}",
    ".lxd-heat{margin:0;padding:14px 16px 10px;border:1px solid var(--line);border-radius:var(--rad-lg);background:var(--surface)}",
    ".lxd-heat svg{display:block;width:100%;height:auto}",
    ".lxd-cell{cursor:pointer}",
    ".lxd-cell:hover{stroke:var(--ink);stroke-width:1.5}",
    ".lxd-empty{fill:var(--surface-alt)}",
    ".lxd-sel{stroke:var(--ink);stroke-width:2}",
    ".lxd-now{stroke:var(--acc);stroke-width:1.5;fill:none;pointer-events:none}",
    ".lxd-rl{font:600 13px var(--font-sans);fill:var(--ink)}",
    ".lxd-rs{font:500 11px var(--font-sans);fill:var(--mute)}",
    ".lxd-ax{font:500 10.5px var(--font-sans);fill:var(--mute)}",
    ".lxd-wk{stroke:var(--line);stroke-width:1}",
    ".lxd-leg{display:flex;flex-wrap:wrap;align-items:center;gap:6px 18px;margin:6px 2px 0;color:var(--mute);font-size:12px}",
    ".lxd-leg i{display:inline-block;width:12px;height:12px;border-radius:2px;margin-right:4px;vertical-align:-2px;border:1px solid var(--line)}",
    ".lxd-cols{display:grid;grid-template-columns:minmax(300px,380px) minmax(0,1fr);gap:36px;align-items:start;margin-top:4px}",
    "@media(max-width:1000px){.lxd-cols{grid-template-columns:1fr}}",
    ".lxd-topics{position:sticky;top:72px}",
    "@media(max-height:700px){.lxd-topics{position:static}}",
    ".lxd-bar{display:grid;grid-template-columns:1fr auto;gap:2px 10px;width:100%;margin:0 0 6px;padding:8px 10px;text-align:left;border:1px solid transparent;border-radius:var(--rad-sm);background:none;color:var(--ink);cursor:pointer;font:inherit}",
    ".lxd-bar:hover{background:var(--surface-hover)}",
    ".lxd-bar[aria-pressed=true]{border-color:var(--acc);background:var(--acc-soft)}",
    ".lxd-bn{font-size:13.5px;font-weight:550}",
    ".lxd-bc{font:600 13px var(--font-mono);color:var(--ink-2);text-align:right}",
    ".lxd-track{grid-column:1/3;height:8px;border-radius:4px;background:var(--surface-alt);overflow:hidden}",
    ".lxd-track i{display:block;height:100%;border-radius:4px;background:var(--acc)}",
    ".lxd-new{grid-column:1/3;color:var(--mute);font-size:11.5px}",
    ".lxd-fl{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 14px}",
    ".lxd-btn{padding:4px 12px;border:1px solid var(--line-strong);border-radius:14px;background:var(--surface);color:var(--ink-2);font-size:12.5px;cursor:pointer}",
    ".lxd-btn:hover{background:var(--surface-hover)}",
    ".lxd-btn[aria-pressed=true]{background:var(--acc-solid);border-color:var(--acc-solid);color:var(--acc-solid-ink)}",
    ".lxd-clear{padding:4px 12px;border:1px solid var(--acc);border-radius:14px;background:var(--acc-soft);color:var(--acc);font-size:12.5px;cursor:pointer}",
    ".lxd-day{display:grid;grid-template-columns:120px minmax(0,1fr);gap:0 18px;padding:14px 0;border-top:1px solid var(--line)}",
    ".lxd-day:first-of-type{border-top:0}",
    "@media(max-width:600px){.lxd-day{grid-template-columns:1fr}}",
    ".lxd-dd{font:650 14px/1.3 var(--font-sans);color:var(--ink)}",
    ".lxd-dd small{display:block;margin-top:2px;color:var(--mute);font:500 12px var(--font-sans)}",
    ".lxd-row{display:grid;grid-template-columns:128px minmax(0,1fr);gap:0 12px;align-items:start;padding:6px 0}",
    ".lxd-rp{display:inline-block;padding:1px 9px;border-radius:10px;border:1px solid var(--line-strong);font:600 11px var(--font-mono);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:122px;margin-top:2px}",
    ".lxd-rp.lxd-r0{color:var(--ok);border-color:var(--ok);background:var(--ok-bg)}",
    ".lxd-rp.lxd-r1{color:var(--acc);border-color:var(--acc);background:var(--acc-soft)}",
    ".lxd-rp.lxd-r2{color:var(--acc-2);border-color:var(--acc-2);background:var(--surface-alt)}",
    ".lxd-tx{font-size:14px;line-height:1.5;color:var(--ink)}",
    ".lxd-tx small{color:var(--mute);font-size:12px}",
    ".lxd-note .lxd-tx{font-weight:600}",
    ".lxd-chips{display:flex;flex-wrap:wrap;gap:4px;margin-top:3px}",
    ".lxd-chip{padding:0 8px;border:1px solid var(--line);border-radius:9px;background:var(--surface-alt);color:var(--mute);font-size:11px;cursor:pointer}",
    ".lxd-chip:hover{color:var(--ink);border-color:var(--line-strong)}",
    ".lxd-chip[aria-pressed=true]{color:var(--acc);border-color:var(--acc);background:var(--acc-soft)}",
    ".lxd-more{margin:14px 0 0;padding:7px 16px;border:1px solid var(--line-strong);border-radius:var(--rad-sm);background:var(--surface);color:var(--ink);cursor:pointer}",
    ".lxd-more:hover{background:var(--surface-hover)}",
    ".lxd-none{margin:0;padding:16px 0;color:var(--mute)}",
    ".lxd-cap{margin:10px 2px 0;color:var(--mute);font-size:12.5px;line-height:1.55}"
  ].join("");

  /* English display names for the German topic keys; the stored keys (filters, diary front matter) stay German. */
  var TOPIC_EN = { "PASTA und Threat Model": "PASTA and threat model", "RAG-Angriffe": "RAG attacks", "AI-Pentest": "AI pentest", "Manuell und Fuzzing": "Manual testing and fuzzing", "Vektor-DB und CVEs": "Vector DB and CVEs", "Mitigation": "Mitigation", "Literatur": "Literature", "Schreiben": "Writing", "Tooling": "Tooling" };
  var REPO_ORDER = ["Diary", "thesis-research", "red-protocol"];
  var REPO_COLOR = ["var(--ok)", "var(--acc)", "var(--acc-2)"];
  var OPAC = [0, .3, .5, .75, 1];
  var DAY = 86400000, WD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  function esc(v) { return e(String(v == null ? "" : v).split(String.fromCharCode(8212)).join(" - ")); }
  function topic(t) { return TOPIC_EN[t] || t; }
  function ensureCss() {
    if (document.getElementById("lxd-css")) return;
    var st = document.createElement("style");
    st.id = "lxd-css"; st.textContent = CSS; document.head.appendChild(st);
  }
  function ms(d) { return Date.parse(d + "T00:00:00Z"); }
  function iso(t) { return new Date(t).toISOString().slice(0, 10); }
  function monday(d) { var t = ms(d), wd = new Date(t).getUTCDay(); return iso(t - ((wd + 6) % 7) * DAY); }
  function fmt(d) { var t = new Date(ms(d)); return t.getUTCDate() + " " + MON[t.getUTCMonth()]; }
  function plural(n, one, many) { return n + " " + (n === 1 ? one : many); }
  function repoIx(r) { var k = REPO_ORDER.indexOf(r); return k < 0 ? 2 : k; }

  /* Everything the page needs, derived once per render from the journal index. */
  function model() {
    var items = jItems(), today = iso(Date.now()), dates = items.map(function (x) { return x.d; }).sort();
    var first = dates[0] || today, last = dates[dates.length - 1] || today, end = last > today ? last : today;
    var weekly = (ms(end) - ms(first)) / DAY > 120;
    var repos = REPO_ORDER.filter(function (r) { return items.some(function (x) { return x.r === r; }); })
      .concat(items.map(function (x) { return x.r; }).filter(function (r, i, a) { return REPO_ORDER.indexOf(r) < 0 && a.indexOf(r) === i; }));
    return { items: items, today: today, first: first, last: last, end: end, weekly: weekly, repos: repos, unit: function (d) { return weekly ? monday(d) : d; } };
  }
  function units(m) {
    var out = [], t = ms(m.unit(m.first)), stop = ms(m.end), step = m.weekly ? 7 * DAY : DAY;
    for (; t <= stop; t += step) out.push(iso(t));
    return out;
  }
  function counts(m) {
    var c = {};
    m.items.forEach(function (x) { var u = m.unit(x.d); c[x.r] = c[x.r] || {}; c[x.r][u] = (c[x.r][u] || 0) + 1; });
    return c;
  }

  function stats(m) {
    var days = {}; m.items.forEach(function (x) { days[x.d] = 1; });
    var notes = m.items.filter(function (x) { return x.k === "Note"; }).length;
    var s = [[m.items.length, "entries (" + plural(notes, "note", "notes") + ", " + plural(m.items.length - notes, "commit", "commits") + ")"],
      [Object.keys(days).length, "days with activity"], [m.repos.length, "sources: " + m.repos.join(", ")], [fmt(m.last), "latest entry, " + m.last.slice(0, 4)]];
    return '<div class="lxd-stats">' + s.map(function (x) { return '<div class="lxd-stat"><b>' + esc(x[0]) + "</b><span>" + esc(x[1]) + "</span></div>"; }).join("") + "</div>";
  }

  /* Heatmap geometry in viewBox units: label column on the left, one cell per unit, one row per repo. */
  var HG = { W: 1060, L: 150, R: 8, top: 26, rowH: 30, cellH: 22 };

  function heatCell(r, u, n, mx, x, w, y, sel) {
    var lvl = n ? Math.max(1, Math.ceil(4 * n / mx)) : 0, tip = u + " (" + r + "): " + plural(n, "entry", "entries");
    var base = '<rect class="lxd-cell lxd-empty' + (sel ? " lxd-sel" : "") + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + HG.cellH + '" rx="3" data-lxd-u="' + u + '" data-lxd-r="' + esc(r) + '"><title>' + esc(tip) + "</title></rect>";
    return lvl ? base + '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + HG.cellH + '" rx="3" fill="' + REPO_COLOR[repoIx(r)] + '" fill-opacity="' + OPAC[lvl] + '" pointer-events="none"/>' : base;
  }

  function axis(m, us, step) {
    return us.map(function (u, k) {
      var show = m.weekly ? k % 4 === 0 : new Date(ms(u)).getUTCDay() === 1;
      if (!show) return "";
      var x = HG.L + k * step;
      return '<line class="lxd-wk" x1="' + x + '" x2="' + x + '" y1="' + (HG.top - 6) + '" y2="' + (HG.top + m.repos.length * HG.rowH) + '"/><text class="lxd-ax" x="' + (x + 2) + '" y="12">' + fmt(u) + "</text>";
    }).join("");
  }

  function heatmap(m) {
    var us = units(m), c = counts(m), step = (HG.W - HG.L - HG.R) / us.length, w = Math.max(2, step - 2.4), h = HG.top + m.repos.length * HG.rowH + 4;
    var rows = m.repos.map(function (r, i) {
      var y = HG.top + i * HG.rowH, total = m.items.filter(function (x) { return x.r === r; }).length, mx = Math.max.apply(null, us.map(function (u) { return (c[r] || {})[u] || 0; }).concat([1]));
      var cells = us.map(function (u, k) { return heatCell(r, u, (c[r] || {})[u] || 0, mx, HG.L + k * step, w, y, S.td === u && (S.tr || r) === r); }).join("");
      return '<text class="lxd-rl" x="0" y="' + (y + 12) + '">' + esc(r) + '</text><text class="lxd-rs" x="0" y="' + (y + 25) + '">' + plural(total, "entry", "entries") + "</text>" + cells;
    }).join("");
    var tk = us.indexOf(m.unit(m.today)), now = tk < 0 ? "" : '<rect class="lxd-now" x="' + (HG.L + tk * step - 1) + '" y="' + (HG.top - 2) + '" width="' + (w + 2) + '" height="' + (m.repos.length * HG.rowH - 4) + '" rx="4"/>';
    return '<figure class="lxd-heat"><svg viewBox="0 0 ' + HG.W + " " + h + '" role="img" aria-label="Activity per repo and ' + (m.weekly ? "week" : "day") + '">' + axis(m, us, step) + rows + now + "</svg>" +
      '<div class="lxd-leg"><span>Less <i class="lxd-empty"></i>' + [1, 2, 3, 4].map(function (l) { return '<i style="background:var(--acc);opacity:' + OPAC[l] + '"></i>'; }).join("") + ' More (per row)</span><span>Outlined: today</span><span>Click a cell to filter the journal to that ' + (m.weekly ? "week" : "day") + " and repo.</span></div></figure>";
  }

  function topicCounts(m) {
    var wk = iso(ms(m.today) - 7 * DAY), cnt = {}, fresh = {};
    (window.JOURNEY.topics || []).forEach(function (t) { cnt[t] = 0; fresh[t] = 0; });
    m.items.forEach(function (x) { x.tp.forEach(function (t) { if (cnt[t] === undefined) return; cnt[t]++; if (x.d >= wk) fresh[t]++; }); });
    return Object.keys(cnt).map(function (t) { return { t: t, n: cnt[t], f: fresh[t] }; }).sort(function (a, b) { return b.n - a.n || a.t.localeCompare(b.t); });
  }

  function topicBars(m) {
    var list = topicCounts(m), mx = Math.max.apply(null, list.map(function (x) { return x.n; }).concat([1]));
    return '<div class="lxd-topics"><h4>Topics</h4>' + list.map(function (x) {
      return '<button type="button" class="lxd-bar" data-lxd-t="' + esc(x.t) + '" aria-pressed="' + (S.tf === x.t) + '" title="' + esc(x.t) + '">' +
        '<span class="lxd-bn">' + esc(topic(x.t)) + '</span><span class="lxd-bc">' + x.n + '</span><span class="lxd-track"><i style="width:' + Math.round(100 * x.n / mx) + '%"></i></span>' +
        (x.f ? '<span class="lxd-new">' + x.f + " in the last 7 days</span>" : "") + "</button>";
    }).join("") + '<p class="lxd-cap">An entry can have several topics. Click a topic to filter the journal. The assignment is a simple keyword rule, not a semantic analysis.</p></div>';
  }

  function matchUnit(m, d) { return !S.td || m.unit(d) === S.td; }
  function filtered(m) {
    return m.items.filter(function (x) { return (!S.tf || x.tp.indexOf(S.tf) >= 0) && (!S.tr || x.r === S.tr) && matchUnit(m, x.d); });
  }

  function filters(m) {
    var btn = function (r, label) { return '<button type="button" class="lxd-btn" data-lxd-r="' + esc(r) + '" aria-pressed="' + ((S.tr || "") === r) + '">' + esc(label) + "</button>"; };
    var clear = function (k, label) { return '<button type="button" class="lxd-clear" data-lxd-clear="' + k + '">' + esc(label) + " (clear)</button>"; };
    return '<div class="lxd-fl">' + btn("", "All repos") + m.repos.map(function (r) { return btn(r, r); }).join("") +
      (S.tf ? clear("tf", "Topic: " + topic(S.tf)) : "") + (S.td ? clear("td", (m.weekly ? "Week of " : "Day: ") + S.td) : "") + "</div>";
  }

  function entry(x) {
    var chips = x.tp.length ? '<div class="lxd-chips">' + x.tp.map(function (t) { return '<button type="button" class="lxd-chip" data-lxd-t="' + esc(t) + '" aria-pressed="' + (S.tf === t) + '">' + esc(topic(t)) + "</button>"; }).join("") + "</div>" : "";
    return '<div class="lxd-row' + (x.k === "Note" ? " lxd-note" : "") + '"><span><span class="lxd-rp lxd-r' + repoIx(x.r) + '" title="' + esc(x.r) + '">' + esc(x.r) + '</span></span><div><div class="lxd-tx">' + esc(x.t) + (x.f ? " <small>(" + esc(x.f) + ")</small>" : "") + "</div>" + chips + "</div></div>";
  }

  function journal(m) {
    var all = filtered(m), lim = +S.dlim || 60, shown = all.slice(0, lim), groups = [];
    shown.forEach(function (x) { var g = groups[groups.length - 1]; if (g && g.d === x.d) g.items.push(x); else groups.push({ d: x.d, items: [x] }); });
    var body = groups.map(function (g) {
      var wd = WD[new Date(ms(g.d)).getUTCDay()], cnt = all.filter(function (x) { return x.d === g.d; }).length;
      return '<section class="lxd-day"><div class="lxd-dd">' + wd + " " + fmt(g.d) + "<small>" + g.d + ", " + plural(cnt, "entry", "entries") + "</small></div><div>" + g.items.map(entry).join("") + "</div></section>";
    }).join("");
    var more = all.length > shown.length ? '<button type="button" class="lxd-more" data-lxd-more="1">Show more (' + (all.length - shown.length) + " remaining)</button>" : "";
    return "<div><h4>Journal (" + plural(all.length, "entry", "entries") + ")</h4>" + filters(m) + (body || '<p class="lxd-none">No entries for this filter.</p>') + more + "</div>";
  }

  function bind(root, m) {
    var go = function () { S.dlim = 60; sv(); render(); };
    root.querySelectorAll("[data-lxd-t]").forEach(function (b) { b.onclick = function () { S.tf = S.tf === b.dataset.lxdT ? "" : b.dataset.lxdT; go(); }; });
    root.querySelectorAll("button[data-lxd-r]").forEach(function (b) { b.onclick = function () { S.tr = b.dataset.lxdR; go(); }; });
    root.querySelectorAll("rect[data-lxd-u]").forEach(function (c) {
      c.onclick = function () { var on = S.td === c.dataset.lxdU && S.tr === c.dataset.lxdR; S.td = on ? "" : c.dataset.lxdU; S.tr = on ? "" : c.dataset.lxdR; go(); };
    });
    root.querySelectorAll("[data-lxd-clear]").forEach(function (b) { b.onclick = function () { S[b.dataset.lxdClear] = ""; go(); }; });
    var more = root.querySelector("[data-lxd-more]");
    if (more) more.onclick = function () { S.dlim = (+S.dlim || 60) + 60; sv(); render(); };
  }

  function render() {
    var root = document.getElementById("v9");
    if (!root) return;
    ensureCss();
    window.rT = render;
    var J = window.JOURNEY;
    if (!J || !J.commits) { root.innerHTML = '<p class="empty">No index yet. The app builds it from the Git history and <code>00_project/diary/*.md</code> when it runs with <code>--vault</code>. Alternative: run <code>python -I tools/scripts/build_journey.py</code> once.</p>'; return; }
    var m = model();
    root.innerHTML = "<h4>Activity</h4>" + stats(m) + heatmap(m) +
      '<p class="lxd-cap">Index built ' + esc(String(J.built || "").slice(0, 16).replace("T", " ")) + " UTC. It is rebuilt each time the page loads while the app runs.</p>" +
      '<div class="lxd-cols">' + topicBars(m) + journal(m) + "</div>";
    bind(root, m);
  }

  window.EXT = window.EXT || [];
  window.EXT.push({ replace: "Diary", fn: render });
})();
