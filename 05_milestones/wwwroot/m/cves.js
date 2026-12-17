/* CVE inventory (window.CVES from 03_analysis/vektordb_cves.md). Prefix: lib. Uses window.LIBUI from papers.js (resolved at render time).
   Nothing is mapped by hand: component, CWE ids, severity and language are parsed from the text fields that exist.
   Section 4 (integration layer) has no language, mechanism or date column; those fields are empty and shown as not stated. */
(function () {
  "use strict";
  var CAT = { "Speichersicherheit": "Memory safety", "grenzwertig": "Borderline", "andere Kernprodukte": "Other core products", "Integrationsschicht": "Integration layer" };
  var CAT_ORDER = ["Memory safety", "Other core products", "Integration layer", "Borderline"];
  var CLASS_KEY = { AUTH: "authentication / authorization", PATH: "path traversal / file access", CODE: "code injection / deserialization", DOS: "resource exhaustion", CRYPTO: "weak hash" };
  var SEV = ["Critical", "High", "Medium", "Low", "Not rated"];
  var SEV_KIND = { Critical: "err", High: "err", Medium: "warn", Low: "ok", "Not rated": "off" };
  var CVSS_RE = /(\d{1,2}\.\d)\s+v(3\.[01]|4\.0)/i;

  function U() { return window.LIBUI; }
  function esc(v) { return U().esc(v); }
  function txt(o, k) { return o && o[k] != null ? String(o[k]) : ""; }

  function languages(raw) {
    if (!raw) return ["Not stated"];
    if (/^nicht verifiziert/i.test(raw)) return ["Not verified"];
    var out = [], rest = raw;
    if (/c\+\+/i.test(rest)) { out.push("C++"); rest = rest.replace(/c\+\+/gi, ""); }
    if (/\bC\b/.test(rest)) out.push("C");
    if (/\brust\b/i.test(raw)) out.push("Rust");
    if (/\bpython\b|\bpip\b/i.test(raw)) out.push("Python");
    if (/\bgo\b/i.test(raw)) out.push("Go");
    if (/\bjava\b/i.test(raw)) out.push("Java");
    if (/typescript|javascript|\bnode\b/i.test(raw)) out.push("TypeScript");
    return out.length ? out : ["Other"];
  }
  function components(product) {
    var seen = {};
    product.split(";").forEach(function (part) {
      var c = part.trim().replace(/\s*(?:[<>]=?|\(|,|\bbis\b|\bvor\b|\bund\b|\s\d).*$/i, "").trim();
      if (c && !/^\d/.test(c)) seen[c] = 1;
    });
    var k = Object.keys(seen);
    return k.length ? k : ["Not stated"];
  }
  function weaknessClasses(cwe) {
    var first = cwe.split(";")[0].replace(/\(.*?\)/g, "").trim();
    if (cwe.indexOf(";") < 0 || /CWE|NVD/.test(first) || !first) return ["Not stated"];
    return /^[A-Z]+(\/[A-Z]+)+$/.test(first) ? first.split("/") : [first];
  }
  function severity(n) { return n === null ? "Not rated" : n >= 9 ? "Critical" : n >= 7 ? "High" : n >= 4 ? "Medium" : "Low"; }

  /* One normalised record per row; the raw row stays in x.raw. */
  function norm(r) {
    var lang = txt(r, "lang"), cvssRaw = txt(r, "cvss"), fix = txt(r, "fix"), mech = txt(r, "mech");
    var urlSrc = txt(r, "url"), m = CVSS_RE.exec(cvssRaw), cwes = txt(r, "cwe").match(/CWE-\d+/g) || [];
    var urls = urlSrc.match(/https?:\/\/[^\s;]+/g) || [];
    var yr = /^CVE-(\d{4})-/.exec(txt(r, "id"));
    return {
      id: txt(r, "id").replace(/\s*\(.*\)\s*$/, ""), idNote: (/\((.*)\)\s*$/.exec(txt(r, "id")) || [])[1] || "", product: txt(r, "product"),
      comps: components(txt(r, "product")), cwes: cwes.filter(function (c, i) { return cwes.indexOf(c) === i; }), cweRaw: txt(r, "cwe"), classes: weaknessClasses(txt(r, "cwe")),
      score: m ? Number(m[1]) : null, ver: m ? "v" + m[2] : "", sev: severity(m ? Number(m[1]) : null), cvssRaw: cvssRaw,
      langRaw: lang, langs: languages(lang), mech: mech, fix: fix, urls: urls, srcRef: urls.length ? "" : urlSrc,
      date: txt(r, "date"), cat: CAT[txt(r, "group")] || txt(r, "group") || "Not stated", year: yr ? yr[1] : "No CVE ID"
    };
  }

  function cols() {
    return [
      { id: "id", label: "ID", w: "158px", sort: function (x) { return x.id; }, html: function (x) { return '<span class="lib-mono">' + esc(x.id) + "</span>" + (x.idNote ? '<div class="lib-s">' + esc(x.idNote) + "</div>" : ""); } },
      { id: "prod", label: "Product", sort: function (x) { return x.comps[0]; }, html: function (x) { return '<div class="lib-t">' + esc(x.comps.join(" / ")) + '</div><div class="lib-s" title="' + esc(x.product) + '">' + esc(x.product) + "</div>"; } },
      { id: "cat", label: "Category", w: "130px", sort: function (x) { return CAT_ORDER.indexOf(x.cat); }, html: function (x) { return esc(x.cat); } },
      { id: "cls", label: "Class", w: "132px", sort: function (x) { return x.classes[0]; }, html: function (x) { return x.classes[0] === "Not stated" ? '<span class="lib-mute">-</span>' : esc(x.classes.join(", ")); } },
      { id: "cwe", label: "CWE", w: "150px", sort: function (x) { return x.cwes[0]; }, html: function (x) { return x.cwes.length ? '<span class="lib-mono">' + esc(x.cwes.join(", ")) + "</span>" : '<span class="lib-mute">-</span>'; } },
      { id: "score", label: "CVSS", w: "86px", cls: "r", sort: function (x) { return x.score; }, html: function (x) { return x.score === null ? '<span class="lib-mute">-</span>' : x.score.toFixed(1) + ' <span class="lib-mute">' + esc(x.ver) + "</span>"; } },
      { id: "sev", label: "Severity", w: "92px", sort: function (x) { return SEV.indexOf(x.sev); }, html: function (x) { return U().dot(SEV_KIND[x.sev], x.sev); } },
      { id: "lang", label: "Language", w: "96px", sort: function (x) { return x.langs[0]; }, html: function (x) { return x.langs[0] === "Not stated" ? '<span class="lib-mute">-</span>' : esc(x.langs.join(", ")); } }
    ];
  }

  function facets() {
    return [
      { id: "cat", label: "Category (file section)", get: function (x) { return x.cat; }, sort: CAT_ORDER },
      { id: "comp", label: "Component / product", get: function (x) { return x.comps; } },
      { id: "cls", label: "Weakness class (as written)", get: function (x) { return x.classes; }, vl: function (v) { return CLASS_KEY[v] ? v + " (" + CLASS_KEY[v] + ")" : v; } },
      { id: "cwe", label: "CWE id", get: function (x) { return x.cwes.length ? x.cwes : ["Not stated"]; } },
      { id: "sev", label: "Severity (first CVSS score)", get: function (x) { return x.sev; }, sort: SEV },
      { id: "lang", label: "Language", get: function (x) { return x.langs; } },
      { id: "year", label: "CVE year (from the ID)", get: function (x) { return x.year; }, sort: "keydesc" }
    ];
  }

  function detail(x) {
    var U_ = U(), links = x.urls.map(function (u) { return U_.link(u, u); }).join("<br>");
    return U_.kv([["Product (as written)", x.product], ["CWE (as written)", x.cweRaw], ["CVSS (as written)", x.cvssRaw], ["Language (as written)", x.langRaw], ["Fixed in", x.fix], ["Attack mechanism (German)", x.mech], ["Advisory", links, true], ["Source ref", x.srcRef], ["Date in file", x.date]]);
  }

  window.EXT = window.EXT || [];
  window.EXT.push({
    view: "v21", label: "CVE inventory", desc: "Vector-database vulnerabilities grouped by product, weakness and severity", group: "Knowledge", after: "Paper explorer",
    fn: function () {
      var root = document.getElementById("v21");
      if (!root) return;
      var all = (Array.isArray(window.CVES) ? window.CVES : []).map(norm);
      var vl = function (v) { return v; };
      U().explorer(root, {
        key: "cves", items: all, id: function (x) { return x.id; }, unit: "entries", sort: { id: "score", dir: -1 }, group: "cat",
        search: function (x) { return [x.id, x.product, x.cweRaw, x.langRaw, x.cvssRaw, x.mech, x.fix, x.srcRef, x.cat].join(" "); },
        facets: facets(), open: ["cat", "comp", "sev"], columns: cols(), detail: detail, act: function () {},
        groups: [
          { id: "cat", label: "Category", get: function (x) { return x.cat; }, order: CAT_ORDER, vl: vl },
          { id: "comp", label: "Component", get: function (x) { return x.comps; } },
          { id: "sev", label: "Severity", get: function (x) { return x.sev; }, order: SEV },
          { id: "cls", label: "Weakness class", get: function (x) { return x.classes; } },
          { id: "lang", label: "Language", get: function (x) { return x.langs; } }
        ],
        placeholder: "Search CVE, product, CWE, mechanism",
        note: "<b>" + all.length + " entries</b> from 03_analysis/vektordb_cves.md (data/cves.js). Category is the section of that file; the file has no layer field, so none is shown. Component, CWE, severity and language are read from the text fields (severity uses the first CVSS score listed; it is not an official rating). An entry with several products or CWEs counts under each.",
        empty: "The CVE data is not loaded. Check that 05_milestones/data/cves.js exists."
      });
    }
  });
})();
