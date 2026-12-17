/* Start page (landing page / project cockpit): replaces the tab "Start".
   Above the fold: short title, one-line research question, where we are (phase track + big numbers), milestone track.
   Everything else is a compact card (one line of text per row) that expands on click (progressive disclosure).
   Data: thesis state S, MS and stat() of the main script, window.PROGRESS (data/progress.js, written by an LLM audit
   agent, unverified by the author) and window.JOURNEY. Nothing is invented: every number comes from those sources;
   estimates are labelled. Every access to PROGRESS and JOURNEY is guarded; one broken section never blanks the page.
   Prefix: hm. UI-only state (expanded cards) lives in module variables, saved state in S through sv(). */
(function () {
  "use strict";
  window.EXT = window.EXT || [];

  var PHASES = ["D1", "D2", "D3", "D4"];
  var ST_LABEL = { done: "done", partial: "partial", open: "open", ns: "not started" };
  var EXPANDED = {}; // card id -> true while expanded (survives re-render)

  var CSS = [
    ".main:has(#v0:not(.hide)) #tdesc{display:none}",
    ".main:has(#v0:not(.hide)) .pgt{display:none}",
    ".main:has(#v0:not(.hide)) .pg-head{margin-bottom:10px}",
    ".hm-wrap{container-type:inline-size;font-size:13px;color:var(--ink);line-height:1.45}",
    ".hm-root{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:14px;align-items:stretch}",
    ".hm-root h3{margin:0;font:650 13px/1.3 var(--font-sans);color:var(--ink);letter-spacing:.01em}",
    ".hm-card{grid-column:span 12;background:var(--surface);border:1px solid var(--line);border-radius:var(--rad-lg);padding:14px 18px;min-width:0;display:flex;flex-direction:column}",
    ".hm-card.s4{grid-column:span 4}",
    ".hm-ch{display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 10px;margin:0 0 10px}",
    ".hm-sub{color:var(--mute);font-size:12px}",
    ".hm-1{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}",
    ".hm-card.open .hm-1.hm-wrapopen,.hm-head.open .hm-1{white-space:normal}",
    ".hm-root .hm-ext{display:none}",
    ".hm-root .hm-card.open .hm-ext{display:block}",
    ".hm-root .hm-card.open li.hm-ext{display:flex}",
    ".hm-link{display:inline-flex;align-items:center;gap:4px;border:0;background:transparent;color:var(--acc);font:500 12px/1.3 var(--font-sans);cursor:pointer;padding:2px 0}",
    ".hm-link:hover{text-decoration:underline}",
    ".hm-ch .hm-link{margin-left:auto}",
    ".hm-btn{border:1px solid var(--line-strong);background:var(--surface-alt);color:var(--ink-2);border-radius:var(--rad-sm);padding:4px 12px;font:500 12px/1.4 var(--font-sans);cursor:pointer}",
    ".hm-btn:hover{background:var(--surface-hover);color:var(--ink)}",
    ".hm-btn.go{background:var(--acc-solid);border-color:var(--acc-solid);color:var(--acc-solid-ink)}",
    ".hm-btn.go:hover{filter:brightness(1.1)}",
    ".hm-btn.danger{color:var(--err);border-color:var(--err)}",
    ".hm-badge{display:inline-block;font:500 11px/1.6 var(--font-sans);padding:1px 8px;border-radius:999px;border:0;color:var(--ink-2);background:var(--surface-alt);white-space:nowrap}",
    ".hm-badge.ok{color:var(--ok);background:var(--ok-bg)}",
    ".hm-badge.warn{color:var(--mute);background:transparent;border:1px solid var(--line-strong)}",
    ".hm-badge.err{color:var(--err);background:var(--err-bg)}",
    ".hm-kick{font:600 11px/1 var(--font-sans);letter-spacing:.06em;color:var(--mute);text-transform:uppercase}",
    ".hm-bar{height:5px;background:var(--line);border-radius:3px;overflow:hidden}",
    ".hm-bar>u{display:block;height:100%;background:var(--c,var(--acc));text-decoration:none}",
    ".hm-foot-row{margin-top:auto;padding-top:10px;display:flex;align-items:center;gap:10px}",
    ".hm-foot-row .hm-right{margin-left:auto;display:flex;gap:10px;align-items:center}",
    ".hm-exp{border:0;background:transparent;color:var(--ink-2);font:500 12px/1.3 var(--font-sans);cursor:pointer;padding:2px 0;display:inline-flex;align-items:center;gap:5px}",
    ".hm-exp:hover{color:var(--acc)}",
    ".hm-exp i{display:inline-block;width:6px;height:6px;border-right:1.6px solid currentColor;border-bottom:1.6px solid currentColor;transform:rotate(45deg) translate(-1px,-1px);transition:transform .15s}",
    ".hm-card.open .hm-exp i{transform:rotate(-135deg) translate(-1px,-1px)}",
    /* hero */
    ".hm-head{padding:28px 32px 22px;border:1px solid var(--line);border-radius:var(--rad-lg);background:var(--surface)}",
    ".hm-entry{display:grid;grid-template-columns:minmax(300px,0.9fr) minmax(0,1.4fr);gap:32px;align-items:center;padding:28px 32px;border:1px solid var(--line);border-radius:var(--rad-lg);background:var(--surface)}",
    ".hm-entry-big{font:700 56px/1 var(--font-sans);letter-spacing:-.035em;color:var(--ink);margin:10px 0 8px;font-variant-numeric:tabular-nums}",
    ".hm-entry-big small{display:block;font:500 15px/1.4 var(--font-sans);letter-spacing:0;color:var(--mute);margin-top:8px}",
    ".hm-entry-lead{font-size:16px;line-height:1.55;color:var(--ink-2);margin:0 0 14px;max-width:46ch}",
    ".hm-entry-meta{display:flex;flex-wrap:wrap;align-items:center;gap:10px}",
    ".hm-entry-chart{width:100%;height:auto;display:block}",
    "@container (max-width:880px){.hm-entry{grid-template-columns:1fr}.hm-entry-big{font-size:48px}}",
    ".hm-kickrow{display:flex;align-items:center;gap:10px}",
    ".hm-rqde{margin:-8px 0 16px;max-width:80ch;font-size:15px;line-height:1.55;color:var(--mute)}",
    ".hm-lang{display:inline-block;font:600 10px/1.6 var(--font-sans);letter-spacing:.06em;color:var(--mute);border:1px solid var(--line-strong);border-radius:4px;padding:0 5px;margin-right:8px;vertical-align:1px}",
    ".hm-pintro{margin:0 0 26px;color:var(--mute);font-size:13px}",
    ".hm-pdesc{display:block;color:var(--ink-2)!important;font-size:12.5px!important;margin:2px 0 1px}",
    ".hm-ph:not(.cur) .hm-dot{border-color:var(--line-strong)!important;color:var(--mute)!important}",
    ".hm-bar>u{background:var(--acc)!important}",
    ".hm-kickrow .hm-btn{margin-left:auto}",
    ".hm-title{font:700 28px/1.2 var(--font-sans)!important;letter-spacing:-.02em;margin:10px 0 2px!important;color:var(--ink)}",
    ".hm-tsub{margin:0;color:var(--mute);font-size:13.5px;flex:1}",
    ".hm-title.hm-rqtitle{font:500 23px/1.5 var(--font-sans)!important;letter-spacing:-.015em;max-width:68ch;margin:14px 0 18px!important;text-wrap:balance}",
    ".hm-rqrow{display:flex;align-items:baseline;gap:12px}",
    ".hm-rqrow .hm-rq{flex:1;margin:0;font-size:15px;color:var(--ink-2)}",
    ".hm-rqs{list-style:none;margin:12px 0 0;padding:0;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}",
    ".hm-root .hm-head.open .hm-rqs{display:grid}",
    ".hm-rqs li{display:grid;grid-template-columns:34px 1fr;gap:6px;background:var(--surface);border:1px solid var(--line);border-radius:var(--rad);padding:8px 10px;font-size:12.5px;line-height:1.45;color:var(--ink-2)}",
    ".hm-rqs b{font:600 11px/1.7 var(--font-mono);color:var(--acc)}",
    ".hm-form{display:grid;gap:8px;border-top:1px solid var(--line);margin-top:12px;padding-top:12px}",
    ".hm-form label{display:grid;gap:3px;font-size:12px;color:var(--mute)}",
    ".hm-form textarea,.hm-add input[type=text]{font:13px/1.4 var(--font-sans);color:var(--ink);background:var(--bg);border:1px solid var(--line-strong);border-radius:var(--rad-sm);padding:6px 8px;width:100%;box-sizing:border-box}",
    ".hm-form .hm-chk{display:flex;align-items:center;gap:6px;color:var(--ink-2)}",
    ".hm-form .hm-acts{display:flex;gap:8px}",
    /* where we are */
    ".hm-where{padding:18px 24px 14px}",
    ".hm-where .hm-ch{margin-bottom:6px}",
    ".hm-where h3{font-size:15px}",
    ".hm-p4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));margin:30px 0 20px}",
    ".hm-ph{position:relative;text-align:center;padding:0 8px;min-width:0}",
    ".hm-ph::before,.hm-ph::after{content:'';position:absolute;top:15px;height:3px;background:var(--line-strong);width:50%}",
    ".hm-ph::before{left:0}.hm-ph::after{right:0}",
    ".hm-ph:first-child::before,.hm-ph:last-child::after{display:none}",
    ".hm-ph.in::before{background:var(--acc-solid)}.hm-ph.out::after{background:var(--acc-solid)}",
    ".hm-dot{position:relative;z-index:1;width:34px;height:34px;border-radius:50%;margin:0 auto;display:flex;align-items:center;justify-content:center;font:700 12px var(--font-mono);background:var(--surface);border:3px solid var(--c);color:var(--ink-2)}",
    ".hm-ph.cur .hm-dot{background:var(--c);color:#fff;box-shadow:0 0 0 5px var(--acc-soft)}",
    ".hm-here{position:absolute;top:-24px;left:50%;transform:translateX(-50%);font:700 10px/1 var(--font-sans);letter-spacing:.08em;color:var(--acc);white-space:nowrap}",
    ".hm-pn{font:650 16px/1.3 var(--font-sans);margin-top:10px}",
    ".hm-ph small{display:block;color:var(--mute);font-size:11.5px}",
    ".hm-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:0;border-top:1px solid var(--line);margin-top:6px}",
    ".hm-kpi{background:transparent;border:0;border-right:1px solid var(--line);border-radius:0;padding:18px 24px 6px;min-width:0;display:grid;gap:8px;align-content:start}",
    ".hm-kpi:first-child{padding-left:4px}.hm-kpi:last-child{border-right:0}",
    ".hm-lbl{min-height:20px;font:600 10.5px/1.2 var(--font-sans);letter-spacing:.07em;text-transform:uppercase;color:var(--mute);display:flex;gap:7px;align-items:center;flex-wrap:wrap}",
    ".hm-num{font:700 48px/1 var(--font-sans);letter-spacing:-.03em;color:var(--ink);font-variant-numeric:tabular-nums}",
    ".hm-num small{font:500 17px var(--font-sans);color:var(--mute);letter-spacing:0}",
    ".hm-kpi .hm-sub{font-size:11.5px}",
    ".hm-wnote{margin-top:12px;display:flex;align-items:center;gap:10px;flex-wrap:wrap}",
    ".hm-wnote .hm-exp{margin-left:auto}",
    ".hm-wdet{margin:10px 0 0;font-size:12px;color:var(--mute);max-width:90ch}",
    /* milestone track */
    ".hm-msrow{display:grid;grid-template-columns:repeat(9,minmax(0,1fr));gap:8px}",
    ".hm-ms{all:unset;box-sizing:border-box;cursor:pointer;display:grid;gap:4px;align-content:start;border:1px solid var(--line);background:var(--surface-alt);border-radius:var(--rad);padding:9px 11px 10px;border-top:1px solid var(--line);min-width:0}",
    ".hm-ms:hover{background:var(--surface-hover);border-color:var(--line-strong);}",
    ".hm-ms:focus-visible{outline:2px solid var(--focus,var(--acc));outline-offset:1px}",
    ".hm-ms.later{border-style:dashed;border-top-style:solid}",
    ".hm-msh{display:flex;justify-content:space-between;align-items:baseline}",
    ".hm-msh b{font:700 13px var(--font-sans)}",
    ".hm-msh em{font:600 10px var(--font-sans);color:var(--mute);font-style:normal}",
    ".hm-mst{font-size:11.5px;color:var(--ink-2)}",
    ".hm-mp strong{font:700 20px/1.1 var(--font-sans);letter-spacing:-.02em;font-variant-numeric:tabular-nums}",
    ".hm-mt{font-size:11px;color:var(--mute)}",
    /* lists */
    ".hm-list{list-style:none;margin:0;padding:0;display:grid;gap:0}",
    ".hm-list li{display:flex;gap:9px;align-items:flex-start;padding:6px 0;border-top:1px solid var(--line);min-width:0}",
    ".hm-list li:first-child{border-top:0}",
    ".hm-list li>span,.hm-list li>label{min-width:0;flex:1}",
    ".hm-list li>.hm-tag,.hm-list li>.hm-n,.hm-list li>.hm-date{flex:none}",
    ".hm-list input[type=checkbox]{margin:2px 0 0;flex:none}",
    ".hm-list small{display:block;color:var(--mute);font-size:11.5px}",
    ".hm-dl{display:flex;gap:9px;align-items:flex-start;cursor:pointer;min-width:0}",
    ".hm-dl .hm-1{flex:1}",
    ".hm-tag{font:600 10px/1.6 var(--font-sans);color:var(--mute);border:1px solid var(--line);border-radius:var(--rad-sm);padding:0 5px;background:var(--surface-alt);min-width:56px;text-align:center}",
    ".hm-add{display:flex;gap:6px;margin:0 0 6px}",
    ".hm-add input[type=text]{flex:1;min-width:0;padding:5px 8px}",
    ".hm-empty{color:var(--mute);font-size:12.5px;padding:6px 0;margin:0}",
    /* next up */
    ".hm-nm{font-size:16px;font-weight:650;line-height:1.3;margin-bottom:4px}",
    ".hm-nm b{font-family:var(--font-mono);color:var(--acc);margin-right:6px}",
    ".hm-facts{display:flex;flex-wrap:wrap;gap:2px 14px;font-size:12px;color:var(--mute);margin-bottom:8px}",
    ".hm-facts b{color:var(--ink)}",
    ".hm-dots{display:flex;gap:3px;margin:2px 0 4px}",
    ".hm-dots i{flex:1;height:8px;border-radius:2px;background:var(--line-strong)}",
    ".hm-dots i.done{background:var(--ok)}.hm-dots i.partial{background:var(--acc)}.hm-dots i.open{background:var(--line-strong)}",
    ".hm-dots i.ns{background:transparent;box-shadow:inset 0 0 0 1px var(--line-strong)}",
    ".hm-dots i.cur{outline:2px solid var(--acc);outline-offset:1px}",
    ".hm-wp{display:flex;gap:8px;align-items:center;margin-top:6px}",
    ".hm-wp b{font-size:13px;min-width:0;flex:1}",
    ".hm-wpx{margin:8px 0 0;font-size:12px;color:var(--ink-2)}",
    ".hm-wpx small{display:block;color:var(--mute);font-size:11.5px;margin-top:3px}",
    /* stat */
    ".hm-spark{width:100%;height:auto;display:block;margin:0 0 6px}",
    ".hm-statx{font-size:12px;color:var(--ink-2);margin-top:4px}",
    ".hm-statx small{display:block;color:var(--mute);font-size:11.5px;margin-top:4px;line-height:1.4}",
    /* risks, activity */
    ".hm-n{width:20px;height:20px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;background:var(--err-bg);color:var(--err);font:600 11px var(--font-mono)}",
    ".hm-date{width:76px;font:11.5px/1.5 var(--font-mono);color:var(--mute)}",
    ".hm-list b{font-weight:600}",
    /* footer */
    ".hm-foot{padding:0;background:transparent;border:0;display:grid;grid-template-columns:1fr 1fr;gap:14px;align-items:start}",
    ".hm-foot details{background:var(--surface);border:1px solid var(--line);border-radius:var(--rad);padding:0}",
    ".hm-foot summary{cursor:pointer;padding:9px 16px;font-weight:600;font-size:13px;display:flex;gap:10px;align-items:baseline}",
    ".hm-foot summary small{font-weight:400;color:var(--mute);font-size:12px}",
    ".hm-foot .hm-fb{padding:2px 16px 14px;display:grid;gap:8px;font-size:12.5px;color:var(--ink-2)}",
    ".hm-foot .hm-fb p{margin:0}",
    ".hm-foot .hm-fb.cols{grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}",
    ".hm-foot .hm-fb b{display:block;color:var(--ink);margin-bottom:2px}",
    /* container breakpoints */
    "@container (max-width:1120px){.hm-card.s4{grid-column:span 6}.hm-msrow{gap:6px}.hm-ms{padding:7px 7px 8px}.hm-num{font-size:34px}}",
    "@container (max-width:880px){.hm-msrow{grid-template-columns:repeat(5,minmax(0,1fr))}.hm-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}.hm-head.open .hm-rqs{grid-template-columns:1fr}}",
    "@container (max-width:700px){.hm-card.s4{grid-column:span 12}.hm-msrow{grid-template-columns:repeat(3,minmax(0,1fr))}.hm-foot{grid-template-columns:1fr}.hm-foot .hm-fb.cols{grid-template-columns:1fr}.hm-title{font-size:22px!important}.hm-pn{font-size:13px}}"
  ].join("\n");

  /* ---------- small helpers ---------- */
  function esc(s) { return String(s === undefined || s === null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function obj(x) { return x && typeof x === "object" && !Array.isArray(x) ? x : {}; }
  function arr(x) { return Array.isArray(x) ? x : []; }
  function num(x) { return typeof x === "number" && isFinite(x) ? x : null; }
  function clamp(n) { return Math.max(0, Math.min(100, n)); }
  function el(id) { return document.getElementById(id); }
  function fmtN(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  function arrow() { return typeof ARR === "string" ? ARR : ""; }
  function bar(p, color) { return '<div class="hm-bar"><u style="width:' + clamp(p) + "%" + (color ? ";--c:" + color : "") + '"></u></div>'; }
  function badge(kind, text, title) { return '<span class="hm-badge ' + kind + '"' + (title ? ' title="' + esc(title) + '"' : "") + ">" + esc(text) + "</span>"; }
  function head(title, sub, link) { return '<header class="hm-ch"><h3>' + esc(title) + "</h3>" + (sub ? '<span class="hm-sub">' + esc(sub) + "</span>" : "") + (link || "") + "</header>"; }
  function tabIndex(by, v) { return TABS.findIndex(function (t) { return t[by] === v; }); }
  function link(label, attr, v) { return '<button type="button" class="hm-link" ' + attr + '="' + esc(v) + '">' + esc(label) + " " + arrow() + "</button>"; }
  function tabLink(label, tab) { return tabIndex(1, tab) >= 0 ? link(label, "data-hm-tab", tab) : ""; }
  function goLink(label, id) { return tabIndex(0, id) >= 0 ? link(label, "data-hm-go", id) : ""; }
  function one(text, extra) { return '<span class="hm-1' + (extra ? " " + extra : "") + '" title="' + esc(text) + '">' + esc(text) + "</span>"; }
  function expBtn(id, open) { return '<button type="button" class="hm-exp" data-hm-exp="' + id + '" aria-expanded="' + open + '"><span>' + (open ? "Less" : "Details") + "</span><i></i></button>"; }

  /* A compact card: the body is always visible, parts with class hm-ext only after the Details toggle. */
  function card(id, cls, inner, opts) {
    opts = opts || {};
    var open = !!EXPANDED[id], right = opts.right || "", hasExp = opts.expand !== false;
    var foot = hasExp || right ? '<div class="hm-foot-row">' + (hasExp ? expBtn(id, open) : "") + (right ? '<span class="hm-right">' + right + "</span>" : "") + "</div>" : "";
    return '<section class="hm-card ' + cls + (open ? " open" : "") + '" data-card="' + id + '">' + inner + foot + "</section>";
  }

  /* ---------- data access (all guarded) ---------- */
  function progress() { var P = window.PROGRESS; return P && typeof P === "object" ? P : null; }
  function auditMs(id) { var P = progress(); return P ? arr(P.milestones).filter(function (m) { return obj(m).id === id; })[0] || null : null; }
  function msPhase(m) { var f = /D[1-4]/i.exec(String(obj(m).phase || "")); return f ? f[0].toUpperCase() : ""; }
  function msPct(m) { var n = num(obj(m).percent); return n === null ? null : clamp(n); }
  function phaseName(k) { return typeof PH !== "undefined" && PH[k] ? PH[k][0] : k; }
  function phaseVar(k) { return "var(--ph-" + String(k).toLowerCase() + ")"; }
  function wpStatus(s) { var r = String(s || "").toLowerCase(); return r === "done" ? "done" : r === "partial" ? "partial" : r === "not started" || r === "notstarted" ? "ns" : "open"; }
  function ticks(ids) { try { return stat(ids); } catch (x) { return [0, 0]; } }
  function milestoneTitle(m) { var a = auditMs(m[0]); return a && a.title ? a.title : m[1]; }
  var TH_RQ_DE_DRAFT = "Inwieweit k\u00f6nnen ein schichtbasiertes Bedrohungsmodell sowie KI-gest\u00fctzte und manuelle Penetrationstests Schwachstellen eines On-Premise-Systems f\u00fcr Retrieval-Augmented Generation (RAG) (optional mit Anbindung \u00fcber das Model Context Protocol, MCP) identifizieren, best\u00e4tigen und beheben, und wie unterscheiden sich beide Testans\u00e4tze in Abdeckung, Aufwand und Qualit\u00e4t der Befunde?";
  function thesis() { return { rqde: S.th_rq_de || TH_RQ_DE_DRAFT, title: S.th_title || TH_TITLE, rq: S.th_rq || TH_RQ_DRAFT, sub: S.th_sub || TH_SUB_DRAFT, draft: !S.th_rq_final }; }

  /* ---------- 1 hero ---------- */
  function rqItems(sub) {
    return sub.split("\n").filter(Boolean).map(function (l) {
      var m = l.match(/^(RQ\d+)\s*:\s*(.*)$/);
      return m ? "<li><b>" + esc(m[1]) + "</b><span>" + esc(m[2]) + "</span></li>" : "<li><b></b><span>" + esc(l) + "</span></li>";
    }).join("");
  }
  function formHtml(t) {
    return '<div class="hm-form hide"><label>Title<textarea data-f="title" rows="2">' + esc(t.title) + "</textarea></label>" +
      '<label>Research question (English)<textarea data-f="rq" rows="4">' + esc(t.rq) + "</textarea></label>" + '<label>Forschungsfrage (Deutsch)<textarea data-f="rqde" rows="4">' + esc(t.rqde) + "</textarea></label>" +
      '<label>Sub-questions (one per line, "RQ1: ...")<textarea data-f="sub" rows="4">' + esc(t.sub) + "</textarea></label>" +
      '<label class="hm-chk"><input type="checkbox" data-f="fin" ' + (t.draft ? "" : "checked") + "> Mark research question as final</label>" +
      '<div class="hm-acts"><button type="button" class="hm-btn go" data-hm-save>Save</button><button type="button" class="hm-btn" data-hm-cancel>Cancel</button><button type="button" class="hm-btn" data-hm-reset>Reset to draft</button></div></div>';
  }
  function splitTitle(title) { var i = title.indexOf(": "); return i > 0 ? [title.slice(0, i), title.slice(i + 2)] : [title, ""]; }
  function secHead() {
    var t = thesis(), open = !!EXPANDED.rq;
    return '<section class="hm-card hm-head' + (open ? " open" : "") + '" data-card="rq"><div class="hm-kickrow"><span class="hm-kick">Research question</span>' +
      (t.draft ? badge("warn", "Draft, not final", "The research question is a draft. Mark it as final under Edit.") : badge("ok", "Final")) + '<button type="button" class="hm-btn" data-hm-edit>Edit</button></div>' +
      '<h3 class="hm-title hm-rqtitle" lang="en">' + esc(t.rq) + "</h3>" + '<p class="hm-rqde" lang="de"><span class="hm-lang">DE</span>' + esc(t.rqde) + "</p>" +
      '<div class="hm-rqrow"><p class="hm-tsub"><span class="hm-kick">Thesis </span>' + esc(t.title) + "</p>" +
      '<button type="button" class="hm-exp" data-hm-rqmore aria-expanded="' + open + '"><span>' + (open ? "Hide sub-questions" : "Sub-questions") + "</span><i></i></button></div>" +
      '<ol class="hm-rqs hm-ext">' + rqItems(t.sub) + "</ol>" + formHtml(t) + "</section>";
  }


  /* ---------- 2 where we are ---------- */
  function msList(P) { return arr(P.milestones).filter(function (m) { return m && typeof m === "object"; }); }
  function phaseStats(list) {
    return PHASES.map(function (k) {
      var ms = list.filter(function (m) { return msPhase(m) === k; });
      var ps = ms.map(msPct).filter(function (n) { return n !== null; });
      return { k: k, ids: ms.map(function (m) { return m.id; }), pct: ps.length ? Math.round(ps.reduce(function (a, b) { return a + b; }, 0) / ps.length) : null };
    });
  }
  function currentPhase(list) {
    var f = list.filter(function (m) { return m.id !== "MV" && (msPct(m) === null || msPct(m) < 100); })[0];
    return f ? msPhase(f) : "";
  }
  var PHASE_PLAIN = { D1: "Collect sources and facts", D2: "Sharpen the question", D3: "Build the lab and test", D4: "Fix, measure, write" };
  function phaseTrack(P) {
    var list = msList(P), cur = currentPhase(list), stats = phaseStats(list), ci = PHASES.indexOf(cur);
    return '<p class="hm-pintro">The thesis runs in four phases (Double Diamond method). Each phase bundles milestones.</p><div class="hm-p4">' + stats.map(function (p, i) {
      var cls = (p.k === cur ? " cur" : "") + (ci >= 0 && i <= ci ? " in" : "") + (ci >= 0 && i < ci ? " out" : "");
      return '<div class="hm-ph' + cls + '" style="--c:' + phaseVar(p.k) + '" title="' + esc(p.k + " " + phaseName(p.k) + (p.ids.length ? ": " + p.ids.join(", ") : "") + (p.k === cur ? ". Phase of the earliest milestone that is not complete." : "") + " Percent = mean of the audit percents of its milestones.") + '">' +
        (p.k === cur ? '<span class="hm-here">We are here</span>' : "") + '<div class="hm-dot">' + (i + 1) + '</div><div class="hm-pn">' + esc(phaseName(p.k)) + '</div><small class="hm-pdesc">' + esc(PHASE_PLAIN[p.k] || "") + "</small><small>" + (p.pct === null ? "no data" : p.pct + " % done") + "</small></div>";
    }).join("") + "</div>";
  }
  function tile(label, extraBadge, value, unit, barPct, sub, title, color) {
    return '<div class="hm-kpi" title="' + esc(title) + '"><span class="hm-lbl">' + esc(label) + (extraBadge || "") + '</span><div class="hm-num">' + value + (unit ? "<small>" + unit + "</small>" : "") + "</div>" + (barPct === null ? "" : bar(barPct, color)) + '<span class="hm-sub">' + esc(sub) + "</span></div>";
  }
  function pctTile(label, v, sub, title, est, color) {
    return tile(label, est ? badge("", "estimated") : "", v === null ? "n/a" : clamp(v), v === null ? "" : " %", v, sub, title, color);
  }
  function kpiRow(P) {
    var ov = obj(P.overall), est = obj(obj(P.writing).estimate);
    var wr = num(ov.pagesWritten), tg = num(ov.pagesTarget) || num(obj(P.writing).targetPages), mat = num(est.materialReadyWeightedPercent);
    return '<div class="hm-kpis">' +
      pctTile("Overall progress", num(ov.milestoneMeanPercent_M1toM8), "average of all milestones", "Mean of the audit percents of M1 to M8 (audit formula: done + 0.5 x partial per work package).", false) +
      pctTile("Manual pentest", num(ov.strandManualPercentEstimate), "you test the RAG yourself, with tools", "Audit estimate of the manual pentest strand, not measured.", true) +
      pctTile("AI pentest", num(ov.strandAiPercentEstimate), "an AI agent tests the RAG via MCP", "Audit estimate of the AI-assisted pentest strand, not measured.", true, "var(--acc-2)") +
      tile("Thesis text", "", wr === null ? "n/a" : fmtN(wr), tg ? " / " + fmtN(tg) : "", wr !== null && tg ? 100 * wr / tg : null, mat === null ? "no material estimate" : mat + " % of the material for it is ready", "Pages written against the target. Material readiness is a weighted audit estimate.") + "</div>";
  }
  function whereDetail() {
    var t = ticks(MS.map(function (m) { return m[0]; })), pct = t[1] ? Math.round(100 * t[0] / t[1]) : 0;
    return '<p class="hm-wdet hm-ext">Percentages follow the audit formula (done + 0.5 x partial per work package), not the ticks in this app. In this app ' + t[0] + " of " + t[1] + " single steps are ticked (" + pct + " %). Phase percent is the mean of its milestones.</p>";
  }
  function secWhere() {
    var P = progress(), open = !!EXPANDED.where;
    if (!P) return card("where", "hm-where", head("Where we are", "", tabLink("Progress", "Progress")) + '<p class="hm-empty">No progress audit loaded (data/progress.js).</p>', { expand: false });
    return '<section class="hm-card hm-where' + (open ? " open" : "") + '" data-card="where">' + head("Where we are", "", tabLink("Progress details", "Progress")) + phaseTrack(P) + kpiRow(P) +
      '<div class="hm-wnote">' + badge("warn", "Numbers estimated by an AI review of the repo files (" + (P.generated || "date unknown") + "), please verify", "Percentages were written by an LLM audit agent from the files in the repo. The author has not verified them.") +
      expBtn("where", open) + "</div>" + whereDetail() + "</section>";
  }

  /* ---------- 3 milestone strip ---------- */
  function msCell(m) {
    var a = auditMs(m[0]), pct = a ? msPct(a) : null, t = ticks([m[0]]), ph = a && msPhase(a) || m[2], later = m[0] === "MV";
    return '<button type="button" class="hm-ms' + (later ? " later" : "") + '" data-ms="' + esc(m[0]) + '" style="--c:' + phaseVar(ph) + '" title="' + esc(m[0] + " " + milestoneTitle(m) + ". Top: audit percent. Below: ticked single steps in this app.") + '">' +
      '<span class="hm-msh"><b>' + esc(m[0]) + "</b><em>" + (later ? "LATER" : esc(ph)) + "</em></span>" +
      '<span class="hm-mst hm-1">' + esc(milestoneTitle(m)) + "</span>" +
      '<span class="hm-mp"><strong>' + (pct === null ? "n/a" : pct + " %") + "</strong></span>" + (pct === null ? "" : bar(pct, phaseVar(ph))) +
      '<span class="hm-mt">' + t[0] + " of " + t[1] + " steps ticked</span></button>";
  }
  function secTrack() {
    var ordered = MS.filter(function (m) { return m[0] !== "MV"; }).concat(MS.filter(function (m) { return m[0] === "MV"; }));
    return card("track", "hm-track", head("Milestones", "% = how much the files show as done; checkmarks = steps you ticked here", goLink("All milestones", "v1")) + '<div class="hm-msrow">' + ordered.map(msCell).join("") + "</div>", { expand: false });
  }

  /* ---------- 4a next up ---------- */
  function wpAudit(next) { var a = auditMs(next.m[0]); return a ? arr(a.workPackages)[next.itemIndex] || null : null; }
  function auditCounts(a) {
    var c = obj(a.counts), k = ["done", "partial", "open", "not started"];
    return k.filter(function (x) { return num(c[x]); }).map(function (x) { return c[x] + " " + x; }).join(", ") || "audit counts not available";
  }
  function wpDots(next) {
    var a = auditMs(next.m[0]), list = a ? arr(a.workPackages) : [];
    if (!list.length) return "";
    return '<div class="hm-dots" role="img" aria-label="Audit status of the work packages">' + list.map(function (w, i) {
      return '<i class="' + wpStatus(obj(w).status) + (i === next.itemIndex ? " cur" : "") + '" title="' + esc((i + 1) + ". " + obj(w).title + ": " + ST_LABEL[wpStatus(obj(w).status)]) + '"></i>';
    }).join("") + "</div>";
  }
  function laterWps(next) {
    var a = auditMs(next.m[0]), list = a ? arr(a.workPackages) : [];
    var rest = list.map(function (w, i) { return { w: obj(w), i: i }; }).filter(function (v) { return v.i > next.itemIndex && wpStatus(v.w.status) !== "done"; }).slice(0, 3);
    if (!rest.length) return "";
    return '<ul class="hm-list hm-ext" style="margin-top:6px">' + rest.map(function (v) {
      return '<li><span class="hm-tag">' + ST_LABEL[wpStatus(v.w.status)].toUpperCase() + "</span>" + one((v.i + 1) + ". " + v.w.title) + "</li>";
    }).join("") + "</ul>";
  }
  function wpLine(next) {
    var w = wpAudit(next), title = w && w.title ? w.title : next.workTitle, st = w ? wpStatus(w.status) : "";
    return '<div class="hm-wp"><b class="hm-1" title="' + esc(title) + '">' + esc(title) + "</b>" + (w ? badge(st === "done" ? "ok" : st === "partial" ? "warn" : "", ST_LABEL[st], "Audit status of this work package") : "") + "</div>";
  }
  function wpExtra(next) {
    var w = wpAudit(next);
    return '<div class="hm-wpx hm-ext">' + (w && w.note ? esc(w.note) : "") + "<small>" + (w && w.title && w.title !== next.workTitle ? "App title: " + esc(next.workTitle) + ". " : "") +
      (next.granular ? "First open single step (app text): " + esc(next.granular) : "") + "</small></div>";
  }
  function secNext() {
    var next = nextMilestoneInfo();
    if (!next) return card("next", "s4 hm-next", head("Next up") + '<p class="hm-empty">All active milestones are complete.</p>', { expand: false, right: goLink("Milestone overview", "v1") });
    var a = auditMs(next.m[0]), pct = a ? msPct(a) : null;
    return card("next", "s4 hm-next", head("Next up", next.phase) +
      '<div class="hm-nm hm-1" title="' + esc(milestoneTitle(next.m)) + '"><b>' + esc(next.m[0]) + "</b>" + esc(milestoneTitle(next.m)) + "</div>" +
      '<div class="hm-facts"><span>Done (estimate) <b>' + (pct === null ? "n/a" : pct + " %") + "</b></span><span>Steps ticked <b>" + next.done + " / " + next.total + "</b></span><span>Work packages <b>" + next.packages + "</b></span></div>" +
      wpDots(next) + wpLine(next) + '<div class="hm-sub hm-ext" style="margin-top:6px">' + (a ? esc(auditCounts(a)) : "") + "</div>" + wpExtra(next) + laterWps(next),
      { right: '<button type="button" class="hm-btn go" data-hm-open>Open milestone ' + arrow() + "</button>" });
  }

  /* ---------- 4b this week ---------- */
  function weekRows() {
    var own = arr(S.userTasks).map(function (x, i) { return { x: x, i: i }; }).filter(function (v) { return v.x && !v.x.done; });
    var plan = MGR.map(function (x, i) { return { x: x, i: i }; }).filter(function (v) { return !S["mg" + v.i] && (v.x[2] === "Diese Woche" || v.x[2] === "Bald"); });
    plan.sort(function (a, b) { return (a.x[2] === "Diese Woche" ? 0 : 1) - (b.x[2] === "Diese Woche" ? 0 : 1) || a.i - b.i; });
    return { own: own, plan: plan, week: own.length + plan.filter(function (v) { return v.x[2] === "Diese Woche"; }).length };
  }
  function ownRow(v, cls) {
    var meta = [v.x.owner, v.x.due].filter(Boolean).join(", ");
    return '<li class="' + cls + '"><input type="checkbox" data-hm-own="' + v.i + '" aria-label="Done">' + one(v.x.title + (meta ? " (" + meta + ")" : ""), "hm-wrapopen") + '<span class="hm-tag">OWN</span></li>';
  }
  function planRow(v, cls) {
    var who = typeof WHOL !== "undefined" && WHOL[v.x[1]] || v.x[1], when = v.x[2] === "Diese Woche" ? "" : " (" + (WHENL[v.x[2]] || v.x[2]).toLowerCase() + ")";
    return '<li class="' + cls + '"><input type="checkbox" data-hm-mg="' + v.i + '" aria-label="Done">' + one(v.x[0] + when, "hm-wrapopen") + '<span class="hm-tag">' + esc(String(who).toUpperCase()) + "</span></li>";
  }
  function secWeek() {
    var w = weekRows(), rows = w.own.map(function (v) { return function (c) { return ownRow(v, c); }; }).concat(w.plan.map(function (v) { return function (c) { return planRow(v, c); }; })).slice(0, 9);
    var more = w.own.length + w.plan.length - rows.length;
    return card("week", "s4 hm-week", head("This week", w.week + " this week, " + (w.own.length + w.plan.length - w.week) + " soon") +
      '<form class="hm-add"><input type="text" maxlength="180" placeholder="Add a task" aria-label="New task"><button type="submit" class="hm-btn go">Add</button></form>' +
      (rows.length ? '<ul class="hm-list">' + rows.map(function (f, i) { return f(i < 3 ? "" : "hm-ext"); }).join("") + "</ul>" : '<p class="hm-empty">Nothing planned for this week.</p>') +
      (more > 0 ? '<div class="hm-sub hm-ext">+' + more + " more in Status</div>" : ""),
      { expand: rows.length > 3, right: goLink("All tasks", "v15") });
  }

  /* ---------- 4c open decisions ---------- */
  function decOpen() { return OPEN.filter(function (_, i) { return !S["q" + i]; }).length; }
  function decSub() { return decOpen() + " open of " + OPEN.length; }
  function secDec() {
    return card("dec", "s4 hm-dec", head("Open decisions", decSub()) + '<ul class="hm-list">' + OPEN.map(function (o, i) {
      return '<li class="' + (i < 3 ? "" : "hm-ext") + '"><label class="hm-dl"><input type="checkbox" data-q="q' + i + '" ' + (S["q" + i] ? "checked" : "") + ">" + one(o, "hm-wrapopen") + "</label></li>";
    }).join("") + "</ul>", { expand: OPEN.length > 3 });
  }

  /* ---------- 5a motivation data ---------- */
  function cveBars(W, H) {
    var d = ST_CVE, mx = Math.max.apply(null, d.map(function (x) { return x[1]; })), bw = W / d.length;
    return d.map(function (x, i) {
      var h = Math.round(x[1] / mx * (H - 26)), bx = i * bw + 4, by = H - 14 - h, part = x[0] === 2026;
      return '<rect x="' + bx + '" y="' + by + '" width="' + (bw - 8) + '" height="' + h + '" rx="2" fill="' + (part ? "none" : "var(--acc)") + '" stroke="var(--acc)"' + (part ? ' stroke-dasharray="3 2"' : "") + ' opacity="' + (x[0] >= 2023 ? 1 : 0.55) + '"><title>' + x[0] + ": " + fmtN(x[1]) + (part ? " (partial year)" : "") + "</title></rect>" +
        '<text x="' + (bx + (bw - 8) / 2) + '" y="' + (H - 2) + '" font-size="9" text-anchor="middle" fill="var(--mute)">' + String(x[0]).slice(2) + "</text>" +
        (i === 0 || x[0] === 2025 ? '<text x="' + (bx + (bw - 8) / 2) + '" y="' + (by - 3) + '" font-size="9" text-anchor="middle" fill="var(--ink-2)">' + fmtN(x[1]) + "</text>" : "");
    }).join("");
  }
  function cveFull() { return ST_CVE.filter(function (x) { return x[0] !== 2026; }); }
  function cveLine() { var f = cveFull(); return f.length > 1 ? fmtN(f[0][1]) + " (" + f[0][0] + ") to " + fmtN(f[f.length - 1][1]) + " (" + f[f.length - 1][0] + ")" : ""; }
  function cveText() {
    var f = cveFull(), a = f[f.length - 2], b = f[f.length - 1];
    if (!a || !b) return "";
    return (b[1] >= a[1] ? "+" : "") + Math.round(100 * (b[1] - a[1]) / a[1]) + " % " + a[0] + " to " + b[0] + ". 2026 is partial (to 3 Jun).";
  }
  function secStat() {
    if (typeof ST_CVE === "undefined" || !ST_CVE.length) return card("stat", "s4 hm-stat", head("Motivation data") + '<p class="hm-empty">No data.</p>', { expand: false });
    var W = 360, H = 96;
    return card("stat", "s4 hm-stat", head("Published CVEs per year", ST_CVE[0][0] + " to " + ST_CVE[ST_CVE.length - 1][0]) +
      '<svg class="hm-spark" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Bar chart of published CVEs per year">' + cveBars(W, H) + "</svg>" +
      '<div class="hm-1 hm-sub" title="' + esc(cveLine()) + '">' + esc(cveLine()) + "</div>" +
      '<div class="hm-statx hm-ext">' + esc(cveText()) + "<small>Source: ProjectDiscovery blog, Chaddha, 18 Jun 2026 (numbers via vendor tool vulnx). Vendor grey literature; the link to AI adoption is a timing correlation, not causal. Cite CVE.org / NVD in the thesis.</small></div>",
      { right: tabLink("All statistics", "Statistics") });
  }

  /* ---------- 0 entry: why this thesis (motivation) ---------- */
  function secEntry() {
    if (typeof ST_CVE === "undefined" || !ST_CVE.length) return "";
    var full = cveFull(), a = full[0], b = full[full.length - 1], c23 = full.filter(function (x) { return x[0] === 2023; })[0];
    var mult = (b[1] / a[1]).toFixed(1), g23 = c23 ? Math.round(100 * (b[1] - c23[1]) / c23[1]) : null;
    var W = 720, H = 200, L = 26, R = 56, T = 22, B = 26, mx = 52000, n = ST_CVE.length;
    function X(i) { return L + i * (W - L - R) / (n - 1); }
    function Y(v) { return T + (H - T - B) * (1 - v / mx); }
    var pts = full.map(function (d) { return [X(ST_CVE.indexOf(d)), Y(d[1])]; });
    var line = pts.map(function (p, i) { return (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1); }).join(" ");
    var area = line + " L" + pts[pts.length - 1][0].toFixed(1) + " " + (H - B) + " L" + pts[0][0].toFixed(1) + " " + (H - B) + " Z";
    var last = ST_CVE[n - 1], lp = [X(n - 1), Y(last[1])], pp = pts[pts.length - 1];
    var svg = '<svg class="hm-entry-chart" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Published CVEs per year, ' + a[0] + " to " + last[0] + '">' +
      '<defs><linearGradient id="hmEg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--acc)" stop-opacity=".18"/><stop offset="1" stop-color="var(--acc)" stop-opacity="0"/></linearGradient></defs>' +
      [10000, 20000, 30000, 40000, 50000].map(function (v) { return '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="var(--line)" stroke-width="1"/><text x="' + (W - R + 8) + '" y="' + (Y(v) + 4) + '" font-size="11" fill="var(--mute)">' + v / 1000 + 'k</text>'; }).join("") +
      '<path d="' + area + '" fill="url(#hmEg)"/><path d="' + line + '" fill="none" stroke="var(--acc)" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<path d="M' + pp[0] + " " + pp[1] + " L" + lp[0] + " " + lp[1] + '" stroke="var(--acc)" stroke-width="2" stroke-dasharray="4 4" fill="none"/>' +
      pts.map(function (p, i) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (i === pts.length - 1 ? 5 : 3) + '" fill="' + (i === pts.length - 1 ? "var(--acc)" : "var(--surface)") + '" stroke="var(--acc)" stroke-width="2"/>'; }).join("") +
      '<circle cx="' + lp[0] + '" cy="' + lp[1] + '" r="4" fill="var(--surface)" stroke="var(--acc)" stroke-dasharray="2 2" stroke-width="2"/>' +
      '<text x="' + (pp[0] - 8) + '" y="' + (pp[1] - 12) + '" font-size="13" font-weight="700" text-anchor="end" fill="var(--ink)">' + fmtN(b[1]) + "</text>" +
      ST_CVE.map(function (d, i) { return '<text x="' + X(i) + '" y="' + (H - 6) + '" font-size="11" text-anchor="middle" fill="var(--mute)">' + d[0] + (d[0] === 2026 ? "*" : "") + "</text>"; }).join("") + "</svg>";
    return '<section class="hm-card hm-entry" data-card="entry"><div class="hm-entry-txt"><span class="hm-kick">Why this thesis</span>' +
      '<div class="hm-entry-big">' + fmtN(b[1]) + '<small>CVEs published in ' + b[0] + "</small></div>" +
      '<p class="hm-entry-lead">' + mult + "&times; the volume of " + a[0] + (g23 !== null ? ", +" + g23 + " % since " + c23[0] : "") + '. The rise runs in step with AI adoption (timing, not proven cause), while RAG systems with MCP open a new attack surface.</p>' +
      '<div class="hm-entry-meta">' + badge("warn", "Vendor grey literature", "ProjectDiscovery blog (Chaddha, 18 Jun 2026), CVE counts via the vendor tool vulnx. The link to AI adoption is a timing correlation, not causal. Cite CVE.org / NVD in the thesis.") +
      '<span class="hm-sub">Computed from the blog table; 2026* partial (to 3 Jun)</span>' + tabLink("All statistics", "Statistics") + "</div></div>" + svg + "</section>";
  }

  /* ---------- 5b risks ---------- */
  function secRisks() {
    var P = progress(), rs = P ? arr(P.risks).filter(function (r) { return r && typeof r === "object" && r.title; }).slice(0, 3) : [];
    return card("risks", "s4 hm-risks", head("Top risks", "from the audit") + (rs.length ? '<ul class="hm-list">' + rs.map(function (r, i) {
      return '<li><span class="hm-n">' + esc(r.id === undefined ? i + 1 : r.id) + '</span><span><b class="hm-1 hm-wrapopen" style="display:block" title="' + esc(r.title) + '">' + esc(r.title) + "</b>" + (r.verdict ? '<small class="hm-ext">' + esc(r.verdict) + "</small>" : "") + "</span></li>";
    }).join("") + "</ul>" : '<p class="hm-empty">No risks in the audit.</p>'), { expand: rs.length > 0, right: tabLink("Progress", "Progress") });
  }

  /* ---------- 5c recent activity ---------- */
  function activity() {
    var J = window.JOURNEY;
    if (!J || typeof J !== "object") return [];
    var n = arr(J.notes).map(function (x) { return { k: "note", d: String(obj(x).date || ""), t: obj(x).title, r: "diary" }; });
    var c = arr(J.commits).map(function (x) { return { k: "commit", d: String(obj(x).date || ""), t: obj(x).text, r: obj(x).repo }; });
    return n.concat(c).filter(function (x) { return x.d; }).sort(function (a, b) { return a.d < b.d ? 1 : a.d > b.d ? -1 : 0; }).slice(0, 5);
  }
  function secAct() {
    var rows = activity();
    return card("act", "s4 hm-act", head("Recent activity", "diary and commits") + (rows.length ? '<ul class="hm-list">' + rows.map(function (x, i) {
      return '<li class="' + (i < 3 ? "" : "hm-ext") + '"><span class="hm-date">' + esc(x.d) + "</span>" + one(x.t + (x.r ? " (" + x.k + ", " + x.r + ")" : ""), "hm-wrapopen") + "</li>";
    }).join("") + "</ul>" : '<p class="hm-empty">No journey index loaded.</p>'), { expand: rows.length > 3, right: tabLink("Diary", "Diary") });
  }

  /* ---------- 6 footer ---------- */
  function secFoot() {
    return '<section class="hm-card hm-foot"><details><summary>Approach and framework <small>PASTA, two test strands, local lab</small></summary><div class="hm-fb cols">' +
      "<p><b>Method</b>Double Diamond: research broadly, define the scope, develop in the lab and close findings with evidence. PASTA leads from business goals to risk and impact analysis.</p>" +
      "<p><b>Comparison</b>Strand A puts an LLM in front of the pentest tool. Strand B tests the same target manually. Same scope and same time make the results comparable.</p>" +
      "<p><b>Safety framework</b>Tests run only in the local lab with a scope fixed in writing beforehand. A mitigation counts as proven only after a retest with the same payload.</p></div></details>" +
      '<details><summary>Data management <small>reset</small></summary><div class="hm-fb"><p>Resets the working state of this copy (checkmarks, notes, tasks). This cannot be undone.</p><div><button type="button" class="hm-btn danger" data-hm-rst>Reset working state</button></div></div></details></section>';
  }

  /* ---------- assemble ---------- */
  function safe(fn, name) {
    try { return fn(); } catch (x) { return card("err-" + name, "s4", head(name) + '<p class="hm-empty">This section could not be rendered: ' + esc(x && x.message) + "</p>", { expand: false }); }
  }
  function page() {
    return '<div class="hm-wrap"><div class="hm-root">' + [[secEntry, "Why"], [secHead, "Thesis"], [secWhere, "Where we are"], [secTrack, "Milestones"], [secNext, "Next up"], [secWeek, "This week"], [secDec, "Open decisions"],
      [secRisks, "Top risks"], [secAct, "Recent activity"], [secFoot, "Settings"]].map(function (s) { return safe(s[0], s[1]); }).join("") + "</div></div>";
  }

  /* ---------- behaviour ---------- */
  function on(root, sel, fn) { Array.prototype.forEach.call(root.querySelectorAll(sel), fn); }
  function bindNav(root) {
    on(root, "[data-hm-tab]", function (b) { b.onclick = function () { var i = tabIndex(1, b.dataset.hmTab); if (i >= 0) show(i); }; });
    on(root, "[data-hm-go]", function (b) { b.onclick = function () { var i = tabIndex(0, b.dataset.hmGo); if (i >= 0) show(i); }; });
    on(root, "[data-ms]", function (b) { b.onclick = function () { var i = tabIndex(0, "v1"); if (i >= 0) show(i); }; });
  }
  function toggle(b, id, on_, off_) {
    var c = b.closest(".hm-card"), open = !c.classList.contains("open");
    c.classList.toggle("open", open); EXPANDED[id] = open; b.setAttribute("aria-expanded", String(open)); b.firstChild.textContent = open ? on_ : off_;
  }
  function bindExpand(root) {
    on(root, "[data-hm-exp]", function (b) { b.onclick = function () { toggle(b, b.dataset.hmExp, "Less", "Details"); }; });
    on(root, "[data-hm-rqmore]", function (b) { b.onclick = function () { toggle(b, "rq", "Hide sub-questions", "Sub-questions"); }; });
  }
  function bindThesis(root) {
    var f = root.querySelector(".hm-form");
    function val(k) { return f.querySelector('[data-f="' + k + '"]'); }
    root.querySelector("[data-hm-edit]").onclick = function () { f.classList.toggle("hide"); if (!f.classList.contains("hide")) val("rq").focus(); };
    root.querySelector("[data-hm-cancel]").onclick = function () { f.classList.add("hide"); };
    root.querySelector("[data-hm-save]").onclick = function () {
      S.th_title = val("title").value.trim() || TH_TITLE; S.th_rq = val("rq").value.trim() || TH_RQ_DRAFT; S.th_rq_de = val("rqde").value.trim() || TH_RQ_DE_DRAFT; S.th_sub = val("sub").value.trim(); S.th_rq_final = val("fin").checked; sv(); render();
    };
    root.querySelector("[data-hm-reset]").onclick = function () { delete S.th_title; delete S.th_rq; delete S.th_rq_de; delete S.th_sub; delete S.th_rq_final; sv(); render(); };
  }
  function addTask(root) {
    var input = root.querySelector(".hm-add input"), title = input.value.trim();
    if (!title) { input.focus(); return; }
    (S.userTasks = S.userTasks || []).push({ title: title, owner: "", due: "", done: false }); sv(); render();
  }
  function bindWeek(root) {
    root.querySelector(".hm-add").onsubmit = function (ev) { ev.preventDefault(); addTask(root); };
    on(root, "[data-hm-own]", function (c) { c.onchange = function () { var t = arr(S.userTasks)[+c.dataset.hmOwn]; if (t) { t.done = c.checked; sv(); render(); } }; });
    on(root, "[data-hm-mg]", function (c) { c.onchange = function () { S["mg" + c.dataset.hmMg] = c.checked; sv(); render(); }; });
  }
  function bindDecisions(root) {
    on(root, "[data-q]", function (x) { x.onchange = function () { S[x.dataset.q] = x.checked; sv(); root.querySelector(".hm-dec .hm-sub").textContent = decSub(); }; });
  }
  function bindNext(root) {
    var b = root.querySelector("[data-hm-open]");
    if (!b) return;
    b.onclick = function () {
      var next = nextMilestoneInfo(); if (!next) return;
      S["o" + next.m[0]] = true; if (next.item && next.item[2]) S["o" + keyOf(next.m, next.itemIndex)] = true; sv(); show(tabIndex(0, "v1"));
    };
  }
  function bindReset(root) {
    root.querySelector("[data-hm-rst]").onclick = function () {
      if (confirm("Reset the local working state of this copy? This cannot be undone.")) { S = {}; sv(); show(tabIndex(0, "v0")); }
    };
  }
  function render() {
    var host = el("v0");
    host.innerHTML = page();
    if (!el("hm-css")) { var st = document.createElement("style"); st.id = "hm-css"; st.textContent = CSS; document.head.appendChild(st); }
    [bindNav, bindExpand, bindThesis, bindWeek, bindDecisions, bindNext, bindReset].forEach(function (b) { try { b(host); } catch (x) { if (window.console) console.error("home.js", x); } });
    if (typeof rCur === "function") rCur();
  }

  window.EXT.push({ replace: "Start", fn: render });
})();
