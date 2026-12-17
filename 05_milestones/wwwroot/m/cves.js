/* Lokales CVE-Inventar. Hauptanwendung stellt window.CVES bereit. */
(function () {
  window.EXT = window.EXT || [];
  window.EXT.push({
    view: "v21", label: "CVE-Inventar", desc: "Schwachstellen nach Produkt, Sprache und Bewertung durchsuchen", group: "Wissen", after: "Paper-Explorer",
    fn: function () {
      var root = document.getElementById("v21");
      if (!root) return;
      var all = Array.isArray(window.CVES) ? window.CVES : [];
      var state = root.__cvesState || { q: "", lang: "", group: "", severity: "", shown: 50 };
      function esc(v) { return e(String(v == null ? "" : v)); }
      function text(o, k) { return o && o[k] != null ? String(o[k]) : ""; }
      function language(x) {
        var raw = text(x, "lang");
        if (/^\d+(?:\.\d+)?\s+v[34]\./i.test(raw) || /nicht verifiziert/i.test(raw)) return "Nicht verifiziert";
        if (/c\+\+|c\/c\+\+/i.test(raw)) return "C/C++";
        if (/\brust\b/i.test(raw)) return "Rust";
        if (/\bpython\b|\bpip\b/i.test(raw)) return "Python";
        if (/\bgo\b/i.test(raw)) return "Go";
        if (/\bjava\b/i.test(raw)) return "Java";
        if (/\bc\b/i.test(raw)) return "C";
        if (/typescript|javascript|node/i.test(raw)) return "JavaScript/TypeScript";
        return raw ? "Sonstige" : "Nicht angegeben";
      }
      function distinct(key, label, normalize) {
        var vals = Array.from(new Set(all.map(function (x) { return normalize ? normalize(x) : text(x, key).trim(); }).filter(Boolean))).sort();
        return '<option value="">Alle ' + label + '</option>' + vals.map(function (v) { return '<option value="' + esc(v) + '">' + esc(v) + '</option>'; }).join("");
      }
      function score(x) {
        var cvss = text(x, "cvss"), alternate = text(x, "lang"), match = cvss.match(/\b(\d{1,2}(?:\.\d)?)\s+v[34]\.\d/i);
        if (!match) match = alternate.match(/\b(\d{1,2}(?:\.\d)?)\s+v[34]\.\d/i);
        return match ? Number(match[1]) : null;
      }
      function severity(n) { return n === null ? ["Nicht bewertet", "unrated"] : n >= 9 ? ["Kritisch", "critical"] : n >= 7 ? ["Hoch", "high"] : n >= 4 ? ["Mittel", "medium"] : ["Niedrig", "low"]; }
      function render() {
        var q = state.q.toLocaleLowerCase("de");
        var filtered = all.filter(function (x) {
          var hay = [x.id, x.product, x.cwe, x.lang, x.cvss, x.mech, x.fix, x.date, x.group].join(" ").toLocaleLowerCase("de");
          var n = score(x);
          var severityOk = !state.severity || (n !== null && (state.severity === "kritisch" ? n >= 9 : state.severity === "hoch" ? n >= 7 && n < 9 : state.severity === "mittel" ? n >= 4 && n < 7 : n < 4));
          return (!q || hay.includes(q)) && (!state.lang || language(x) === state.lang) && (!state.group || text(x, "group") === state.group) && severityOk;
        });
        var shown = filtered.slice(0, state.shown);
        var rows = shown.map(function (x) {
          var n = score(x), sev = severity(n), url = text(x, "url");
          if (!/^https?:\/\//i.test(url)) url = "";
          return '<details class="cx-item"><summary><span class="cx-id">' + esc(text(x, "id") || "Ohne CVE-ID") + '</span><span class="cx-product">' + esc(text(x, "product") || "Produkt nicht angegeben") + '</span><span class="cx-meta"><span class="cx-score">' + (n === null ? "CVSS nicht bewertet" : "CVSS " + n.toFixed(1)) + '</span><span class="cx-severity ' + sev[1] + '">' + sev[0] + '</span></span></summary><div class="cx-detail"><div class="cx-facts"><div><b>Schwäche</b><span>' + esc(text(x, "cwe") || "Nicht angegeben") + '</span></div><div><b>Sprache</b><span>' + esc(text(x, "lang") || "Nicht angegeben") + '</span></div><div><b>Gruppe</b><span>' + esc(text(x, "group") || "Nicht zugeordnet") + '</span></div><div><b>Datum</b><span>' + esc(text(x, "date") || "Nicht angegeben") + '</span></div></div>' + (text(x, "mech") ? '<h4>Angriffsmechanismus</h4><p>' + esc(text(x, "mech")) + '</p>' : '') + (text(x, "fix") ? '<h4>Abhilfe</h4><p>' + esc(text(x, "fix")) + '</p>' : '') + (url ? '<a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">Schwachstellenmeldung öffnen ↗</a>' : '') + '</div></details>';
        }).join("");
        root.innerHTML = '<div class="cx"><div class="cx-intro"><div><span class="rx-kicker">SCHWACHSTELLEN-INVENTAR</span><h3>CVE-Inventar</h3><p>Produkte, Bewertungen und technische Details gemeinsam lesen.</p></div><strong class="rx-total">' + all.length + '<small>Einträge</small></strong></div>' +
          '<div class="cx-tools"><input type="search" data-cx-q placeholder="CVE, Produkt, CWE oder Angriff suchen" value="' + esc(state.q) + '" aria-label="CVE, Produkt, CWE oder Angriffsmechanismus suchen"><select data-cx-lang aria-label="Programmiersprache filtern">' + distinct("lang", "Sprachen", language) + '</select><select data-cx-group aria-label="Gruppe filtern">' + distinct("group", "Gruppen") + '</select><select data-cx-severity aria-label="CVSS-Schwere filtern"><option value="">Alle Bewertungen</option><option value="kritisch">Kritisch · 9,0–10,0</option><option value="hoch">Hoch · 7,0–8,9</option><option value="mittel">Mittel · 4,0–6,9</option><option value="niedrig">Niedrig · unter 4,0</option></select></div>' +
          '<div class="cx-results"><p class="cx-count">' + filtered.length + ' von ' + all.length + ' Einträgen · höchstens ' + state.shown + ' angezeigt</p>' + (shown.length ? rows : '<div class="cx-empty">' + (all.length ? 'Keine Schwachstellen passen zu diesen Filtern. Passe die Suche oder Filter an.' : 'Das CVE-Daten-Asset ist nicht geladen.') + '</div>') + (filtered.length > state.shown ? '<button type="button" class="cx-more" data-cx-more>Weitere 50 anzeigen</button>' : '') + '</div></div>';
        var lang = root.querySelector("[data-cx-lang]"), group = root.querySelector("[data-cx-group]"), severityFilter = root.querySelector("[data-cx-severity]");
        if (lang) lang.value = state.lang;
        if (group) group.value = state.group;
        if (severityFilter) severityFilter.value = state.severity;
      }
      root.__cvesState = state;
      root.__cvesRender = render;
      if (!root.dataset.cvesBound) {
        root.dataset.cvesBound = "1";
        root.addEventListener("input", function (ev) {
          if (!ev.target.matches("[data-cx-q]")) return;
          var s = root.__cvesState; s.q = ev.target.value; s.shown = 50; root.__cvesRender();
          var input = root.querySelector("[data-cx-q]"); input.focus(); input.setSelectionRange(s.q.length, s.q.length);
        });
        root.addEventListener("change", function (ev) {
          var s = root.__cvesState;
          if (ev.target.matches("[data-cx-lang]")) s.lang = ev.target.value;
          if (ev.target.matches("[data-cx-group]")) s.group = ev.target.value;
          if (ev.target.matches("[data-cx-severity]")) s.severity = ev.target.value;
          if (ev.target.matches("[data-cx-lang], [data-cx-group], [data-cx-severity]")) { s.shown = 50; root.__cvesRender(); }
        });
        root.addEventListener("click", function (ev) { if (ev.target.closest("[data-cx-more]")) { root.__cvesState.shown += 50; root.__cvesRender(); } });
      }
      render();
    }
  });
})();
