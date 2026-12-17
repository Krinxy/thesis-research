/* Literature: source library from the Zotero snapshot (window.LIBRARY, made by tools/scripts/export_library.py).
   Replaces the old Literature tab. Prefix: lib. Uses window.LIBUI from papers.js (resolved at render time).
   Own state: S.lib_repo[id] = "use|discuss|reject|open" for tool repositories. */
(function () {
  "use strict";
  var KINDS = ["Papers", "GitHub & tools", "Grey literature", "Other"];
  var TYPES = { preprint: "Preprint", webpage: "Webpage", document: "Document", conferencePaper: "Conference paper", journalArticle: "Journal article", report: "Report", book: "Book", bookSection: "Book section", repository: "Repository" };
  var SCR = { include: ["Include", "ok"], exclude: ["Exclude", "err"], unsicher: ["To check", "warn"] };
  var EV = { konzept: "Concept", poc: "Proof of concept", empirisch: "Empirical", vn: "vn (to check)", unklar: "Unclear" };
  var REPO = [{ v: "use", label: "Use" }, { v: "discuss", label: "Discuss" }, { v: "reject", label: "Reject" }, { v: "open", label: "Open" }];
  var REPOL = { use: "Use", discuss: "Discuss", reject: "Reject", open: "Open" };
  var EXTRA = { report_id: "Report ID", "report-id": "Report ID", verify: "Verification (Zotero Extra)", note: "Note (Zotero Extra, German)", batch: "Batch", "Abstract-Screening": "Abstract screening (German)", Hinweis: "Hint (German)", arXiv: "arXiv", "weitere URLs": "More URLs", Published: "Published (German)" };
  var TAG_ORDER = ["scr", "ev", "peer", "src", "owasp", "stride", "linddun", "cluster", "cat", "mapping"];
  var TAG_OPEN = ["tag_scr", "tag_ev", "tag_peer", "tag_src"];

  function U() { return window.LIBUI; }
  function esc(v) { return U().esc(v); }
  function repoState() { return typeof S === "object" && S ? (S.lib_repo = S.lib_repo || {}) : {}; }
  function repoStatus(x) { return repoState()[x.id] || "open"; }
  function tagVals(x, prefix) { var n = prefix.length + 1; return x.tags.filter(function (t) { return t.indexOf(prefix + ":") === 0; }).map(function (t) { return t.slice(n); }); }
  function prefixOf(t) { var i = t.indexOf(":"); return i > 0 ? t.slice(0, i) : "(untagged)"; }
  function one(x, prefix) { return tagVals(x, prefix)[0] || ""; }
  function extraVal(x, key) { var r = (x.extra || []).filter(function (p) { return p[0] === key; })[0]; return r ? r[1] : ""; }
  function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
  function isCand(x) { return x.candidate === true; }
  function srcStatus(x) { return isCand(x) ? "Candidate" : "In Zotero"; }
  function css() {
    if (document.getElementById("lib-cand-css")) return;
    var st = document.createElement("style");
    st.id = "lib-cand-css";
    st.textContent = ".lib-cand{display:inline-block;margin-left:8px;border:1px solid var(--line-strong);border-radius:var(--rad-sm);padding:0 6px;font-size:10.5px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:var(--ink-2);background:transparent;vertical-align:1px}";
    document.head.appendChild(st);
  }
  function authors(x) { var c = x.creators || []; return c.length > 3 ? c.slice(0, 3).join(", ") + " et al." : c.join(", "); }

  /* ----- cells ----- */
  function titleCell(x) {
    var sub = x.kind === "GitHub & tools" && x.repo ? x.repo.description || "" : authors(x) + (x.venue ? " / " + x.venue : "");
    return '<div class="lib-t">' + esc(x.title) + (isCand(x) ? '<span class="lib-cand" title="' + esc(x.status || "Candidate") + '">Candidate</span>' : "") + '</div><div class="lib-s">' + esc(sub || "no creators in the export") + "</div>";
  }
  function screenCell(x) {
    if (x.type === "repository") return U().dot(repoStatus(x) === "use" ? "ok" : repoStatus(x) === "reject" ? "err" : repoStatus(x) === "discuss" ? "acc" : "off", REPOL[repoStatus(x)]);
    var v = one(x, "scr"), d = SCR[v];
    return d ? U().dot(d[1], d[0]) : '<span class="lib-mute">-</span>';
  }
  function plain(v) { return v ? esc(v) : '<span class="lib-mute">-</span>'; }
  function idCell(x) {
    var parts = [];
    if (x.arxiv) parts.push(U().link("https://arxiv.org/abs/" + x.arxiv, "arXiv"));
    if (x.doi) parts.push(U().link("https://doi.org/" + x.doi, "DOI"));
    if (!parts.length && x.url) parts.push(U().link(x.url, "Link"));
    return parts.join(" ") || '<span class="lib-mute">-</span>';
  }
  function repoStatusCell(x) { return U().seg(REPO, repoStatus(x), 'data-lib-act="repo"'); }

  function libColumns(state) {
    if (state.seg === "GitHub & tools") {
      return [
        { id: "title", label: "Repository", sort: function (x) { return x.title; }, html: titleCell },
        { id: "owner", label: "Owner", w: "130px", sort: function (x) { return (x.creators || [])[0] || ""; }, html: function (x) { return plain((x.creators || [])[0]); } },
        { id: "lang", label: "Language", w: "100px", sort: function (x) { return x.repo && x.repo.language; }, html: function (x) { return plain(x.repo && x.repo.language); } },
        { id: "lic", label: "License", w: "150px", sort: function (x) { return x.repo && x.repo.license; }, html: function (x) { return plain(x.repo && x.repo.license); } },
        { id: "last", label: "Last commit", w: "104px", sort: function (x) { return x.repo && x.repo.last_commit; }, html: function (x) { return plain(x.repo && x.repo.last_commit); } },
        { id: "status", label: "My decision", w: "210px", sort: function (x) { return x.type === "repository" ? repoStatus(x) : ""; }, html: function (x) { return x.type === "repository" ? repoStatusCell(x) : '<span class="lib-mute">-</span>'; } },
        { id: "link", label: "Link", w: "60px", html: idCell }
      ];
    }
    return [
      { id: "title", label: "Title", sort: function (x) { return x.title; }, html: titleCell },
      { id: "year", label: "Year", w: "64px", cls: "r", sort: function (x) { return x.year; }, html: function (x) { return plain(x.year); } },
      { id: "type", label: "Type", w: "118px", sort: function (x) { return TYPES[x.type] || x.type; }, html: function (x) { return plain(TYPES[x.type] || x.type); } },
      { id: "scr", label: "Screening", w: "92px", sort: function (x) { return one(x, "scr"); }, html: screenCell },
      { id: "ev", label: "Evidence", w: "108px", sort: function (x) { return one(x, "ev"); }, html: function (x) { return plain(EV[one(x, "ev")] || one(x, "ev")); } },
      { id: "peer", label: "Peer", w: "54px", sort: function (x) { return one(x, "peer"); }, html: function (x) { return plain(cap(one(x, "peer"))); } },
      { id: "src", label: "Source", w: "84px", sort: function (x) { return one(x, "src"); }, html: function (x) { return plain(cap(one(x, "src"))); } },
      { id: "link", label: "Link", w: "92px", html: idCell }
    ];
  }

  /* ----- facets ----- */
  function tagFacets(all) {
    var seen = {};
    all.forEach(function (x) { x.tags.forEach(function (t) { seen[prefixOf(t)] = 1; }); });
    var pre = Object.keys(seen).sort(function (a, b) { var i = TAG_ORDER.indexOf(a), j = TAG_ORDER.indexOf(b); return (i < 0 ? 99 : i) - (j < 0 ? 99 : j) || a.localeCompare(b); });
    return pre.map(function (p) {
      return { id: "tag_" + p, label: "Tag " + p + ":", get: function (x) { var t = x.tags.filter(function (v) { return prefixOf(v) === p; }); return t.length ? t : ["(none)"]; }, vl: function (v) { return v === "(none)" ? "(none)" : v.slice(p.length + 1); }, sort: p === "owasp" ? "key" : "count" };
    });
  }
  function distinct(all, fn) { var m = {}; all.forEach(function (x) { [].concat(fn(x)).forEach(function (v) { m[v] = 1; }); }); return Object.keys(m); }
  function facets(all) {
    var out = [
      { id: "type", label: "Type", get: function (x) { return x.type; }, vl: function (v) { return TYPES[v] || v; } },
      { id: "year", label: "Year", get: function (x) { return x.year ? String(x.year) : "n/a"; }, sort: "keydesc" }
    ];
    if (distinct(all, function (x) { return x.collections; }).length > 1) out.push({ id: "coll", label: "Collection", get: function (x) { return x.collections.length ? x.collections : ["(none)"]; } });
    out = out.concat(tagFacets(all));
    out.push({ id: "verify", label: "Verification", get: function (x) { return extraVal(x, "verify") || "(not stated)"; } });
    if (all.some(isCand)) out.splice(1, 0, { id: "sstat", label: "Source status", get: srcStatus, sort: ["In Zotero", "Candidate"] });
    if (all.some(function (x) { return x.type === "repository"; })) {
      out.push({ id: "rstat", label: "My decision (repos)", get: function (x) { return x.type === "repository" ? REPOL[repoStatus(x)] : "(not a repo)"; }, sort: ["Use", "Discuss", "Reject", "Open"] });
      out.push({ id: "rlang", label: "Language (repos)", get: function (x) { return (x.repo && x.repo.language) || "(not stated)"; } });
    }
    return out;
  }

  /* ----- detail ----- */
  function tagChips(x) { return x.tags.length ? x.tags.map(function (t) { return '<span class="lib-tag">' + esc(t) + "</span>"; }).join("") : ""; }
  function repoDetail(x) {
    var r = x.repo || {}, U_ = U();
    return '<p><span class="lib-badge">LLM reading, unverified</span> <span class="lib-mute">Fields below come from a research agent, not from a checked source. Verified by the author: ' + (r.verified_by_author === true ? "yes" : "no") + ".</span></p>" +
      U_.kv([["Description", r.description], ["Summary", r.summary], ["License", r.license || "not stated"], ["Language", r.language || "not stated"], ["Stars", r.stars != null ? String(r.stars) : r.stars_checked], ["Created", r.created], ["Last commit", r.last_commit], ["Archived", r.archived == null ? "" : r.archived ? "Yes" : "No"], ["Relevance", r.relevance], ["Intended use", r.use_in_thesis], ["Risk note", r.risk_note], ["Agent recommendation", r.recommendation], ["Hugging Face", r.huggingface], ["Source", [r.source, r.checked ? "checked " + r.checked : ""].filter(Boolean).join(", ")], ["Verified by author", r.verified_by_author === false ? "No" : r.verified_by_author === true ? "Yes" : ""], ["Owner", (x.creators || [])[0]], ["Repository", U_.link(x.url, x.url), true]]) +
      '<h5>My decision</h5>' + repoStatusCell(x);
  }
  function candDetail(x) {
    if (!isCand(x)) return "";
    var tier = x.tier ? "Tier " + x.tier.slice(1) + " (" + x.tier + ")" : "";
    var rows = [["Status", x.status], ["Tier", tier], ["Relevance", x.relevance != null ? x.relevance + " / 5" : ""], ["Proposed layers", (x.layers || []).join(", ")], ["Needs manual check", x.needs_manual], ["Verification", x.verify_status], ["Notes", x.notes], ["Dry-run file", x.csv_source]];
    return '<p><span class="lib-cand" style="margin-left:0">Candidate</span> <span class="lib-mute">Not in Zotero yet. From the dry-run CSV; nothing was pushed.</span></p>' + U().kv(rows);
  }
  function itemDetail(x) {
    var U_ = U();
    var links = [x.arxiv ? U_.link("https://arxiv.org/abs/" + x.arxiv, "arXiv " + x.arxiv) : "", x.doi ? U_.link("https://doi.org/" + x.doi, "DOI " + x.doi) : "", x.url && !(x.arxiv && x.url.indexOf(x.arxiv) >= 0) ? U_.link(x.url, x.url) : ""].filter(Boolean).join("<br>");
    var extra = (x.extra || []).map(function (p) { return [p[0] ? EXTRA[p[0]] || p[0] : "Extra", p[1]]; });
    return candDetail(x) + (x.abstract ? "<h5>Abstract</h5><p>" + esc(x.abstract) + "</p>" : "") +
      U_.kv([["Authors", (x.creators || []).join("; ")], ["Date", x.date], ["Type", TYPES[x.type] || x.type], ["Venue", x.venue], ["Links", links, true], ["Collections", (x.collections || []).join(", ")], ["Added", (x.added || "").slice(0, 10)], ["Changed", (x.modified || "").slice(0, 10)], ["Zotero key", isCand(x) ? "" : x.id]].concat(extra)) +
      (x.tags.length ? "<h5>Tags</h5>" + tagChips(x) : "");
  }
  function detail(x) { return x.type === "repository" ? repoDetail(x) : itemDetail(x); }

  function act(x, a, v) {
    if (a !== "repo") return;
    repoState()[x.id] = v;
    if (typeof sv === "function") sv();
  }

  function note(all, meta) {
    var zot = meta.zotero_items != null ? meta.zotero_items : all.length - (meta.repo_items || 0);
    var s = "<b>" + all.length + " items</b>: " + zot + " from <b>" + esc(meta.source || "01_literature/data/zotero_library.json") + "</b> (Zotero snapshot; Zotero is not queried live" + (meta.latest_change ? ", latest item change " + esc(meta.latest_change.slice(0, 10)) : "") + ")";
    if (meta.repo_items) s += " and " + meta.repo_items + " tools from <b>" + esc(meta.repo_source) + "</b>";
    s += ". Exported " + esc(meta.generated || "to check") + ".";
    if (meta.candidate_items) s += " Plus <b>" + meta.candidate_items + " candidates</b> from the dry-run CSV" + (meta.candidate_sources && meta.candidate_sources.length > 1 ? "s" : "") + " (" + esc((meta.candidate_sources || []).join(", ")) + "), not in Zotero; they carry a Candidate chip.";
    if (!all.some(function (x) { return x.abstract; })) s += " The snapshot holds no abstracts.";
    return s;
  }
  var KEY = '<details class="lib-key"><summary>Tag prefixes</summary><p><b>scr:</b> screening (include, exclude, unsicher = to check). <b>ev:</b> evidence type (konzept = concept, poc = proof of concept, empirisch = empirical, vn = to check). <b>src:</b> source kind (white, preprint, grey-t1 to grey-t3). <b>peer:</b> peer review (yes, no). <b>owasp:</b>, <b>stride:</b>, <b>linddun:</b> threat-framework mappings; the OWASP mapping is set by the author by hand, and mapping:vorlaeufig marks it as provisional. <b>cluster:</b> and <b>cat:</b> are working labels (meaning: to check).</p></details>';

  window.EXT = window.EXT || [];
  window.EXT.push({
    replace: "Literature", label: "Literature", desc: "Source library from the Zotero export: search, filter, sort, decide on tools",
    fn: function () {
      var root = document.getElementById("v7");
      if (!root) return;
      css();
      var all = Array.isArray(window.LIBRARY) ? window.LIBRARY : [], meta = window.LIBRARY_META || {};
      U().explorer(root, {
        key: "library", items: all, id: function (x) { return x.id; }, unit: "items", sort: { id: "year", dir: -1 },
        search: function (x) { return [x.title, (x.creators || []).join(" "), x.venue, x.doi, x.arxiv, x.url, x.tags.join(" "), (x.extra || []).map(function (p) { return p[1]; }).join(" "), x.notes || "", x.needs_manual || "", x.repo ? Object.values(x.repo).join(" ") : ""].join(" "); },
        seg: { label: "Source kind", all: "All", list: KINDS, get: function (x) { return x.kind; } },
        facets: facets(all), open: ["sstat", "type", "year"].concat(TAG_OPEN), columns: libColumns, detail: detail, act: act,
        placeholder: "Search title, author, DOI, arXiv ID, tag", note: all.length ? note(all, meta) : "", key_html: all.length ? KEY : "",
        empty: "No library data. Run: python -I tools/scripts/export_library.py (writes 05_milestones/data/library.js; the app must also serve /data/library.js)."
      });
    }
  });
})();
