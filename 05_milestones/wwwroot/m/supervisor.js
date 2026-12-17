/* Supervisor view (tab "Supervisor view", div #v8): one-page brief for a meeting with the supervisor.
   Replaces rB of the main script. Presenter style: little text, details on click, prints as A4 (3 pages).
   Data: S, MS, OPEN, BQ, REQ, PH, stat(), nextMilestoneInfo(), gantt() of the main script, window.PROGRESS (AI audit,
   unverified), window.JOURNEY, window.ATTACKS. Nothing is invented; estimates are labelled.
   Saved state (through sv()): S.sv_q (own questions), S.q<i> (decision ticked), S.bq<i> (prepared question ticked),
   S.ag (agenda and notes), S.rq (research question working draft, same keys as the old view).
   UI-only state (expanded cards) lives in the module variable OPENED. Prefix: sv. */
(function () {
  "use strict";
  window.EXT = window.EXT || [];

  var OPENED = {};
  var MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var SEV = ["critical", "high", "medium", "low-medium", "low"];
  var DAYS = 14;

  var CSS = [
    ".main:has(#v8:not(.hide)) #pgt,.main:has(#v8:not(.hide)) #tdesc{display:none}",
    ".sv-wrap{container:sv/inline-size;font:13px/1.5 var(--font-sans);color:var(--ink);max-width:1240px;margin-top:12px}",
    ".sv-wrap *{box-sizing:border-box}",
    ".sv-page{display:grid;grid-template-columns:minmax(0,1fr);gap:14px;margin-bottom:14px}",
    "@container sv (min-width:900px){.sv-page{grid-template-columns:repeat(2,minmax(0,1fr))}.sv-card.w2{grid-column:1/-1}}",
    ".sv-card{background:var(--surface);border:1px solid var(--line);border-radius:var(--rad-lg);padding:14px 18px;min-width:0}",
    ".sv-ch{display:flex;align-items:baseline;flex-wrap:wrap;gap:2px 10px;margin:0 0 10px}",
    ".sv-ch h3{margin:0;font:650 13px/1.3 var(--font-sans);color:var(--ink)}",
    ".sv-sub{color:var(--mute);font-size:12px}",
    ".sv-lab{font:600 11px/1.4 var(--font-sans);letter-spacing:.06em;text-transform:uppercase;color:var(--mute)}",
    ".sv-badge{margin-left:8px;font:500 11px/1.6 var(--font-sans);letter-spacing:0;text-transform:none;padding:0 8px;border-radius:999px;background:var(--surface-alt);color:var(--ink-2)}",
    ".sv-tog,.sv-link{border:0;background:transparent;color:var(--acc);font:500 12px/1.3 var(--font-sans);cursor:pointer;padding:2px 0;display:inline-flex;align-items:center;gap:6px}",
    ".sv-tog{margin-left:auto}",
    ".sv-tog:hover,.sv-link:hover{text-decoration:underline}",
    ".sv-tog .t2,.sv-card.open .sv-tog .t1{display:none}.sv-card.open .sv-tog .t2{display:inline}",
    ".sv-chev{width:6px;height:6px;border-right:1.5px solid currentColor;border-bottom:1.5px solid currentColor;transform:rotate(45deg) translateY(-2px)}",
    ".sv-card.open .sv-chev{transform:rotate(225deg) translateY(-1px)}",
    ".sv-card:not(.open) .sv-more,.sv-card:not(.open) .sv-ext{display:none}",
    ".sv-more{margin-top:12px;padding-top:12px;border-top:1px solid var(--line)}",
    ".sv-foot{margin:10px 0 0;color:var(--mute);font-size:12px}",
    /* head */
    ".sv-kick{display:flex;align-items:center;gap:8px;flex-wrap:wrap}",
    ".sv-kick .sv-link{margin-left:auto}",
    ".sv-title{margin:6px 0 14px;font:650 20px/1.3 var(--font-sans);color:var(--ink)}",
    ".sv-rq p{margin:4px 0 0;font-size:15px;line-height:1.55;color:var(--ink)}",
    ".sv-rq p.sv-de{color:var(--ink-2);font-size:14px;margin-top:10px}",
    ".sv-subq{margin:0;padding:0;list-style:none;display:grid;gap:6px}",
    ".sv-subq li{display:grid;grid-template-columns:40px 1fr;gap:8px}",
    ".sv-subq b{color:var(--acc);font-weight:650}",
    /* status */
    ".sv-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}",
    ".sv-tile{background:var(--surface-alt);border:1px solid var(--line);border-radius:var(--rad);padding:10px 12px;min-width:0}",
    ".sv-tile b{display:block;margin-top:2px;font:650 26px/1.2 var(--font-sans);font-variant-numeric:tabular-nums;color:var(--ink)}",
    ".sv-tile b.sm{font-size:19px;line-height:1.5}",
    ".sv-tile small{display:block;color:var(--mute);font-size:12px;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
    ".sv-bar{height:5px;border-radius:3px;background:var(--line);overflow:hidden;margin-top:8px;min-width:40px}",
    ".sv-bar i{display:block;height:100%;background:var(--acc)}",
    /* since */
    ".sv-grp{margin:0 0 12px}.sv-grp:last-child{margin-bottom:0}",
    ".sv-gh{display:flex;justify-content:space-between;font:600 12px/1.4 var(--font-sans);color:var(--ink-2);margin-bottom:2px}",
    ".sv-gh span{color:var(--mute);font-weight:500}",
    ".sv-list{list-style:none;margin:0;padding:0}",
    ".sv-list li{display:grid;grid-template-columns:52px minmax(0,1fr);gap:8px;padding:4px 0;border-top:1px solid var(--line)}",
    ".sv-date{color:var(--mute);font-variant-numeric:tabular-nums}",
    ".sv-t{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.sv-card.open .sv-t{white-space:normal}",
    /* table */
    ".sv-tbl{width:100%;border-collapse:collapse;font-size:12.5px}",
    ".sv-tbl th{font:600 11px/1.4 var(--font-sans);letter-spacing:.06em;text-transform:uppercase;color:var(--mute);text-align:left;padding:0 8px 6px}",
    ".sv-tbl td{padding:7px 8px;border-top:1px solid var(--line);vertical-align:middle}",
    ".sv-tbl tr[data-sv-ms]{cursor:pointer}.sv-tbl tr[data-sv-ms]:hover{background:var(--surface-hover)}",
    ".sv-tbl .num{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}",
    ".sv-rowbtn{border:0;background:none;color:var(--acc);font:650 12.5px/1.3 var(--font-sans);cursor:pointer;padding:0}",
    ".sv-pc{display:flex;align-items:center;gap:8px;min-width:110px}.sv-pc .sv-bar{flex:1;margin:0}.sv-pc span{width:34px;text-align:right;font-variant-numeric:tabular-nums}",
    ".sv-tbl tr.sv-mdet{display:none}.sv-tbl tr.open+tr.sv-mdet{display:table-row}.sv-mdet td{color:var(--ink-2);background:var(--surface-alt)}",
    ".sv-req{display:grid;grid-template-columns:minmax(0,1fr) 120px 40px;gap:10px;align-items:center;padding:4px 0;border-top:1px solid var(--line)}",
    ".sv-req .sv-bar{margin:0}.sv-req span:last-child{text-align:right;font-variant-numeric:tabular-nums}",
    /* findings */
    ".sv-big{font:650 26px/1.2 var(--font-sans);font-variant-numeric:tabular-nums}",
    ".sv-strip{display:flex;gap:2px;height:10px;margin:8px 0 6px}.sv-strip i{display:block;min-width:4px;border-radius:2px;background:var(--acc)}",
    ".sv-lg{display:flex;flex-wrap:wrap;gap:4px 14px;color:var(--ink-2);font-size:12px;margin:0 0 16px}",
    ".sv-lg span{display:inline-flex;align-items:center;gap:6px}.sv-lg i{width:10px;height:10px;border-radius:2px;background:var(--acc)}",
    ".sv-s0{opacity:1}.sv-s1{opacity:.75}.sv-s2{opacity:.52}.sv-s3{opacity:.36}.sv-s4{opacity:.22}",
    ".sv-lays{display:grid;grid-template-columns:repeat(auto-fit,minmax(0,1fr));gap:6px;align-items:end;margin-top:8px}",
    ".sv-lc{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:3px;height:76px;color:var(--ink-2);font-size:12px;font-variant-numeric:tabular-nums}",
    ".sv-lc i{display:block;width:100%;max-width:28px;border-radius:2px 2px 0 0;background:var(--acc)}",
    ".sv-lc.z i{background:var(--line-strong)}.sv-lc.z{color:var(--mute)}.sv-lc small{color:var(--mute);font-size:11px}",
    ".sv-ft{width:100%;border-collapse:collapse;font-size:12px}.sv-ft td{padding:4px 8px 4px 0;border-top:1px solid var(--line);vertical-align:top}",
    ".sv-ft td:first-child{white-space:nowrap;color:var(--ink-2)}",
    /* risks, decisions, questions */
    ".sv-risks{list-style:none;margin:0;padding:0;display:grid;gap:10px}",
    ".sv-risks li{display:grid;grid-template-columns:22px minmax(0,1fr);gap:10px}",
    ".sv-n{width:20px;height:20px;border:1px solid var(--line-strong);border-radius:50%;display:flex;align-items:center;justify-content:center;font:600 11px/1 var(--font-sans);color:var(--ink-2);margin-top:1px}",
    ".sv-risks b{display:block;font-weight:600}.sv-risks small{display:block;color:var(--mute);font-size:12px}",
    ".sv-rd{margin:0 0 10px;color:var(--ink-2)}.sv-rd small{display:block;color:var(--mute);font-family:var(--font-mono);font-size:11px;margin-top:2px;overflow-wrap:anywhere}",
    ".sv-chk{display:flex;gap:10px;align-items:flex-start;padding:5px 0;border-top:1px solid var(--line);cursor:pointer}",
    ".sv-chk:first-of-type{border-top:0}",
    ".sv-chk input{margin:3px 0 0;accent-color:var(--acc);flex:none}",
    ".sv-chk.done span{color:var(--mute);text-decoration:line-through}",
    ".sv-qadd{display:flex;gap:8px;margin-bottom:8px}",
    ".sv-in,.sv-ta{background:var(--surface-alt);border:1px solid var(--line-strong);border-radius:var(--rad-sm);color:var(--ink);font:13px/1.5 var(--font-sans);padding:6px 10px;min-width:0}",
    ".sv-in{flex:1}.sv-in:focus,.sv-ta:focus{outline:2px solid var(--focus);outline-offset:1px}",
    ".sv-ta{width:100%;min-height:104px;resize:vertical;display:block}",
    ".sv-btn{border:1px solid var(--acc-solid);background:var(--acc-solid);color:var(--acc-solid-ink);border-radius:var(--rad-sm);padding:5px 14px;font:500 12px/1.4 var(--font-sans);cursor:pointer}",
    ".sv-btn:hover{filter:brightness(1.1)}",
    ".sv-del{border:0;background:none;color:var(--mute);font:12px/1.4 var(--font-sans);cursor:pointer;margin-left:auto;padding:0 0 0 8px}.sv-del:hover{color:var(--err)}",
    ".sv-q{cursor:default}",
    ".sv-next b{display:block;font:650 16px/1.35 var(--font-sans)}",
    ".sv-next p{margin:6px 0 0;color:var(--ink-2)}",
    ".sv-next .sv-btn{margin-top:12px}",
    ".sv-empty{color:var(--mute);margin:0}",
    ".sv-lbl2{display:block;margin:0 0 6px}",
    ".sv-sched{overflow-x:auto;margin-top:6px}",
    ".sv-sched .gk{background-image:none}",
    /* print: A4, white, black text, no controls, page break between the three page blocks */
    "@media print{",
    ".main:has(#v8:not(.hide)) .pg-head{display:none}",
    ".sv-wrap{max-width:none;font-size:9.5pt;color:#000;--surface:#fff;--surface-alt:#fff;--surface-hover:#fff;--ink:#000;--ink-2:#222;--mute:#555;--line:#cfd3d9;--line-strong:#8a919b;--acc:#12437f;--err:#000}",
    ".sv-wrap *{-webkit-print-color-adjust:exact;print-color-adjust:exact}",
    ".sv-tog,.sv-link,.sv-btn,.sv-qadd,.sv-del,.sv-noprint{display:none!important}",
    ".sv-page{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-bottom:0}.sv-card.w2{grid-column:1/-1}",
    ".sv-page+.sv-page{break-before:page}",
    ".sv-card{break-inside:avoid;border-color:#b5bac2;padding:10px 12px}",
    ".sv-tiles{grid-template-columns:repeat(5,minmax(0,1fr))}.sv-tile b{font-size:19pt}.sv-tile b.sm{font-size:12pt}",
    ".sv-t,.sv-tile small{white-space:normal}",
    ".sv-title{font-size:15pt}.sv-rq p{font-size:10.5pt}",
    ".sv-ta{border:1px solid #b5bac2;min-height:60mm}",
    "}",
    "@page{size:A4;margin:12mm}"
  ].join("\n");

  function esc(s) { return String(s === undefined || s === null ? "" : s).replace(/\s*\u2014\s*/g, " - ").replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function $(id) { return document.getElementById(id); }
  function dstr(d, withYear) { var p = d.split("-"); return +p[2] + " " + MON[+p[1] - 1] + (withYear ? " " + p[0] : ""); }
  function isoDay(offset) { return new Date(Date.now() + offset * 864e5).toISOString().slice(0, 10); }
  function num(v, suffix) { return v === undefined || v === null ? "-" : v + (suffix || ""); }
  function tabIndex(v) { return TABS.findIndex(function (t) { return t[0] === v; }); }
  function tryHtml(fn) { try { return fn(); } catch (x) { if (window.console) console.error("supervisor.js", x); return '<p class="sv-empty">This part could not be shown.</p>'; } }
  function bar(pct) { return '<div class="sv-bar"><i style="width:' + Math.max(0, Math.min(100, pct || 0)) + '%"></i></div>'; }

  /* ---- card shell ---- */
  function card(key, cls, title, sub, body, more) {
    var open = OPENED[key] ? " open" : "";
    var tog = more ? '<button type="button" class="sv-tog" data-sv-tog aria-expanded="' + !!OPENED[key] + '"><span class="t1">Details</span><span class="t2">Hide</span><i class="sv-chev"></i></button>' : "";
    return '<section class="sv-card ' + cls + open + '" data-sv-card="' + key + '"><div class="sv-ch"' + (title ? "" : ' style="margin:0"') + ">" + (title ? "<h3>" + esc(title) + "</h3>" : "") + (sub ? '<span class="sv-sub">' + sub + "</span>" : "") + tog + "</div>" + body + (more ? '<div class="sv-more">' + more + "</div>" : "") + "</section>";
  }

  /* ---- sections ---- */
  function head() {
    var t = S.th_title || TH_TITLE, rq = S.th_rq || TH_RQ_DRAFT, de = S.th_rq_de, sub = S.th_sub || TH_SUB_DRAFT, draft = !S.th_rq_final;
    var subs = String(sub).split("\n").filter(Boolean).map(function (l) {
      var m = l.match(/^(RQ\d+)\s*:\s*(.*)$/);
      return m ? "<li><b>" + esc(m[1]) + "</b><span>" + esc(m[2]) + "</span></li>" : "<li><b></b><span>" + esc(l) + "</span></li>";
    }).join("");
    var body = '<div class="sv-kick"><span class="sv-lab">Supervisor brief</span><span class="sv-sub">Prepared ' + dstr(isoDay(0), true) + '</span><button type="button" class="sv-link" data-sv-start>Edit title and question on Start</button></div>' +
      '<h2 class="sv-title">' + esc(t) + "</h2>" +
      '<div class="sv-rq"><div class="sv-lab">Research question' + '<span class="sv-badge">' + (draft ? "Draft, not final" : "Final") + "</span></div><p>" + esc(rq) + "</p>" +
      (de ? '<p class="sv-de" lang="de"><span class="sv-lab">DE</span><br>' + esc(de) + "</p>" : "") + "</div>";
    return card("head", "w2", "", "", body, '<div class="sv-lab sv-lbl2">Sub-questions</div><ol class="sv-subq">' + subs + "</ol>");
  }

  function tile(label, value, sub, pct, small) {
    return '<div class="sv-tile"><span class="sv-lab">' + esc(label) + "</span><b" + (small ? ' class="sm"' : "") + ">" + esc(value) + "</b>" + (sub ? "<small>" + esc(sub) + "</small>" : "") + (pct === undefined ? "" : bar(pct)) + "</div>";
  }
  function msTitle(id, fallback) {
    var m = ((window.PROGRESS || {}).milestones || []).filter(function (x) { return x.id === id; })[0];
    return m ? m.title : fallback;
  }
  function status() {
    var P = window.PROGRESS || {}, o = P.overall || {}, nx = nextMilestoneInfo(), all = stat(MS.map(function (m) { return m[0]; }));
    var pages = num(o.pagesWritten) + " / " + num(o.pagesTarget);
    var phase = nx ? nx.phase : "All done";
    var body = '<div class="sv-tiles">' +
      tile("Overall", num(o.workPackageWeightedPercent_M1toM8, " %"), "work packages M1 to M8", o.workPackageWeightedPercent_M1toM8) +
      tile("Manual pentest", num(o.strandManualPercentEstimate, " %"), "strand B", o.strandManualPercentEstimate) +
      tile("AI pentest", num(o.strandAiPercentEstimate, " %"), "strand A", o.strandAiPercentEstimate) +
      tile("Thesis pages", pages, "written / target", o.pagesTarget ? 100 * (o.pagesWritten || 0) / o.pagesTarget : 0) +
      tile("Current phase", phase, nx ? nx.m[0] + " " + msTitle(nx.m[0], nx.m[1]) : "", undefined, true) + "</div>" +
      '<p class="sv-foot">Percentages and pages: AI estimate, to verify. Ticked in the app: ' + all[0] + " / " + all[1] + " steps (" + (all[1] ? Math.round(100 * all[0] / all[1]) : 0) + " %).</p>";
    var more = '<p class="sv-rd">' + esc(o.note || "No audit note.") + '<small>Audit ' + esc(P.generated || "-") + ", " + esc(P.auditedBy || "no audit data") + "</small></p>";
    return card("status", "w2", "Status at a glance", "", body, more);
  }

  function journalRows() {
    var J = window.JOURNEY, since = isoDay(-DAYS), rows = [];
    if (!J) return rows;
    (J.notes || []).forEach(function (n) { if (n.date >= since) rows.push({ r: "Diary", d: n.date, t: n.title }); });
    (J.commits || []).forEach(function (c) { if (c.date >= since) rows.push({ r: c.repo, d: c.date, t: c.text }); });
    return rows.sort(function (a, b) { return a.d < b.d ? 1 : a.d > b.d ? -1 : 0; });
  }
  function since() {
    var rows = journalRows(), g = {}, J = window.JOURNEY;
    rows.forEach(function (x) { (g[x.r] = g[x.r] || []).push(x); });
    var keys = Object.keys(g).sort(function (a, b) { return a === "Diary" ? -1 : b === "Diary" ? 1 : a < b ? -1 : 1; });
    var body = keys.length ? keys.map(function (k) {
      return '<div class="sv-grp sv-repo"><div class="sv-gh">' + esc(k) + "<span>" + g[k].length + "</span></div><ul class=\"sv-list\">" + g[k].map(function (x, i) {
        return '<li class="' + (i > 2 ? "sv-ext" : "") + '"><span class="sv-date" data-sv-date="' + x.d + '">' + dstr(x.d) + '</span><span class="sv-t" title="' + esc(x.t) + '">' + esc(x.t) + "</span></li>";
      }).join("") + "</ul></div>";
    }).join("") : '<p class="sv-empty">' + (J ? "No entries in the last " + DAYS + " days." : "No journal index yet.") + "</p>";
    var more = '<p class="sv-foot" style="margin:0">Window: ' + dstr(isoDay(-DAYS)) + " to " + dstr(isoDay(0)) + ". " + (J && J.built ? "Index built " + esc(J.built.slice(0, 16).replace("T", " ")) + " UTC. " : "") + "Notes come from the diary, commits from the repos.</p>";
    return card("since", "", "Since the last meeting", rows.length + " entries, last " + DAYS + " days", body, more);
  }

  function msRows() {
    var P = (window.PROGRESS || {}).milestones;
    if (P && P.length) return P.map(function (m) { return { id: m.id, title: m.title, phase: m.phase, pct: m.percent, counts: m.counts }; });
    return MS.map(function (m) { return { id: m[0], title: m[1], phase: PH[m[2]] ? PH[m[2]][0] : "", pct: pct(m), counts: null }; });
  }
  function countsText(c) { return c ? ["done", "partial", "open", "not started"].map(function (k) { return num(c[k], "") + " " + k; }).join(", ") : "No audit data for this milestone."; }
  function msTable() {
    var rows = msRows().map(function (m) {
      var s = stat([m.id]), op = OPENED["ms:" + m.id];
      return '<tr data-sv-ms="' + esc(m.id) + '"' + (op ? ' class="open"' : "") + '><td><button type="button" class="sv-rowbtn" aria-expanded="' + !!op + '">' + esc(m.id) + "</button></td><td>" + esc(m.title) + "</td><td>" + esc(m.phase) +
        '</td><td><div class="sv-pc">' + bar(m.pct) + "<span>" + num(m.pct, " %") + '</span></div></td><td class="num">' + s[0] + " / " + s[1] + "</td></tr>" +
        '<tr class="sv-mdet' + (op ? " open" : "") + '"><td></td><td colspan="4">Work packages: ' + esc(countsText(m.counts)) + ".</td></tr>";
    }).join("");
    return '<table class="sv-tbl"><thead><tr><th>ID</th><th>Milestone</th><th>Phase</th><th>Audit estimate</th><th class="num">Steps ticked</th></tr></thead><tbody>' + rows + "</tbody></table>" +
      '<p class="sv-foot">Audit estimate: AI estimate, to verify. Click a row for the work package counts.</p>';
  }
  function reqRows() {
    return '<div class="sv-lab sv-lbl2">Supervisor requirements, coverage by ticked steps</div>' + REQ.map(function (r) {
      var s = stat(r[1]), f = s[1] ? Math.round(100 * s[0] / s[1]) : 0;
      return '<div class="sv-req"><span>' + esc(r[0]) + ' <small class="sv-sub">' + esc(r[1].join(", ")) + "</small></span>" + bar(f) + "<span>" + f + " %</span></div>";
    }).join("");
  }
  function milestones() {
    var done = MS.filter(function (m) { var s = stat([m[0]]); return s[1] && s[0] === s[1]; }).length;
    return card("ms", "w2", "Milestones", done + " / " + MS.length + " fully ticked", tryHtml(msTable), tryHtml(reqRows));
  }

  /* ---- findings ---- */
  function allFindings() {
    var out = [];
    (Array.isArray(window.ATTACKS) ? window.ATTACKS : []).forEach(function (a) { (a.findings || []).forEach(function (f) { out.push(f); }); });
    return out;
  }
  function sevOf(f) { return f.severity && typeof f.severity === "object" ? f.severity.level : String(f.severity || "unrated"); }
  function layOf(f) { return f.layer && typeof f.layer === "object" ? f.layer.code : String(f.layer || "").slice(0, 2); }
  function tally(list, fn) { var c = {}; list.forEach(function (f) { var k = fn(f) || "unrated"; c[k] = (c[k] || 0) + 1; }); return c; }
  function sevStrip(F) {
    var c = tally(F, sevOf), keys = SEV.filter(function (k) { return c[k]; }).concat(Object.keys(c).filter(function (k) { return SEV.indexOf(k) < 0; }));
    return '<div class="sv-strip" role="img" aria-label="Findings by severity">' + keys.map(function (k, i) { return '<i class="sv-s' + Math.min(i, 4) + '" style="flex:' + c[k] + ' 1 0" data-sv-sev="' + c[k] + '" title="' + esc(k) + ": " + c[k] + '"></i>'; }).join("") + "</div>" +
      '<div class="sv-lg">' + keys.map(function (k, i) { return '<span><i class="sv-s' + Math.min(i, 4) + '"></i>' + c[k] + " " + esc(k) + "</span>"; }).join("") + "</div>";
  }
  function layerStrip(F) {
    var names = {}, c = tally(F, layOf), codes;
    (window.ATTACK_LAYERS || []).forEach(function (l) { names[l.code] = l.name; });
    codes = Object.keys(names).concat(Object.keys(c).filter(function (k) { return !names[k]; })).sort();
    var mx = Math.max.apply(null, codes.map(function (k) { return c[k] || 0; }).concat(1));
    return '<div class="sv-lab">By layer</div><div class="sv-lays">' + codes.map(function (k) {
      var n = c[k] || 0;
      return '<div class="sv-lc' + (n ? "" : " z") + '" data-sv-lay="' + n + '" title="' + esc(k + " " + (names[k] || "") + ": " + n) + '"><span>' + n + '</span><i style="height:' + (n ? Math.max(4, Math.round(46 * n / mx)) : 2) + 'px"></i><small>' + esc(k) + "</small></div>";
    }).join("") + "</div>";
  }
  function findingList(F) {
    return '<table class="sv-ft">' + F.map(function (f) { return "<tr><td>" + esc(f.id) + "</td><td>" + esc(f.title) + "</td><td>" + esc(sevOf(f)) + "</td><td>" + esc(layOf(f)) + "</td></tr>"; }).join("") + "</table>";
  }
  function findings() {
    var F = allFindings(), by = tally(F, function (f) { return f.foundBy; });
    if (!F.length) return card("find", "", "Key findings", "", '<p class="sv-empty">No findings loaded.</p>');
    var body = '<div class="sv-big">' + F.length + ' <span class="sv-sub">findings, found by ' + Object.keys(by).map(function (k) { return by[k] + " " + esc(k); }).join(", ") + '</span></div><div class="sv-lab" style="margin-top:6px">By severity</div>' + sevStrip(F) + layerStrip(F);
    return card("find", "", "Key findings", "from the red-protocol registry", body, findingList(F));
  }

  /* ---- risks, decisions, questions ---- */
  function topRisks() {
    var R = (window.PROGRESS || {}).risks || [], top = R.filter(function (r) { return r.top5; });
    return (top.length ? top : R).slice().sort(function (a, b) { return a.id - b.id; }).slice(0, 3);
  }
  function risks() {
    var R = topRisks();
    var body = R.length ? '<ol class="sv-risks">' + R.map(function (r) { return '<li data-sv-risk="' + r.id + '"><span class="sv-n">' + r.id + "</span><div><b>" + esc(r.title) + "</b><small>" + esc(r.verdict) + "</small></div></li>"; }).join("") + "</ol>" : '<p class="sv-empty">No risk register loaded.</p>';
    var more = R.map(function (r) { return '<p class="sv-rd"><b>' + r.id + ".</b> " + esc(r.detail) + (r.evidence && r.evidence.length ? "<small>" + esc(r.evidence.join(", ")) + "</small>" : "") + "</p>"; }).join("");
    return card("risks", "", "Top risks", "AI audit, to verify", body, more);
  }
  function chk(attrs, text, on, ext) {
    return '<label class="sv-chk' + (on ? " done" : "") + (ext ? " sv-ext" : "") + '"><input type="checkbox" ' + attrs + (on ? " checked" : "") + "><span>" + esc(text) + "</span></label>";
  }
  function decSub() { return OPEN.filter(function (_, i) { return !S["q" + i]; }).length + " open, tick when decided"; }
  function decisions() {
    var shown = 0, body = OPEN.map(function (o, i) {
      var on = !!S["q" + i], ext = on || shown >= 3;
      if (!ext) shown++;
      return chk('data-q="q' + i + '" id="sv-q' + i + '"', o, on, ext);
    }).join("");
    return card("dec", "", "Open decisions for the supervisor", '<span data-sv-decsub>' + decSub() + "</span>", body, '<p class="sv-foot" style="margin:0">All decisions are listed, ticked ones are struck through.</p>');
  }
  function questions() {
    var own = S.sv_q || [], keep = Math.max(2, 4 - own.length);
    var list = own.map(function (t, i) { return '<div class="sv-chk sv-q" data-sv-q="' + i + '"><span>' + esc(t) + '</span><button type="button" class="sv-del" data-sv-del="' + i + '" aria-label="Remove question">Remove</button></div>'; }).join("") +
      BQ.map(function (t, i) { return chk('data-bq="bq' + i + '" id="sv-bq' + i + '"', t, !!S["bq" + i], i >= keep); }).join("");
    var body = '<div class="sv-qadd sv-noprint"><input class="sv-in" id="sv-qin" type="text" maxlength="300" placeholder="Add a question for the supervisor" aria-label="New question"><button type="button" class="sv-btn" data-sv-add>Add</button></div>' + list;
    return card("qs", "", "Questions for the supervisor", own.length + " own, " + BQ.length + " prepared", body, '<p class="sv-foot" style="margin:0">Prepared questions: tick when discussed. Own questions can be removed.</p>');
  }

  /* ---- next steps, notes ---- */
  function nextSteps() {
    var nx = nextMilestoneInfo();
    if (!nx) return card("next", "", "Next steps", "", '<p class="sv-empty">All active milestones are complete.</p>');
    var body = '<div class="sv-next"><span class="sv-lab">Next milestone</span><b>' + esc(nx.m[0] + " " + msTitle(nx.m[0], nx.m[1])) + "</b><p>" + esc(nx.phase) + " phase, " + nx.done + " of " + nx.total + " steps ticked</p>" + bar(nx.percent) +
      "<p><b style=\"display:inline;font-size:13px\">Continue with:</b> " + esc(nx.workTitle) + "</p>" + (nx.granular ? "<p>First single step: " + esc(nx.granular) + "</p>" : "") +
      '<button type="button" class="sv-btn sv-noprint" data-sv-next>Open milestone</button></div>';
    return card("next", "", "Next steps", "", body);
  }
  function notes() {
    var sched = typeof gantt === "function" ? tryHtml(gantt) : "";
    var body = '<textarea class="sv-ta" id="ag" aria-label="Agenda and notes" placeholder="Topics, decisions, tasks">' + esc(S.ag) + "</textarea>";
    var more = '<label class="sv-lab sv-lbl2" for="rq">Research question, working draft</label><textarea class="sv-ta" id="rq" aria-label="Research question working draft" placeholder="Still open (milestone M3)">' + esc(S.rq) + "</textarea>" +
      '<div class="sv-lab sv-lbl2" style="margin-top:14px">Schedule</div><div class="sv-sched">' + sched + "</div>";
    return card("notes", "w2", "Next meeting: agenda and notes", "", body, more);
  }

  function page() {
    var parts = [head(), status(), since(), nextSteps(), milestones(), findings(), risks(), decisions(), questions(), notes()];
    return '<div class="sv-wrap"><div class="sv-page">' + parts.slice(0, 4).join("") + '</div><div class="sv-page">' + parts.slice(4, 7).join("") + '</div><div class="sv-page">' + parts.slice(7).join("") + "</div></div>";
  }

  /* ---- events (delegated on #v8, so a re-render never loses them) ---- */
  function setOpen(box, key, on) {
    OPENED[key] = on; box.classList.toggle("open", on);
    var b = box.querySelector("[data-sv-tog],.sv-rowbtn"); if (b) b.setAttribute("aria-expanded", on);
  }
  var CLICK = {
    "data-sv-tog": function (t) { var c = t.closest("[data-sv-card]"); setOpen(c, c.dataset.svCard, !c.classList.contains("open")); },
    "data-sv-ms": function (t) { setOpen(t, "ms:" + t.dataset.svMs, !t.classList.contains("open")); },
    "data-sv-start": function () { show(tabIndex("v0")); window.scrollTo(0, 0); },
    "data-sv-next": function () {
      var nx = nextMilestoneInfo(); if (!nx) return;
      S["o" + nx.m[0]] = true; if (nx.item && nx.item[2]) S["o" + keyOf(nx.m, nx.itemIndex)] = true; sv(); show(tabIndex("v1"));
    },
    "data-sv-add": addQuestion,
    "data-sv-del": function (t) { (S.sv_q = S.sv_q || []).splice(+t.dataset.svDel, 1); sv(); redrawQuestions(); }
  };
  function addQuestion() {
    var inp = $("sv-qin"), v = inp ? inp.value.trim() : "";
    if (!v) return;
    (S.sv_q = S.sv_q || []).push(v); sv(); redrawQuestions(); if ($("sv-qin")) $("sv-qin").focus();
  }
  function redrawQuestions() {
    var old = document.querySelector('#v8 [data-sv-card="qs"]'), t = document.createElement("div");
    if (!old) return;
    t.innerHTML = questions(); old.replaceWith(t.firstChild);
  }
  function onClick(ev) {
    var keys = Object.keys(CLICK), i, t;
    for (i = 0; i < keys.length; i++) { t = ev.target.closest("[" + keys[i] + "]"); if (t) { CLICK[keys[i]](t); return; } }
  }
  function onChange(ev) {
    var t = ev.target;
    if (t.dataset.q) { S[t.dataset.q] = t.checked; sv(); t.closest(".sv-chk").classList.toggle("done", t.checked); var s = document.querySelector("[data-sv-decsub]"); if (s) s.textContent = decSub(); }
    else if (t.dataset.bq) { S[t.dataset.bq] = t.checked; sv(); t.closest(".sv-chk").classList.toggle("done", t.checked); }
  }
  function onInput(ev) {
    if (ev.target.id === "ag") { S.ag = ev.target.value; sv(); }
    else if (ev.target.id === "rq") { S.rq = ev.target.value; sv(); }
  }
  function onKey(ev) { if (ev.key === "Enter" && ev.target.id === "sv-qin") { ev.preventDefault(); addQuestion(); } }

  function render() {
    var host = $("v8");
    if (!$("sv-css")) { var st = document.createElement("style"); st.id = "sv-css"; st.textContent = CSS; document.head.appendChild(st); }
    host.innerHTML = page();
    host.onclick = onClick; host.onchange = onChange; host.oninput = onInput; host.onkeydown = onKey;
  }

  window.EXT.push({ replace: "Supervisor view", fn: render });
})();
