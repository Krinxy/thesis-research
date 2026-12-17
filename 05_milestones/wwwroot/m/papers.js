/* Lokaler Paper-Explorer. Hauptanwendung stellt window.PAPERS bereit. */
(function () {
  window.EXT = window.EXT || [];
  window.EXT.push({
    view: "v20", label: "Paper-Explorer", desc: "Forschungsarbeiten nach Auswahl, Thema und Lesestand durchsuchen", group: "Wissen", after: "Literatur",
    fn: function () {
      var root = document.getElementById("v20");
      if (!root) return;
      var all = Array.isArray(window.PAPERS) ? window.PAPERS : [];
      var state = root.__papersState || { q: "", topic: "", read: "", scope: "all", shown: 50 };
      function esc(v) { return e(String(v == null ? "" : v)); }
      function val(o, k) { return o && o[k] != null ? String(o[k]) : ""; }
      function decision(p) { return val(p.ai, "dec").trim().toLowerCase(); }
      function options(key) {
        var values = Array.from(new Set(all.map(function (p) { return val(p.ai, key).trim(); }).filter(Boolean))).sort();
        return '<option value="">Alle Themen</option>' + values.map(function (v) { return '<option value="' + esc(v) + '">' + esc(v) + '</option>'; }).join("");
      }
      function badge(text, kind) { return text ? '<span class="rx-badge ' + kind + '">' + esc(text) + '</span>' : ""; }
      function scopeCount(scope) { return scope === "all" ? all.length : all.filter(function (p) { return decision(p) === scope; }).length; }
      function scopeLabel(value) { return value === "include" ? "In Auswahl" : value === "unsicher" ? "Prüfen" : value === "exclude" ? "Ausgeschlossen" : "Alle Arbeiten"; }
      function render() {
        var q = state.q.toLocaleLowerCase("de");
        var filtered = all.filter(function (p) {
          var hay = [p.title, p.ref, p.note, p.me && Object.values(p.me).join(" "), p.ai && Object.values(p.ai).join(" ")].join(" ").toLocaleLowerCase("de");
          var ownRead = val(p.me, "read");
          var readOk = !state.read || (state.read === "gelesen" ? /^(y|ja|gelesen)$/i.test(ownRead) : !/^(y|ja|gelesen)$/i.test(ownRead));
          return (!q || hay.includes(q)) && (!state.topic || val(p.ai, "topic") === state.topic) && (state.scope === "all" || decision(p) === state.scope) && readOk;
        });
        var shown = filtered.slice(0, state.shown);
        var list = shown.map(function (p) {
          var id = val(p, "id"), me = p.me || {}, ai = p.ai || {}, ref = val(p, "ref"), dec = decision(p);
          var refUrl = /^\d{4}\.\d{4,5}(v\d+)?$/i.test(ref) ? "https://arxiv.org/abs/" + encodeURIComponent(ref) : "";
          var decisionText = dec === "include" ? "In Auswahl" : dec === "exclude" ? "Ausgeschlossen" : dec === "unsicher" ? "Prüfen" : val(ai, "dec");
          var decisionClass = dec === "include" ? "selected" : dec === "exclude" ? "excluded" : "review";
          return '<details class="rx-item"><summary><span class="rx-title">' + esc(p.title) + '</span><span class="rx-meta">' + badge(decisionText, "decision " + decisionClass) + badge(val(ai, "topic"), "topic") + (ref ? '<span class="rx-ref">' + esc(ref) + '</span>' : "") + '</span></summary>' +
            '<div class="rx-detail"><div class="rx-columns"><section><h4>Eigene Einschätzung</h4><p><b>Lesestand:</b> ' + esc(val(me, "read") || "offen") + ' · <b>Thema:</b> ' + esc(val(me, "topic") || "–") + '</p>' + (val(me, "rt") ? '<p><b>Relevanz:</b> ' + esc(val(me, "rt")) + '</p>' : "") + (val(me, "why") ? '<p>' + esc(val(me, "why")) + '</p>' : "") + '</section><section><h4>KI-Einschätzung</h4><p><b>Entscheidung:</b> ' + esc(decisionText || "offen") + ' · <b>Bewertung:</b> ' + esc(val(ai, "stars") || "–") + '</p>' + (val(ai, "why") ? '<p>' + esc(val(ai, "why")) + '</p>' : "") + '</section></div>' + (val(p, "note") ? '<p class="rx-note">' + esc(p.note) + '</p>' : "") + (refUrl ? '<a class="rx-link" href="' + refUrl + '" target="_blank" rel="noopener noreferrer">Auf arXiv öffnen ↗</a>' : "") + (window.ACC && ACC.noteBox ? ACC.noteBox("paper-" + id, "Notiz zu " + (val(p, "title") || id)) : "") + '</div></details>';
        }).join("");
        var scopes = ["all", "include", "unsicher", "exclude"].map(function (key) {
          return '<button type="button" class="rx-scope-button" data-rx-scope="' + key + '" aria-pressed="' + (state.scope === key) + '"><span>' + scopeLabel(key) + '</span><small>' + scopeCount(key) + '</small></button>';
        }).join("");
        root.innerHTML = '<div class="rx"><div class="rx-intro"><div><span class="rx-kicker">FORSCHUNGSBASIS</span><h3>Paper-Explorer</h3><p>Bewertungen vergleichen und passende Arbeiten für die Literaturauswahl finden.</p></div><strong class="rx-total">' + all.length + '<small>Arbeiten</small></strong></div>' +
          '<div class="rx-scopes" role="group" aria-label="Auswahlstatus filtern">' + scopes + '</div>' +
          '<div class="rx-tools"><input type="search" data-rx-q placeholder="Titel, Thema oder Notiz suchen" value="' + esc(state.q) + '" aria-label="Paper durchsuchen"><select data-rx-topic aria-label="Thema filtern">' + options("topic") + '</select><select data-rx-read aria-label="Lesestand filtern"><option value="">Alle Lesestände</option><option value="gelesen">Eigene gelesen</option><option value="ungelesen">Noch offen</option></select><button type="button" class="rx-clear" data-rx-clear>Filter zurücksetzen</button></div>' +
          '<div class="rx-results"><p class="rx-count">' + filtered.length + ' von ' + all.length + ' Arbeiten · Ansicht: ' + scopeLabel(state.scope) + '</p>' + (shown.length ? list : '<div class="rx-empty">' + (all.length ? 'Keine Arbeiten passen zu den Filtern. Passe die Auswahl an oder setze die Filter zurück.' : 'Die Paper-Daten sind nicht geladen. Prüfe, ob das Daten-Asset verfügbar ist.') + '</div>') + (filtered.length > shown.length ? '<button type="button" class="rx-more" data-rx-more>Weitere 50 anzeigen</button>' : '') + '</div></div>';
        var topic = root.querySelector("[data-rx-topic]"), read = root.querySelector("[data-rx-read]");
        if (topic) topic.value = state.topic;
        if (read) read.value = state.read;
      }
      root.__papersState = state;
      root.__papersRender = render;
      if (!root.dataset.papersBound) {
        root.dataset.papersBound = "1";
        root.addEventListener("input", function (ev) {
          if (!ev.target.matches("[data-rx-q]")) return;
          var s = root.__papersState; s.q = ev.target.value; s.shown = 50; root.__papersRender();
          var input = root.querySelector("[data-rx-q]"); input.focus(); input.setSelectionRange(s.q.length, s.q.length);
        });
        root.addEventListener("change", function (ev) {
          var s = root.__papersState;
          if (ev.target.matches("[data-rx-topic]")) s.topic = ev.target.value;
          if (ev.target.matches("[data-rx-read]")) s.read = ev.target.value;
          if (ev.target.matches("[data-rx-topic], [data-rx-read]")) { s.shown = 50; root.__papersRender(); }
        });
        root.addEventListener("click", function (ev) {
          var s = root.__papersState, scope = ev.target.closest("[data-rx-scope]");
          if (scope) { s.scope = scope.dataset.rxScope; s.shown = 50; root.__papersRender(); }
          if (ev.target.closest("[data-rx-more]")) { s.shown += 50; root.__papersRender(); }
          if (ev.target.closest("[data-rx-clear]")) { s.q = ""; s.topic = ""; s.read = ""; s.scope = "all"; s.shown = 50; root.__papersRender(); }
        });
      }
      render();
    }
  });
})();
