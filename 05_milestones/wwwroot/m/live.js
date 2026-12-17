/* Live update: polls GET /api/rev every 2 s. When the server state changed (for example by the MCP server), reload /api/state into S,
   re-render the current view and show a small toast. Also shows toasts sent with the MCP tool "notify".
   Registers nothing in TABS or window.EXT. Own CSS prefix: lv-. Uses the app CSS variables. No edits to the main script needed.
   Safety: nothing is applied while a save is pending or while the user is typing in a field (it retries on the next poll).
   Texts from the server are only ever written with textContent. */
(function () {
  if (!/^https?:$/.test(location.protocol) || !window.fetch) return;

  var POLL_MS = 2000, SLOW_MS = 10000, TOAST_MS = 5000, MAX_TOASTS = 3;
  // Keys that describe where this browser currently is; they stay as they are when the server state is applied.
  var KEEP = ["last", "lastView", "area", "navGroups", "cur", "ly", "ls", "rd_cur"];

  var base = null;            // last seen counters from /api/rev
  var seenToast = 0;          // highest toast id already shown
  var needState = false, needJournal = false;
  var failures = 0, timer = null;

  var CSS = [
    ".lv-stack{position:fixed;right:16px;bottom:16px;z-index:9999;display:flex;flex-direction:column;gap:8px;max-width:min(380px,calc(100vw - 32px));pointer-events:none}",
    ".lv-toast{pointer-events:auto;background:var(--surface,#161d27);color:var(--ink,#e6ecf5);border:1px solid var(--line-strong,#3e4d63);border-left:3px solid var(--acc,#66a3ff);border-radius:var(--rad-sm,4px);padding:8px 12px;font:13px/1.45 var(--font-sans,system-ui,sans-serif);box-shadow:0 4px 16px rgba(0,0,0,.35);overflow-wrap:anywhere;cursor:pointer}",
    ".lv-toast small{display:block;color:var(--mute,#94a3b8);font-size:11px;margin-bottom:2px}",
    "@media (prefers-reduced-motion:no-preference){.lv-toast{animation:lv-in .18s ease-out}@keyframes lv-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}}"
  ].join("\n");

  var stack = null;
  function ensureStack() {
    if (stack && document.body.contains(stack)) return stack;
    var st = document.createElement("style");
    st.textContent = CSS;
    document.head.appendChild(st);
    stack = document.createElement("div");
    stack.className = "lv-stack";
    stack.setAttribute("role", "status");
    stack.setAttribute("aria-live", "polite");
    document.body.appendChild(stack);
    return stack;
  }

  function toast(kicker, text) {
    var box = ensureStack();
    while (box.children.length >= MAX_TOASTS) box.removeChild(box.firstChild);
    var t = document.createElement("div");
    t.className = "lv-toast";
    var k = document.createElement("small");
    k.textContent = kicker;
    var m = document.createElement("span");
    m.textContent = text;
    t.appendChild(k); t.appendChild(m);
    var kill = function () { if (t.parentNode) t.parentNode.removeChild(t); };
    t.onclick = kill;
    setTimeout(kill, TOAST_MS);
    box.appendChild(t);
  }

  function appReady() { return typeof S !== "undefined" && typeof TABS !== "undefined" && typeof show === "function"; }
  function busy() {
    var a = document.activeElement, typing = a && (a.tagName === "INPUT" || a.tagName === "TEXTAREA" || a.tagName === "SELECT" || a.isContentEditable);
    var saving = typeof SAVE !== "undefined" && SAVE && (SAVE.s === "dirty" || SAVE.s === "saving");
    return !!(typing || saving);
  }

  function rerender() {
    try {
      var i = TABS.findIndex(function (t) { return t[0] === S.lastView; });
      if (i < 0) i = +S.last || 0;
      // Call the view function directly: show() would call sv() and write the state back to the server.
      TABS[i][2]();
    } catch (err) { /* a view that cannot render keeps its old content */ }
  }

  function applyState() {
    return fetch("/api/state", { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (d) {
      needState = false;   // fetched fine: do not poll the state again for this change (also when it was our own save)
      if (!d || typeof d !== "object") return;
      // Apply only a newer server copy: our own saves carry the same or an older ts than the server and are skipped.
      if (!(d.ts > (S.ts || 0))) return;
      var keep = {};
      KEEP.forEach(function (k) { if (k in S) keep[k] = S[k]; });
      Object.keys(S).forEach(function (k) { delete S[k]; });
      Object.assign(S, d, keep);
      try { localStorage.setItem(K, JSON.stringify(S)); } catch (err) { /* storage full or blocked */ }
      rerender();
    });
  }

  function reloadJournal() {
    return new Promise(function (resolve) {
      var s = document.createElement("script");
      s.src = "/data/journey.js?_=" + Date.now();
      s.onload = s.onerror = function () { s.remove(); resolve(); };
      document.head.appendChild(s);
    }).then(function () { needJournal = false; rerender(); });
  }

  function poll() {
    fetch("/api/rev", { cache: "no-store" }).then(function (r) { if (!r.ok) throw new Error("rev " + r.status); return r.json(); }).then(function (v) {
      failures = 0;
      if (!appReady()) return;
      var toasts = v.toasts || [];
      if (base === null) {
        // First answer: remember the baseline, do not replay old toasts.
        base = v;
        toasts.forEach(function (t) { seenToast = Math.max(seenToast, t.id); });
        return;
      }
      toasts.forEach(function (t) { if (t.id > seenToast) { seenToast = t.id; toast("Claude", t.message); } });
      if (v.mcp !== base.mcp && v.last) toast("Claude", v.last);
      if (v.state !== base.state) needState = true;
      if (v.diary !== base.diary) needJournal = true;
      base = v;
      if (!needState && !needJournal) return;
      if (busy()) return;   // retry on the next poll
      var jobs = [];
      if (needState) jobs.push(applyState());
      if (needJournal) jobs.push(reloadJournal());
      return Promise.all(jobs);
    }).catch(function () { failures++; }).then(function () {
      timer = setTimeout(poll, failures > 2 ? SLOW_MS : POLL_MS);
    });
  }

  function start() { if (!timer) timer = setTimeout(poll, POLL_MS); }
  if (document.readyState === "complete") start(); else window.addEventListener("load", start);
})();
