/* Progress page: where the thesis stands, two views (AI assessment, my tracking) and a comparison.
   Data: window.PROGRESS from data/progress.js (written by an LLM audit agent; unverified by the author).
   Own tracking: S.pg_own[milestoneId][workPackageIndex] = {status, note, date}; chosen view: S.pg_view.
   App single steps: same S keys as the Milestones tab (keyOf), changed through the same S writes.
   Nothing is invented here: every number comes from PROGRESS, from S or is derived and labelled.
   Fields may be missing; every access is guarded. UI-only state (selection, open panels) lives in module variables. */
(function () {
  window.EXT = window.EXT || [];
  var SEL = null;      // selected milestone id
  var OPEN = {};       // open work package panels, "M1:3" -> true
  var SECS = {};       // open collapsible sections, id -> bool
  var VIEWS = [["ai", "AI assessment"], ["own", "My tracking"], ["cmp", "Compare"]];
  var ST = ["none", "open", "partial", "done"];
  var STL = { none: "Not started", open: "Open", partial: "Partial", done: "Done" };

  var CSS = [
    ".pg-wrap{display:grid;gap:14px;font-size:13.5px;color:var(--ink)}",
    ".pg-wrap h4{margin:0;font-size:14px}",
    ".pg-wrap button{font:inherit;color:inherit}",
    ".pg-wrap :focus-visible{outline:2px solid var(--acc);outline-offset:1px}",
    ".pg-top{display:flex;flex-wrap:wrap;align-items:center;gap:8px 18px}",
    ".pg-tog{display:inline-flex;border:1px solid var(--line-strong);border-radius:var(--rad);overflow:hidden;background:var(--surface)}",
    ".pg-tog button{border:0;background:transparent;padding:6px 16px;cursor:pointer;color:var(--ink-2);font-size:13px}",
    ".pg-tog button+button{border-left:1px solid var(--line)}",
    ".pg-tog button:hover{background:var(--surface-hover)}",
    ".pg-tog button[aria-pressed=true]{background:var(--acc-solid);color:var(--acc-solid-ink);font-weight:600}",
    ".pg-disc{color:var(--mute);font-size:12px}",
    ".pg-badge{font:600 10.5px var(--font-mono);letter-spacing:.04em;padding:1px 7px;border-radius:var(--rad-sm);border:1px solid var(--line-strong);color:var(--mute);background:transparent;white-space:nowrap}",
    ".pg-badge.ok{color:var(--ok);border-color:var(--ok)}",
    ".pg-badge.err{color:var(--err);border-color:var(--err)}",
    ".pg-hero{border:1px solid var(--line);background:var(--surface);border-radius:var(--rad-lg);padding:12px 14px;display:grid;gap:10px}",
    ".pg-where{font-size:16px;font-weight:600}",
    ".pg-dd{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}",
    ".pg-dd>div{border:1px solid var(--line);background:var(--surface-alt);border-radius:var(--rad);padding:6px 10px;min-width:0}",
    ".pg-dd>div.cur{border-color:var(--acc-solid)}",
    ".pg-dd b{font:600 12px var(--font-mono);color:var(--ink-2)}",
    ".pg-dd span{display:block;font-size:12.5px;color:var(--ink)}",
    ".pg-dd small{color:var(--mute);font-size:11.5px}",
    ".pg-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px}",
    ".pg-kpi{border:1px solid var(--line);background:var(--surface);border-radius:var(--rad);padding:10px 12px;min-width:0}",
    ".pg-kpi span{display:block;font-size:11.5px;color:var(--mute);text-transform:uppercase;letter-spacing:.04em}",
    ".pg-kpi strong{display:block;font-size:24px;line-height:1.25;color:var(--ink)}",
    ".pg-kpi strong small{font-size:13px;color:var(--mute);font-weight:400}",
    ".pg-kpi em{display:block;font-style:normal;font-size:12px;color:var(--mute)}",
    /* collapsible sections */
    ".pg-sec{border:1px solid var(--line);background:var(--surface);border-radius:var(--rad)}",
    ".pg-sec>summary{list-style:none;cursor:pointer;padding:10px 14px;display:flex;flex-wrap:wrap;gap:2px 12px;align-items:baseline;border-radius:var(--rad)}",
    ".pg-sec>summary::-webkit-details-marker{display:none}",
    ".pg-sec>summary:hover{background:var(--surface-hover)}",
    ".pg-sec>summary::before{content:'';width:6px;height:6px;border-right:2px solid var(--mute);border-bottom:2px solid var(--mute);transform:rotate(-45deg);align-self:center;margin-right:2px}",
    ".pg-sec[open]>summary::before{transform:rotate(45deg)}",
    ".pg-sec>summary b{font-size:14px}",
    ".pg-sec>summary span{color:var(--mute);font-size:12.5px}",
    ".pg-secb{padding:12px 14px 14px;border-top:1px solid var(--line)}",
    /* milestones block */
    ".pg-box{border:1px solid var(--line);background:var(--surface);border-radius:var(--rad);padding:12px 14px}",
    ".pg-boxh{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 14px;margin:0 0 10px}",
    ".pg-boxh span{color:var(--mute);font-size:12.5px}",
    ".pg-lg{display:inline-flex;gap:12px;color:var(--mute);font-size:12px;margin-left:auto}",
    ".pg-lg i{display:inline-block;width:10px;height:4px;border-radius:2px;margin-right:5px;vertical-align:2px}",
    ".pg-msl{display:grid;grid-template-columns:repeat(auto-fill,minmax(158px,1fr));gap:8px}",
    ".pg-mc{display:grid;gap:5px;align-content:start;text-align:left;border:1px solid var(--line);background:var(--surface-alt);border-radius:var(--rad);padding:9px 10px;cursor:pointer;min-width:0}",
    ".pg-mc:hover{background:var(--surface-hover)}",
    ".pg-mc[aria-pressed=true]{border-color:var(--acc-solid);box-shadow:inset 0 0 0 1px var(--acc-solid)}",
    ".pg-mc .h{display:flex;justify-content:space-between;align-items:baseline}",
    ".pg-mc .h b{font-size:13px}",
    ".pg-mc .h small{color:var(--mute);font:11px var(--font-mono)}",
    ".pg-mc .t{font-size:12.5px;line-height:1.3;min-height:2.6em;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;color:var(--ink-2)}",
    ".pg-bt{display:block;height:5px;border-radius:3px;background:var(--line);overflow:hidden}",
    ".pg-bf{display:block;height:100%}",
    ".pg-bf.ai{background:var(--acc-2)}.pg-bf.own{background:var(--acc-solid)}",
    ".pg-pl{display:flex;justify-content:space-between;font-size:11.5px;color:var(--ink-2)}",
    ".pg-pl em{font-style:normal;color:var(--mute)}",
    ".pg-ctx{color:var(--mute);font-size:11.5px}",
    ".pg-detail{margin-top:12px;border-top:1px solid var(--line);padding-top:10px}",
    ".pg-dh{display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px}",
    ".pg-dh h4{font-size:15px}",
    ".pg-dh .sp{margin-left:auto}",
    ".pg-cap{margin:4px 0 8px;color:var(--mute);font-size:12px}",
    ".pg-btn{border:1px solid var(--line-strong);background:var(--surface);border-radius:var(--rad-sm);padding:4px 10px;cursor:pointer;font-size:12.5px;color:var(--ink)}",
    ".pg-btn:hover:not(:disabled){background:var(--surface-hover)}",
    ".pg-btn:disabled{color:var(--mute);cursor:default;opacity:.7}",
    ".pg-wps{list-style:none;margin:0;padding:0}",
    ".pg-wp{border-top:1px solid var(--line)}",
    ".pg-wp:first-child{border-top:0}",
    ".pg-wp.diff{box-shadow:inset 2px 0 0 var(--acc-2)}",
    ".pg-wprow{display:flex;align-items:center;gap:10px}",
    ".pg-wpb{flex:1;min-width:0;display:flex;align-items:center;gap:10px;text-align:left;background:transparent;border:0;padding:7px 6px;cursor:pointer;border-radius:var(--rad-sm)}",
    ".pg-wpb:hover{background:var(--surface-hover)}",
    ".pg-wpb .n{width:20px;color:var(--mute);font:12px var(--font-mono);text-align:right;flex:none}",
    ".pg-wpb .t{flex:1;min-width:0}",
    ".pg-wpb .m{color:var(--mute);font-size:11.5px;white-space:nowrap}",
    ".pg-wpb .car{width:6px;height:6px;border-right:2px solid var(--mute);border-bottom:2px solid var(--mute);transform:rotate(-45deg);flex:none;margin:0 4px}",
    ".pg-wp.open .car{transform:rotate(45deg)}",
    ".pg-sts{display:flex;align-items:center;justify-content:flex-end;gap:14px;flex:none;min-width:120px;padding-right:4px}",
    ".pg-who{color:var(--mute);font-size:11px;margin-right:5px}",
    ".pg-diff{color:var(--mute);font-size:11px}",
    ".pg-st{display:inline-flex;align-items:center;font-size:12.5px;color:var(--ink-2);white-space:nowrap}",
    ".pg-st i{width:8px;height:8px;border-radius:50%;margin-right:6px;background:var(--mute);box-sizing:border-box;flex:none}",
    ".pg-st.done{color:var(--ok)}.pg-st.done i{background:var(--ok)}",
    ".pg-st.partial i{background:var(--acc)}",
    ".pg-st.open{color:var(--mute)}.pg-st.open i{background:var(--mute)}",
    ".pg-st.none{color:var(--mute)}.pg-st.none i,.pg-st.unset i{background:transparent;border:1.5px solid var(--mute)}",
    ".pg-st.unset{color:var(--mute)}",
    ".pg-pill{border:1px solid var(--line-strong);border-radius:999px;padding:2px 11px 2px 9px;background:var(--surface);cursor:pointer}",
    ".pg-pill:hover{background:var(--surface-hover)}",
    ".pg-pill.unset{border-style:dashed}",
    ".pg-panel{margin:2px 0 10px 30px;padding:10px 12px;border:1px solid var(--line);background:var(--surface-alt);border-radius:var(--rad);display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:12px 24px}",
    ".pg-panel h6{margin:10px 0 5px;font:600 11px var(--font-mono);text-transform:uppercase;letter-spacing:.04em;color:var(--mute)}",
    ".pg-panel h6:first-child{margin-top:0}",
    ".pg-panel p{margin:0 0 6px;line-height:1.45}",
    ".pg-chip{display:inline-block;margin:0 6px 6px 0;padding:2px 7px;border:1px solid var(--line-strong);border-radius:var(--rad-sm);font:11px var(--font-mono);color:var(--ink-2);word-break:break-all;background:var(--surface)}",
    ".pg-sg{display:inline-flex;border:1px solid var(--line-strong);border-radius:var(--rad-sm);overflow:hidden;background:var(--surface)}",
    ".pg-sg button{border:0;background:transparent;padding:3px 10px;cursor:pointer;font-size:12px;color:var(--ink-2)}",
    ".pg-sg button+button{border-left:1px solid var(--line)}",
    ".pg-sg button:hover{background:var(--surface-hover)}",
    ".pg-sg button[aria-pressed=true]{background:var(--acc-soft);color:var(--ink);font-weight:600}",
    ".pg-lnk{border:0;background:transparent;color:var(--mute);cursor:pointer;font-size:12px;text-decoration:underline;margin-left:8px}",
    ".pg-f{display:grid;gap:3px;margin:8px 0 0;font-size:12px;color:var(--mute)}",
    ".pg-f input{background:var(--surface);color:var(--ink);border:1px solid var(--line-strong);border-radius:var(--rad-sm);padding:4px 8px;font:inherit;font-size:13px;max-width:360px}",
    ".pg-tick{display:flex;gap:8px;align-items:flex-start;margin:0 0 4px;font-size:12.5px;line-height:1.4;cursor:pointer}",
    ".pg-tick input{margin:2px 0 0;flex:none}",
    ".pg-tick.on span{color:var(--mute)}",
    /* strands, pages, figures, stats, risks */
    ".pg-svg{display:block;width:100%;height:auto}",
    ".pg-svg text{font:11px var(--font-sans,system-ui,sans-serif);fill:var(--ink-2)}",
    ".pg-svg .pg-mute{fill:var(--mute);font-size:10.5px}",
    ".pg-svg .pg-b-man{fill:var(--acc-solid)}.pg-svg .pg-b-ai{fill:var(--acc-2)}",
    ".pg-svg .pg-val{fill:var(--ink);font:600 10.5px var(--font-mono)}",
    ".pg-legend{display:flex;flex-wrap:wrap;gap:4px 14px;margin:8px 0 0;font-size:12px;color:var(--mute)}",
    ".pg-legend i{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:5px;vertical-align:-1px}",
    ".pg-tbl{width:100%;border-collapse:collapse;font-size:12.5px}",
    ".pg-tbl th{text-align:left;font-weight:600;color:var(--mute);font-size:11.5px;text-transform:uppercase;letter-spacing:.04em;border-bottom:1px solid var(--line-strong);padding:4px 8px}",
    ".pg-tbl td{border-bottom:1px solid var(--line);padding:5px 8px;vertical-align:top}",
    ".pg-tbl tr:last-child td{border-bottom:0}",
    ".pg-tbl td.num,.pg-tbl th.num{text-align:right;white-space:nowrap}",
    ".pg-path{display:block;font:11px var(--font-mono);color:var(--ink-2);word-break:break-all}",
    ".pg-none{color:var(--mute);font-style:italic}",
    ".pg-sub{margin:0 0 6px;font-size:12.5px;color:var(--ink-2)}",
    ".pg-two{display:grid;grid-template-columns:repeat(auto-fit,minmax(380px,1fr));gap:16px}",
    ".pg-strand{border:1px solid var(--line);background:var(--surface-alt);border-radius:var(--rad);padding:10px 12px}",
    ".pg-strand>h5{margin:0 0 8px;font-size:13px;display:flex;gap:8px;align-items:center}",
    ".pg-cols{display:grid;grid-template-columns:1fr 1fr;gap:14px}",
    ".pg-col{min-width:0}",
    ".pg-col>h6{margin:0 0 6px;font:600 11.5px var(--font-mono);text-transform:uppercase;letter-spacing:.04em;color:var(--mute)}",
    ".pg-grp{margin:8px 0 2px;font-size:11.5px;font-weight:600;color:var(--ink-2)}",
    ".pg-cnt{width:100%;border-collapse:collapse;font-size:12.5px}",
    ".pg-cnt td{padding:2px 0;border-bottom:1px solid var(--line);vertical-align:top}",
    ".pg-cnt td.n{text-align:right;font:600 12.5px var(--font-mono);padding-left:12px;white-space:nowrap}",
    ".pg-cnt tr.z td{color:var(--mute);font-weight:400;opacity:.65}",
    ".pg-notstarted{border:1px dashed var(--line-strong);border-radius:var(--rad-sm);padding:6px 8px;color:var(--mute);font-size:12px;background:var(--surface);margin-bottom:4px}",
    ".pg-note{margin:8px 0 0;font:inherit;font-size:12.5px;color:var(--ink-2);text-align:left;max-width:100ch;line-height:1.45}",
    ".pg-note b{color:var(--ink)}",
    ".pg-gap{margin-top:14px}",
    ".pg-det{margin-top:10px;font-size:12.5px}",
    ".pg-det summary{cursor:pointer;color:var(--ink-2)}",
    ".pg-ch{display:grid;grid-template-columns:minmax(120px,22%) 1fr minmax(150px,26%);gap:10px;align-items:center;margin:5px 0;font-size:12.5px}",
    ".pg-ch>span:first-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
    ".pg-ch>small{color:var(--mute);font-size:11.5px}",
    ".pg-cb{position:relative;height:14px;background:var(--line);border-radius:3px;overflow:hidden}",
    ".pg-cb .m{position:absolute;left:0;top:0;bottom:0;background:var(--acc-soft);border-right:2px solid var(--acc-2)}",
    ".pg-cb .w{position:absolute;left:0;top:4px;bottom:4px;background:var(--acc-solid)}",
    ".pg-cb .w.over{background:var(--err)}",
    ".pg-est{margin-top:10px;border:1px solid var(--line);background:var(--surface-alt);border-radius:var(--rad);padding:8px 12px;font-size:12.5px}",
    ".pg-est dl{display:grid;grid-template-columns:max-content 1fr;gap:2px 12px;margin:6px 0 0}",
    ".pg-est p{margin:6px 0 0;line-height:1.45;max-width:110ch}",
    ".pg-est dt{color:var(--mute)}.pg-est dd{margin:0;font-size:12.5px;word-break:break-word;line-height:1.4}",
    ".pg-hint{margin:0 0 10px;font-size:12.5px;color:var(--mute)}",
    ".pg-risks{margin:0;padding:0;list-style:none;display:grid;gap:6px}",
    ".pg-risks li{border:1px solid var(--line);background:var(--surface-alt);border-radius:var(--rad);padding:7px 10px;display:flex;flex-wrap:wrap;gap:4px 10px;align-items:baseline}",
    ".pg-risks li small{color:var(--mute);flex-basis:100%}",
    ".pg-risks li .pg-det{flex-basis:100%;margin-top:2px}",
    "@media (max-width:760px){.pg-dd{grid-template-columns:1fr 1fr}.pg-cols{grid-template-columns:1fr}.pg-ch{grid-template-columns:1fr}.pg-two{grid-template-columns:1fr}.pg-wprow{flex-wrap:wrap}}"
  ].join("\n");

  /* ---------- small helpers ---------- */
  function esc(x) { return e(x === null || x === undefined ? "" : typeof x === "object" ? JSON.stringify(x) : String(x)); }
  function arr(x) { return Array.isArray(x) ? x : []; }
  function obj(x) { return x && typeof x === "object" && !Array.isArray(x) ? x : {}; }
  function num(x) { var n = typeof x === "number" ? x : (typeof x === "string" && x.trim() !== "" ? Number(x) : NaN); return isFinite(n) ? n : null; }
  function clamp(n) { return Math.max(0, Math.min(100, n)); }
  function fmt(n) { return n === null ? "n/a" : (Math.round(n * 10) / 10).toString(); }
  var ACR = { ai: "AI", mcp: "MCP", fp: "FP", ids: "IDs", id: "ID", cve: "CVE", cves: "CVEs", rag: "RAG" };
  function label(k) {
    var w = String(k).replace(/[_\-.]+/g, " ").replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/\s+/g, " ").trim().split(" ");
    var t = w.map(function (x, i) { var l = x.toLowerCase(); return ACR[l] ? ACR[l] : (/^[A-Z][0-9]+$/.test(x) ? x : (i === 0 ? l.charAt(0).toUpperCase() + l.slice(1) : l)); });
    return t.join(" ");
  }
  function path(p) { return '<span class="pg-path">' + esc(p) + "</span>"; }
  function paths(list) { var a = arr(list); return a.length ? a.map(path).join("") : '<span class="pg-none">no evidence</span>'; }
  /* four levels: none (not started), open, partial, done */
  function status4(s) {
    s = String(s === undefined || s === null ? "" : s).toLowerCase();
    if (/not|none|missing/.test(s)) return "none";
    if (/done|complete|finish|^ok$/.test(s)) return "done";
    if (/part|prog|doing|start|wip|active|draft/.test(s)) return "partial";
    return "open";
  }
  function status(s) { var k = status4(s); return k === "none" ? "open" : k; }
  function badge(kind, text) { return '<span class="pg-badge ' + (kind === "done" ? "ok" : kind === "err" ? "err" : "") + '">' + esc(text) + "</span>"; }
  function stHtml(k, txt) { return '<span class="pg-st ' + (k || "unset") + '"><i></i>' + esc(txt || STL[k] || "Not set") + "</span>"; }
  function section(id, title, sub, inner, dflt) {
    var op = SECS[id] === undefined ? dflt : SECS[id];
    return '<details class="pg-sec" data-sec="' + id + '"' + (op ? " open" : "") + "><summary><b>" + esc(title) + "</b><span>" + esc(sub || "") + '</span></summary><div class="pg-secb">' + inner + "</div></details>";
  }
  function none(text) { return '<p class="pg-none">' + esc(text) + "</p>"; }
  function msPhase(m) {
    var f = /D[1-4]/i.exec(String(m.phase || ""));
    if (f) return f[0].toUpperCase();
    var a = typeof MS !== "undefined" ? MS.filter(function (x) { return x[0] === m.id; })[0] : null;
    return a ? a[2] : "";
  }
  function phaseName(k) { return typeof PH !== "undefined" && PH[k] ? PH[k][0] : k; }
  function msList(P) { return arr(P.milestones).filter(function (m) { return m && typeof m === "object"; }); }
  function ticks(ids) { try { return typeof stat === "function" ? stat(ids) : [0, 0]; } catch (x) { return [0, 0]; } }
  function allTickIds() { return typeof MS !== "undefined" ? MS.map(function (m) { return m[0]; }) : []; }
  function pct(d, t) { return t ? Math.round(100 * d / t) : 0; }
  function msPercent(m) { var n = num(m.percent); return n === null ? null : clamp(n); }
  function pctOf(ks) {
    if (!ks.length) return null;
    var s = 0; ks.forEach(function (k) { if (k === "done") s += 1; else if (k === "partial") s += 0.5; });
    return Math.round(100 * s / ks.length);
  }

  /* ---------- AI and own data ---------- */
  function wps(m) { return arr(m.workPackages).map(obj); }
  function aiKs(m) { return wps(m).map(function (w) { return status4(w.status); }); }
  function aiPct(m) { var p = msPercent(m); return p !== null ? p : pctOf(aiKs(m)); }
  function ownRec(id, i) { var o = obj(obj(S.pg_own)[id])[i]; return o && typeof o === "object" ? o : {}; }
  function ownSt(id, i) { var s = ownRec(id, i).status; return ST.indexOf(s) >= 0 ? s : ""; }
  function ownKs(m) { return wps(m).map(function (w, i) { return ownSt(m.id, i); }); }
  function ownPct(m) { return pctOf(ownKs(m)); }
  function setOwn(id, i, patch) {
    if (!S.pg_own || typeof S.pg_own !== "object") S.pg_own = {};
    var o = S.pg_own[id] = obj(S.pg_own[id]);
    o[i] = Object.assign({}, obj(o[i]), patch);
  }
  function view() { var v = S.pg_view; return v === "own" || v === "cmp" ? v : "ai"; }
  function diffs(P) {
    var set = 0, d = 0;
    msList(P).forEach(function (m) { var a = aiKs(m); ownKs(m).forEach(function (k, i) { if (k) { set++; if (k !== a[i]) d++; } }); });
    return { set: set, diff: d };
  }
  function rowsFor(P, who) {
    return msList(P).map(function (m) {
      var p = who === "own" ? ownPct(m) : aiPct(m);
      var k = who === "own" ? (p === null || p <= 0 ? "open" : p >= 100 ? "done" : "partial") : status(m.status);
      return { m: m, id: m.id, phase: msPhase(m), pct: p, k: k };
    });
  }

  /* ---------- app single steps (same S keys as the Milestones tab) ---------- */
  function appMs(id) { return typeof MS !== "undefined" ? MS.filter(function (x) { return x[0] === id; })[0] || null : null; }
  function appSteps(id, i) {
    var ms = appMs(id), t = ms && ms[4] ? ms[4][i] : null;
    if (!t) return null;
    var list = t[2] ? arr(t[2].steps).map(function (s, j) { return { key: keyOf(ms, i, j), text: s }; }) : [{ key: keyOf(ms, i), text: t[0] }];
    return { title: t[0], steps: list };
  }
  function stepCount(id, i) {
    var a = appSteps(id, i);
    return a ? [a.steps.filter(function (s) { return S[s.key]; }).length, a.steps.length] : [0, 0];
  }
  function tickStep(key, id, i, on) {
    S[key] = on;
    (S.log = S.log || []).push([key, on ? 1 : -1, Date.now()]);
    var a = appSteps(id, i);
    if (a && typeof ticketMeta === "function" && a.steps.length) {
      var meta = ticketMeta(id + ":" + i), all = a.steps.every(function (s) { return S[s.key]; });
      if (all) meta.status = "done"; else if (meta.status === "done") meta.status = a.steps.some(function (s) { return S[s.key]; }) ? "doing" : "todo";
    }
    sv();
  }

  /* ---------- derived figures (audit) ---------- */
  function overall(P) {
    var ov = obj(P.overall), o = num(P.overallPercent);
    if (o === null) o = num(ov.milestoneMeanPercent_M1toM8);
    if (o !== null) return { v: clamp(o), src: "mean of milestone percents M1 to M8" };
    var p = msList(P).map(msPercent).filter(function (x) { return x !== null; });
    if (!p.length) return null;
    return { v: Math.round(p.reduce(function (a, b) { return a + b; }, 0) / p.length), src: "mean of " + p.length + " milestone percents" };
  }
  function overallOwn(P) {
    var p = msList(P).filter(function (m) { return m.id !== "MV"; }).map(ownPct).filter(function (x) { return x !== null; });
    if (!p.length) return null;
    return { v: Math.round(p.reduce(function (a, b) { return a + b; }, 0) / p.length), src: "mean of milestone percents M1 to M8, packages not set count as 0" };
  }
  function sc(P, g, ph, k) { return obj(obj(obj(P.strands)[g])[ph])[k]; }
  function findings(P) {
    var m = num(sc(P, "manual", "pre", "findingFiles")), a = num(sc(P, "ai", "pre", "findingFiles"));
    if (m !== null || a !== null) {
      var conf = num(sc(P, "manual", "pre", "confirmedLive")), byAi = num(sc(P, "ai", "pre", "foundByAi"));
      var parts = [];
      if (conf !== null) parts.push(conf + " confirmed live");
      if (m !== null) parts.push(m + " manual");
      if (byAi !== null) parts.push(byAi + " AI");
      return { v: (m || 0) + (a || 0), sub: parts.join(", "), src: "strand counts" };
    }
    var s = arr(P.stats).filter(function (x) { return /finding/i.test(String(obj(x).label)); })[0];
    if (s && s.value !== undefined) return { v: s.value, sub: "source: " + (s.source || "stats"), src: "stats" };
    return null;
  }
  function pages(P) {
    var w = obj(P.writing), ch = arr(w.chapters), target = num(w.targetPages);
    var written = 0, budget = 0, any = false;
    ch.forEach(function (c) { var x = num(obj(c).writtenPages); if (x !== null) { written += x; any = true; } budget += num(obj(c).budgetPages) || 0; });
    return { written: any ? written : null, target: target, budget: budget, chapters: ch };
  }

  /* ---------- 1 top bar and hero ---------- */
  function topBar(P) {
    var v = view();
    return '<div class="pg-top"><div class="pg-tog" role="group" aria-label="Progress view">' + VIEWS.map(function (x) {
      return '<button type="button" data-act="view" data-v="' + x[0] + '" aria-pressed="' + (x[0] === v) + '">' + x[1] + "</button>";
    }).join("") + '</div><span class="pg-disc">AI estimate from repo files, ' + esc(P.generated || "date unknown") + ", please verify</span></div>";
  }
  function firstOpen(rows) {
    var l = rows.slice().sort(function (a, b) { return String(a.id).localeCompare(String(b.id), undefined, { numeric: true }); });
    return l.filter(function (r) { return r.k !== "done" && r.id !== "MV"; })[0] || null;
  }
  function where(P, rows) {
    var v = view(), ai = overall(P), ow = overallOwn(P);
    if (v === "cmp") {
      var d = diffs(P);
      return "AI " + (ai ? ai.v + " %" : "n/a") + " versus mine " + (ow ? ow.v + " %" : "not set") + (d.set ? ". " + d.diff + " of " + d.set + " work packages you set differ" : "");
    }
    if (!rows.length) return "No milestone data in the audit";
    var f = firstOpen(rows), o = v === "own" ? ow : ai, name = v === "own" ? "My tracking" : "AI assessment";
    if (!f) return name + ": all milestones done";
    return name + (o ? ": " + o.v + " % overall" : "") + ". Next up: " + f.id + " " + (f.m.title || "") + (f.pct !== null ? ", " + f.pct + " %" : "");
  }
  function ddStrip(rows) {
    var cur = firstOpen(rows) ? firstOpen(rows).phase : "";
    return '<div class="pg-dd">' + ["D1", "D2", "D3", "D4"].map(function (k) {
      var ms = rows.filter(function (r) { return r.phase === k; }), done = ms.filter(function (r) { return r.k === "done"; }).length;
      return '<div class="' + (k === cur ? "cur" : "") + '"><b>' + k + "</b><span>" + esc(phaseName(k)) + "</span><small>" +
        (ms.length ? done + " of " + ms.length + " done: " + esc(ms.map(function (r) { return r.id; }).join(" ")) : "no milestone") + "</small></div>";
    }).join("") + "</div>";
  }
  function header(P) {
    var rows = rowsFor(P, view() === "own" ? "own" : "ai");
    return '<div class="pg-hero"><div class="pg-where">' + esc(where(P, rows)) + "</div>" + ddStrip(rows) + "</div>";
  }

  /* ---------- 2 KPIs ---------- */
  function kpi(lab, big, small) { return '<div class="pg-kpi"><span>' + esc(lab) + "</span><strong>" + big + "</strong><em>" + esc(small) + "</em></div>"; }
  function progressKpi(P) {
    var v = view(), ai = overall(P), ow = overallOwn(P);
    if (v === "own") return kpi("My progress", ow ? ow.v + " <small>%</small>" : "n/a", ow ? ow.src : "set work package statuses first");
    if (v === "cmp") return kpi("AI versus mine", (ai ? ai.v : "n/a") + " <small>% vs</small> " + (ow ? ow.v : "n/a") + " <small>%</small>", "overall percent, AI first");
    return kpi("AI assessed progress", ai ? ai.v + " <small>%</small>" : "n/a", ai ? ai.src : "no milestone percents in audit");
  }
  function kpis(P) {
    var t = ticks(allTickIds()), f = findings(P), pg = pages(P), fg = obj(P.figures);
    var ex = arr(fg.existing).length, nd = arr(fg.needed).length;
    return '<div class="pg-kpis">' + progressKpi(P) +
      kpi("Ticked steps (app)", t[0] + " <small>/ " + t[1] + "</small>", pct(t[0], t[1]) + " % of single steps") +
      kpi("Findings", f ? esc(f.v) + " <small>total</small>" : "n/a", f ? f.sub : "no findings count in audit") +
      kpi("Pages written", (pg.written === null ? "n/a" : fmt(pg.written)) + " <small>/ " + (pg.target === null ? "?" : fmt(pg.target)) + "</small>", pg.target && pg.written !== null ? pct(pg.written, pg.target) + " % of target" : "no page data in audit") +
      kpi("Figures", ex + " <small>existing</small>", nd + " needed") + "</div>";
  }

  /* ---------- 3 milestones: cards, work packages, detail panel ---------- */
  function msCard(r, v) {
    var t = ticks([r.id]), ai = aiPct(r.m), ow = ownPct(r.m), un = !ownKs(r.m).some(Boolean);
    function bar(cls, p) { return '<span class="pg-bt"><span class="pg-bf ' + cls + '" style="width:' + (p === null ? 0 : p) + '%"></span></span>'; }
    function pl(who, p, unset) { return '<span class="pg-pl"><em>' + who + "</em>" + (unset ? "not set" : p === null ? "n/a" : p + " %") + "</span>"; }
    var body = v === "cmp" ? bar("ai", ai) + bar("own", ow) + pl("AI", ai) + pl("Mine", ow, un)
      : v === "own" ? bar("own", ow) + pl("Mine", ow, un) : bar("ai", ai) + pl("AI", ai);
    return '<button type="button" class="pg-mc" data-act="ms" data-id="' + esc(r.id) + '" aria-pressed="' + (r.id === SEL) + '"><span class="h"><b>' + esc(r.id) + "</b><small>" + esc(r.phase) + '</small></span><span class="t">' + esc(r.m.title || "") + "</span>" + body +
      (v === "ai" ? "" : '<span class="pg-ctx">app steps ' + t[0] + " / " + t[1] + "</span>") + "</button>";
  }
  function chips(list) {
    var a = arr(list);
    return a.length ? a.map(function (p) { return '<code class="pg-chip">' + esc(p) + "</code>"; }).join("") : '<span class="pg-none">No evidence files listed.</span>';
  }
  function segSet(id, i, cur) {
    return '<div class="pg-sg" role="group" aria-label="My status">' + ST.map(function (k) {
      return '<button type="button" data-act="set" data-id="' + esc(id) + '" data-i="' + i + '" data-s="' + k + '" aria-pressed="' + (cur === k) + '">' + STL[k] + "</button>";
    }).join("") + "</div>" + (cur ? '<button type="button" class="pg-lnk" data-act="set" data-id="' + esc(id) + '" data-i="' + i + '" data-s="">Clear</button>' : "");
  }
  function ownBlock(id, i, v) {
    var r = ownRec(id, i), cur = ownSt(id, i);
    if (v === "ai") {
      if (!cur && !r.note && !r.date) return none("Not tracked yet. Switch to My tracking to set it.");
      return "<p>" + stHtml(cur) + "</p>" + (r.note ? "<p>" + esc(r.note) + "</p>" : "") + (r.date ? '<p class="pg-ctx">Done on ' + esc(r.date) + "</p>" : "");
    }
    return segSet(id, i, cur) +
      '<label class="pg-f">Note (optional)<input type="text" maxlength="300" data-act="note" data-id="' + esc(id) + '" data-i="' + i + '" value="' + esc(r.note || "") + '" placeholder="Short note"></label>' +
      '<label class="pg-f">Done on (optional)<input type="date" data-act="date" data-id="' + esc(id) + '" data-i="' + i + '" value="' + esc(r.date || "") + '"></label>';
  }
  function stepsBlock(id, i) {
    var a = appSteps(id, i);
    if (!a) return none("No matching app work package at this position.");
    var c = stepCount(id, i);
    return '<p class="pg-ctx">App work package: ' + esc(a.title) + " (" + c[0] + " of " + c[1] + " ticked)</p>" + a.steps.map(function (s) {
      var on = !!S[s.key];
      return '<label class="pg-tick' + (on ? " on" : "") + '"><input type="checkbox" data-act="tick" data-id="' + esc(id) + '" data-i="' + i + '" data-key="' + esc(s.key) + '"' + (on ? " checked" : "") + "><span>" + esc(s.text) + "</span></label>";
    }).join("");
  }
  function panel(m, i, w, v) {
    var k = status4(w.status);
    return '<div class="pg-panel" id="pg-p-' + esc(m.id) + "-" + i + '"><div><h6>AI assessment</h6><p>' + stHtml(k) + "</p>" +
      (w.note ? "<p>" + esc(w.note) + "</p>" : '<p class="pg-none">No note.</p>') + "<h6>Evidence</h6>" + chips(w.evidence) + "</div>" +
      "<div><h6>My tracking</h6>" + ownBlock(m.id, i, v) + "<h6>In the app</h6>" + stepsBlock(m.id, i) + "</div></div>";
  }
  function wpRow(m, w, i, v) {
    var key = m.id + ":" + i, op = !!OPEN[key], ai = status4(w.status), own = ownSt(m.id, i), c = stepCount(m.id, i);
    var differ = v === "cmp" && own && own !== ai;
    var sts;
    if (v === "ai") sts = stHtml(ai);
    else if (v === "own") sts = '<button type="button" class="pg-st pg-pill ' + (own || "unset") + '" data-act="cycle" data-id="' + esc(m.id) + '" data-i="' + i + '" title="Click to change status" aria-label="My status of work package ' + (i + 1) + ": " + (STL[own] || "not set") + '. Click to change."><i></i>' + (STL[own] || "Not set") + "</button>";
    else sts = (differ ? '<span class="pg-diff">differs</span>' : "") + '<span><span class="pg-who">AI</span>' + stHtml(ai) + '</span><span><span class="pg-who">Mine</span>' + stHtml(own) + "</span>";
    return '<li class="pg-wp' + (op ? " open" : "") + (differ ? " diff" : "") + '"><div class="pg-wprow"><button type="button" class="pg-wpb" data-act="wp" data-id="' + esc(m.id) + '" data-i="' + i + '" aria-expanded="' + op + '" aria-controls="pg-p-' + esc(m.id) + "-" + i + '"><span class="n">' + (i + 1) + '</span><span class="t">' + esc(w.title || "(untitled)") + "</span>" +
      (v === "ai" ? "" : '<span class="m">' + c[0] + "/" + c[1] + ' steps</span>') + '<span class="car" aria-hidden="true"></span></button><div class="pg-sts">' + sts + "</div></div>" + (op ? panel(m, i, w, v) : "") + "</li>";
  }
  function copyBtn(m) {
    var n = ownKs(m).filter(function (k) { return !k; }).length;
    return '<button type="button" class="pg-btn sp" data-act="copyai" data-id="' + esc(m.id) + '"' + (n ? "" : " disabled") + ">Copy AI status as a starting point" + (n ? " (" + n + ")" : "") + "</button>";
  }
  function detailHead(m, v) {
    var ai = aiPct(m), ow = ownPct(m), ks = ownKs(m), set = ks.filter(Boolean).length, n = ks.length;
    var line = v === "ai" ? (ai === null ? "no percent" : ai + " %") : v === "own" ? (ow === null ? "n/a" : ow + " %") + " (" + set + " of " + n + " work packages set)" : "AI " + (ai === null ? "n/a" : ai + " %") + ", mine " + (ow === null ? "n/a" : ow + " %");
    var cap = v === "ai" ? "" : '<p class="pg-cap">Percent = (done + 0.5 x partial) / work packages, from ' + (v === "own" ? "your own statuses" : "each side's statuses") + ", same formula as the audit. Packages you have not set count as 0.</p>";
    return '<div class="pg-dh"><h4>' + esc(m.id) + " " + esc(m.title || "") + "</h4>" + badge("", msPhase(m) || "no phase") + "<span>" + esc(line) + "</span>" + (v === "own" ? copyBtn(m) : "") + "</div>" + cap;
  }
  function detail(P, v) {
    var m = msList(P).filter(function (x) { return x.id === SEL; })[0];
    if (!m) return "";
    var w = wps(m);
    return '<div class="pg-detail" id="pg-detail">' + detailHead(m, v) + (w.length ? '<ul class="pg-wps">' + w.map(function (x, i) { return wpRow(m, x, i, v); }).join("") + "</ul>" : none("No work packages in the audit for " + m.id + ".")) + "</div>";
  }
  function milestones(P) {
    var v = view(), l = msList(P);
    if (!l.length) return '<div class="pg-box">' + none("No milestones in the audit data.") + "</div>";
    if (!SEL || !l.some(function (m) { return m.id === SEL; })) SEL = (firstOpen(rowsFor(P, "ai")) || { id: l[0].id }).id;
    var lg = v === "cmp" ? '<span class="pg-lg"><span><i style="background:var(--acc-2)"></i>AI</span><span><i style="background:var(--acc-solid)"></i>Mine</span></span>' : "";
    var sub = v === "own" ? "set the status per work package yourself" : v === "cmp" ? "AI and your own tracking side by side" : "read-only, from the audit";
    return '<div class="pg-box"><div class="pg-boxh"><h4>Milestones and work packages</h4><span>' + sub + ". Click a work package for details.</span>" + lg + '</div><div class="pg-msl">' +
      rowsFor(P, "ai").map(function (r) { return msCard(r, v); }).join("") + "</div>" + detail(P, v) + "</div>";
  }

  /* ---------- key facts ---------- */
  function strandFacts(P, g) {
    var st = obj(obj(P.strands)[g]), out = [], n;
    n = num(st.percentEstimate); if (n !== null) out.push(n + " % (estimate)");
    var f = num(sc(P, g, "pre", "findingFiles")); if (f !== null) out.push(f + " findings");
    n = num(sc(P, g, "pre", "confirmedLive")); if (n !== null) out.push(n + " confirmed live");
    n = num(sc(P, g, "pre", "documentedAttempts")); if (n !== null) out.push(n + " documented attempt" + (n === 1 ? "" : "s"));
    n = num(sc(P, g, "pre", "validRuns")); if (n !== null) out.push(n + " valid runs");
    var pa = num(sc(P, g, "post", "patchesApplied")), mf = num(sc(P, g, "post", "mitigationFiles"));
    if (pa !== null) out.push(pa + (mf ? " of " + mf : "") + " mitigations applied");
    n = num(sc(P, g, "post", "retestsDone")); if (n !== null) out.push(n + " retests done");
    return out;
  }
  function topRisk(P) {
    var r = arr(P.risks).filter(function (x) { return x && typeof x === "object"; });
    return r.filter(function (x) { return x.top5; })[0] || r[0] || null;
  }
  function plain(v) {
    if (Array.isArray(v)) return v.map(plain).join("; ");
    if (v && typeof v === "object") return Object.keys(v).map(function (k) { return label(k) + " " + plain(v[k]); }).join(", ");
    return v === null || v === undefined ? "" : String(v);
  }
  function factsSection(P) {
    var b = [], pg = pages(P), est = obj(obj(P.writing).estimate), r = topRisk(P);
    var man = strandFacts(P, "manual"), ai = strandFacts(P, "ai");
    if (man.length) b.push(["Manual strand", man.join(", ")]);
    if (ai.length) b.push(["AI-assisted strand", ai.join(", ")]);
    if (pg.target !== null && pg.written !== null) {
      var mp = num(est.materialReadyWeightedPercent), mpg = num(est.materialReadyPages);
      b.push(["Pages", fmt(pg.written) + " of " + fmt(pg.target) + " written" + (mp !== null ? "; material readiness " + mp + " % weighted" + (mpg !== null ? " (" + fmt(mpg) + " pages)" : "") + " (estimate)" : "")]);
    }
    if (r) b.push(["Top risk", plain(r.title || r.risk || "") + (r.verdict ? " (" + plain(r.verdict) + ")" : "")]);
    if (!b.length) return "";
    return section("facts", "Key facts", b.length + " lines from the audit", '<ul class="pg-note" style="margin:0;padding-left:18px;display:grid;gap:3px">' + b.map(function (x) { return "<li><b>" + esc(x[0]) + ":</b> " + esc(x[1]) + "</li>"; }).join("") + "</ul>", false);
  }

  /* ---------- 4 strands ---------- */
  var SEV = ["critical", "high", "medium", "low"], GROUPS = ["Evidence", "Mitigation and retest", "Quality", "Severity", "Layers"];
  function groupOf(k, phase) {
    if (/^severity/i.test(k)) return "Severity";
    if (/^layers?/i.test(k)) return "Layers";
    if (/falsePositive|FpReview|confound|refuted|quality/i.test(k)) return "Quality";
    return phase === "post" ? "Mitigation and retest" : "Evidence";
  }
  function subSort(g) {
    return function (a, b) {
      if (g === "Severity") return (SEV.indexOf(a[0]) < 0 ? 9 : SEV.indexOf(a[0])) - (SEV.indexOf(b[0]) < 0 ? 9 : SEV.indexOf(b[0]));
      return String(a[0]).localeCompare(String(b[0]), undefined, { numeric: true });
    };
  }
  function collect(ph, phase) {
    var rows = {}, notes = [];
    function add(g, l, v) { (rows[g] = rows[g] || []).push([l, v]); }
    Object.keys(obj(ph)).forEach(function (k) {
      var v = ph[k], n = num(v), g = groupOf(k, phase);
      if (typeof v === "string" && n === null) { notes.push([label(k), v]); return; }
      if (n !== null && typeof v !== "object") { add(g, label(k), n); return; }
      if (Array.isArray(v)) { if (v.length) notes.push([label(k), v.map(function (x) { return typeof x === "object" ? JSON.stringify(x) : String(x); }).join(", ")]); return; }
      if (v && typeof v === "object") {
        var subs = Object.keys(v).filter(function (x) { return num(v[x]) !== null; }).map(function (x) { return [x, num(v[x])]; }).sort(subSort(g));
        subs.forEach(function (x) { add(g, g === "Severity" ? label(x[0]) : x[0], x[1]); });
      }
    });
    return { rows: rows, notes: notes };
  }
  function allZero(rows) {
    var any = false, nz = false;
    Object.keys(rows).forEach(function (g) { rows[g].forEach(function (r) { any = true; if (r[1] > 0) nz = true; }); });
    return any && !nz;
  }
  function countTable(g, list) {
    return '<h6 class="pg-grp">' + esc(g) + '</h6><table class="pg-cnt"><tbody>' + list.map(function (r) {
      return '<tr class="' + (r[1] === 0 ? "z" : "") + '"><td>' + esc(r[0]) + '</td><td class="n">' + esc(r[1]) + "</td></tr>";
    }).join("") + "</tbody></table>";
  }
  function strandCol(c, name) {
    var has = GROUPS.filter(function (g) { return c.rows[g]; });
    var body = !has.length ? '<div class="pg-notstarted">Not started: no counts in the audit</div>' : (allZero(c.rows) ? '<div class="pg-notstarted">Not started: all counts are 0</div>' : "") +
      has.map(function (g) { return countTable(g, c.rows[g]); }).join("");
    return '<div class="pg-col"><h6>' + name + "</h6>" + body + "</div>";
  }
  function noteBlock(cols) {
    var h = "";
    cols.forEach(function (c) { c[1].notes.forEach(function (n) { h += '<p class="pg-note"><b>' + esc(c[0] + ", " + n[0].toLowerCase()) + ":</b> " + esc(n[1]) + "</p>"; }); });
    return h;
  }
  function strandPanel(P, key, name) {
    var g = obj(obj(P.strands)[key]), pre = collect(g.pre, "pre"), post = collect(g.post, "post"), pe = num(g.percentEstimate);
    return '<div class="pg-strand"><h5>' + esc(name) + (pe !== null ? " " + badge("", "estimate " + pe + " %") : "") + '</h5><div class="pg-cols">' +
      strandCol(pre, "Pre") + strandCol(post, "Post") + "</div>" + noteBlock([["Pre", pre], ["Post", post]]) + "</div>";
  }
  var KEYM = /^(findingFiles|foundBy|confirmedLive|mitigationFiles|patchesApplied|retestFiles|retestsDone)$/;
  function normKey(k) { return k.replace(/(Manual|Ai)$/, ""); }
  function metricMap(P, g, ph) {
    var o = {}, c = obj(obj(obj(P.strands)[g])[ph]);
    Object.keys(c).forEach(function (k) { if (typeof c[k] !== "object" && num(c[k]) !== null && KEYM.test(normKey(k))) o[normKey(k)] = num(c[k]); });
    return o;
  }
  function metricRows(P) {
    var rows = [];
    ["pre", "post"].forEach(function (ph) {
      var m = metricMap(P, "manual", ph), a = metricMap(P, "ai", ph), ks = Object.keys(m);
      Object.keys(a).forEach(function (k) { if (ks.indexOf(k) < 0) ks.push(k); });
      ks.forEach(function (k) { rows.push({ ph: ph, label: label(k), m: m[k] === undefined ? null : m[k], a: a[k] === undefined ? null : a[k] }); });
    });
    return rows;
  }
  function barPair(y, x0, w, mx, vm, va, fmtv) {
    function one(yy, v, cls) {
      return (v ? '<rect class="' + cls + '" x="' + x0 + '" y="' + yy + '" width="' + Math.max(2, w * v / mx).toFixed(1) + '" height="9" rx="2"/>' : "") +
        '<text class="pg-val" x="' + (x0 + (v ? Math.max(2, w * v / mx) : 0) + 5).toFixed(1) + '" y="' + (yy + 8) + '">' + (v === null ? "n/a" : fmtv(v)) + "</text>";
    }
    return one(y, vm, "pg-b-man") + one(y + 12, va, "pg-b-ai");
  }
  function legendMA() { return '<div class="pg-legend"><span><i style="background:var(--acc-solid)"></i>Manual</span><span><i style="background:var(--acc-2)"></i>AI-assisted</span></div>'; }
  function metricChart(P) {
    var rows = metricRows(P);
    if (!rows.length) return none("No shared key metrics.");
    var vals = rows.reduce(function (a, r) { return a.concat([r.m || 0, r.a || 0]); }, [1]), mx = Math.max.apply(null, vals), y = 0, h = "", last = "";
    rows.forEach(function (r) {
      if (r.ph !== last) { last = r.ph; h += '<text class="pg-mute" x="0" y="' + (y + 11) + '">' + (r.ph === "pre" ? "PRE" : "POST") + "</text>"; y += 18; }
      h += '<text x="0" y="' + (y + 16) + '">' + esc(r.label) + "</text>" + barPair(y + 4, 200, 250, mx, r.m, r.a, String);
      y += 30;
    });
    return '<svg class="pg-svg" viewBox="0 0 520 ' + y + '" role="img" aria-label="Manual versus AI key metrics, one common scale">' + h + "</svg>" + legendMA() +
      '<p class="pg-note">One common scale (0 to ' + mx + '). "n/a" means the audit has no such count for that strand.</p>';
  }
  function stageChart(P) {
    var st = obj(P.strands), m = obj(obj(st.manual).stageScoresEstimate), a = obj(obj(st.ai).stageScoresEstimate), notes = obj(st.stageScoreNotes);
    var ks = Object.keys(m);
    Object.keys(a).forEach(function (k) { if (ks.indexOf(k) < 0) ks.push(k); });
    if (!ks.length) return none("No stage scores in the audit.");
    var y = 0, h = "";
    ks.forEach(function (k) {
      var vm = num(m[k]), va = num(a[k]);
      h += "<g><title>" + esc(k + (notes[k] ? ": " + notes[k] : "")) + '</title><text x="0" y="' + (y + 16) + '">' + esc(k) + "</text>" +
        barPair(y + 4, 215, 250, 1, vm, va, function (v) { return Math.round(100 * v) + " %"; }) + "</g>";
      y += 30;
    });
    return '<svg class="pg-svg" viewBox="0 0 560 ' + y + '" role="img" aria-label="Stage scores manual versus AI, 0 to 100 percent">' + h + "</svg>" + legendMA() +
      (typeof st.stageScoreFormula === "string" ? '<p class="pg-note"><b>Formula:</b> ' + esc(st.stageScoreFormula) + "</p>" : "");
  }
  function stageNotes(P) {
    var n = obj(obj(P.strands).stageScoreNotes), ks = Object.keys(n);
    if (!ks.length) return "";
    return '<details class="pg-det"><summary>Stage score notes (' + ks.length + ")</summary><table class=\"pg-tbl\"><tbody>" +
      ks.map(function (k) { return "<tr><td>" + esc(k) + "</td><td>" + esc(n[k]) + "</td></tr>"; }).join("") + "</tbody></table></details>";
  }
  function strandSub(P) {
    var p = [["Manual", "manual"], ["AI-assisted", "ai"]].map(function (x) { var n = num(obj(obj(P.strands)[x[1]]).percentEstimate); return n === null ? "" : x[0] + " " + n + " % (estimate)"; }).filter(Boolean);
    return p.length ? p.join(", ") : "counts per phase and stage scores";
  }
  function strands(P) {
    if (!Object.keys(obj(P.strands)).length) return section("strands", "Strands: manual and AI-assisted", "", none("No strand data in the audit."), false);
    return section("strands", "Strands: manual and AI-assisted", strandSub(P),
      '<div class="pg-two"><div class="pg-strand"><h5>Key metrics, manual versus AI</h5>' + metricChart(P) + '</div><div class="pg-strand"><h5>Stage scores ' + badge("", "estimate") + "</h5>" + stageChart(P) + "</div></div>" +
      '<div class="pg-two pg-gap">' + strandPanel(P, "manual", "Manual") + strandPanel(P, "ai", "AI-assisted") + "</div>" + stageNotes(P) +
      (typeof P.strands.note === "string" ? '<p class="pg-note">' + esc(P.strands.note) + "</p>" : ""), false);
  }

  /* ---------- 5 pages ---------- */
  function chTitle(c) {
    var id = String(c.id === undefined ? "" : c.id), t = String(c.title || "");
    if (!id) return t;
    if (!t) return id;
    return t.toLowerCase().indexOf(id.toLowerCase()) === 0 ? t : (/^\d/.test(id) ? id + " " : "") + t;
  }
  function chShort(c) { var id = String(c.id === undefined ? "" : c.id); return /^\d/.test(id) ? "Ch " + id : id.charAt(0).toUpperCase() + id.slice(1); }
  function chapterRow(c, maxB) {
    c = obj(c);
    var b = num(c.budgetPages), w = num(c.writtenPages), m = num(c.materialPercent);
    var scale = b && maxB ? 100 * b / maxB : 0, wp = b && w !== null ? Math.min(100, 100 * w / b) : 0, over = b !== null && w !== null && w > b;
    var title = chTitle(c);
    return '<div class="pg-ch"><span title="' + esc(title) + '">' + esc(title) + '</span><div style="width:' + scale.toFixed(1) + '%;min-width:24px"><div class="pg-cb"><div class="m" style="width:' + (m === null ? 0 : clamp(m)) + '%"></div><div class="w' + (over ? " over" : "") + '" style="width:' + wp.toFixed(1) + '%"></div></div></div><small>' +
      (w === null ? "written n/a" : fmt(w) + " written") + " / " + (b === null ? "budget n/a" : fmt(b) + " budget") + " &#183; material " + (m === null ? "n/a" : m + " %") + (over ? " (over budget)" : "") + "</small></div>";
  }
  function stackSvg(ch, total) {
    if (!total) return "";
    var W = 1000, x = 0;
    var segs = ch.map(function (c) {
      c = obj(c);
      var b = num(c.budgetPages) || 0, w = num(c.writtenPages) || 0, sw = W * b / total, ww = b ? sw * Math.min(1, w / b) : 0, s = '<g><title>' + esc((c.id || "") + " " + (c.title || "") + ": " + fmt(w) + " of " + fmt(b) + " pages") + "</title>" +
        '<rect x="' + (x + 1).toFixed(1) + '" y="0" width="' + Math.max(0, sw - 2).toFixed(1) + '" height="26" rx="3" style="fill:var(--line)"/>' +
        '<rect x="' + (x + 1).toFixed(1) + '" y="0" width="' + Math.max(0, ww - (ww > 1 ? 0 : 1)).toFixed(1) + '" height="26" rx="3" style="fill:var(--acc-solid)"/>' +
        (sw >= 34 ? '<text x="' + (x + sw / 2).toFixed(1) + '" y="41" text-anchor="middle">' + esc(chShort(c)) + '</text><text class="pg-mute" x="' + (x + sw / 2).toFixed(1) + '" y="54" text-anchor="middle">' + fmt(b) + " p</text>" : "") + "</g>";
      x += sw; return s;
    }).join("");
    return '<svg class="pg-svg" viewBox="0 0 ' + W + ' 58" role="img" aria-label="Page budget per chapter, written share filled">' + segs + "</svg>" +
      '<p class="pg-note">Segment width is the chapter budget in pages (p = pages); the filled part is pages written.</p>';
  }
  function estimateBox(w) {
    var est = obj(w.estimate), keys = Object.keys(est);
    var formula = typeof est.formula === "string" ? est.formula : "";
    var rest = keys.filter(function (k) { return k !== "formula"; });
    return '<div class="pg-est">' + badge("", "estimate") + " " + (formula ? "<code>" + esc(formula) + "</code>" : '<span class="pg-none">no formula in the audit</span>') +
      (w.assumption ? "<p>" + esc(w.assumption) + "</p>" : "") +
      (rest.length ? "<dl>" + rest.map(function (k) { return "<dt>" + esc(label(k)) + "</dt><dd>" + esc(plain(est[k])) + "</dd>"; }).join("") + "</dl>" : "") + "</div>";
  }
  function pagesSection(P) {
    var w = obj(P.writing), pg = pages(P), tgt = pg.target === null ? "?" : fmt(pg.target);
    if (!pg.chapters.length) return section("pages", "Pages", "no chapter data", none("No chapter data in the audit.") + estimateBox(w), false);
    var maxB = Math.max.apply(null, pg.chapters.map(function (c) { return num(obj(c).budgetPages) || 0; }).concat([1]));
    return section("pages", "Pages", (pg.written === null ? "n/a" : fmt(pg.written)) + " of " + tgt + " written, budget " + fmt(pg.budget) + " over " + pg.chapters.length + " chapters",
      stackSvg(pg.chapters, pg.budget) + pg.chapters.map(function (c) { return chapterRow(c, maxB); }).join("") +
      '<div class="pg-legend"><span><i style="background:var(--line)"></i>budget (bar length)</span><span><i style="background:var(--acc-soft);border-right:2px solid var(--acc-2)"></i>material readiness</span><span><i style="background:var(--acc-solid)"></i>pages written</span><span><i style="background:var(--err)"></i>over budget</span></div>' + estimateBox(w), false);
  }

  /* ---------- 6 figures and statistics ---------- */
  function figuresSection(P) {
    var f = obj(P.figures), ex = arr(f.existing), nd = arr(f.needed);
    var t1 = ex.length ? '<table class="pg-tbl"><thead><tr><th>Figure</th><th>Path</th><th>Chapter</th></tr></thead><tbody>' + ex.map(function (x) { x = obj(x); return "<tr><td>" + esc(x.title) + "</td><td>" + path(x.path) + "</td><td>" + esc(x.chapter) + "</td></tr>"; }).join("") + "</tbody></table>" : none("No existing figures in the audit.");
    var t2 = nd.length ? '<table class="pg-tbl"><thead><tr><th>Figure</th><th>Chapter</th><th>Status</th></tr></thead><tbody>' + nd.map(function (x) { x = obj(x); return "<tr><td>" + esc(x.title) + "</td><td>" + esc(x.chapter) + "</td><td>" + (x.status ? esc(x.status) : '<span class="pg-none">no status</span>') + "</td></tr>"; }).join("") + "</tbody></table>" : none("No needed figures in the audit.");
    return section("figures", "Figures", ex.length + " existing, " + nd.length + " needed", '<div class="pg-two"><div><h5 class="pg-sub">Existing</h5>' + t1 + "</div><div><h5 class=\"pg-sub\">Needed</h5>" + t2 + "</div></div>", false);
  }
  function statsSection(P) {
    var s = arr(P.stats).filter(function (x) { return x && typeof x === "object"; });
    var body = s.length ? '<table class="pg-tbl"><colgroup><col style="width:44%"><col style="width:22%"><col></colgroup><thead><tr><th>Statistic</th><th>Value</th><th>Source</th></tr></thead><tbody>' + s.map(function (x) { return "<tr><td>" + esc(x.label) + '</td><td><b>' + esc(x.value) + "</b></td><td>" + (x.source ? path(x.source) : '<span class="pg-none">no source</span>') + "</td></tr>"; }).join("") + "</tbody></table>" : none("No statistics in the audit.");
    return section("stats", "Statistics", s.length + " numbers, each with its source", body, false);
  }

  /* ---------- 7 risks ---------- */
  var RK = ["id", "title", "risk", "label", "name", "severity", "level", "impact", "text", "note", "description", "mitigation", "verdict", "detail", "evidence", "top5"];
  function riskItem(r) {
    if (typeof r === "string") return "<li>" + esc(r) + "</li>";
    r = obj(r);
    var title = r.title || r.risk || r.label || r.name || "", sev = r.severity || r.level || r.impact || "";
    var body = r.text || r.note || r.description || r.mitigation || "", det = r.detail ? String(r.detail) : "", ev = arr(r.evidence);
    var kind = /high|crit|severe/i.test(sev) ? "err" : "";
    var extra = Object.keys(r).filter(function (k) { return RK.indexOf(k) < 0; });
    return "<li><b>" + (r.id !== undefined ? esc(r.id) + ". " : "") + esc(title || "(untitled risk)") + "</b>" + (r.top5 ? badge("", "TOP 5") : "") + (sev ? badge(kind, sev) : "") +
      (r.verdict ? "<small>" + esc(r.verdict) + "</small>" : "") + (body ? "<small>" + esc(body) + "</small>" : "") +
      (det || ev.length ? '<details class="pg-det"><summary>Detail and evidence</summary>' + (det ? '<p class="pg-note">' + esc(det) + "</p>" : "") + paths(ev) + "</details>" : "") +
      (extra.length ? "<small>" + extra.map(function (k) { return esc(label(k)) + ": " + esc(r[k]); }).join(" | ") + "</small>" : "") + "</li>";
  }
  function risksSection(P) {
    var r = arr(P.risks), t = topRisk(P);
    return section("risks", "Risks", r.length + " listed" + (t ? ", top: " + plain(t.title || t.risk || "") : ""), r.length ? '<ul class="pg-risks">' + r.map(riskItem).join("") + "</ul>" : none("No risks in the audit."), false);
  }

  /* ---------- 8 ticks versus audit ---------- */
  function hasEvidence(m) { return wps(m).some(function (w) { return arr(w.evidence).length; }) || (msPercent(m) || 0) > 0; }
  function ticksSection(P) {
    var l = msList(P), rows = l.map(function (m) {
      var t = ticks([m.id]), p = msPercent(m);
      return { m: m, t: t, p: p, bad: t[0] === 0 && hasEvidence(m) };
    });
    var all = ticks(allTickIds()), bad = rows.filter(function (r) { return r.bad; });
    var hint = bad.length ? '<p class="pg-hint">' + (all[0] === 0 ? "No single step is ticked in the app, " : "") + "but the audit found evidence for " + esc(bad.map(function (r) { return r.m.id; }).join(", ")) + ". Nothing is ticked for you; tick the steps in a work package here or in the Milestones tab after checking the evidence.</p>" : "";
    var body = rows.length ? '<table class="pg-tbl"><thead><tr><th>Milestone</th><th class="num">App ticks</th><th class="num">Audit percent</th><th>Check</th></tr></thead><tbody>' + rows.map(function (r) {
      return "<tr><td>" + esc(r.m.id) + " " + esc(r.m.title || "") + '</td><td class="num">' + r.t[0] + " / " + r.t[1] + " (" + pct(r.t[0], r.t[1]) + ' %)</td><td class="num">' + (r.p === null ? "n/a" : r.p + " %") + "</td><td>" + badge("", r.bad ? "ticks not maintained" : "no mismatch") + "</td></tr>";
    }).join("") + "</tbody></table>" : none("No milestones to compare.");
    return section("ticks", "App ticks versus audit", bad.length ? "ticks not maintained for " + bad.map(function (r) { return r.m.id; }).join(", ") : "no mismatch", hint + body, false);
  }

  /* ---------- events ---------- */
  function cycleNext(cur) { var i = ST.indexOf(cur); return ST[(i + 1) % ST.length]; }
  function copyAi(P, id) {
    var m = msList(P).filter(function (x) { return x.id === id; })[0];
    if (!m) return;
    var ai = aiKs(m), todo = [];
    ownKs(m).forEach(function (k, i) { if (!k) todo.push(i); });
    if (!todo.length) return;
    if (!window.confirm("Copy the AI status into " + todo.length + " work package" + (todo.length === 1 ? "" : "s") + " of " + id + " that you have not set yet? Packages you already set stay as they are.")) return;
    todo.forEach(function (i) { setOwn(id, i, { status: ai[i] }); });
    sv(); render();
  }
  function onClick(ev, P) {
    var t = ev.target.closest ? ev.target.closest("button[data-act]") : null;
    if (!t) return;
    var d = t.dataset, i = Number(d.i);
    if (d.act === "view") { S.pg_view = d.v; sv(); render(); }
    else if (d.act === "ms") { SEL = d.id; render(); }
    else if (d.act === "wp") { OPEN[d.id + ":" + i] = !OPEN[d.id + ":" + i]; render(); }
    else if (d.act === "cycle") { setOwn(d.id, i, { status: cycleNext(ownSt(d.id, i)) }); sv(); render(); }
    else if (d.act === "set") { setOwn(d.id, i, { status: d.s }); sv(); render(); }
    else if (d.act === "copyai") copyAi(P, d.id);
  }
  function onChange(ev) {
    var t = ev.target, d = t.dataset || {}, i = Number(d.i);
    if (d.act === "tick") { tickStep(d.key, d.id, i, t.checked); render(); }
    else if (d.act === "note") { setOwn(d.id, i, { note: t.value.trim() }); sv(); }
    else if (d.act === "date") { setOwn(d.id, i, { date: t.value }); sv(); }
  }
  function focusSel(el) {
    if (!el || !el.dataset || !el.dataset.act) return "";
    return "[data-act=\"" + el.dataset.act + "\"]" + ["id", "i", "s", "key", "v"].map(function (k) { return el.dataset[k] === undefined ? "" : "[data-" + k + "=\"" + String(el.dataset[k]).replace(/"/g, "") + "\"]"; }).join("");
  }
  function bind(root, P) {
    root.onclick = function (ev) { onClick(ev, P); };
    root.onchange = onChange;
    Array.prototype.forEach.call(root.querySelectorAll("details[data-sec]"), function (d) { d.ontoggle = function () { SECS[d.getAttribute("data-sec")] = d.open; }; });
  }

  /* ---------- render ---------- */
  function render() {
    var root = document.getElementById("v30");
    if (!root) return;
    if (!document.getElementById("pg-css")) {
      var s = document.createElement("style"); s.id = "pg-css"; s.textContent = CSS; document.head.appendChild(s);
    }
    var P = window.PROGRESS;
    if (!P || typeof P !== "object") {
      root.innerHTML = '<div class="pg-wrap"><div class="pg-box"><h4>Progress</h4>' + none("window.PROGRESS is missing. The audit data file 05_milestones/data/progress.js was not found or did not load.") + "</div></div>";
      return;
    }
    var fs = root.contains(document.activeElement) ? focusSel(document.activeElement) : "";
    root.innerHTML = '<div class="pg-wrap">' + topBar(P) + header(P) + kpis(P) + milestones(P) + factsSection(P) + strands(P) + pagesSection(P) + figuresSection(P) + statsSection(P) + risksSection(P) + ticksSection(P) + "</div>";
    bind(root, P);
    var f = fs ? root.querySelector(fs) : null;
    if (f && f.focus) f.focus({ preventScroll: true });
  }

  window.EXT.push({ view: "v30", label: "Progress", fn: render, desc: "Where the thesis stands: AI assessment, my tracking, milestones, strands, pages, figures.", group: "Planning", after: "Journey" });
})();
