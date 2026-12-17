/* Statistics page: figures from the ProjectDiscovery blog post, as recorded in 03_analysis/research_sources_2026-12-17.md (Source 1).
   Only numbers from that note are used (computed values say "computed" and carry their formula). No web access.
   Presenter layout: hero numbers and light charts first, long text, tables and caveats behind disclosures.
   State: S.st_math (free text), note box st_motiv. */
(function () {
  window.EXT = window.EXT || [];
  var YEARS = [2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026];
  var CVE = [17964, 18645, 18941, 21469, 25814, 30361, 40131, 49458, 30550];
  var SERIES = [
    { id: "kev", name: "CISA KEV", sub: "Known Exploited Vulnerabilities", v: [57, 83, 96, 146, 92, 108, 98, 123, 49] },
    { id: "vkev", name: "vKEV", sub: "as named in the table", v: [151, 183, 182, 256, 247, 285, 389, 392, 146] },
    { id: "crit", name: "Critical", sub: "CVEs rated critical", v: [2489, 2502, 2510, 2397, 3562, 3450, 3444, 3579, 2906] },
    { id: "high", name: "High", sub: "CVEs rated high", v: [7369, 7067, 7591, 8359, 9542, 9614, 13451, 15868, 11187] }
  ];
  var TTE = [
    { x: "2018-2019", v: 63, k: "solid" }, { x: "2020-2021", v: 44, k: "solid" }, { x: "2021-2022", v: 32, k: "solid" },
    { x: "2023", v: 5, k: "solid", ghost: 47 }, { x: "2024", v: -1, k: "approx" }, { x: "2025", v: -7, k: "approx" },
    { x: "2026", v: -13, k: "proj" }
  ];
  var SOURCE = "Source: ProjectDiscovery blog (Chaddha, 18 Jun 2026), vendor grey literature, CVE counts via vendor tool vulnx; correlation with AI adoption is timing only, not causal.";
  var NOTE = "03_analysis/research_sources_2026-12-17.md";
  var G23_25 = Math.round((CVE[7] - CVE[5]) / CVE[5] * 100);                                  /* computed: (49458 - 30361) / 30361 = 62.9 percent */
  var Y24 = Math.round((CVE[6] / CVE[5] - 1) * 100), Y25 = Math.round((CVE[7] / CVE[6] - 1) * 100);  /* computed: 32 and 23 percent */
  var CSS = [
    ".st-wrap{display:grid;gap:40px;font-size:13.5px;color:var(--ink);max-width:1000px}",
    ".st-wrap .st-sec>header h4{margin:0;padding:0;border:0;font:600 15px var(--font-sans);text-transform:none;letter-spacing:0;color:var(--ink)}",
    ".st-wrap details,.st-wrap details[open]{background:none;border:0;box-shadow:none;border-radius:0;padding:0;margin:0}",
    ".st-wrap summary{display:block;min-height:0;padding:2px 0}",
    /* top badge line + disclosure */
    ".st-wrap .st-info{border-bottom:1px solid var(--line);padding-bottom:12px}",
    ".st-wrap .st-info>summary{display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;cursor:pointer;list-style:none;color:var(--mute);font-size:12.5px}",
    ".st-info>summary::-webkit-details-marker{display:none}",
    ".st-more{margin-left:auto;color:var(--acc);white-space:nowrap}.st-info[open] .st-more{color:var(--ink-2)}",
    ".st-info>div{display:grid;gap:12px;margin-top:14px;max-width:820px;color:var(--ink-2);font-size:12.5px;line-height:1.55}",
    ".st-info ul{margin:0;padding-left:18px;display:grid;gap:5px}.st-info p{margin:0}",
    ".st-tag{font:600 10.5px var(--font-mono);letter-spacing:.04em;padding:1px 7px;border-radius:99px;border:1px solid var(--line-strong);color:var(--mute)}",
    ".st-tag.ok{color:var(--ok);background:var(--ok-bg);border-color:transparent}",
    ".st-tag.warn{color:var(--warn);background:var(--warn-bg);border-color:transparent}",
    /* hero strip */
    ".st-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:20px 36px}",
    ".st-kpi b{display:block;font:600 38px/1.05 var(--font-sans);letter-spacing:-.02em;font-variant-numeric:tabular-nums}",
    ".st-kpi b i{font:400 13px var(--font-sans);color:var(--mute);letter-spacing:0;margin:0 6px 0 0}.st-kpi b i:last-child{margin:0 0 0 6px}",
    ".st-kpi span{display:block;margin-top:6px;color:var(--mute);font-size:11px;letter-spacing:.06em;text-transform:uppercase}",
    ".st-kpi small{display:block;margin-top:2px;color:var(--ink-2);font-size:12px}",
    /* sections */
    ".st-sec>header{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 12px;margin:0 0 12px}",
    ".st-sec>header span:not(.st-tag){color:var(--mute);font-size:12.5px}",
    ".st-svg{display:block;width:100%;height:auto;overflow:visible}",
    ".st-svg text{font:11px var(--font-sans);fill:var(--mute)}",
    ".st-svg .st-v{fill:var(--ink);font-weight:600;font-size:12px}",
    ".st-svg .st-d{fill:var(--ink-2);font-weight:500}",
    ".st-svg .st-neg{fill:var(--err)}",
    ".st-grid-l{stroke:var(--line);stroke-width:1;stroke-opacity:.7}",
    ".st-zero{stroke:var(--line-strong);stroke-width:1}",
    ".st-line{fill:none;stroke:var(--acc);stroke-width:2;stroke-linejoin:round;stroke-linecap:round}",
    ".st-line.dash{stroke-dasharray:4 4}",
    ".st-area{fill:var(--acc);fill-opacity:.1;stroke:none}",
    ".st-pt{fill:var(--acc);stroke:var(--surface);stroke-width:2}",
    ".st-pt.hollow{fill:var(--surface);stroke:var(--acc);stroke-width:2}",
    ".st-pt.ghost{fill:var(--surface);stroke:var(--mute);stroke-width:1.5}",
    ".st-band{fill:var(--err-bg);opacity:.55}",
    ".st-link{stroke:var(--mute);stroke-width:1;stroke-dasharray:2 3}",
    ".st-hit rect{fill:transparent}.st-hit .st-x,.st-hit .st-hv{opacity:0;pointer-events:none}",
    ".st-hit .st-x{stroke:var(--line-strong);stroke-width:1}",
    ".st-hit:hover .st-x,.st-hit:hover .st-hv{opacity:1}",
    ".st-hit .st-hv{fill:var(--ink);font-weight:600;font-size:12px;paint-order:stroke;stroke:var(--surface);stroke-width:4px}",
    ".st-note{margin:10px 0 0;color:var(--mute);font-size:11.5px}",
    ".st-src{margin:6px 0 0;color:var(--mute);font-size:11.5px}",
    ".st-multi{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:22px 32px}",
    ".st-mini h5{margin:0;font:500 12px var(--font-sans);color:var(--mute)}",
    ".st-mini b{display:block;margin:2px 0 4px;font:600 24px/1.1 var(--font-sans);letter-spacing:-.01em;font-variant-numeric:tabular-nums}",
    ".st-mini b small{font:400 11px var(--font-sans);color:var(--mute);letter-spacing:0;margin-left:6px}",
    ".st-ends{display:flex;justify-content:space-between;color:var(--mute);font-size:11px;font-variant-numeric:tabular-nums}",
    /* disclosures */
    ".st-wrap .st-sec details,.st-wrap .st-fold{margin:12px 0 0}",
    ".st-sec summary,.st-fold>summary{cursor:pointer;color:var(--acc);font-size:12.5px;width:max-content}",
    ".st-sec summary:hover{text-decoration:underline}",
    ".st-sec details>div{margin-top:10px;max-width:820px;color:var(--ink-2);font-size:12.5px;line-height:1.55}",
    ".st-sec details p{margin:0 0 8px}.st-sec ul{margin:0;padding-left:18px;display:grid;gap:4px}",
    ".st-facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:20px 32px}",
    ".st-fact h5{margin:0 0 6px;font:600 13px var(--font-sans)}",
    ".st-fact dl{margin:0;display:grid;grid-template-columns:auto 1fr;gap:3px 10px;font-size:12.5px}",
    ".st-fact dt{font:600 12.5px var(--font-mono);color:var(--ink);white-space:nowrap}.st-fact dd{margin:0;color:var(--mute)}",
    ".st-fact p{margin:6px 0 0;color:var(--mute);font-size:12px}",
    ".st-nday{fill:var(--line-strong)}.st-zday{fill:var(--acc)}.st-pkg{fill:var(--ok)}",
    ".st-svg .st-in{fill:var(--acc-solid-ink);font-weight:600}",
    ".st-sec blockquote{margin:6px 0 10px;padding:6px 12px;border-left:2px solid var(--line-strong);color:var(--ink-2)}",
    ".st-sec textarea{width:100%;min-height:56px;box-sizing:border-box;background:var(--surface-alt);color:var(--ink);border:1px solid var(--line);border-radius:var(--rad-sm);padding:8px;font:13px var(--font-sans);resize:vertical}",
    ".st-sec .st-lead{margin:0 0 10px;color:var(--ink-2);max-width:760px}",
    ".st-tbl{border-collapse:collapse;margin-top:6px;font-size:12px;width:100%}",
    ".st-tbl th,.st-tbl td{border-bottom:1px solid var(--line);padding:3px 8px;text-align:right}",
    ".st-tbl th:first-child,.st-tbl td:first-child{text-align:left}.st-tbl th{color:var(--mute);font-weight:600}",
    ".st-lbl{display:block;color:var(--mute);font-size:12px;margin:0 0 4px}",
    ".st-code{font:12px var(--font-mono);background:var(--surface-alt);padding:1px 5px;border-radius:var(--rad-sm)}"
  ].join("");

  function fmt(n) { return Number(n).toLocaleString("en-US"); }
  function sgn(n) { return (n > 0 ? "+" : n < 0 ? "-" : "") + Math.abs(n); }
  function t(x, y, s, cls, anchor, title) {
    return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '"' + (cls ? ' class="' + cls + '"' : "") + (anchor ? ' text-anchor="' + anchor + '"' : "") + ">" + (title ? "<title>" + title + "</title>" : "") + s + "</text>";
  }
  function svg(w, h, label, body) { return '<svg class="st-svg" viewBox="0 0 ' + w + " " + h + '" role="img" aria-label="' + label + '">' + body + "</svg>"; }
  function path(pts) { return pts.map(function (p, i) { return (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1); }).join(""); }
  function section(title, sub, inner, tag, kind) {
    return '<section class="st-sec"><header><h4>' + title + "</h4><span>" + sub + "</span>" + (tag ? '<span class="st-tag ' + kind + '">' + tag + "</span>" : "") + "</header>" + inner + "</section>";
  }
  function disclose(summary, inner) { return "<details><summary>" + summary + "</summary><div>" + inner + "</div></details>"; }

  /* ---------- top line (badge + source) with long text behind it ---------- */
  function limitations() {
    var li = [
      "Vendor blog, not peer-reviewed; it ends by promoting the vendor's own product (Neo), so the framing is commercially motivated.",
      "CVE counts come from the vendor's own tool (vulnx), not directly from NVD or CVE.org. Count growth also reflects process changes, for example the Linux kernel becoming a CVE Numbering Authority (CNA).",
      "Linux-kernel confound (LLM inference in the note, not a claim of the post, to check): if the unconfirmed kernel counts (4,362 in 2024, from the summarised fetch only) are right, they alone would explain about 4,000 of the roughly 9,800 CVE jump from 2023 to 2024.",
      "The AI link is a timing correlation. No causal analysis is shown. Do not use the post for a causal claim that AI causes more CVEs.",
      "Third-party numbers (Mandiant, Google, Sonatype, Edgescan, CVE-Genie) are re-reported, not independently shown. Defender and attacker metrics are measured differently.",
      "2026 values are partial (CVE table row, through Jun 3) or extrapolated (time to exploit). The table was string-matched against the raw page for 2018 to 2025 only.",
      "Mandiant 2023 is outlier-adjusted (47 days with outliers); the negative 2024 and 2025 values depend on outlier handling.",
      "Not shown because only the LLM-summarised fetch had them (unconfirmed): Edgescan remediation time, share of breaches with an existing patch, Log4j share of downloads, cumulative CVE total, Linux kernel CNA counts, Google GTIG zero-day counts."
    ];
    return "<ul>" + li.map(function (x) { return "<li>" + e(x) + "</li>"; }).join("") + "</ul>";
  }
  function head() {
    return '<details class="st-info"><summary><span class="st-tag warn">LLM reading, unverified</span><span>Source: ProjectDiscovery blog (Chaddha, 18 Jun 2026), vendor tool vulnx; timing only, not causal.</span><span class="st-more">Source and limitations</span></summary><div>' +
      '<p><b>LLM reading, unverified.</b> Every number on this page is copied from <span class="st-code">' + NOTE + "</span> (Source 1), which an LLM agent wrote on 2026-12-17. The note string-matched the CVE table rows for 2018 to 2025 and the quotes marked below against the raw page; nothing is verified by the thesis author. No web access was used to build this page. CVE volume, known-exploited counts and time to exploit are motivation material, not evidence of a causal link.</p>" +
      "<p><b>Limitations, read before citing any chart:</b></p>" + limitations() +
      '<p>Numbers were read by an LLM agent on 2026-12-17 (<span class="st-code">' + NOTE + "</span>) and are not verified by the thesis author. Check each against the original before citing.</p></div></details>";
  }

  /* ---------- hero numbers ---------- */
  function kpi(big, label, sub, tip) { return '<div class="st-kpi" title="' + tip + '"><b>' + big + "</b><span>" + label + "</span><small>" + sub + "</small></div>"; }
  function kpis() {
    return '<div class="st-kpis">' +
      kpi(fmt(CVE[7]), "Published CVEs, 2025", "full year, vendor-tool count", "Value from the CVE table row 2025 (string-matched against the raw page).") +
      kpi("+" + G23_25 + "%", "Growth 2023 to 2025", "computed", "Computed: (49,458 - 30,361) / 30,361 = 62.9 percent, rounded. Inputs from the CVE table rows 2023 and 2025.") +
      kpi(fmt(SERIES[0].v[7]), "CISA KEV, 2025", "known exploited vulnerabilities", "Value from the CISA KEV column of the table, row 2025.") +
      kpi("<i>about</i> -7<i>days</i>", "Mean time to exploit, 2025", "was 63 days in 2018-2019", "Mandiant figures as re-reported by the post. Negative means first exploit observed before disclosure. 2025 is approximate and depends on outlier handling.") + "</div>";
  }

  /* ---------- A: CVE volume as line and area ---------- */
  function lineChart() {
    var W = 900, H = 300, L = 52, R = 130, T = 40, B = 32, max = 50000, pw = W - L - R, ph = H - T - B, n = YEARS.length;
    var x = function (i) { return L + pw * i / (n - 1); }, y = function (v) { return T + ph * (1 - v / max); }, o = "";
    [0, 25000, 50000].forEach(function (tv) { o += '<line class="st-grid-l" x1="' + L + '" x2="' + (W - R + 20) + '" y1="' + y(tv) + '" y2="' + y(tv) + '"/>' + t(L - 8, y(tv) + 4, fmt(tv), "", "end"); });
    var full = CVE.slice(0, 8).map(function (v, i) { return [x(i), y(v)]; });
    o += '<path class="st-area" d="' + path(full) + "L" + x(7).toFixed(1) + " " + y(0) + "L" + x(0).toFixed(1) + " " + y(0) + 'Z"/><path class="st-line" d="' + path(full) + '"/>';
    o += '<path class="st-line dash" d="' + path([full[7], [x(8), y(CVE[8])]]) + '"><title>2025 to 2026 is not a decline: 2026 covers the year only through Jun 3.</title></path>';
    CVE.forEach(function (v, i) { o += '<circle class="st-pt' + (i === 8 ? " hollow" : "") + '" cx="' + x(i).toFixed(1) + '" cy="' + y(v).toFixed(1) + '" r="' + (i === 8 ? 4.5 : 3.5) + '"/>'; });
    o += lineLabels(x, y);
    YEARS.forEach(function (yr, i) { o += t(x(i), H - 10, yr + (yr === 2026 ? "*" : ""), "", "middle"); });
    CVE.forEach(function (v, i) {   /* hover layer: crosshair + value, no JS */
      var w = pw / (n - 1);
      o += '<g class="st-hit"><rect x="' + (x(i) - w / 2).toFixed(1) + '" y="' + T + '" width="' + w.toFixed(1) + '" height="' + ph + '"><title>' + YEARS[i] + ": " + fmt(v) + (i === 8 ? " (partial, through Jun 3)" : "") + '</title></rect><line class="st-x" x1="' + x(i).toFixed(1) + '" x2="' + x(i).toFixed(1) + '" y1="' + T + '" y2="' + y(0) + '"/>' + t(x(i), T - 6, fmt(v), "st-hv", "middle") + "</g>";
    });
    return svg(W, H, "Line chart of published CVEs per year 2018 to 2026, 2026 partial", o);
  }
  function lineLabels(x, y) {
    var f24 = "Computed: 40,131 / 30,361 - 1 = +32 percent (CVE table rows 2023 and 2024).", f25 = "Computed: 49,458 / 40,131 - 1 = +23 percent (CVE table rows 2024 and 2025).", o = "";
    o += t(x(0), y(CVE[0]) - 12, fmt(CVE[0]), "st-v", "middle");
    o += t(x(5) - 6, y(CVE[5]) - 12, fmt(CVE[5]), "st-v", "end");
    o += t(x(6) - 6, y(CVE[6]) - 12, '<tspan class="st-v">' + fmt(CVE[6]) + '</tspan><tspan class="st-d" dx="6">+' + Y24 + "%</tspan>", "", "end", f24);
    o += t(x(7) - 6, y(CVE[7]) - 12, '<tspan class="st-v">' + fmt(CVE[7]) + '</tspan><tspan class="st-d" dx="6">+' + Y25 + "%</tspan>", "", "end", f25);
    o += t(x(8) + 12, y(CVE[8]) + 4, '<tspan class="st-v">' + fmt(CVE[8]) + "</tspan>", "", "start") + t(x(8) + 12, y(CVE[8]) + 18, "2026 partial, to Jun 3", "", "start");
    return o;
  }
  function chartVolume() {
    var rows = YEARS.map(function (y_, i) {
      return "<tr><td>" + y_ + (y_ === 2026 ? "*" : "") + "</td><td>" + fmt(CVE[i]) + "</td>" + SERIES.map(function (s) { return "<td>" + fmt(s.v[i]) + "</td>"; }).join("") + "</tr>";
    }).join("");
    var tbl = '<p>Full data table, as recorded in the note. 2026* is partial (through Jun 3).</p><table class="st-tbl"><thead><tr><th>Year</th><th>Published CVEs</th>' + SERIES.map(function (s) { return "<th>" + s.name + "</th>"; }).join("") + "</tr></thead><tbody>" + rows + "</tbody></table>";
    return section("Published CVEs per year", "records published per year, 2018 to 2026", lineChart() +
      '<p class="st-note">Dashed and hollow: 2026* is partial (through Jun 3), not a decline. Percent labels are computed from the table (this year / previous year - 1); hover a label for the formula.</p>' +
      disclose("Details and data table", tbl) + '<p class="st-src">' + SOURCE + "</p>", "string-matched 2018-2025", "ok");
  }

  /* ---------- B: sparkline small multiples ---------- */
  function spark(s) {
    var W = 220, H = 56, P = 4, max = Math.max.apply(null, s.v), pw = W - 2 * P - 8;
    var x = function (i) { return P + pw * i / (YEARS.length - 1); }, y = function (v) { return P + (H - 2 * P) * (1 - v / max); };
    var full = s.v.slice(0, 8).map(function (v, i) { return [x(i), y(v)]; });
    var o = '<path class="st-area" d="' + path(full) + "L" + x(7).toFixed(1) + " " + y(0) + "L" + x(0).toFixed(1) + " " + y(0) + 'Z"/><path class="st-line" style="stroke-width:1.5" d="' + path(full) + '"/>' +
      '<path class="st-line dash" style="stroke-width:1.5" d="' + path([full[7], [x(8), y(s.v[8])]]) + '"/>' +
      '<circle class="st-pt" cx="' + x(7).toFixed(1) + '" cy="' + y(s.v[7]).toFixed(1) + '" r="3.5"/><circle class="st-pt hollow" cx="' + x(8).toFixed(1) + '" cy="' + y(s.v[8]).toFixed(1) + '" r="3.5"/>';
    var all = YEARS.map(function (yv, i) { return yv + (yv === 2026 ? "*" : "") + ": " + fmt(s.v[i]); }).join(", ");
    return '<div class="st-mini" title="' + all + '"><h5>' + s.name + ' <span style="opacity:.8">' + s.sub + "</span></h5><b>" + fmt(s.v[7]) + "<small>2025</small></b>" +
      svg(W, H, s.name + " per year 2018 to 2026", o) + '<div class="st-ends"><span>2018: ' + fmt(s.v[0]) + "</span><span>2026*: " + fmt(s.v[8]) + "</span></div></div>";
  }
  function chartMultiples() {
    return section("Known-exploited and severity counts", "same table, each panel on its own scale starting at 0",
      '<div class="st-multi">' + SERIES.map(spark).join("") + "</div>" +
      '<p class="st-note">Big number: 2025. Dashed and hollow: 2026* is partial (through Jun 3). Hover a panel for every year; all values are in the data table under the first chart.</p>' +
      '<p class="st-src">' + SOURCE + "</p>", "string-matched 2018-2025", "ok");
  }

  /* ---------- C: time to exploit ---------- */
  function chartTte() {
    var W = 900, H = 300, L = 52, R = 24, T = 26, B = 44, mn = -30, mx = 70, ph = H - T - B, pw = W - L - R, n = TTE.length;
    var x = function (i) { return L + pw * (i + 0.5) / n; }, y = function (v) { return T + ph * (1 - (v - mn) / (mx - mn)); }, o = "";
    o += '<rect class="st-band" x="' + L + '" y="' + y(0) + '" width="' + pw + '" height="' + (y(mn) - y(0)) + '"/>';
    [20, 40, 60].forEach(function (tv) { o += '<line class="st-grid-l" x1="' + L + '" x2="' + (W - R) + '" y1="' + y(tv) + '" y2="' + y(tv) + '"/>' + t(L - 8, y(tv) + 4, String(tv), "", "end"); });
    o += '<line class="st-zero" x1="' + L + '" x2="' + (W - R) + '" y1="' + y(0) + '" y2="' + y(0) + '"/>' + t(L - 8, y(0) + 4, "0", "", "end") + "";
    o += t(L + 8, y(mn) - 8, "Below 0: first exploit observed before disclosure", "st-neg", "start");
    var pts = TTE.map(function (d, i) { return [x(i), y(d.v)]; });
    o += '<path class="st-line" d="' + path(pts.slice(0, 6)) + '"/><path class="st-line dash" d="' + path(pts.slice(5)) + '"/>';
    TTE.forEach(function (d, i) { o += tteMark(d, x(i), y); });
    TTE.forEach(function (d, i) { o += t(x(i), H - 12, d.x + (d.k === "proj" ? " (projected)" : ""), "", "middle"); });
    return section("Mean time from disclosure to first observed exploit", "Mandiant figures as re-reported by the post, in days, periods as written",
      svg(W, H, "Time to exploit in days by period, falling below zero from 2024", o) +
      '<p class="st-note">Hollow circle: 2026 is "the linear trend extrapolated one year", not a measurement. 2024 and 2025 are approximate.</p>' +
      disclose("Details: outliers and overlapping periods", "<p>2023 is outlier-adjusted: Mandiant removed 15 statistical outliers, with them the 2023 average is 47 days (grey hollow circle). The negative 2024 and 2025 values depend on outlier handling. Periods 2020-2021 and 2021-2022 overlap in the post.</p><p>Mandiant figures are re-reported by the post, not shown independently.</p>") +
      '<p class="st-src">' + SOURCE + "</p>", "from the note, Section 4", "warn");
  }
  function tteMark(d, cx, y) {
    var cy = y(d.v), neg = d.v < 0, o = "", lab;
    if (d.ghost) o += '<line class="st-link" x1="' + cx.toFixed(1) + '" x2="' + cx.toFixed(1) + '" y1="' + y(d.ghost) + '" y2="' + cy + '"/><circle class="st-pt ghost" cx="' + cx.toFixed(1) + '" cy="' + y(d.ghost) + '" r="4.5"/>' + t(cx + 10, y(d.ghost) + 4, "47 with outliers", "", "start");
    o += '<circle class="st-pt' + (d.k === "proj" ? " hollow" : "") + '" cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="' + (d.k === "proj" ? 4.5 : 3.5) + '"><title>' + d.x + ": " + sgn(d.v) + " days" + (d.k === "approx" ? " (approximate)" : d.k === "proj" ? " (projected)" : "") + "</title></circle>";
    lab = (d.k === "approx" ? "approx. " : d.k === "proj" ? "projected " : "") + (neg ? sgn(d.v) : d.v);
    if (d.ghost) return o + t(cx + 10, cy - 8, '<tspan class="st-v">' + lab + '</tspan><tspan dx="6">outlier-adjusted</tspan>', "", "start");
    return o + t(cx, neg ? cy + 20 : cy - 12, lab, "st-v" + (neg ? " st-neg" : ""), "middle");
  }

  /* ---------- other facts (behind a disclosure) ---------- */
  function factSplit() {
    var rows = [["2021-22", 38, 62], ["2023", 30, 70]], o = "";
    rows.forEach(function (r, i) {
      var yy = 6 + i * 34, a = 2 * r[1], z = 2 * r[2];
      o += t(0, yy + 17, r[0], "", "start") + '<rect class="st-nday" x="52" y="' + yy + '" width="' + a + '" height="24"/><rect class="st-zday" x="' + (52 + a) + '" y="' + yy + '" width="' + z + '" height="24"/>';
      o += t(52 + a / 2, yy + 16, r[1] + "% n-day", "st-v", "middle") + t(52 + a + z / 2, yy + 16, r[2] + "% zero-day", "st-in", "middle");
    });
    return '<div class="st-fact"><h5>Zero-day split</h5>' + svg(260, 76, "Share of n-day versus zero-day exploited bugs, 38 to 62 in 2021-22 and 30 to 70 in 2023", o) +
      '<p>Mandiant split of exploited bugs, as quoted: "In 2021-22 the split was 38% n-day to 62% zero-day. By 2023 it had moved to 30/70".</p></div>';
  }
  function factNvd() {
    return '<div class="st-fact"><h5>NVD backlog</h5><dl><dt>+263%</dt><dd>CVE submissions, 2020 to 2025</dd><dt>about 42,000</dt><dd>CVEs enriched by NIST in 2025</dd><dt>over 27,000</dt><dd>backlog at the end of 2025</dd><dt>Apr 2026</dt><dd>everything older than March 2026 moved to "Not Scheduled"</dd></dl><p>NVD = National Vulnerability Database. Enrichment adds CWE and CVSS data.</p></div>';
  }
  function factPackages() {
    var vals = [["2024", 512847], ["2025", 454648]], mxw = 190, o = "";
    vals.forEach(function (r, i) {
      var yy = 6 + i * 30, w = mxw * r[1] / 512847;
      o += t(0, yy + 16, r[0], "", "start") + '<rect class="st-pkg" x="34" y="' + yy + '" width="' + w.toFixed(1) + '" height="22"/>' + t(34 + w + 6, yy + 15, fmt(r[1]), "st-v", "start");
    });
    return '<div class="st-fact"><h5>Malicious open-source packages</h5>' + svg(280, 66, "Malicious open-source packages 512,847 in 2024 and 454,648 in 2025", o) +
      '<p>Catalogued total "past 1.35 million". Cost projections in the post are described by it as "projections, not measured losses" and are not shown here.</p></div>';
  }
  function chartFacts() {
    return '<details class="st-fold st-sec"><summary>More facts from the post (string-matched): zero-day split, NVD backlog, malicious packages</summary><div class="st-facts" style="margin-top:14px;max-width:none">' +
      factSplit() + factNvd() + factPackages() + "</div>" + '<p class="st-src">' + SOURCE + " Package counts and NVD figures are third-party data re-reported by the post.</p></details>";
  }

  /* ---------- AI and mathematics (status stays compact) ---------- */
  function maths() {
    var v = (typeof S !== "undefined" && S.st_math) || "";
    return section("AI and mathematics", "association raised by the owner",
      '<p class="st-lead"><span class="st-tag warn">OPEN</span> &nbsp;ACM DOI <span class="st-code">10.1145/3862903</span> is not a source for AI-enabled mathematical results: it is a different paper (ATs-RAG, RAG for cyber threat intelligence).</p>' +
      '<label class="st-lbl" for="st-math">Correct source for the mathematics claim (DOI, title, URL, one sentence on what it shows)</label><textarea id="st-math" rows="2" placeholder="Paste the source here. Status stays OPEN until a verified source is entered.">' + e(v) + "</textarea>" +
      '<p class="st-src" id="st-math-state">' + (v ? "Saved text present. Verify the source before citing." : "Empty: status OPEN.") + "</p>" +
      disclose("Why this DOI is unusable",
        "<blockquote><b>ATs-RAG: A Customized Retrieval-Augmented Generation Framework for Extracting Adversarial Techniques from CTI Texts</b><br>Yu, Hu, Jiang, Xiao, Li, Wang, Liu, Liu. ACM Transactions on Intelligent Systems and Technology, published 2026-11-27 (Crossref). Topic: RAG for cyber threat intelligence (CTI) and MITRE ATT&amp;CK technique extraction. The abstract contains no mathematics, Riemann or theorem-proving content.</blockquote>" +
        '<p>Only Crossref metadata and the abstract were read; the full text was not accessible (ACM returned HTTP 403). As a source for "AI solves more mathematical problems" this DOI is unusable. The note guesses that the mix-up may come from the affiliation name "State Key Laboratory of Mathematical Engineering and Advanced Computing" (a guess), or that another DOI was meant.</p>'), "status OPEN", "warn");
  }

  function thesisUse() {
    return section("Thesis use", "chapter 1.1 motivation",
      '<p class="st-lead">Published CVE counts grew fastest from 2023 (+' + Y24 + "% for 2023 to 2024, +" + Y25 + "% for 2024 to 2025, computed from the table). A timing observation only, not evidence that AI caused the increase.</p>" +
      disclose("Draft wording, cautions and motivation note",
        "<p>Draft wording, to be rewritten with primary-source figures:</p><blockquote>Published CVE records per year rose from 17,964 in 2018 to 49,458 in 2025 [vendor-tool counts: replace with CVE.org or NVD figures]. This is a timing observation only; it is not evidence that AI caused the increase.</blockquote>" +
        "<ul><li>Cite primary sources instead of the blog: CVE.org and NVD for counts, Mandiant for time to exploit (Mandiant Time-to-Exploit 2023), Google Threat Intelligence Group (GTIG) zero-day reviews, CVE-Genie and Sonatype for the rest. The post is a pointer to them.</li><li>Do not use the blog for a causal claim.</li><li>Check the Linux-kernel CNA effect (for example via CVE.org statistics) before arguing for or against an AI-driven increase.</li></ul>" +
        ACC.noteBox("st_motiv", "Motivation paragraph (draft)")), "", "");
  }

  function bind() {
    var ta = document.getElementById("st-math");
    if (!ta) return;
    ta.oninput = function () {
      S.st_math = ta.value; sv();
      document.getElementById("st-math-state").textContent = ta.value ? "Saved text present. Verify the source before citing." : "Empty: status OPEN.";
    };
  }

  function render() {
    var root = document.getElementById("vstats");
    if (!root) return;
    if (!document.getElementById("st-css")) {
      var s = document.createElement("style"); s.id = "st-css"; s.textContent = CSS; document.head.appendChild(s);
    }
    root.innerHTML = '<div class="st-wrap">' + head() + kpis() + chartVolume() + chartMultiples() + chartTte() + chartFacts() + maths() + thesisUse() + "</div>";
    bind();
  }

  window.EXT.push({ view: "vstats", label: "Statistics", fn: render, desc: "CVE volume, known-exploited counts and time to exploit (vendor blog figures, with limitations)", group: "Knowledge", after: "Literature" });
})();
