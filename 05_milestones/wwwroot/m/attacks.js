/* Attacks page: layer x category schematic (where, on which layer, with what) plus the detail of the selected category.
   Data: window.ATTACKS, window.ATTACK_LAYERS, window.ATTACKS_META (05_milestones/data/attacks.js, exported from red-protocol).
   Prefix: atk. State: root.__atkState (not persisted). */
(function () {
  var NONE = "not documented yet in red-protocol";
  var SEV = { critical: 9, high: 7.5, medium: 6, "low-medium": 5, low: 4 };
  var SEV_LABEL = { critical: "critical", high: "high", medium: "medium", "low-medium": "low-medium", low: "low" };
  var ENTRIES = [
    { key: "chat", label: "Chat API", paths: ["/call_llm"] },
    { key: "upload", label: "Document upload", paths: ["/upload-documents", "/upload-documents-async"] },
    { key: "mcp", label: "MCP server", paths: [] },
    { key: "none", label: "No app endpoint", paths: [] }
  ];
  var G = { ent: 130, gap: 38, lab: 150, cw: 84, head: 84, rh: 76, mod: 76, gapMod: 10 };

  var CSS = ".atk-top{display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center;margin:0 0 10px}" +
    ".atk-top select{min-width:170px;color:var(--ink);background:var(--surface);border:1px solid var(--line-strong);border-radius:var(--rad-sm);padding:5px 8px}.atk-top .atk-count{color:var(--mute);font-size:12.5px;margin-left:auto}" +
    ".atk-leg{display:flex;flex-wrap:wrap;gap:6px 18px;align-items:center;color:var(--ink-2);font-size:12px;margin:0 0 8px}" +
    ".atk-leg span{display:inline-flex;align-items:center;gap:6px}.atk-leg svg{display:block}" +
    ".atk-scroll{overflow-x:auto;border:1px solid var(--line);border-radius:var(--rad);background:var(--surface)}" +
    ".atk-svg{display:block;width:100%;min-width:1000px;height:auto}" +
    ".atk-svg text{font-family:var(--font-sans);font-size:11.5px;fill:var(--ink)}.atk-svg .m{font-family:var(--font-mono);font-size:10.5px}.atk-svg .mute{font-size:11px}.atk-svg .m.mute{font-size:9.5px}" +
    ".atk-svg .mute{fill:var(--mute)}.atk-svg .b{font-weight:600}.atk-svg .acc{fill:var(--acc)}" +
    ".atk-band{fill:var(--surface)}.atk-band.alt{fill:var(--surface-alt)}" +
    ".atk-slab{fill:var(--surface-alt);stroke:var(--line-strong)}.atk-slab.on{fill:var(--surface-hover)}" +
    ".atk-cell{fill:none;stroke:var(--line);stroke-dasharray:3 4}.atk-cell.on{fill:var(--surface-hover);stroke:var(--line-strong);stroke-dasharray:none}" +
    ".atk-hit{cursor:pointer;outline:none}.atk-hit:hover .atk-cell,.atk-hit:focus-visible .atk-cell{stroke:var(--acc)}" +
    ".atk-hit:hover .atk-cell.on,.atk-hit:focus-visible .atk-cell.on{fill:var(--acc-soft)}" +
    ".atk-colsel{fill:var(--acc-soft);opacity:.55;stroke:var(--acc);stroke-width:1}" +
    ".atk-dim{opacity:.18}.atk-hd{fill:var(--surface-alt);stroke:var(--line)}.atk-hd.sel{fill:var(--acc-soft);stroke:var(--acc)}" +
    ".atk-ent{fill:var(--surface);stroke:var(--line-strong)}.atk-ent.off{stroke-dasharray:3 4;stroke:var(--line)}" +
    ".atk-arrow{fill:none;stroke:var(--mute);stroke-width:1.2;opacity:.75}.atk-head{fill:var(--mute)}" +
    ".atk-dot{stroke-width:2}.atk-dot.manual{stroke:none}.atk-dot.ring{fill:var(--surface)!important}" +
    ".atk-s-critical{fill:var(--err);stroke:var(--err)}.atk-s-high{fill:var(--warn);stroke:var(--warn)}.atk-s-medium{fill:var(--acc);stroke:var(--acc)}" +
    ".atk-s-low-medium,.atk-s-low,.atk-s-{fill:var(--mute);stroke:var(--mute)}" +
    ".atk-selring{fill:none;stroke:var(--ink);stroke-width:2}" +
    ".atk-sec{border:1px solid var(--line);border-radius:var(--rad);background:var(--surface);padding:0 16px 12px;min-width:0}" +
    ".atk-sec>h4{margin:0 -16px 10px;padding:8px 16px;border-bottom:1px solid var(--line);background:var(--surface-alt);border-radius:var(--rad) var(--rad) 0 0;font-size:11.5px;letter-spacing:.06em;text-transform:uppercase;color:var(--ink-2)}" +
    ".atk-detail{margin-top:14px}.atk-head2{display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 14px;margin:0 0 10px}" +
    ".atk-head2 h3{margin:0}.atk-head2 .atk-meta{margin:0}" +
    ".atk-cols{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px;align-items:start;margin-top:14px}.atk-col{display:grid;gap:14px;min-width:0}" +
    "@media(max-width:1000px){.atk-cols{grid-template-columns:1fr}}" +
    ".atk-sev{display:inline-block;padding:1px 8px;border-radius:10px;font-size:11px;font-weight:600;border:1px solid var(--line);background:var(--surface-alt);color:var(--ink-2)}" +
    ".atk-sev.critical{background:var(--err-bg);color:var(--err)}.atk-sev.high{background:var(--warn-bg);color:var(--warn)}.atk-sev.medium{background:var(--acc-soft);color:var(--acc)}" +
    ".atk-none{color:var(--mute);font-style:italic;margin:6px 0}.atk-meta{color:var(--mute);font-size:12.5px;margin:2px 0 8px}" +
    ".atk-tw{overflow-x:auto}.atk-t{border-collapse:collapse;width:100%;font-size:12.5px}" +
    ".atk-t td:first-child{white-space:nowrap}.atk-md.mdv{border:0;background:none;padding:0;box-shadow:none;margin:0}.atk-md.mdv>*:first-child{margin-top:0}.atk-t th,.atk-t td{border-bottom:1px solid var(--line);padding:6px 9px;text-align:left;vertical-align:top}.atk-t th{background:var(--surface-alt);color:var(--ink-2);font-size:11.5px;white-space:nowrap}" +
    ".atk-t tr.pick{cursor:pointer}.atk-t tr.pick:hover td{background:var(--surface-hover)}.atk-t tr.sel td{background:var(--acc-soft)}.atk-t td small{color:var(--mute)}" +
    ".atk-code{margin:6px 0 12px}.atk-code>small{color:var(--mute);display:block;margin-bottom:2px}" +
    ".atk-code pre,.atk-md pre{overflow-x:auto;padding:9px 12px;border:1px solid var(--line);border-radius:var(--rad-sm);background:var(--surface-alt);font:12px/1.5 var(--font-mono)}" +
    ".atk-mod{margin:0 0 14px}.atk-mod h5{margin:0 0 2px;font:600 12.5px var(--font-mono)}" +
    ".atk-fold{margin:8px 0 0;border:1px solid var(--line);border-radius:var(--rad-sm)}.atk-fold>summary{cursor:pointer;padding:6px 10px;font-weight:600;font-size:12.5px}.atk-fold>div{padding:0 12px 8px}" +
    ".atk-foot{color:var(--mute);font-size:12px;margin:10px 0 0}" +
    ".atk-clip{max-height:3.4em;overflow:hidden;-webkit-mask-image:linear-gradient(#000 45%,transparent);mask-image:linear-gradient(#000 45%,transparent)}.atk-clip.open{max-height:none;-webkit-mask-image:none;mask-image:none}" +
    ".atk-more{display:block;margin:2px 0 8px;padding:0;border:0;background:none;color:var(--acc);font:12.5px var(--font-sans);cursor:pointer}.atk-more:hover{text-decoration:underline}" +
    "details.atk-fold,details.atk-fold[open]{background:none;box-shadow:none;margin:8px 0 0;padding:0;border:1px solid var(--line);border-radius:var(--rad-sm)}.atk-fold>summary{min-height:0;padding:6px 10px}";

  /* text hygiene: the data contains long dashes and arrows */
  function clean(v) { return String(v == null ? "" : v).replace(/\u2014/g, "-").replace(/\u2192/g, "->").replace(/\u2190/g, "<-").replace(/\u2191/g, "(up)").replace(/\u2193/g, "(down)"); }
  function esc(v) { return e(clean(v)); }
  function none() { return '<p class="atk-none">' + NONE + "</p>"; }
  function inl(s) { return esc(s).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>"); }

  /* ACC.md has no tables: render runs of "|" lines as a table outside code fences, pass the rest on. */
  function table(lines) {
    var rows = lines.map(function (l) { return l.trim().replace(/^\||\|$/g, "").split("|").map(function (c) { return c.trim(); }); })
      .filter(function (r) { return !r.every(function (c) { return /^:?-{2,}:?$/.test(c); }); });
    var head = rows.shift() || [];
    return '<div class="atk-tw"><table class="atk-t"><thead><tr>' + head.map(function (c) { return "<th>" + inl(c) + "</th>"; }).join("") + "</tr></thead><tbody>" +
      rows.map(function (r) { return "<tr>" + r.map(function (c) { return "<td>" + inl(c) + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>";
  }
  /* ACC.md makes one paragraph per source line: join hard-wrapped continuation lines first. */
  function unwrap(lines) {
    var out = [], fence = false, block = /^\s*([-*]\s|\d+\.\s|#|>|---|```|\|)/;
    lines.forEach(function (l) {
      var prev = out.length ? out[out.length - 1] : "";
      if (/^```/.test(l)) fence = !fence;
      var join = !fence && l.trim() && !block.test(l) && prev.trim() && !/^(#|---|```|\|)/.test(prev) && !(/^```/.test(prev));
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
        flush(); out.push(table(t));
      } else { buf.push(lines[i++]); }
    }
    flush();
    return '<div class="mdv atk-md">' + out.join("") + "</div>";
  }
  /* Long prose collapses to its first lines; blocks with a table stay open. State lives in root.__atkState so a re-render keeps it. */
  function clip(key, html, st) {
    if (/<table/.test(html) || html.replace(/<[^>]+>/g, "").length < 200) return html;
    var open = !!(st.more && st.more[key]);
    return '<div class="atk-clip' + (open ? " open" : "") + '">' + html + '</div><button type="button" class="atk-more" data-atk-more="' + esc(key) + '" aria-expanded="' + open + '">' + (open ? "Show less" : "Show more") + "</button>";
  }
  function code(text) { return "<pre><code>" + esc(text) + "</code></pre>"; }
  function fold(title, inner, open) { return '<details class="atk-fold"' + (open ? " open" : "") + "><summary>" + esc(title) + "</summary><div>" + inner + "</div></details>"; }
  function level(f) { return f.severity && SEV[f.severity.level] ? f.severity.level : ""; }
  function sev(f) { return '<span class="atk-sev ' + esc(level(f)) + '" title="' + esc(f.severity.raw) + '">' + esc(f.severity.level || f.severity.raw) + "</span>"; }
  function section(title, inner) { return '<section class="atk-sec"><h4>' + esc(title) + "</h4>" + inner + "</section>"; }

  /* ---- data model ---- */
  function matches(f, st) { return (!st.layer || f.layer.code === st.layer) && (!st.found || f.foundBy === st.found); }
  function allFound(all) { return Array.from(new Set([].concat.apply([], all.map(function (c) { return c.findings.map(function (f) { return f.foundBy; }); })).filter(Boolean))).sort(); }
  function allFindings(all) { return [].concat.apply([], all.map(function (c) { return c.findings; })); }

  /* The module a finding came from: the attack ID that opens its "code finding" text (for example "RP-003 - no single code bug ..."). */
  function moduleFor(cat, f) {
    var m = /^\s*([A-Z]{2,5}-\d{3})/.exec(f.codeFinding || "");
    return m ? cat.modules.filter(function (x) { return x.attackId === m[1]; }) : [];
  }
  function moduleLabel(m) { return m.attackId || m.file.split("_")[0].toUpperCase(); }
  function entryOf(m) {
    var hits = {};
    (m.endpoints || []).forEach(function (p) { ENTRIES.forEach(function (en) { if (en.paths.indexOf(p) >= 0) hits[en.key] = true; }); });
    if (!(m.endpoints || []).length) hits.none = true;
    return Object.keys(hits);
  }
  function hasEndpointData(all) { return all.some(function (c) { return c.modules.some(function (m) { return Array.isArray(m.endpoints); }); }); }

  function model(all, layers) {
    var linked = {}, cells = {}, arrows = {}, perEntry = {};
    all.forEach(function (c) {
      c.findings.forEach(function (f) {
        var mods = moduleFor(c, f), key = c.id + "|" + f.layer.code;
        linked[f.id] = mods;
        (cells[key] = cells[key] || []).push(f);
        mods.forEach(function (m) { entryOf(m).forEach(function (k) { arrows[k + "|" + f.layer.code] = true; }); });
      });
      c.modules.forEach(function (m) { entryOf(m).forEach(function (k) { perEntry[k] = (perEntry[k] || 0) + 1; }); });
    });
    var used = {};
    Object.keys(linked).forEach(function (id) { linked[id].forEach(function (m) { used[m.file] = true; }); });
    return { linked: linked, cells: cells, arrows: arrows, perEntry: perEntry, used: used, layers: layers };
  }

  /* ---- schematic ---- */
  function geo(nCat, nLay) {
    var xl = G.ent + G.gap, xc = xl + G.lab, top = G.head, bot = top + nLay * G.rh;
    return { xl: xl, xc: xc, top: top, bot: bot, modTop: bot + G.gapMod, w: xc + nCat * G.cw + 2, h: bot + G.gapMod + G.mod };
  }
  function txt(x, y, s, cls, anchor) { return '<text x="' + x + '" y="' + y + '" class="' + (cls || "") + '"' + (anchor ? ' text-anchor="' + anchor + '"' : "") + ">" + esc(s) + "</text>"; }
  function wrapWords(s, max, limit) {
    var lines = [], cur = "";
    String(s).replace(/\/(?! )/g, "/ ").split(" ").forEach(function (w) {
      if (cur && (cur + " " + w).length > max) { lines.push(cur); cur = w; } else cur = cur ? cur + " " + w : w;
    });
    if (cur) lines.push(cur);
    return lines.slice(0, limit || 3);
  }
  function layerDim(code, st) { return st.layer && st.layer !== code ? " atk-dim" : ""; }

  function bandRow(g, li, layer, count, st) {
    var y = g.top + li * G.rh, dim = layerDim(layer.code, st);
    var name = wrapWords(layer.name, 15, 3).map(function (l, i) { return txt(g.xl + 34, y + 23 + i * 13, l, "b"); }).join("");
    return '<g class="' + dim.trim() + '"><rect x="0" y="' + y + '" width="' + g.w + '" height="' + G.rh + '" class="atk-band' + (li % 2 ? " alt" : "") + '"/>' +
      '<rect x="' + g.xl + '" y="' + (y + 3) + '" width="' + (G.lab - 6) + '" height="' + (G.rh - 6) + '" rx="5" class="atk-slab' + (count ? " on" : "") + '"/>' +
      txt(g.xl + 10, y + 23, layer.code, "m b") + name +
      txt(g.xl + 10, y + G.rh - 10, count ? count + (count === 1 ? " finding" : " findings") : "no finding", "mute") + "</g>";
  }
  function headerCell(g, ci, c, st) {
    var x = g.xc + ci * G.cw, sel = st.sel === c.id, nf = c.findings.length, nm = c.modules.length;
    var name = wrapWords(c.name, 13).map(function (l, i) { return txt(x + G.cw / 2, 38 + i * 12, l, "mute", "middle"); }).join("");
    return '<g class="atk-hit" data-atk-cat="' + esc(c.id) + '" tabindex="0" role="button" aria-label="' + esc(c.name) + '"><title>' + esc(c.name + ": " + nf + " findings, " + nm + " modules") + "</title>" +
      '<rect x="' + (x + 2) + '" y="6" width="' + (G.cw - 4) + '" height="' + (G.head - 12) + '" rx="5" class="atk-hd' + (sel ? " sel" : "") + '"/>' +
      txt(x + G.cw / 2, 25, c.id, "m b" + (sel ? " acc" : ""), "middle") + name +
      txt(x + G.cw / 2, G.head - 10, nf + "F " + nm + "M", "m mute", "middle") + "</g>";
  }
  function dot(f, cx, cy, st, mod) {
    var lv = level(f), r = SEV[lv] || 4, sel = st.finding === f.id, dim = matches(f, st) ? "" : " atk-dim", by = f.foundBy === "manual" ? "manual" : "ring";
    return '<g class="atk-hit' + dim + '" data-atk-cat="' + esc(mod.cat) + '" data-atk-find="' + esc(f.id) + '" tabindex="0" role="button" aria-label="' + esc(f.id + " " + f.title) + '">' +
      "<title>" + esc(f.id + " (" + (lv || f.severity.raw) + ", " + f.layer.code + ", found by " + f.foundBy + "): " + f.title) + "</title>" +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" class="atk-dot atk-s-' + esc(lv) + " " + by + '"/>' + (sel ? '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r + 4) + '" class="atk-selring"/>' : "") +
      txt(cx, cy + 20, f.id.replace("FIND-", ""), "m", "middle") + "</g>";
  }
  function dataCell(g, ci, ri, c, fs, md_, st) {
    var x = g.xc + ci * G.cw, y = g.top + ri * G.rh, n = fs.length, step = Math.min(26, (G.cw - 14) / n), x0 = x + G.cw / 2 - (n - 1) * step / 2;
    var ids = [], seen = {};
    fs.forEach(function (f) { (md_.linked[f.id] || []).forEach(function (m) { if (!seen[m.file]) { seen[m.file] = 1; ids.push(moduleLabel(m)); } }); });
    var shown = ids.length > 3 ? ids.slice(0, 2).concat(["+" + (ids.length - 2) + " more"]) : ids;
    var label = (shown.length ? shown : ["no module"]).map(function (l, i) { return txt(x + G.cw / 2, y + 52 + i * 10, l, "m" + (ids.length ? "" : " mute"), "middle"); }).join("");
    return fs.map(function (f, i) { return dot(f, x0 + i * step, y + 20, st, { cat: c.id }); }).join("") + label;
  }
  function cells(all, g, md_, st) {
    var out = "";
    md_.layers.forEach(function (layer, ri) {
      all.forEach(function (c, ci) {
        var fs = md_.cells[c.id + "|" + layer.code] || [], x = g.xc + ci * G.cw, y = g.top + ri * G.rh;
        out += '<g class="' + layerDim(layer.code, st).trim() + '"><g class="atk-hit" data-atk-cat="' + esc(c.id) + '" tabindex="-1"><rect x="' + (x + 3) + '" y="' + (y + 3) + '" width="' + (G.cw - 6) + '" height="' + (G.rh - 6) + '" rx="4" class="atk-cell' + (fs.length ? " on" : "") + '"/>' +
          (fs.length ? "" : "<title>" + esc(layer.code + " x " + c.id + ": no finding") + "</title>") + "</g>" + (fs.length ? dataCell(g, ci, ri, c, fs, md_, st) : "") + "</g>";
      });
    });
    return out;
  }
  function unlinkedModules(all, g, md_) {
    var y = g.modTop, out = '<rect x="0" y="' + y + '" width="' + g.w + '" height="' + G.mod + '" class="atk-band alt"/>' +
      '<rect x="' + g.xl + '" y="' + (y + 3) + '" width="' + (G.lab - 6) + '" height="' + (G.mod - 6) + '" rx="5" class="atk-slab"/>' +
      txt(g.xl + 10, y + 26, "Modules without", "b") + txt(g.xl + 10, y + 39, "a finding", "b") + txt(g.xl + 10, y + 56, "no layer assigned", "mute");
    all.forEach(function (c, ci) {
      var x = g.xc + ci * G.cw, rest = c.modules.filter(function (m) { return !md_.used[m.file]; });
      out += '<g class="atk-hit" data-atk-cat="' + esc(c.id) + '" tabindex="-1"><rect x="' + (x + 3) + '" y="' + (y + 3) + '" width="' + (G.cw - 6) + '" height="' + (G.mod - 6) + '" rx="4" class="atk-cell' + (rest.length ? " on" : "") + '"/>' +
        rest.slice(0, 4).map(function (m, i) { return "<text x=\"" + (x + G.cw / 2) + "\" y=\"" + (y + 22 + i * 14) + '" class="m" text-anchor="middle"><title>' + esc(m.file) + "</title>" + esc(moduleLabel(m)) + "</text>"; }).join("") + "</g>";
    });
    return out;
  }

  function entryBox(en, idx, n, g, md_) {
    var span = g.bot - g.top, bh = 58, y = g.top + (idx + 0.5) * span / n - bh / 2, cnt = md_.perEntry[en.key] || 0;
    var path = en.paths.length ? en.paths[0] + (en.paths.length > 1 ? "*" : "") : en.key === "mcp" ? "no module" : "no HTTP call";
    var sub = en.key === "mcp" ? "no module yet" : cnt + (cnt === 1 ? " module" : " modules");
    return { y: y + bh / 2, svg: '<g><rect x="2" y="' + y + '" width="' + (G.ent - 4) + '" height="' + bh + '" rx="6" class="atk-ent' + (cnt ? "" : " off") + '"/>' +
      txt(9, y + 20, en.label, "b") + txt(9, y + 34, path, "m mute") + txt(9, y + 48, sub, "mute") +
      "<title>" + esc(en.label + ": " + (en.paths.join(", ") || "no path") + (en.paths.length > 1 ? " (* = all listed paths)" : "")) + "</title></g>" };
  }
  function arrows(g, md_, boxes, st) {
    var out = "";
    boxes.forEach(function (b, bi) {
      md_.layers.forEach(function (layer, li) {
        if (!md_.arrows[b.key + "|" + layer.code]) return;
        var ly = g.top + li * G.rh + G.rh / 2 + (bi - 1.5) * 5, mx = G.ent + G.gap / 2;
        out += '<path class="atk-arrow' + layerDim(layer.code, st) + '" d="M' + (G.ent - 2) + "," + b.y + " C" + mx + "," + b.y + " " + mx + "," + ly + " " + (g.xl - 5) + "," + ly + '"><title>' + esc(b.label + " to " + layer.code + ": a module using this endpoint produced a finding in this layer") + "</title></path>" +
          '<path class="atk-head' + layerDim(layer.code, st) + '" d="M' + (g.xl - 1) + "," + ly + " l-7,-4 l0,8 z\"/>";
      });
    });
    return out;
  }
  function entries(g, md_, on, st) {
    if (!on) return "";
    var boxes = ENTRIES.map(function (en, i) { var b = entryBox(en, i, ENTRIES.length, g, md_); return { key: en.key, label: en.label, y: b.y, svg: b.svg }; });
    return txt(4, 28, "Entry point", "b") + txt(4, 44, "black-box endpoint", "mute") + boxes.map(function (b) { return b.svg; }).join("") + arrows(g, md_, boxes, st);
  }
  function schematic(all, layers, st) {
    var g = geo(all.length, layers.length), md_ = model(all, layers), sel = all.findIndex(function (c) { return c.id === st.sel; });
    var colsel = sel >= 0 ? '<rect x="' + (g.xc + sel * G.cw) + '" y="' + G.head + '" width="' + G.cw + '" height="' + (g.h - G.head) + '" class="atk-colsel"/>' : "";
    return '<svg class="atk-svg" viewBox="0 0 ' + g.w + " " + g.h + '" role="img" aria-label="Attack schematic: nine layers by attack category">' +
      layers.map(function (l, i) { return bandRow(g, i, l, (allFindings(all).filter(function (f) { return f.layer.code === l.code; })).length, st); }).join("") + colsel +
      all.map(function (c, i) { return headerCell(g, i, c, st); }).join("") + cells(all, g, md_, st) + unlinkedModules(all, g, md_) + entries(g, md_, hasEndpointData(all), st) + "</svg>";
  }

  /* ---- toolbar, legend ---- */
  function select(attr, label, values, cur) {
    return '<select ' + attr + ' aria-label="' + esc(label) + '"><option value="">' + esc(label) + "</option>" + values.map(function (v) {
      return '<option value="' + esc(v[0]) + '"' + (cur === v[0] ? " selected" : "") + ">" + esc(v[1]) + "</option>";
    }).join("") + "</select>";
  }
  function toolbar(all, layers, st) {
    var fl = allFindings(all), shown = fl.filter(function (f) { return matches(f, st); }).length;
    return '<div class="atk-top">' + select("data-atk-layer", "All layers", layers.map(function (l) { return [l.code, l.code + " " + l.name]; }), st.layer) +
      select("data-atk-found", "All found-by", allFound(all).map(function (v) { return [v, v]; }), st.found) +
      '<span class="atk-count">' + shown + " of " + fl.length + " findings shown, " + all.length + " categories, " + all.reduce(function (n, c) { return n + c.modules.length; }, 0) + " modules</span></div>";
  }
  function legendDot(lv) { var r = SEV[lv]; return '<svg width="' + (r * 2 + 2) + '" height="' + (r * 2 + 2) + '"><circle cx="' + (r + 1) + '" cy="' + (r + 1) + '" r="' + r + '" class="atk-dot manual atk-s-' + lv + '"/></svg>'; }
  function legend(all) {
    var ai = allFindings(all).filter(function (f) { return f.foundBy !== "manual"; }).length;
    var sevs = ["critical", "high", "medium", "low-medium", "low"].map(function (k) { return "<span>" + legendDot(k) + SEV_LABEL[k] + "</span>"; }).join("");
    return '<div class="atk-leg"><b>Severity</b>' + sevs +
      '<span><svg width="14" height="14"><circle cx="7" cy="7" r="5.5" class="atk-dot manual atk-s-medium"/></svg>found manually</span>' +
      '<span><svg width="14" height="14"><circle cx="7" cy="7" r="5" class="atk-dot ring atk-s-medium"/></svg>found by AI (' + ai + " in the data)</span>" +
      '<span><svg width="26" height="12"><rect x="1" y="1" width="24" height="10" rx="3" class="atk-cell"/></svg>empty: no finding</span>' +
      '<span><svg width="30" height="12"><path d="M1,6 L22,6" class="atk-arrow"/><path d="M29,6 l-7,-4 l0,8 z" class="atk-head"/></svg>module calls this endpoint, finding lies in this layer</span></div>';
  }

  /* ---- detail ---- */
  function secDefinition(c, st) {
    var r = c.registry || {};
    var reg = r.status ? '<p class="atk-meta">Registry (stage 6): ' + inl(r.codeFinding || "") + " &middot; " + inl(r.status) + "</p>" : "";
    return section("Definition", (c.definitionMd ? clip(c.id + ":def", md(c.definitionMd), st) : none()) + reg);
  }
  function moduleBlock(m, st) {
    var head = "<h5>" + esc(m.file) + '</h5><p class="atk-meta">class ' + esc(m.class) + (m.attackId ? " &middot; attack ID " + esc(m.attackId) : "") +
      ((m.endpoints || []).length ? " &middot; calls " + esc(m.endpoints.join(", ")) : "") + "</p>";
    var doc = m.moduleDoc || m.classDoc;
    var excerpt = m.excerpt.length ? fold("Payload code (" + m.excerpt.length + (m.excerpt.length === 1 ? " excerpt)" : " excerpts)"), m.excerpt.map(function (x) {
      return '<div class="atk-code"><small>' + esc(x.kind) + ", lines " + esc(x.lines) + "</small>" + code(x.code) + "</div>";
    }).join("")) : '<p class="atk-none">No payload constants or _payload method marked in this module.</p>';
    return '<div class="atk-mod">' + head + (doc ? clip("mod:" + m.file, md(doc), st) : '<p class="atk-none">No docstring in the module.</p>') + excerpt +
      (m.truncated ? '<p class="atk-meta">Excerpt capped; see the file in red-protocol.</p>' : "") + "</div>";
  }
  function secExample(c, st) { return section("Example payload / module", c.modules.length ? c.modules.map(function (m) { return moduleBlock(m, st); }).join("") : none()); }
  function secTrigger(c, harness, st) {
    var per = c.findings.filter(function (f) { return f.reproductionMd || (f.mitigation && f.mitigation.verification); }).map(function (f) {
      return fold(f.id + ": reproduction and verification", (f.reproductionMd ? "<b>Reproduction</b>" + md(f.reproductionMd) : "") +
        (f.mitigation && f.mitigation.verification ? "<b>Re-test (from the mitigation file)</b>" + md(f.mitigation.verification) : ""), st.finding === f.id);
    }).join("");
    var run = harness ? '<p class="atk-meta">Lab harness for all attacks (red-protocol README):</p>' + code(harness) : "";
    return section("Trigger", per || run ? run + per : none());
  }
  function findingRow(f, mods, st) {
    var by = esc(f.foundBy) + (f.indexFoundBy && f.indexFoundBy !== f.foundBy ? " <small>(findings index: " + esc(f.indexFoundBy) + ")</small>" : "");
    var post = esc(f.postStatus) + (f.postRetests.length ? "<br><small>re-test files: " + esc(f.postRetests.join(", ")) + "</small>" : "");
    var how = f.assignedBy !== "code finding" ? "<br><small>assigned via " + esc(f.assignedBy) + (f.categoryHeader ? "; Category header: " + esc(f.categoryHeader) : "") + "</small>" : "";
    var mm = mods.length ? mods.map(function (m) { return esc(moduleLabel(m)); }).join(", ") : "<small>none linked</small>";
    return '<tr class="pick' + (st.finding === f.id ? " sel" : "") + '" data-atk-find="' + esc(f.id) + '"><td>' + esc(f.id) + "</td><td>" + esc(f.title) + ' <button type="button" class="atk-path" data-eco-path="' + esc(f.id) + '" title="Show the attack path on the architecture diagram">Path</button>' + how + "</td><td>" + esc(f.layer.code + " " + f.layer.name) + "</td><td>" + sev(f) +
      (f.severity.raw !== f.severity.level ? "<br><small>" + esc(f.severity.raw) + "</small>" : "") + "</td><td>" + by + "</td><td>" + mm + "</td><td>" + esc(f.preStatus) + "</td><td>" + post + "</td></tr>";
  }
  function secFindings(c, st, md_) {
    var fs = c.findings.filter(function (f) { return matches(f, st); });
    if (!fs.length) return section("Findings", c.findings.length ? '<p class="atk-none">No finding matches the current filter (' + c.findings.length + " in this category).</p>" : none());
    var rows = fs.map(function (f) { return findingRow(f, md_.linked[f.id] || [], st); }).join("");
    var full = fs.map(function (f) { return fold(f.id + ": full finding", md(f.md), st.finding === f.id); }).join("");
    return section("Findings", '<div class="atk-tw"><table class="atk-t"><thead><tr><th>ID</th><th>Title</th><th>Layer</th><th>Severity</th><th>Found by</th><th>Module</th><th>Pre status</th><th>Post status</th></tr></thead><tbody>' + rows + "</tbody></table></div>" + full);
  }
  function secMitigation(c, st) {
    var fs = c.findings.filter(function (f) { return matches(f, st); });
    if (!fs.length) return section("Mitigation", none());
    return section("Mitigation", fs.map(function (f) {
      return f.mitigation ? fold(f.id + ": " + (f.mitigation.status || "status not stated"), md(f.mitigation.md), st.finding === f.id) : '<p class="atk-none">' + esc(f.id) + ": no mitigation file in red-protocol.</p>";
    }).join(""));
  }
  function secReferences(c, st) {
    var inRes = {};
    ((window.RESEARCH && window.RESEARCH.papers) || []).forEach(function (p) { inRes[p.id] = true; });
    var ax = c.arxiv.map(function (id) {
      return '<li><a href="https://arxiv.org/abs/' + esc(id) + '" target="_blank" rel="noopener noreferrer">arXiv ' + esc(id) + "</a>" + (inRes[id] ? " (reading note in the Research tab)" : "") + "</li>";
    }).join("");
    var mit = c.findings.filter(function (f) { return f.mitigation && f.mitigation.references; }).map(function (f) { return "<b>" + esc(f.id) + "</b>" + clip("ref:" + f.id, md(f.mitigation.references), st); }).join("");
    return section("References", ax || mit ? (ax ? '<p class="atk-meta">arXiv identifiers mentioned in the definition and finding files:</p><ul>' + ax + "</ul>" : "") + mit : none());
  }
  function detail(c, st, harness, md_) {
    var left = secDefinition(c, st) + section("How it works", c.howMd ? clip(c.id + ":how", md(c.howMd), st) : none()) + secReferences(c, st);
    var right = secExample(c, st) + secTrigger(c, harness, st) + secMitigation(c, st);
    return '<div class="atk-detail"><div class="atk-head2"><h3>' + esc(c.id) + " &middot; " + esc(c.name) + '</h3><p class="atk-meta">' + c.findings.length + " findings &middot; " + c.modules.length + " modules</p></div>" +
      secFindings(c, st, md_) + '<div class="atk-cols"><div class="atk-col">' + left + '</div><div class="atk-col">' + right + "</div></div>" +
      '<div style="margin-top:14px">' + ACC.noteBox("atk-" + c.id, "Notes on " + c.name) + "</div></div>";
  }

  function injectCss() {
    if (document.getElementById("atk-css") || !document.head || !document.createElement) return;
    var s = document.createElement("style"); s.id = "atk-css"; s.textContent = CSS; document.head.appendChild(s);
  }
  function pickCategory(root, id, findingId) {
    var st = root.__atkState;
    st.sel = id; st.finding = findingId || "";
    root.__atkRender();
  }
  function bind(root) {
    if (root.dataset.atkBound) return;
    root.dataset.atkBound = "1";
    root.addEventListener("click", function (ev) {
      var mb = ev.target.closest("[data-atk-more]");
      if (mb) {
        var st = root.__atkState, k = mb.dataset.atkMore, on = !(st.more && st.more[k]);
        (st.more = st.more || {})[k] = on; mb.previousElementSibling.classList.toggle("open", on); mb.textContent = on ? "Show less" : "Show more"; mb.setAttribute("aria-expanded", on);
        return;
      }
      var f = ev.target.closest("[data-atk-find]"), c = ev.target.closest("[data-atk-cat]");
      if (f && f.closest("tr")) { root.__atkState.finding = f.dataset.atkFind; root.__atkRender(); return; }
      if (f) pickCategory(root, f.dataset.atkCat, f.dataset.atkFind);
      else if (c) pickCategory(root, c.dataset.atkCat, "");
    });
    root.addEventListener("keydown", function (ev) {
      if (ev.key !== "Enter" && ev.key !== " ") return;
      var t = ev.target.closest && ev.target.closest("svg [data-atk-cat]");
      if (t) { ev.preventDefault(); pickCategory(root, t.dataset.atkCat, t.dataset.atkFind || ""); }
    });
    root.addEventListener("change", function (ev) {
      var t = ev.target, s = root.__atkState;
      if (t.matches("[data-atk-layer]")) s.layer = t.value; else if (t.matches("[data-atk-found]")) s.found = t.value; else return;
      root.__atkRender();
    });
  }

  window.EXT = window.EXT || [];
  window.EXT.push({
    view: "v22", label: "Attacks", group: "Knowledge", after: "CVE inventory",
    desc: "Where, on which layer and with what: attack schematic and details from red-protocol",
    fn: function () {
      var root = document.getElementById("v22");
      if (!root) return;
      var all = Array.isArray(window.ATTACKS) ? window.ATTACKS : [], layers = window.ATTACK_LAYERS || [], meta = window.ATTACKS_META || {};
      var st = root.__atkState = root.__atkState || { sel: "", finding: "", layer: "", found: "" };
      injectCss();
      function render() {
        if (!all.length) { root.innerHTML = '<p class="atk-none">The attack data is not loaded. Run tools/scripts/export_redprotocol.py to create 05_milestones/data/attacks.js.</p>'; return; }
        var cur = all.find(function (c) { return c.id === st.sel; });
        if (!cur) { cur = all.find(function (c) { return c.findings.length; }) || all[0]; st.sel = cur.id; }
        root.innerHTML = toolbar(all, layers, st) + legend(all) + '<div class="atk-scroll">' + schematic(all, layers, st) + "</div>" +
          '<p class="atk-foot">Layers are proposed in the findings and still to verify. Modules without a finding have no layer. Entry points are read from the HTTP paths the module code calls; MCP has no module yet.</p>' +
          detail(cur, st, meta.harness, model(all, layers)) +
          '<p class="atk-foot">Source: ' + esc(meta.source || "red-protocol") + ", exported " + esc(meta.built || "") + ".</p>";
      }
      root.__atkRender = render;
      bind(root);
      render();
    }
  });
})();

/* Jump from a finding to its attack path on the blueprint (Ecosystem tab reads S.eco_focus). */
(function () {
  if (window.__atkPathHook) return; window.__atkPathHook = true;
  document.addEventListener("click", function (ev) {
    var b = ev.target && ev.target.closest && ev.target.closest("[data-eco-path]");
    if (!b) return;
    ev.preventDefault(); ev.stopPropagation();
    S.eco_focus = b.getAttribute("data-eco-path"); sv();
    var i = TABS.findIndex(function (t) { return t[1] === "Ecosystem"; });
    if (i >= 0) show(i);
  }, true);
  var st = document.createElement("style"); st.id = "atk-path-css";
  st.textContent = ".atk-path{margin-left:6px;font:500 11px/1.5 var(--font-sans);color:var(--acc);background:transparent;border:1px solid var(--line-strong);border-radius:999px;padding:0 8px;cursor:pointer}.atk-path:hover{background:var(--acc-soft)}";
  document.head.appendChild(st);
})();
