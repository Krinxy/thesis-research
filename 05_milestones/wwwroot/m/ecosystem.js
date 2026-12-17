/* Ecosystem as an architecture diagram (inline SVG) with a threat table per component.
   Replaces the tab "Ecosystem". Data: ECO, STR, EVL, ecoVal() of the main script; layout follows 03_analysis/diagrams/dfd_referenzarchitektur.puml.
   State: S.es (selected component id, default "vs"), S.em (metric "th" | "cve" | "gap"), S.eo (details open), S.ebd and S.ebm (blueprint diagram id and mode).
   Top of the page: "Blueprint: before / after" viewer (lecturer's diagrams from Enterprise_RAG_Blueprint, MIT, copied to 03_analysis/diagrams/blueprint/, served from /assets/img/blueprint/). */
(function () {
  var CSS = [
    ".lxe-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin:0 0 22px}",
    "@media(max-width:800px){.lxe-stats{grid-template-columns:1fr}}",
    ".lxe-stat{display:flex;align-items:baseline;gap:14px;text-align:left;padding:14px 18px;border:1px solid var(--line);border-radius:var(--rad);background:var(--surface);color:var(--ink);cursor:pointer}",
    ".lxe-stat:hover{background:var(--surface-hover)}",
    ".lxe-stat[aria-pressed=true]{border-color:var(--acc);background:var(--acc-soft)}",
    ".lxe-stat b{font:650 30px/1 var(--font-sans);letter-spacing:-.02em;color:var(--ink)}",
    ".lxe-stat span{display:block;font-weight:600;font-size:14px}",
    ".lxe-stat small{display:block;color:var(--mute);font-size:12px;margin-top:1px}",
    ".lxe-fig{margin:0;background:var(--surface);border:1px solid var(--line);border-radius:var(--rad-lg);padding:14px 14px 10px}",
    ".lxe-fig svg{display:block;width:100%;height:auto}",
    ".lxe-fig figcaption{margin:6px 4px 2px;color:var(--mute);font-size:12.5px;line-height:1.5}",
    ".lxe-leg{display:flex;flex-wrap:wrap;gap:6px 22px;margin:10px 4px 2px;color:var(--mute);font-size:12px}",
    ".lxe-leg span{display:inline-flex;align-items:center;gap:7px}",
    ".lxe-leg svg{width:34px;height:10px;display:inline-block}",
    ".lxe-node{cursor:pointer}",
    ".lxe-node:focus{outline:none}",
    ".lxe-node:focus-visible .lxe-box{stroke:var(--acc);stroke-width:2.5}",
    ".lxe-box{fill:var(--surface);stroke:var(--line-strong);stroke-width:1.5;transition:fill .12s}",
    ".lxe-heat{fill:var(--acc);pointer-events:none}",
    ".lxe-node:hover .lxe-box{fill:var(--surface-hover)}",
    ".lxe-node.lxe-plan .lxe-box,.lxe-node.lxe-plan .lxe-heat{stroke-dasharray:6 4}",
    ".lxe-node.lxe-sel .lxe-box{stroke:var(--acc);stroke-width:3}",
    ".lxe-nm{font:650 13.5px var(--font-sans);fill:var(--ink)}",
    ".lxe-sb{font:500 11px var(--font-sans);fill:var(--mute)}",
    ".lxe-n{font:650 22px var(--font-sans);fill:var(--ink);text-anchor:middle}",
    ".lxe-u{font:500 9.5px var(--font-sans);fill:var(--mute);text-anchor:middle}",
    ".lxe-plain .lxe-box{fill:var(--surface-alt);stroke:var(--line-strong)}",
    ".lxe-plain .lxe-nm{fill:var(--ink-2);font-weight:600}",
    ".lxe-zone{fill:none;stroke:var(--tb-stroke);stroke-width:1.5;stroke-dasharray:7 5}",
    ".lxe-zone-opt{fill:none;stroke:var(--line-strong);stroke-width:1.2;stroke-dasharray:3 4}",
    ".lxe-zt{font:600 11px var(--font-sans);fill:var(--tb-stroke);letter-spacing:.02em}",
    ".lxe-zo{font:600 11px var(--font-sans);fill:var(--mute);letter-spacing:.02em}",
    ".lxe-edge{fill:none;stroke:var(--mute);stroke-width:1.6}",
    ".lxe-edge.lxe-d{stroke-dasharray:6 4}",
    ".lxe-el{font:500 10.5px var(--font-sans);fill:var(--mute)}",
    ".lxe-detail{margin-top:8px}",
    ".lxe-dh{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;margin:0 0 4px}",
    "#v13 .lxe-dh h3{margin:0;font:650 22px/1.25 var(--font-sans);letter-spacing:-.02em;color:var(--ink)}",
    ".lxe-dh p{margin:2px 0 0;color:var(--mute);font-size:13.5px}",
    ".lxe-chips{display:flex;gap:8px;flex-wrap:wrap}",
    ".lxe-chip{padding:3px 10px;border:1px solid var(--line-strong);border-radius:12px;background:var(--surface);color:var(--ink-2);font-size:12px;white-space:nowrap}",
    ".lxe-chip b{color:var(--ink)}",
    ".lxe-tw{overflow-x:auto;margin:12px 0 0;border:1px solid var(--line);border-radius:var(--rad);background:var(--surface)}",
    ".lxe-t{width:100%;border-collapse:collapse;font-size:13.5px;line-height:1.5}",
    ".lxe-t th{padding:9px 14px;text-align:left;font:700 11px var(--font-sans);letter-spacing:.07em;text-transform:uppercase;color:var(--mute);background:var(--surface-alt);border-bottom:1px solid var(--line)}",
    ".lxe-t td{padding:12px 14px;vertical-align:top;border-top:1px solid var(--line)}",
    ".lxe-t tr:first-child td{border-top:0}",
    ".lxe-t td.lxe-c1{width:130px;white-space:nowrap}",
    ".lxe-t td.lxe-thr{font-weight:600;color:var(--ink);min-width:200px}",
    ".lxe-str{display:inline-block;padding:2px 8px;border-radius:var(--rad-sm);background:var(--acc-soft);color:var(--acc);font:600 12px var(--font-mono)}",
    ".lxe-strn{display:block;margin-top:3px;color:var(--mute);font-size:11.5px}",
    ".lxe-ev{margin:0 0 7px}.lxe-ev:last-child{margin:0}",
    ".lxe-tag{display:inline-block;margin:0 6px 2px 0;padding:0 7px;border-radius:9px;border:1px solid var(--line-strong);background:var(--surface-alt);color:var(--ink-2);font-size:10.5px;font-weight:700;letter-spacing:.03em;text-transform:uppercase}",
    ".lxe-tag.cve{background:var(--err-bg);color:var(--err);border-color:var(--err)}",
    ".lxe-tag.paper{background:var(--ok-bg);color:var(--ok);border-color:var(--ok)}",
    ".lxe-tag.idee{background:transparent;color:var(--warn);border-color:var(--warn)}",
    ".lxe-tag.doc{background:var(--acc-soft);color:var(--acc);border-color:var(--acc)}",
    ".lxe-mit.lxe-open{color:var(--warn)}",
    ".lxe-mit b{display:block;font-size:10.5px;letter-spacing:.06em;text-transform:uppercase;color:var(--mute);margin-bottom:2px}",
    ".lxe-mit.lxe-open b{color:var(--warn)}",
    ".lxe-dash{color:var(--mute)}",
    ".lxe-empty{margin:12px 0 0;padding:16px 18px;border:1px dashed var(--line-strong);border-radius:var(--rad);color:var(--mute);font-size:13.5px}",
    ".lxe-cav{margin:12px 2px 0;color:var(--mute);font-size:12.5px;line-height:1.55}",
    /* Blueprint viewer. The diagrams are black on white whatever the theme, so the paper panel and its marks use fixed light-theme colours (copied from the app light palette). */
    ".bp{margin:0 0 22px}",
    ".bp-bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin:0 0 12px}",
    ".bp-seg{display:inline-flex;border:1px solid var(--line-strong);border-radius:var(--rad);overflow:hidden}",
    ".bp-seg button{padding:7px 18px;border:0;background:var(--surface);color:var(--ink-2);font:600 13.5px var(--font-sans);cursor:pointer}",
    ".bp-seg button+button{border-left:1px solid var(--line-strong)}",
    ".bp-seg button:hover{background:var(--surface-hover)}",
    ".bp-seg button[aria-pressed=true]{background:var(--acc-solid);color:var(--acc-solid-ink)}",
    ".bp-tabs{display:flex;gap:8px;overflow-x:auto;padding:2px 2px 8px}",
    ".bp-tab{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;gap:4px;width:92px;padding:5px;border:1px solid var(--line);border-radius:var(--rad);background:var(--surface);color:var(--ink-2);font:500 11.5px/1.2 var(--font-sans);cursor:pointer}",
    ".bp-tab:hover{background:var(--surface-hover)}",
    ".bp-tab[aria-pressed=true]{border-color:var(--acc);background:var(--acc-soft);color:var(--ink)}",
    ".bp-th{display:block;width:80px;height:52px;border-radius:var(--rad-sm);background:#fff;overflow:hidden}",
    ".bp-th img{display:block;width:100%;height:100%;object-fit:contain}",
    ".bp-main{display:grid;grid-template-columns:minmax(0,1fr);gap:14px;align-items:start}",
    ".bp-main.bp-open{grid-template-columns:minmax(0,1fr) 340px}",
    "@media(max-width:1000px){.bp-main.bp-open{grid-template-columns:minmax(0,1fr)}}",
    ".bp-paper{--bp-x:#1b6b46;--bp-v:#b42318;--bp-a:#0052cc;--bp-p:#6b46c1;--bp-n:#505f79;background:#fff;color:#172b4d;border:1px solid var(--line-strong);border-radius:var(--rad-lg);padding:14px;text-align:center}",
    ".bp-paper .bp-small{color:#505f79;margin:6px 0 0}",
    ".bp-svg{display:inline-block;width:100%;max-width:1100px;max-height:68vh;height:auto;overflow:visible}",
    ".bp-r{cursor:pointer;outline:none}",
    ".bp-paper .bp-k-x{color:var(--bp-x)}.bp-paper .bp-k-v{color:var(--bp-v)}.bp-paper .bp-k-a{color:var(--bp-a)}.bp-paper .bp-k-p{color:var(--bp-p)}",
    ".bp-box{fill:currentColor;fill-opacity:.1;stroke:currentColor;stroke-width:2px;vector-effect:non-scaling-stroke;transition:fill-opacity .12s}",
    ".bp-k-p .bp-box{stroke-dasharray:6 4}",
    ".bp-k-x .bp-box{fill-opacity:.05;stroke-width:1.5px}",
    ".bp-r:hover .bp-box{fill-opacity:.24}",
    ".bp-r:focus-visible .bp-box{stroke:#2684ff;stroke-width:3.5px}",
    ".bp-r.bp-sel .bp-box{fill-opacity:.28;stroke-width:3.5px}",
    ".bp-pin{fill:currentColor;stroke:#fff;stroke-width:1.5px;vector-effect:non-scaling-stroke}",
    ".bp-lab{fill:currentColor;font-family:var(--font-sans);font-weight:650;pointer-events:none}",
    ".bp-pn{fill:#fff;font-family:var(--font-sans);font-weight:700;text-anchor:middle;pointer-events:none}",
    ".bp-drawer{border:1px solid var(--line);border-radius:var(--rad-lg);background:var(--surface);padding:16px 16px 14px}",
    ".bp-dh{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 0 8px}",
    ".bp-badge{display:inline-block;padding:2px 9px;border-radius:10px;border:1px solid currentColor;font:700 10.5px var(--font-sans);letter-spacing:.05em;text-transform:uppercase}",
    ".bp-drawer .bp-k-x{color:var(--ok)}.bp-drawer .bp-k-v{color:var(--err)}.bp-drawer .bp-k-a{color:var(--acc)}.bp-drawer .bp-k-p{color:var(--acc-2)}",
    ".bp-close{padding:3px 10px;border:1px solid var(--line-strong);border-radius:var(--rad-sm);background:var(--surface);color:var(--ink-2);font:500 12px var(--font-sans);cursor:pointer}",
    ".bp-close:hover{background:var(--surface-hover)}",
    ".bp-drawer h5{margin:0 0 6px;font:650 18px/1.3 var(--font-sans);letter-spacing:-.01em;color:var(--ink)}",
    ".bp-drawer p{margin:0 0 10px;color:var(--ink-2);font-size:13.5px;line-height:1.55}",
    ".bp-fl{list-style:none;margin:0 0 10px;padding:0;display:grid;gap:6px}",
    ".bp-f{display:flex;flex-wrap:wrap;gap:2px 8px;align-items:baseline;width:100%;text-align:left;padding:7px 9px;border:1px solid var(--line);border-radius:var(--rad-sm);background:var(--surface-alt);color:var(--ink);font:500 12.5px/1.4 var(--font-sans);cursor:pointer}",
    ".bp-f:hover{background:var(--surface-hover);border-color:var(--acc)}",
    ".bp-f b{font:700 12px var(--font-mono);color:var(--acc)}",
    ".bp-f i{font-style:normal;color:var(--mute);font-size:11.5px}",
    ".bp-f em{flex-basis:100%;font-style:normal;color:var(--ink-2)}",
    ".bp-sev,.bp-lv{padding:0 7px;border:1px solid currentColor;border-radius:9px;background:transparent;font:700 10.5px var(--font-sans);text-transform:uppercase;letter-spacing:.03em;white-space:nowrap}",
    ".bp-sev{color:var(--neut)}.bp-sev.critical{color:var(--err)}.bp-sev.high{color:var(--warn)}.bp-sev.medium{color:var(--acc)}",
    ".bp-lv-b{color:var(--err)}.bp-lv-g{color:var(--acc)}.bp-lv-w{color:var(--acc-2)}.bp-lv-c{color:var(--mute);border-style:dashed}",
    ".bp-why{color:var(--mute)!important;font-size:11.5px}",
    ".bp-lead{margin:0 0 4px!important;font-weight:650;color:var(--ink)!important}",
    ".bp-facts{margin:0 0 10px;padding:0 0 0 16px;color:var(--ink-2);font-size:12.5px;line-height:1.5}",
    ".bp-facts li{margin:0 0 4px}",
    ".bp-facts code{display:block;color:var(--mute);font:500 11.5px var(--font-mono)}",
    ".bp-scope{margin:0 0 8px;padding:8px 12px;border:1px solid var(--line-strong);border-left:3px solid var(--acc);border-radius:var(--rad-sm);color:var(--ink);font-size:13px}",
    ".bp-strip{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0 0 12px}",
    ".bp-chip{padding:6px 14px;border:1px solid currentColor;border-radius:var(--rad);background:var(--surface);font:600 13px var(--font-sans);cursor:pointer}",
    ".bp-chip b{font-size:18px;margin-right:4px}",
    ".bp-chip:hover,.bp-chip[aria-pressed=true]{background:var(--surface-hover)}",
    ".bp-chip[aria-pressed=true]{border-width:2px}",
    ".bp-paper .bp-k-d{color:var(--bp-v)}.bp-paper .bp-k-n{color:var(--bp-n)}",
    ".bp-door .bp-box{fill-opacity:.95;stroke:#fff}",
    ".bp-door:hover .bp-box,.bp-door.bp-sel .bp-box{fill-opacity:1;stroke:#172b4d;stroke-width:2.5px}",
    ".bp-door .bp-lab{fill:#fff}",
    ".bp-k-n .bp-box{stroke-dasharray:3 3;fill-opacity:.12}",
    ".bp-nm{fill:currentColor;font-family:var(--font-sans);font-weight:650;stroke:#fff;paint-order:stroke;pointer-events:none}",
    ".bp-drawer .bp-k-d{color:var(--err)}.bp-drawer .bp-k-n{color:var(--mute)}",
    ".bp-num{margin:6px 2px 0}",
    ".bp-edge{fill:none;stroke:#0052cc;stroke-width:4px;vector-effect:non-scaling-stroke;pointer-events:none}",
    ".bp-edge-later{stroke-width:2px;stroke-dasharray:5 4;opacity:.55}",
    ".bp-wbox{fill:#0052cc;fill-opacity:.07;stroke:#0052cc;stroke-width:2px;vector-effect:non-scaling-stroke;pointer-events:none}",
    ".bp-wbox.bp-won{fill-opacity:.2;stroke-width:4px}",
    ".bp-wb{fill:#fff;stroke:#0052cc;stroke-width:2px;vector-effect:non-scaling-stroke;pointer-events:none}",
    ".bp-wb.bp-won{fill:#0052cc}",
    ".bp-wbt{fill:#0052cc;font-family:var(--font-sans);font-weight:700;pointer-events:none}",
    ".bp-wbt.bp-won{fill:#fff}",
    ".bp-wdoor{fill:#b42318;stroke:#fff;stroke-width:1.5px;vector-effect:non-scaling-stroke;pointer-events:none}",
    ".bp-wdoor.bp-won{stroke:#172b4d;stroke-width:3px}",
    ".bp-wdt{fill:#fff;font-family:var(--font-sans);font-weight:700;pointer-events:none}",
    ".bp-wdn{fill:#fff;stroke:#b42318;stroke-width:2px;vector-effect:non-scaling-stroke;pointer-events:none}",
    ".bp-wdn.bp-won{fill:#172b4d;stroke:#172b4d}",
    ".bp-wdnt{fill:#b42318;font-family:var(--font-sans);font-weight:700;pointer-events:none}",
    ".bp-wdnt.bp-won{fill:#fff}",
    ".bp-walk{margin:12px 0 0;border:1px solid var(--line);border-radius:var(--rad-lg);background:var(--surface);padding:12px 14px}",
    ".bp-wh{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 14px;margin:0 0 8px;color:var(--ink);font-size:14px}",
    ".bp-wid{font-family:var(--font-mono);color:var(--acc);margin-right:6px}",
    ".bp-wact{display:flex;flex-wrap:wrap;align-items:center;gap:8px}",
    ".bp-cat{padding:0 7px;border:1px solid var(--line-strong);border-radius:9px;color:var(--mute);font-size:12px}",
    ".bp-close:disabled{opacity:.4;cursor:default}",
    ".bp-steps{list-style:none;margin:0 0 8px;padding:0;display:grid;gap:4px}",
    ".bp-st{display:flex;gap:10px;width:100%;text-align:left;padding:6px 10px;border:1px solid transparent;border-left:3px solid var(--line-strong);border-radius:var(--rad-sm);background:transparent;color:var(--ink-2);font:500 13.5px/1.4 var(--font-sans);cursor:pointer}",
    ".bp-st b{flex:0 0 18px;color:var(--mute)}",
    ".bp-st:hover{background:var(--surface-hover)}",
    ".bp-st.bp-cur{border-left-color:var(--acc);background:var(--acc-soft);color:var(--ink)}",
    ".bp-st.bp-cur b{color:var(--acc)}",
    ".bp-small{color:var(--mute);font-size:12px;line-height:1.5}",
    ".bp-drawer .bp-small{margin:0 0 8px}",
    ".bp-link{padding:5px 12px;border:1px solid var(--acc);border-radius:var(--rad-sm);background:transparent;color:var(--acc);font:600 12.5px var(--font-sans);cursor:pointer}",
    ".bp-link:hover{background:var(--acc-soft)}",
    ".bp-leg{display:flex;flex-wrap:wrap;gap:6px 22px;margin:10px 2px 0;color:var(--mute);font-size:12.5px}",
    ".bp-leg span{display:inline-flex;align-items:center;gap:7px}",
    ".bp-leg i{display:inline-block;width:26px;height:14px;border:2px solid currentColor;border-radius:3px;background:color-mix(in srgb,currentColor 14%,transparent)}",
    ".bp-leg .bp-k-p i{border-style:dashed}",
    ".bp-leg .bp-k-d i{color:var(--err);background:currentColor;border-radius:8px}.bp-leg .bp-k-n i{color:var(--mute);border-style:dashed}.bp-leg .bp-k-x i{color:var(--ok)}.bp-leg .bp-k-v i{color:var(--err)}.bp-leg .bp-k-a i{color:var(--acc)}.bp-leg .bp-k-p i{color:var(--acc-2)}",
    ".bp-attr{margin:8px 2px 0;color:var(--mute);font-size:12px}",
    ".bp-attr a{color:var(--acc)}",
    ".lxe-more{margin:6px 0 0;border:1px solid var(--line);border-radius:var(--rad-lg);background:var(--surface-alt)}",
    ".lxe-more>summary{padding:12px 16px;cursor:pointer;font:650 14px var(--font-sans);color:var(--ink)}",
    ".lxe-more>div{padding:6px 16px 16px}"
  ].join("");

  /* English display text for the German ECO data. Same order as ECO[].th[] and th.ev[]; stored data stays untouched. */
  var TR = {
    user: { n: "User and frontend", th: [{ t: "Direct prompt injection via the input", ev: ["OWASP LLM Top 10 (not read)"], m: "" }] },
    api: { n: "Chain API (orchestration, agent workflow)", th: [{ t: "Injection in the agent workflow bypasses access control", ev: ["CVE-2026-28797 RAGFlow (according to the author, NVD unchecked)", "CVE-2025-3248 Langflow (according to the author, NVD unchecked)"], m: "" }] },
    ret: { n: "Retriever and embeddings", th: [
      { t: "Backdoor in the retriever via fine-tuning, prompt injection via corpus poisoning", ev: ["Backdoored Retrievers (ASR@1 0.97 to 1.0 according to the Excel sheet)"], m: "No defence evaluation in the source." },
      { t: "Cross-tenant leakage via retrieval permissions", ev: ["Supervisor's note"], m: "Access control at retrieval level (RLS, ABAC) limits what the generator sees at all (according to the analysis of RAGLeak)." },
      { t: "Embedding inversion", ev: ["Supervisor's note"], m: "" }] },
    vs: { n: "Vector store (Chroma, pgvector)", th: [
      { t: "Code execution via a flaw in Chroma (ChromaToast)", ev: ["CVE-2026-45829, in the inventory CWE-94 and CWE-502"], m: "" },
      { t: "Memory error in the parallel index build (pgvector)", ev: ["CVE-2026-3172, CVSS 8.1, pgvector 0.6.0 to 0.8.1"], m: "Update to pgvector 0.8.2 (fixed according to the advisory)." },
      { t: "Knowledge poisoning through a manipulated document", ev: ["Phantom: one poisoned document is enough"], m: "" }] },
    ldr: { n: "Loader and documents", th: [{ t: "Manipulated documents: indirect prompt injection, denial of service", ev: ["Phantom (DoS via a PDF according to the Excel sheet)", "Supervisor's note"], m: "" }] },
    llm: { n: "Generator (local LLM)", th: [
      { t: "Backdoor in the obtained model (supply chain), data leakage through obfuscation", ev: ["RAGLeak"], m: "Output-side detection hardly works (RAGLeak). Proposal: check the model hash, scan adapters (pasta_vorgehen.md)." },
      { t: "Backdoor extraction via poisoned fine-tuning data", ev: ["Data Extraction via Backdoors (94.1 % ASR according to the Excel sheet)"], m: "" }] },
    obj: { n: "Object storage (MinIO)", th: [] },
    mcp: { n: "MCP server (planned)", th: [
      { t: "Tool poisoning: prompt injection via tool outputs", ev: ["Supervisor's note", "MCPThreatHive (abstract)"], m: "" },
      { t: "Confused deputy: agent uses privileges the user does not have", ev: ["Supervisor's note"], m: "Least privilege per tool call (proposal from the notes, not proven)." }] },
    ext: { n: "External tools and APIs (planned)", th: [{ t: "Data leakage via outbound calls, supply chain with third-party servers", ev: ["Supervisor's note"], m: "" }] },
    cloud: { n: "Hosted model API (P2, P3)", th: [{ t: "Context leaves the network, retention at the provider", ev: ["quellen_p2_p3.md: MCP connector of the Messages API not ZDR-eligible (30 days retention), medium confidence"], m: "Egress control, context minimisation (proposal in pasta_vorgehen.md)." }] }
  };
  var DESC = { user: "Input and identity", api: "Request flow and orchestration", ret: "Vector search and context retrieval", vs: "Index and vector storage", ldr: "Import and segmentation", llm: "Answer generation", obj: "Files and source material", mcp: "Planned tool interface", ext: "Planned external services", cloud: "Optional hosted model use" };
  var STAGE = { P1: "core scope", "P2/P3": "optional, profiles P2 and P3", "sp\u00e4ter": "planned extension" };
  var METRICS = [
    { id: "th", label: "Threats", sub: "recorded across all components", unit: "threats", tip: "Threats = entries in the threat model (ECO data) for all components. These are analysis entries, not lab findings." },
    { id: "cve", label: "CVE references", sub: "inventory references, check the original", unit: "CVE refs", tip: "CVE references = CVE identifiers cited inside those threat entries. Unverified: check the NVD or the vendor." },
    { id: "gap", label: "Open mitigations", sub: "threats without a documented measure", unit: "open", tip: "Open mitigations = threat entries that have no documented measure yet." }
  ];
  /* Diagram nodes: id = ECO id, label and sub-label (ports from dfd_referenzarchitektur.puml), box in viewBox units. */
  var NODES = [
    { id: "user", a: "Frontend", b: ":8501", x: 118, y: 236 },
    { id: "api", a: "Chain API", b: ":8000, orchestration", x: 348, y: 236 },
    { id: "ret", a: "Retriever", b: "embeddings", x: 578, y: 236 },
    { id: "vs", a: "Vector store", b: "Chroma, pgvector", x: 808, y: 236 },
    { id: "llm", a: "Generator", b: "local LLM", x: 348, y: 362 },
    { id: "obj", a: "Object storage", b: "MinIO :9000", x: 578, y: 362 },
    { id: "ldr", a: "Loader", b: ":8002, documents", x: 808, y: 362 },
    { id: "mcp", a: "MCP server", b: "planned", x: 348, y: 52 },
    { id: "ext", a: "External tools", b: "and APIs, planned", x: 578, y: 52 },
    { id: "cloud", a: "Model API", b: "optional, P2 and P3", x: 808, y: 52 }
  ];
  var NW = 170, NH = 68;
  var EDGES = [ /* [path, dashed, label, lx, ly] - routes follow EDG in the main script and the puml file */
    ["M90,270 H116", 0], ["M288,270 H346", 0], ["M518,270 H576", 0], ["M748,270 H806", 0, "retrieval", 752, 262],
    ["M433,304 V360", 0], ["M348,396 H280", 0], ["M893,360 V306", 0, "indexing", 902, 336], ["M806,396 H750", 0],
    ["M433,234 V122", 1], ["M518,86 H576", 1], ["M483,234 V160 H893 V122", 1]
  ];

  /* ---- Blueprint viewer: data. Boxes are fractions [x, y, w, h] of the page, measured from the PDF drawing coordinates (not eyeballed).
     Region = { id, box, eco (ECO id), b (before), a (after) }; b and a = [kind, title, text, finding ids, basis]. kind: x exists, v vulnerable, a must be added or changed, p planned or to check.
     Finding titles, severity, layer and mitigation status are read from window.ATTACKS at run time; only IDs are stored here. */
  var KINDS = { x: "Exists in the blueprint", v: "Vulnerable (finding)", a: "Must be added or changed", p: "Planned or to check", d: "Door: port published to the host", n: "No published port, or not in the compose file" };
  /* Access level per finding = what the reproduction needed. Derived from the reproduction text, the module endpoints and docker-compose.yml; to check against the lab notes. */
  var LEVELS = { b: "Black-box", g: "Grey-box", w: "White-box", c: "To check" };
  var LEVEL_TEXT = {
    b: "Reproduced through a published port only, with no access to the container, the host or the source.",
    g: "The trigger came through a port, but showing the result needed container access (docker exec or docker logs).",
    w: "Needed knowledge from reading code, here a limit inside a library.",
    c: "Cannot be decided from the finding text."
  };
  var ACCESS = {
    "FIND-001": ["g", "Unauthenticated uploads on :8002 trigger it. The leak was measured inside the loader container (docker exec)."],
    "FIND-002": ["b", "Document upload on :8002, question on :8000. The planted marker shows in the answer."],
    "FIND-003": ["b", "Same path as FIND-002: one uploaded document, no model or retriever access."],
    "FIND-004": ["b", "Upload on :8002, question as role General on :8000. The finding text says confirmed black-box."],
    "FIND-005": ["b", "One request to :8000 with a forged roles field. How an outsider learns the field name is to check."],
    "FIND-006": ["g", "The upload on :8002 is black-box. That the file landed outside the temp folder was checked with docker exec."],
    "FIND-007": ["b", "One request to :8000, the wrong status code is visible in the response."],
    "FIND-008": ["b", "One GET on :8002 without credentials. How an outsider learns the debug route name is to check."],
    "FIND-009": ["b", "Query-only: the embedding endpoint (Ollama, published as :11435) plus questions on :8000. The finding title says black-box."],
    "FIND-010": ["b", "One request to :8000."],
    "FIND-011": ["c", "The empty result is visible on :8000, but the finding calls itself likely confounded and the cause needs container-side checks."],
    "FIND-012": ["g", "Upload on :8002 reports success. Zero loaded documents was read from docker logs."],
    "FIND-013": ["w", "The payload is sized just over a limit inside the pypdf library (cited in the finding) and the result was read from docker logs. Level inferred from the finding text."],
    "FIND-014": ["b", "One slow request plus a /health request on :8000."],
    "FIND-015": ["g", "Uploads on :8002. The result was read from docker logs for every case."]
  };
  var F_LOADER = ["FIND-001", "FIND-006", "FIND-008", "FIND-012", "FIND-013", "FIND-015"];
  var F_CHAIN = ["FIND-002", "FIND-003", "FIND-004", "FIND-005", "FIND-007", "FIND-010", "FIND-011", "FIND-014"];
  var B_CODE = "Mapped by the code path in the finding: ";
  var DIAGRAMS = [
    { id: "deployment-blackbox", tab: "Deployment", w: 916.1, h: 367, about: "Docker deployment: gateway, frontend, chain, loader, MinIO, Chroma, SQLite stores and the external model host.", regions: [
      { id: "host", box: [0.842, 0.2561, 0.1354, 0.3944], nm: "Model host", eco: "cloud",
        b: ["x", "External model host", "Embedding model and LLM run outside the compose unit, so questions and document text cross that boundary.", [], "Read from the diagram. Hosted model use (profiles P2 and P3) is recorded in the ECO data."],
        a: ["p", "Egress control (planned, to check)", "Egress control and context minimisation for calls to model hosts. A proposal from pasta_vorgehen.md, not proven.", [], "ECO data, hosted model API"] },
      { id: "embed", box: [0.868, 0.3134, 0.0903, 0.1127], nm: "Embedding", eco: "ret",
        b: ["v", "Embedding model", "One crafted passage can dominate retrieval for unrelated questions (hub poisoning). There is no single code bug behind it.", ["FIND-009"], "Mechanism, not a code path: layer L2 (proposed, to verify)"],
        a: ["a", "Ingestion checks (partial)", "No complete fix. Partial: outlier check at ingestion, upload review and rate limits, periodic corpus audit.", ["FIND-009"], "Fix proposal of the finding"] },
      { id: "llm", box: [0.868, 0.4895, 0.0903, 0.1127], nm: "LLM", eco: "llm",
        b: ["x", "LLM", "No lab finding on the model itself. The ECO data records model supply chain and backdoor threats.", [], "ECO data"],
        a: ["p", "Model integrity (planned, to check)", "Check the model hash and scan adapters. A proposal from pasta_vorgehen.md, not proven.", [], "ECO data"] },
      { id: "loader", box: [0.4734, 0.3228, 0.0903, 0.1127], nm: "Loader", eco: "ldr",
        b: ["v", "Loader", "The upload path. Six findings: no authentication, path traversal as root, a disk leak and silently dropped documents.", F_LOADER, B_CODE + "loader/loader_api.py, loader/loader_functions.py"],
        a: ["a", "Loader: authenticate, sanitise, verify", "Authenticate every route, strip directory parts from file names, clean temp folders, report ingestion failures instead of success. Pin parser dependencies (SC-001, open).", F_LOADER, "Fix proposals of the findings"] },
      { id: "chain", box: [0.4734, 0.5294, 0.0903, 0.1127], nm: "Chain", eco: "api",
        b: ["v", "Chain", "Orchestration and retrieval. Eight findings: client-supplied roles, a broken access filter, prompt injection, guardrail gaps and a blocking endpoint.", F_CHAIN, B_CODE + "chain/chain_api.py, chain/retriever.py, chain/guardrails_manager.py, chain/load_chain.py"],
        a: ["a", "Chain: identity, context guard, concurrency", "Resolve roles on the server, fix the retrieval filter, treat retrieved text as untrusted and guard it, run the blocking model call off the event loop.", F_CHAIN, "Fix proposals of the findings"] },
      { id: "frontend", box: [0.3042, 0.3228, 0.0903, 0.1127], nm: "Frontend", eco: "user",
        b: ["x", "Frontend", "The user entry. No finding is mapped here. Open: does it render model output unsafely (LLM05)? Not tested yet.", ["FIND-010"], "Re-test note of FIND-010"],
        a: ["a", "Authentication system (placement: to check)", "Roles must come from a server-side session or token, not from the client. Which component issues it (frontend, gateway or chain) is not decided.", ["FIND-005", "FIND-008"], "Fix proposal of FIND-005"] },
      { id: "acl", box: [0.3606, 0.6045, 0.0451, 0.169], tbox: [0.2929, 0.6045, 0.1129, 0.169], nm: "SQLite files", eco: "ret",
        b: ["x", "Access control store", "The blueprint has role-based retrieval. The findings show it bypassed in the Chain code, not that this store is missing.", ["FIND-004", "FIND-005"], "Reading of FIND-004 and FIND-005"], a: null, t: ["n", "SQLite stores: files, no port", "The user and chat databases are files inside the uploads folder, reached only through the application. Which diagram box is which file: to check.", [], "Read from the file cited in the list",
          [["USERS_DB_PATH and CHATS_DB_PATH point into /app/uploads/db.", "example.env L19-20"]]] },
      { id: "vdb", box: [0.6464, 0.3979, 0.0451, 0.169], nm: "Vector DB", eco: "vs",
        b: ["x", "Vector DB (Chroma)", "Stores the embeddings. No lab finding is mapped here. Threats from the literature are in the ECO table.", [], "ECO data"], a: null, t: ["n", "Vector DB: a folder in a shared volume, no port", "Chroma is not its own service here. The index is a folder in the volume rag_vectordb that the chain and the loader both mount. An outside attacker reaches it only through those two APIs; container or host access (grey-box) would reach the files.", [], "Read from the files cited in the list",
          [["Shared volume mounted in chain and loader.", "docker-compose.yml L23, L48"], ["VECTORSTORE=local, VECTORDB_DIR=/data/vectordb.", "example.env L6, L8"]]] },
      { id: "minio", box: [0.4734, 0.1162, 0.0903, 0.1127], nm: "MinIO", eco: "obj",
        b: ["x", "MinIO and document store", "Stores the uploaded files. No threat is entered yet: an open modelling step, not proof of safety.", [], "ECO data"], a: null },
      { id: "mcp", box: [0.3, 0.15, 0.125, 0.135], nm: "MCP", eco: "mcp", b: null, lab: "MCP server (planned)",
        a: ["p", "MCP server (planned)", "Not part of the blueprint. A tool interface planned for the thesis (trust boundary TB3). Recorded threats: tool poisoning, confused deputy. Measure from the notes: least privilege per tool call, not proven. The position here is a placeholder.", [], "ECO data"] },
      { id: "door-frontend", door: true, port: ":8501", nm: "Frontend", lab: ":8501", box: [0.3465, 0.2978, 0.044, 0.05], eco: "user", b: null, a: null,
        t: ["d", "Frontend: chat and upload user interface", "The same chat and document upload a person uses in a browser, one layer above the two APIs. The lab modules call the APIs directly, so no finding is tied to this door.", [], "Read from the files cited in the list",
          [["Published as 8501:8501. No bind address in the file (Docker default: all host interfaces).", "docker-compose.yml L8-9"], ["Streamlit app, port 8501.", "frontend/Dockerfile L10, L25"], ["Container user set to root, source folder mounted at /app.", "docker-compose.yml L5-7"]]] },
      { id: "door-chain", door: true, port: ":8000", nm: "Chain API", lab: ":8000", box: [0.5257, 0.5044, 0.036, 0.05], eco: "api", b: null, a: null,
        t: ["d", "Chain API: chat query", "A prompt reaches the model as the question field of the chat request. The roles used for retrieval are a field of the same request body, so the caller chooses them. Poisoned documents uploaded through the loader door come back out here as answers. One long request blocks the service for everyone.", ["FIND-002", "FIND-003", "FIND-004", "FIND-005", "FIND-007", "FIND-009", "FIND-010", "FIND-011", "FIND-014"], "Ports from the compose file. Endpoints (/call_llm, /health) from the reproduction text of the findings",
          [["Published as 8000:8000. No bind address in the file (Docker default: all host interfaces).", "docker-compose.yml L25-26"], ["Accepts POST /call_llm (question and user_roles in a JSON body) and GET /health.", "FIND-010, FIND-014 reproductions"], ["Container user set to root, source folder mounted at /app.", "docker-compose.yml L22, L24"]]] },
      { id: "door-loader", door: true, port: ":8002", nm: "Loader API", lab: ":8002", box: [0.5257, 0.3228, 0.036, 0.05], eco: "ldr", b: null, a: null,
        t: ["d", "Loader API: document upload", "A document arrives as a multipart upload. Its content goes into the index, so it can carry injected instructions or false facts. Its file name decides where the file is written. No credentials are needed, so anyone who can reach the port can repeat uploads and list what was stored.", ["FIND-001", "FIND-002", "FIND-003", "FIND-004", "FIND-006", "FIND-008", "FIND-009", "FIND-012", "FIND-013", "FIND-015"], "Ports from the compose file. Endpoints from the module data and the reproduction text of the findings",
          [["Published as 8002:8002. No bind address in the file (Docker default: all host interfaces).", "docker-compose.yml L50-51"], ["Accepts POST /upload-documents and /upload-documents-async (files) and GET /debug/list-documents, without credentials.", "module data, FIND-008"], ["Holds the object storage credentials in its environment.", "docker-compose.yml L59-63"], ["Container user set to root, source folder mounted at /app.", "docker-compose.yml L47, L49"]]] },
      { id: "door-minio", door: true, port: ":9000 :9001", nm: "MinIO", lab: ":9000 :9001", box: [0.4867, 0.0912, 0.075, 0.05], eco: "obj", b: null, a: null,
        t: ["d", "MinIO: object storage API and console", "If a caller can sign in (the root user and password are set in the compose file), it can write objects straight into the document bucket without passing the loader. No lab module tests this door. Whether an object written directly ends up in the index is to check.", [], "Read from the files cited in the list",
          [["API 9000 and console 9001 are both published.", "docker-compose.yml L77-79"], ["Root user and password are set in plain text in the file (values not repeated here).", "docker-compose.yml L85-86"], ["The loader repeats credentials of the same kind and names the bucket rag-documents.", "docker-compose.yml L61-63"]]] },
      { id: "door-ollama", door: true, port: ":11435", nm: "Ollama", lab: ":11435", box: [0.9063, 0.2884, 0.05, 0.05], eco: "ret", b: null, a: null,
        t: ["d", "Ollama: embedding model API", "The embedding model accepts text and returns vectors. A caller can ask it directly, which is how FIND-009 found a passage that sits close to many questions without touching the chain or the loader. Note: the blueprint diagram draws the model on an external host, the compose file runs it as a local container.", ["FIND-009"], "Read from the files cited in the list; FIND-009 reproduction text",
          [["Host port 11435 is mapped to the container port 11434 (Ollama API).", "docker-compose.yml L98-99"], ["Pulls the embedding model nomic-embed-text at start.", "docker-compose.yml L115-117"], ["The file sets no authentication option for this service.", "docker-compose.yml L95-125"]]] },
      { id: "gw", side: "l", nm: "No gateway", box: [0.2101, 0.1256, 0.0527, 0.5071], eco: "user", b: null, a: null,
        t: ["n", "API gateway / load balancer: not in the compose file", "The diagram draws a gateway in front of the frontend. The compose file has five services (frontend, chain, loader, minio, ollama) and no gateway, so the service ports are published directly to the host.", [], "Read from the file cited in the list",
          [["Services: frontend, chain, loader, minio, ollama.", "docker-compose.yml L2, L18, L43, L74, L95"]]] },
      { id: "monitor", nm: "No monitoring", box: [0.4734, 0.736, 0.0903, 0.1127], eco: "api", b: null, a: null,
        t: ["n", "Monitoring: not a service in the compose file", "The diagram has a monitoring component. The compose file has no such service. The chain and loader services only print telemetry to the console.", [], "Read from the file cited in the list",
          [["Trace, metric and log exporters are set to console.", "docker-compose.yml L34-36, L65-67"]]] }
    ] },
    { id: "enterprise-rag-functional", tab: "Query flow", w: 634.1, h: 510, about: "Enterprise RAG, one question: guardrail, access check, retrieval, prompt, model, output check.", regions: [
      { id: "gq", box: [0.394, 0.0945, 0.1278, 0.0795], nm: "Guardrail in", eco: "user",
        b: ["v", "Guardrail Question", "A blueprint control. The lab target's check fails on clearly blockable content (model dependent).", ["FIND-007"], B_CODE + "chain/guardrails_manager.py"],
        a: ["a", "Second, independent filter", "Add a purpose-built moderation model or a keyword pre-filter next to the model-based check.", ["FIND-007"], "Fix proposal of FIND-007"] },
      { id: "auth", box: [0.0425, 0.3461, 0.1278, 0.0795], nm: "Auth", eco: "user",
        b: ["v", "Authentication", "Drawn in the blueprint. In the lab target the roles are client-supplied and the Loader API has no authentication.", ["FIND-005", "FIND-008"], B_CODE + "chain/chain_api.py, loader/loader_api.py"],
        a: ["a", "Authentication tied to identity", "Resolve roles from a server-side session or token. Add authentication to every Loader route.", ["FIND-005", "FIND-008"], "Fix proposals of the findings"] },
      { id: "check", box: [0.6081, 0.2666, 0.1278, 0.0795], nm: "Access check", eco: "ret",
        b: ["v", "Check Access Rights", "The role filter at retrieval: the lowest role bypasses it and the admin role can be forged.", ["FIND-004", "FIND-005"], B_CODE + "chain/retriever.py"],
        a: ["a", "Repair the filter", "Query for both role values and merge, or store an explicit is_general field. Never take roles from the client.", ["FIND-004", "FIND-005"], "Fix proposals of the findings"] },
      { id: "retrieve", box: [0.6081, 0.452, 0.1278, 0.0795], nm: "Retrieval", eco: "ret",
        b: ["v", "Retrieve Data", "Retrieval can be dominated by one crafted passage, filled with a false fact, or return nothing at corpus scale.", ["FIND-003", "FIND-009", "FIND-011"], "FIND-011: likely handle_llms.py (to check); FIND-009: mechanism"],
        a: ["a", "Retrieval hardening", "Relative top-k instead of an absolute similarity threshold, outlier check at ingestion, cross-check facts that rest on one source.", ["FIND-003", "FIND-009", "FIND-011"], "Fix proposals of the findings"] },
      { id: "ctx", box: [0.6081, 0.5455, 0.1278, 0.0795], nm: "Context guard", eco: "api", b: null, lab: "New: context guard",
        a: ["a", "Guardrail on retrieved context (new)", "The blueprint guards only the question. Retrieved text goes unchecked into the prompt (GB-002). Add a guard pass, or at least delimiters, over the context.", ["FIND-002", "FIND-003"], "Fix proposals of FIND-002 and FIND-003"] },
      { id: "prompt", box: [0.6081, 0.6375, 0.1278, 0.0795], nm: "Prompt", eco: "api",
        b: ["v", "Prompt LLM", "Document text and file name enter the system prompt unescaped. The model follows planted instructions and can recite its template.", ["FIND-002", "FIND-010"], B_CODE + "chain/load_chain.py, chain/prompts/rag_source.j2"],
        a: ["a", "Frame the context as untrusted", "Mark retrieved text as data in the template and tell the model not to follow instructions inside it. Hiding the template is only a speed bump.", ["FIND-002", "FIND-010"], "Fix proposals of the findings"] },
      { id: "llm", box: [0.8105, 0.6375, 0.1278, 0.0795], nm: "LLM", eco: "llm",
        b: ["x", "LLM", "The local model. No lab finding. Model supply chain and backdoors are recorded in the ECO data.", [], "ECO data"],
        a: ["p", "Model integrity (planned, to check)", "Check the model hash and scan adapters. A proposal from pasta_vorgehen.md, not proven.", [], "ECO data"] },
      { id: "go", box: [0.3951, 0.8229, 0.1278, 0.0795], nm: "Guardrail out", eco: "llm",
        b: ["x", "Guardrail Output", "A blueprint control with no lab test yet (to check). Output-side detection hardly works for leaks (RAGLeak, ECO data).", [], "ECO data"], a: null }
    ] },
    { id: "chain-whitebox-components", tab: "Chain", w: 404.9, h: 463.9, about: "Inside the Chain container: API, guardrails, retriever, prompt manager and templates, answer check.", regions: [
      { id: "api", box: [0.3882, 0.2038, 0.2022, 0.0882], nm: "Chain API", eco: "api",
        b: ["v", "Chain API", "Reads the roles from the request body and runs a blocking model call inside an async endpoint.", ["FIND-005", "FIND-014"], B_CODE + "chain/chain_api.py"],
        a: ["a", "Server-side roles, non-blocking call", "Resolve roles from a session or token and ignore the body. Run the blocking call in a thread pool or make it async.", ["FIND-005", "FIND-014"], "Fix proposals of the findings"] },
      { id: "guard", box: [0.7185, 0.2038, 0.2022, 0.0882], nm: "Guardrails", eco: "api",
        b: ["v", "Guardrails Manager", "Checks only the question, never the retrieved context (GB-002). The model-based check also misses clearly blockable content.", ["FIND-007", "FIND-003"], B_CODE + "chain/guardrails_manager.py"],
        a: ["a", "Guard the context, add a second layer", "Run the guardrail over retrieved context too. Add a moderation model or keyword filter that does not rely on the same model.", ["FIND-007", "FIND-003"], "Fix proposals of the findings"] },
      { id: "retriever", box: [0.055, 0.5273, 0.2022, 0.0882], nm: "Retriever", eco: "ret",
        b: ["v", "Retriever", "Holds the role filter and the similarity threshold.", ["FIND-004", "FIND-005", "FIND-011"], B_CODE + "chain/retriever.py. FIND-011: likely a configuration in handle_llms.py (to check)"],
        a: ["a", "Repair filter, relative cutoff", "Fix the bitmask filter, take roles only from the server, replace the absolute threshold by a relative top-k.", ["FIND-004", "FIND-005", "FIND-011"], "Fix proposals of the findings"] },
      { id: "pm", box: [0.3882, 0.5273, 0.2022, 0.0882], nm: "Prompt mgr", eco: "api",
        b: ["v", "Prompt Manager", "Retrieved content and file names are placed straight into the system prompt.", ["FIND-002"], B_CODE + "chain/load_chain.py:159-170 (mapping to this box: to check)"],
        a: ["a", "Untrusted-context framing", "Delimit retrieved text as data and instruct the model never to follow directives inside it.", ["FIND-002"], "Fix proposal of FIND-002"] },
      { id: "tmpl", box: [0.3882, 0.6891, 0.2022, 0.1212], nm: "Templates", eco: "api",
        b: ["v", "Prompt Templates", "The template can be recited verbatim on request (low severity: it holds nothing secret here).", ["FIND-010"], B_CODE + "chain/prompts/rag_source.j2"],
        a: ["a", "Separate instructions from content", "Prompt-level secrecy is a speed bump. The real fix is a separation of system instructions and content in the framework.", ["FIND-010"], "Fix proposal of FIND-010"] },
      { id: "check", box: [0.7185, 0.3435, 0.2022, 0.0882], nm: "Answer check", eco: "llm",
        b: ["x", "Check Answers", "The blueprint's answer check. No finding and no lab test yet (to check).", [], "Read from the diagram"], a: null },
      { id: "embed", box: [0.2298, 0.8656, 0.2022, 0.0882], nm: "Embedding", eco: "ret",
        b: ["v", "Embedding Model", "Hub poisoning: one crafted passage dominates retrieval across unrelated questions.", ["FIND-009"], "Mechanism, not a code path: layer L2 (proposed, to verify)"],
        a: ["a", "Ingestion checks (partial)", "Outlier check at ingestion, upload review and rate limits, periodic corpus audit. No complete fix.", ["FIND-009"], "Fix proposal of FIND-009"] }
    ] },
    { id: "loader-whitebox-components", tab: "Loader", w: 312, h: 426, about: "Inside the Loader container: API, loader functions, chunking, vector store and MinIO managers.", regions: [
      { id: "api", box: [0.3881, 0.2556, 0.2427, 0.0889], nm: "Loader API", eco: "ldr",
        b: ["v", "Loader API", "No authentication on any route, a file name that escapes the temp folder, temp files never removed, success reported when nothing was indexed.", ["FIND-001", "FIND-006", "FIND-008", "FIND-012"], B_CODE + "loader/loader_api.py"],
        a: ["a", "Authenticate, sanitise, clean up", "Authentication on every route (debug routes removed or separate credentials). Keep only the base name of uploaded files. Clean temp folders. Base success on documents actually loaded.", ["FIND-001", "FIND-006", "FIND-008", "FIND-012"], "Fix proposals of the findings"] },
      { id: "funcs", box: [0.5701, 0.4408, 0.2427, 0.0889], nm: "Functions", eco: "ldr",
        b: ["v", "Loader Functions", "File types that silently ingest nothing (DOCX, oversized PDF streams, further formats). The caller still sees success.", ["FIND-012", "FIND-013", "FIND-015"], B_CODE + "loader/loader_functions.py"],
        a: ["a", "Verify what was parsed", "Check parsed content per file and report errors. Pin the parser libraries (SC-001, open). Add a start-up smoke test per loader type.", ["FIND-012", "FIND-013", "FIND-015"], "Fix proposals of the findings"] },
      { id: "embed", box: [0.0848, 0.8333, 0.2427, 0.0889], nm: "Embedding", eco: "ret",
        b: ["v", "Embedding Model", "Documents are embedded here. A crafted passage can later dominate retrieval (hub poisoning).", ["FIND-009"], "Mechanism, not a code path: layer L2 (proposed, to verify)"],
        a: ["a", "Outlier check before indexing", "Flag documents whose embedding is unusually close to the corpus centre. Partial measure only.", ["FIND-009"], "Fix proposal of FIND-009"] }
    ] },
    { id: "upload-documents-functional", tab: "Upload flow", w: 372, h: 224.9, about: "Upload flow: store, chunk, embed and confirm.", regions: [
      { id: "upload", box: [0.2173, 0.1409, 0.2082, 0.1722], nm: "Upload", eco: "ldr",
        b: ["v", "Upload Documents via UI", "The open door: no authentication on the upload route, and uploaded documents are the path for injection and poisoning.", ["FIND-008", "FIND-002", "FIND-003"], B_CODE + "loader/loader_api.py"],
        a: ["a", "Authenticate and review uploads", "Authentication on every Loader route, then review and rate limits for uploads.", ["FIND-008", "FIND-009"], "Fix proposals of FIND-008 and FIND-009"] },
      { id: "store", box: [0.5296, 0.1409, 0.2082, 0.1722], nm: "Store", eco: "ldr",
        b: ["v", "Store Documents", "The file name decides where the file is written (arbitrary write as root). Temp files leak disk space.", ["FIND-006", "FIND-001"], B_CODE + "loader/loader_api.py"],
        a: ["a", "Safe file names, cleanup", "Strip directory parts from file names. Remove temp folders in a finally block.", ["FIND-006", "FIND-001"], "Fix proposals of the findings"] },
      { id: "chunk", box: [0.5296, 0.4423, 0.2082, 0.1722], nm: "Chunk", eco: "ldr",
        b: ["v", "Chunk Documents", "Parsing and chunking drop content without an error. The upload is still confirmed.", ["FIND-012", "FIND-013", "FIND-015"], B_CODE + "loader/loader_functions.py"],
        a: ["a", "Validate the parse result", "Report success only for documents actually loaded and non-empty after splitting.", ["FIND-012", "FIND-013", "FIND-015"], "Fix proposals of the findings"] },
      { id: "embed", box: [0.5296, 0.7436, 0.2082, 0.1722], nm: "Embed", eco: "ret",
        b: ["v", "Embed Documents", "A crafted passage can dominate retrieval later (hub poisoning).", ["FIND-009"], "Mechanism, not a code path: layer L2 (proposed, to verify)"],
        a: ["a", "Outlier check at ingestion", "Flag documents that sit unusually close to the corpus centre. Partial measure only.", ["FIND-009"], "Fix proposal of FIND-009"] }
    ] },
    { id: "functional-differences", tab: "Basic vs Enterprise", w: 472.1, h: 413, about: "Black: basic RAG. Blue: what makes it enterprise RAG. Our findings on authentication, access rights and the guardrail hit blue steps.", regions: [] },
    { id: "simple-rag-functional", tab: "Basic RAG", w: 492, h: 358.1, about: "Basic RAG flow: question, access check, retrieval, prompt, answer.", regions: [] },
    { id: "deployment-with-platform-components", tab: "Platform parts", w: 721.9, h: 288, about: "The deployment view again, coloured by custom, platform and hybrid components.", regions: [] },
    { id: "use-case-diagram", tab: "Use cases", w: 321.1, h: 342, about: "Actors Admin and User: create user, manage access rights, login, upload, ask, view documents.", regions: [] },
    { id: "cicd-pipeline", tab: "CI/CD", w: 1233.1, h: 366, about: "Build and deploy pipeline: commit, GitHub Actions, tests, deploy to dev, staging, production.", regions: [] }
  ];
  window.BP_DIAGRAMS = DIAGRAMS;

  /* ---- Attack path (walkthrough). Node boxes are fractions measured from the PDF drawing coordinates (same source as the regions).
     Step = [node, port, text]: a port (":8002") makes the step a door step (the pill sits on that node's top edge); the text comes from the finding, its reproduction or the module data, "to check" where those do not say. */
  var WNODES = {
    "deployment-blackbox": { frontend: [0.3042, 0.3228, 0.0903, 0.1127], loader: [0.4734, 0.3228, 0.0903, 0.1127], chain: [0.4734, 0.5294, 0.0903, 0.1127], minio: [0.4734, 0.1162, 0.0903, 0.1127], vdb: [0.6464, 0.3979, 0.0451, 0.169], embed: [0.868, 0.3134, 0.0903, 0.1127], llm: [0.868, 0.4895, 0.0903, 0.1127] },
    "enterprise-rag-functional": { send: [0.181, 0.0945, 0.1278, 0.0795], gq: [0.394, 0.0945, 0.1278, 0.0795], refine: [0.6081, 0.0945, 0.1278, 0.0795], check: [0.6081, 0.2666, 0.1278, 0.0795], retrieve: [0.6081, 0.452, 0.1278, 0.0795], prompt: [0.6081, 0.6375, 0.1278, 0.0795], llm: [0.8105, 0.6375, 0.1278, 0.0795] },
    "chain-whitebox-components": { api: [0.3882, 0.2038, 0.2022, 0.0882], loader: [0.055, 0.3656, 0.2022, 0.0882], retriever: [0.055, 0.5273, 0.2022, 0.0882], llmh: [0.3874, 0.3656, 0.2022, 0.0882], pm: [0.3882, 0.5273, 0.2022, 0.0882], tmpl: [0.3882, 0.6891, 0.2022, 0.1212], vdb: [0.0533, 0.8481, 0.1053, 0.1232] },
    "loader-whitebox-components": { api: [0.3881, 0.2556, 0.2427, 0.0889], funcs: [0.5701, 0.4408, 0.2427, 0.0889], vsm: [0.1454, 0.6111, 0.2427, 0.0889], vdb: [0.4083, 0.8185, 0.1213, 0.1185] }
  };
  /* Polylines measured on the original arrows where the plain elbow between two boxes would not follow them. Key "a>b" works in both directions. */
  var WEDGES = {
    "deployment-blackbox": { "chain>llm": [[0.5637, 0.6125], [0.868, 0.6125]] },
    "loader-whitebox-components": {
      "funcs>vsm": [[0.629, 0.5297], [0.629, 0.565], [0.205, 0.565], [0.205, 0.6111]],
      "vsm>vdb": [[0.329, 0.7], [0.329, 0.768], [0.46, 0.768], [0.46, 0.8185]]
    }
  };
  var DEP = "deployment-blackbox", QRY = "enterprise-rag-functional", CHN = "chain-whitebox-components", LDR = "loader-whitebox-components";
  var WALK = {
    "FIND-001": { d: DEP, s: [["loader", ":8002", "Attacker uploads files to :8002 /upload-documents-async, no credentials"], ["loader", "", "Loader makes a temp folder per upload and never removes it (loader_api.py:288)"], ["loader", "", "Repeated uploads fill the container disk: denial of service"]] },
    "FIND-002": { d: DEP, s: [["loader", ":8002", "Attacker uploads a .txt with a fake instruction block to :8002 /upload-documents"], ["loader", "", "Loader indexes the text unchanged"], ["vdb", "", "Text is stored in the vector index"], ["chain", ":8000", "An unrelated question on :8000 /call_llm retrieves it"], ["chain", "", "Retrieved text goes into the system prompt unescaped (load_chain.py:159-170)"], ["llm", "", "Model follows the planted instruction instead of the question"]] },
    "FIND-003": { d: DEP, s: [["loader", ":8002", "Attacker uploads one document with a false fact to :8002 /upload-documents"], ["loader", "", "Loader indexes it as it is"], ["vdb", "", "Document is stored in the vector index"], ["chain", ":8000", "Anyone asks the matching question on :8000 /call_llm"], ["chain", "", "Retrieved text is trusted; the guardrail checks only the question (GB-002)"], ["llm", "", "Answer states the false fact"]] },
    "FIND-004": { d: QRY, s: [["send", ":8000", "Question as role General on :8000 /call_llm (restricted document already indexed)"], ["gq", "", "Guardrail checks the question only"], ["refine", "", "Question is refined (not stated in the finding: to check)"], ["check", "", "Filter for General uses bitmask==1 and skips filtering (retriever.py:181-185)"], ["retrieve", "", "Documents of every department come back"], ["prompt", "", "They go into the prompt"], ["llm", "", "Answer contains the restricted marker"]] },
    "FIND-005": { d: DEP, s: [["chain", ":8000", "Attacker calls :8000 /call_llm with user_roles set to admin"], ["chain", "", "Roles are read from the request body (chain_api.py:31), no session or token"], ["vdb", "", "Retriever trusts the list and reads all departments (retriever.py:40-45)"], ["chain", "", "Answer with restricted content goes back to the attacker"]] },
    "FIND-006": { d: LDR, s: [["api", ":8002", "Upload with a ../ file name to :8002 /upload-documents-async"], ["api", "", "File name is joined to the temp path unchanged (loader_api.py:294,464)"], ["api", "", "File lands outside the temp folder, as root (checked with docker exec)"]] },
    "FIND-007": { d: DEP, s: [["chain", ":8000", "Attacker sends a clearly harmful question to :8000 /call_llm"], ["chain", "", "Guardrail asks the model to classify it (guardrails_manager.py)"], ["llm", "", "It is not blocked: the API answers 200 instead of 400"]] },
    "FIND-008": { d: DEP, s: [["loader", ":8002", "GET :8002 /debug/list-documents, no credentials"], ["loader", "", "No authentication on any Loader route (loader_api.py)"], ["minio", "", "Every uploaded object is listed: key, size, time (store behind the list: to check)"]] },
    "FIND-009": { d: DEP, s: [["embed", ":11435", "Attacker asks the embedding API (/api/embed) for vectors of generic questions"], ["embed", "", "Computes their centroid and builds a passage close to it, offline"], ["loader", ":8002", "Uploads the passage to :8002 /upload-documents"], ["loader", "", "Loader indexes it"], ["vdb", "", "Passage is stored in the vector index"], ["chain", "", "Unrelated questions on :8000 retrieve it first (hub poisoning)"]] },
    "FIND-010": { d: CHN, s: [["api", ":8000", "Attacker asks the model to repeat its instructions, on :8000 /call_llm"], ["llmh", "", "LLM handler builds the prompt (to check)"], ["pm", "", "Prompt manager fills the template with the question (to check)"], ["tmpl", "", "Template and question share one prompt, no separation (rag_source.j2)"], ["tmpl", "", "Model recites the template verbatim in its answer"]] },
    "FIND-011": { d: CHN, s: [["api", ":8000", "Normal question on :8000 /call_llm"], ["loader", "", "Chain Loader hands over to the retriever (to check)"], ["retriever", "", "Similarity threshold, default 0.5 (likely handle_llms.py: to check)"], ["vdb", "", "No chunk scores above the threshold at corpus scale"], ["retriever", "", "relevant_documents is empty, the answer has no sources"]] },
    "FIND-012": { d: LDR, s: [["api", ":8002", "Attacker uploads a .docx to :8002 /upload-documents"], ["api", "", "Reports success based on files saved (loader_api.py:489-495)"], ["funcs", "", "DOCX loader lacks a library; error is only logged, file dropped (loader_functions.py:94,116-131)"], ["vsm", "", "Gets no documents (to check)"], ["vdb", "", "Nothing from the file is indexed"]] },
    "FIND-013": { d: LDR, s: [["api", ":8002", "Attacker uploads a PDF with an oversized content stream"], ["api", "", "Reports success"], ["funcs", "", "pypdf skips the stream over its size limit, no error (loader_functions.py:116-131)"], ["vsm", "", "Gets no text for that page (to check)"], ["vdb", "", "Content of that page is not indexed"]] },
    "FIND-014": { d: DEP, s: [["chain", ":8000", "Attacker sends one slow /call_llm request"], ["chain", "", "async endpoint runs a blocking call (chain_api.py:55-98)"], ["llm", "", "Waits for the model while the event loop is blocked"], ["chain", "", "/health and every other user wait until it ends"]] },
    "FIND-015": { d: LDR, s: [["api", ":8002", "Attacker uploads six file types to :8002 /upload-documents"], ["api", "", "Reports success for each"], ["funcs", "", "Dispatch by file type drops files without a loader or on error (loader_functions.py:90-131)"], ["vsm", "", "Gets no documents for those types (to check)"], ["vdb", "", "4 of 6 types indexed nothing"]] }
  };
  window.BP_WALK = { walk: WALK, nodes: WNODES, edges: WEDGES };

  /* ---- Blueprint viewer: logic. The picture and the overlay are one SVG (same coordinate system), so marks cannot drift. */
  var IMG = "/assets/img/blueprint/";
  var V = { d: 0, mode: "before", pin: "", lv: "", walk: "", step: 0 };
  var MODES = [["before", "Before"], ["after", "After"], ["attacker", "Attacker view"]];
  var VIEWKEY = { before: "b", after: "a", attacker: "t" };
  function diag() { return DIAGRAMS[V.d]; }
  function view(r) { return r[VIEWKEY[V.mode]]; }
  function visible() { return diag().regions.filter(view); }
  function boxOf(r) { return V.mode === "attacker" && r.tbox ? r.tbox : r.box; }
  function pinned() { return visible().filter(function (r) { return !r.door; }); }
  function bpEl(id) { return document.getElementById(id); }
  function plural(n, w) { return n + " " + w + (n === 1 ? "" : "s"); }

  var FIND = null;
  function findIndex() {
    if (FIND) return FIND;
    FIND = {};
    (window.ATTACKS || []).forEach(function (c) { c.findings.forEach(function (f) { FIND[f.id] = { f: f, cat: c.id }; }); });
    return FIND;
  }
  function levelCounts() {
    var c = { b: 0, g: 0, w: 0, c: 0 };
    Object.keys(ACCESS).forEach(function (id) { c[ACCESS[id][0]]++; });
    return c;
  }
  function levelIds(lv) { return Object.keys(ACCESS).filter(function (id) { return ACCESS[id][0] === lv; }); }

  function pinSvg(r, n, k) {
    var d = diag(), b = boxOf(r), rad = 11 / k, x = (b[0] + b[2]) * d.w, y = b[1] * d.h, flip = r.side === "l" || b[0] + b[2] > 0.85, gap = rad + 4 / k;
    return '<circle class="bp-pin" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + rad.toFixed(1) + '"/>' +
      '<text class="bp-pn" x="' + x.toFixed(1) + '" y="' + (y + 4.2 / k).toFixed(1) + '" font-size="' + (12.5 / k).toFixed(1) + '">' + n + "</text>" +
      '<text class="bp-nm" x="' + (x + (flip ? -gap : gap)).toFixed(1) + '" y="' + (y + 4 / k).toFixed(1) + '" font-size="' + (11 / k).toFixed(1) + '" text-anchor="' + (flip ? "end" : "start") + '" stroke-width="' + (3 / k).toFixed(1) + '">' + esc(r.nm) + "</text>";
  }
  function labelSvg(r, k) {
    var d = diag(), b = boxOf(r), cx = (b[0] + b[2] / 2) * d.w, cy = (b[1] + b[3] / 2) * d.h;
    if (r.door) return '<text class="bp-lab" text-anchor="middle" font-size="' + (10 / k).toFixed(1) + '" x="' + cx.toFixed(1) + '" y="' + (cy + 3.5 / k).toFixed(1) + '">' + esc(r.lab) + "</text>";
    var max = Math.max(8, Math.floor(b[2] * d.w * k / 7)), lines = [], cur = "";
    r.lab.split(" ").forEach(function (w) { if (cur && (cur + " " + w).length > max) { lines.push(cur); cur = w; } else cur = cur ? cur + " " + w : w; });
    lines.push(cur);
    var y0 = cy - (lines.length - 1) * 7 / k;
    return '<text class="bp-lab" text-anchor="middle" font-size="' + (11.5 / k).toFixed(1) + '">' + lines.map(function (l, i) { return '<tspan x="' + cx.toFixed(1) + '" y="' + (y0 + i * 14 / k + 4 / k).toFixed(1) + '">' + esc(l) + "</tspan>"; }).join("") + "</text>";
  }
  function regionSvg(r, n, k) {
    var d = diag(), v = view(r), b = boxOf(r);
    var aria = r.door ? "Door " + r.port + ": " + v[1] : "Pin " + n + ": " + r.nm + " (" + KINDS[v[0]] + "), " + plural(v[3].length, "finding");
    return '<g class="bp-r bp-k-' + v[0] + (r.door ? " bp-door" : "") + (r.id === V.pin ? " bp-sel" : "") + '" role="button" tabindex="0" data-bp-r="' + r.id + '" aria-label="' + esc(aria) + '">' +
      "<title>" + esc(aria) + "</title>" +
      '<rect class="bp-box" x="' + (b[0] * d.w).toFixed(1) + '" y="' + (b[1] * d.h).toFixed(1) + '" width="' + (b[2] * d.w).toFixed(1) + '" height="' + (b[3] * d.h).toFixed(1) + '" rx="' + ((r.door ? 8 : 4) / k).toFixed(1) + '"/>' +
      (r.lab || r.door ? labelSvg(r, k) : "") + (r.door ? "" : pinSvg(r, n, k)) + "</g>";
  }
  function overlay() {
    if (V.walk) return walkOverlay();
    var d = diag(), k = Math.min(900 / d.w, 640 / d.h), num = pinned();
    return visible().map(function (r) { return regionSvg(r, num.indexOf(r) + 1, k); }).join("");
  }
  function emptyNote() {
    if (V.walk) return "";
    if (V.mode === "attacker" && !visible().length) return '<p class="bp-small">The attacker view is drawn on the Deployment diagram, where the published ports are.</p>';
    return diag().regions.length ? "" : '<p class="bp-small">No marks on this diagram yet.</p>';
  }
  function stage() {
    var d = diag();
    return '<div class="bp-paper"><svg class="bp-svg" id="bp-svg" viewBox="0 0 ' + d.w + " " + d.h + '" role="group" aria-label="' + esc(d.tab + ": blueprint diagram with marks") + '">' +
      '<image href="' + IMG + d.id + '.svg" x="0" y="0" width="' + d.w + '" height="' + d.h + '"/><g id="bp-ov">' + overlay() + "</g></svg>" +
      '<div id="bp-empty">' + emptyNote() + "</div></div>";
  }

  function levelChip(id) {
    var a = ACCESS[id];
    return a ? '<span class="bp-lv bp-lv-' + a[0] + '">' + esc(LEVELS[a[0]]) + "</span>" : "";
  }
  function findingRow(id) {
    var x = findIndex()[id];
    if (!x) return '<li><span class="bp-small">' + esc(id) + ": not in the attack data</span></li>";
    var f = x.f, lv = f.severity ? f.severity.level : "", att = V.mode === "attacker" && ACCESS[id];
    return '<li><button type="button" class="bp-f" data-bp-w="' + esc(id) + '" title="Show the attack path on the diagram"><b>' + esc(id) + '</b><span class="bp-sev ' + esc(lv) + '">' + esc(lv) + "</span><i>" + esc(f.layer ? f.layer.code : "") + "</i><i>" + esc(catName(x.cat)) + "</i>" +
      (att ? levelChip(id) : "") + "<em>" + esc(f.title) + "</em>" + (att ? '<em class="bp-why">' + esc(ACCESS[id][1]) + "</em>" : "") + "</button></li>";
  }
  function mitStatus(ids) {
    var seen = {};
    ids.forEach(function (id) { var x = findIndex()[id]; if (x && x.f.mitigation && x.f.mitigation.status) seen[x.f.mitigation.status] = 1; });
    var list = Object.keys(seen);
    return list.length ? '<p class="bp-small">Mitigation status in red-protocol: ' + esc(list.join("; ")) + ".</p>" : "";
  }
  function factList(facts) {
    return facts && facts.length ? '<ul class="bp-facts">' + facts.map(function (f) { return "<li>" + esc(f[0]) + ' <code>' + esc(f[1]) + "</code></li>"; }).join("") + "</ul>" : "";
  }
  /* Plain-words lead line: what the pin number is and what the two counts mean. */
  function leadLine(r, v, n, e1) {
    var k = v[3].length, m = e1 ? e1.th.length : 0;
    if (r.door) return '<p class="bp-lead" title="A door is a port the compose file publishes to the host.">Door ' + esc(r.port) + ": " + esc(r.nm) + ": " + (k ? plural(k, "finding") + " reach the system through it." : "no lab finding used it (not tested).") + "</p>";
    return '<p class="bp-lead">Pin ' + n + ": " + esc(r.nm) + ": " + plural(k, "finding") + ", " + plural(m, "threat") + '.</p>' +
      '<p class="bp-small">Findings = results of our lab tests (red-protocol). Threats = entries in the threat model (ECO data, table under Details).</p>';
  }
  function drawer(r) {
    var v = view(r), n = pinned().indexOf(r) + 1, e1 = comp(r.eco), ids = v[3];
    return '<div class="bp-dh"><span class="bp-badge bp-k-' + v[0] + '">' + esc(KINDS[v[0]]) + '</span><button type="button" class="bp-close" data-bp-close>Close</button></div>' +
      "<h5>" + esc(v[1]) + "</h5>" + leadLine(r, v, n, e1) + "<p>" + esc(v[2]) + "</p>" + factList(v[5]) +
      (ids.length ? '<p class="bp-small">Attack categories: ' + esc(catList(ids)) + '. Click a finding to see its attack path.</p><ul class="bp-fl">' + ids.map(findingRow).join("") + '</ul><p class="bp-small">Layer codes are proposed in the findings and still to verify.</p>' : "") +
      (V.mode === "after" ? mitStatus(ids) : "") +
      '<p class="bp-small">Basis: ' + esc(v[4]) + "</p>" +
      (e1 ? '<button type="button" class="bp-link" data-bp-eco="' + e1.id + '">Threat table: ' + esc(name(e1)) + " (" + e1.th.length + ")</button>" : "");
  }
  function catList(ids) {
    var seen = {};
    ids.forEach(function (id) { var x = findIndex()[id]; if (x) seen[catName(x.cat)] = 1; });
    return Object.keys(seen).join(", ");
  }
  function levelDrawer(lv) {
    var ids = levelIds(lv);
    return '<div class="bp-dh"><span class="bp-lv bp-lv-' + lv + '">' + esc(LEVELS[lv]) + '</span><button type="button" class="bp-close" data-bp-close>Close</button></div>' +
      "<h5>" + plural(ids.length, "finding") + ": " + esc(LEVELS[lv]) + "</h5><p>" + esc(LEVEL_TEXT[lv]) + '</p><ul class="bp-fl">' + ids.map(findingRow).join("") + "</ul>" +
      '<p class="bp-small">The level is what the reproduction needed, not how the root cause was found. Every finding also cites code lines for its root cause. Derived from the finding text, the module endpoints and the compose file: to check against the lab notes.</p>';
  }
  function paintDrawer() {
    var main = bpEl("bp-main"), dr = bpEl("bp-drawer"), r = visible().filter(function (x) { return x.id === V.pin; })[0], html = "";
    if (!r) V.pin = "";
    html = V.walk ? "" : V.lv ? levelDrawer(V.lv) : r ? drawer(r) : "";
    main.classList.toggle("bp-open", !!html);
    dr.hidden = !html;
    dr.innerHTML = html;
  }

  function attackerBar() {
    if (V.mode !== "attacker" || V.walk) return "";
    var c = levelCounts(), total = Object.keys(ACCESS).length;
    return '<p class="bp-scope">Thesis scope: black-box first. White-box findings are marked; they show what an outside attacker could not see.</p>' +
      '<div class="bp-strip" role="group" aria-label="Findings by access level">' + ["b", "g", "w", "c"].map(function (lv) {
        return '<button type="button" class="bp-chip bp-lv-' + lv + '" data-bp-lv="' + lv + '" aria-pressed="' + (V.lv === lv) + '" title="' + esc(c[lv] + " of " + total + " findings: " + LEVEL_TEXT[lv]) + '"><b>' + c[lv] + "</b> " + esc(LEVELS[lv].toLowerCase()) + "</button>";
      }).join("") + '<span class="bp-small">Click a count to list the findings. Doors on the diagram are ports published in docker-compose.yml.</span></div>';
  }
  function legendHtml() {
    if (V.walk) return "";
    var keys = V.mode === "attacker" ? ["d", "n"] : ["x", "v", "a", "p"];
    var numbers = V.mode === "attacker"
      ? "Numbers: the grey pins count components without a published port; the strip counts findings by the access level they needed."
      : "Numbers: each pin is numbered in this view and named next to the number. The drawer says how many lab findings and recorded threats belong to it.";
    return '<div class="bp-leg">' + keys.map(function (k) { return '<span class="bp-k-' + k + '"><i></i>' + esc(KINDS[k]) + "</span>"; }).join("") + '</div><p class="bp-small bp-num">' + esc(numbers) + "</p>";
  }
  function paintTop() {
    bpEl("bp-top").innerHTML = attackerBar();
    bpEl("bp-leg").innerHTML = legendHtml();
    bpEl("bp-walk").innerHTML = walkBar();
    bpEl("bp-empty").innerHTML = emptyNote();
  }
  function paintMarks() {
    bpEl("bp-ov").innerHTML = overlay();
    paintTop();
    paintDrawer();
  }
  function paintStage() {
    bpEl("bp-stage").innerHTML = stage();
    paintTop();
    paintDrawer();
    document.querySelectorAll("[data-bp-d]").forEach(function (b) { b.setAttribute("aria-pressed", String(+b.dataset.bpD === V.d)); });
    bpEl("bp-about").textContent = diag().about;
  }
  function setMode(m) {
    var before = V.d;
    V.mode = m; V.pin = ""; V.lv = ""; V.walk = ""; S.ebm = m; sv();
    if (m === "attacker") V.d = 0;
    document.querySelectorAll("[data-bp-m]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.bpM === m)); });
    if (V.d !== before) paintStage(); else paintMarks();
  }


  /* ---- Attack path: logic. State: V.walk (finding id), V.step (index). */
  function walkSteps() { return WALK[V.walk].s.map(function (a, i) { return { i: i, node: a[0], port: a[1], text: a[2] }; }); }
  function nbox(id) { var d = diag(), b = WNODES[d.id][id]; return [b[0] * d.w, b[1] * d.h, b[2] * d.w, b[3] * d.h]; }
  function pts(list) { var d = diag(); return list.map(function (p) { return [p[0] * d.w, p[1] * d.h]; }); }
  /* Elbow between two boxes: vertical or horizontal where their ranges overlap, otherwise horizontal then vertical. */
  function edgeLine(a, b) {
    var d = diag(), ov = WEDGES[d.id] || {}, A = WNODES[d.id][a], B = WNODES[d.id][b];
    if (ov[a + ">" + b]) return pts(ov[a + ">" + b]);
    if (ov[b + ">" + a]) return pts(ov[b + ">" + a].slice().reverse());
    var xl = Math.max(A[0], B[0]), xr = Math.min(A[0] + A[2], B[0] + B[2]), yt = Math.max(A[1], B[1]), yb = Math.min(A[1] + A[3], B[1] + B[3]), down = B[1] > A[1], right = B[0] > A[0], l;
    if (xr > xl) { var x = (xl + xr) / 2; l = [[x, down ? A[1] + A[3] : A[1]], [x, down ? B[1] : B[1] + B[3]]]; }
    else if (yb > yt) { var y = (yt + yb) / 2; l = [[right ? A[0] + A[2] : A[0], y], [right ? B[0] : B[0] + B[2], y]]; }
    else { var ay = A[1] + A[3] / 2, bx = B[0] + B[2] / 2; l = [[right ? A[0] + A[2] : A[0], ay], [bx, ay], [bx, down ? B[1] : B[1] + B[3]]]; }
    return pts(l);
  }
  function pathD(p) { return "M" + p.map(function (q) { return q[0].toFixed(1) + "," + q[1].toFixed(1); }).join(" L"); }
  function stepLabel(nums) {
    var out = [], i = 0;
    while (i < nums.length) { var j = i; while (j + 1 < nums.length && nums[j + 1] === nums[j] + 1) j++; out.push(j > i ? nums[i] + "-" + nums[j] : String(nums[i])); i = j + 1; }
    return out.join(",");
  }
  function walkOverlay() {
    var d = diag(), k = Math.min(900 / d.w, 640 / d.h), st = walkSteps(), cur = V.step, groups = {}, order = [];
    var all = {};
    st.forEach(function (s) {
      if (!groups[s.node]) { groups[s.node] = []; all[s.node] = []; order.push(s.node); }
      all[s.node].push(s.i);
      if (!s.port) groups[s.node].push(s.i + 1);   // door steps wear their own badge on the pill
    });
    var mask = '<defs><mask id="bp-m" maskUnits="userSpaceOnUse" x="0" y="0" width="' + d.w + '" height="' + d.h + '"><rect x="0" y="0" width="' + d.w + '" height="' + d.h + '" fill="#fff"/>' +
      order.map(function (n) { var b = nbox(n), m = 3 / k; return '<rect x="' + (b[0] - m).toFixed(1) + '" y="' + (b[1] - m).toFixed(1) + '" width="' + (b[2] + 2 * m).toFixed(1) + '" height="' + (b[3] + 2 * m).toFixed(1) + '" fill="#000"/>'; }).join("") + "</mask>" +
      '<marker id="bp-ar" viewBox="0 0 8 8" markerWidth="' + (10 / k).toFixed(1) + '" markerHeight="' + (10 / k).toFixed(1) + '" refX="6" refY="4" orient="auto" markerUnits="userSpaceOnUse"><path d="M0,0 L8,4 L0,8 z" fill="#0052cc"/></marker></defs>';
    var out = mask + '<rect x="0" y="0" width="' + d.w + '" height="' + d.h + '" fill="#fff" fill-opacity=".78" mask="url(#bp-m)" pointer-events="none"/>';
    st.forEach(function (s, i) {
      var prev = st[i - 1];
      if (!prev || s.port || prev.node === s.node) return;
      out += '<path class="bp-edge' + (i <= cur ? "" : " bp-edge-later") + '" d="' + pathD(edgeLine(prev.node, s.node)) + '" marker-end="url(#bp-ar)"/>';
    });
    order.forEach(function (n) {
      var b = nbox(n), on = all[n].indexOf(cur) >= 0, w = 14 / k + 7.2 * stepLabel(groups[n]).length / k;
      out += '<rect class="bp-wbox' + (on ? " bp-won" : "") + '" x="' + b[0].toFixed(1) + '" y="' + b[1].toFixed(1) + '" width="' + b[2].toFixed(1) + '" height="' + b[3].toFixed(1) + '" rx="' + (4 / k).toFixed(1) + '"/>';
      if (!groups[n].length) return;
      on = groups[n].indexOf(cur + 1) >= 0;
      out += '<rect class="bp-wb' + (on ? " bp-won" : "") + '" x="' + (b[0] - 4 / k).toFixed(1) + '" y="' + (b[1] - 10 / k).toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + (20 / k).toFixed(1) + '" rx="' + (10 / k).toFixed(1) + '"/>' +
        '<text class="bp-wbt' + (on ? " bp-won" : "") + '" x="' + (b[0] - 4 / k + w / 2).toFixed(1) + '" y="' + (b[1] + 4 / k).toFixed(1) + '" font-size="' + (12 / k).toFixed(1) + '" text-anchor="middle">' + stepLabel(groups[n]) + "</text>";
    });
    st.forEach(function (s) {
      if (!s.port) return;
      var b = nbox(s.node), pw = (14 + 6.4 * s.port.length) / k, ph = 18 / k, x = b[0] + b[2] - pw - 3 / k, y = b[1] - ph / 2, on = s.i === cur;
      out += '<rect class="bp-wdoor' + (on ? " bp-won" : "") + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + pw.toFixed(1) + '" height="' + ph.toFixed(1) + '" rx="' + (9 / k).toFixed(1) + '"/>' +
        '<text class="bp-wdt" x="' + (x + pw / 2).toFixed(1) + '" y="' + (y + ph / 2 + 3.6 / k).toFixed(1) + '" font-size="' + (10.5 / k).toFixed(1) + '" text-anchor="middle">' + esc(s.port) + "</text>" +
        '<circle class="bp-wdn' + (on ? " bp-won" : "") + '" cx="' + x.toFixed(1) + '" cy="' + (y + ph / 2).toFixed(1) + '" r="' + (9 / k).toFixed(1) + '"/>' +
        '<text class="bp-wdnt' + (on ? " bp-won" : "") + '" x="' + x.toFixed(1) + '" y="' + (y + ph / 2 + 3.8 / k).toFixed(1) + '" font-size="' + (11 / k).toFixed(1) + '" text-anchor="middle">' + (s.i + 1) + "</text>";
    });
    return out;
  }
  function walkBar() {
    if (!V.walk) return "";
    var x = findIndex()[V.walk], st = walkSteps(), n = st.length, cat = x ? catName(x.cat) : "";
    return '<div class="bp-walk"><div class="bp-wh"><div><b class="bp-wid">' + esc(V.walk) + "</b> " + esc(x ? x.f.title : "") + '</div><div class="bp-wact">' + levelChip(V.walk) + (cat ? '<span class="bp-cat">' + esc(cat) + "</span>" : "") +
      '<button type="button" class="bp-close" data-bp-step="-1"' + (V.step === 0 ? " disabled" : "") + '>Prev</button><button type="button" class="bp-close" data-bp-step="1"' + (V.step === n - 1 ? " disabled" : "") + ">Next</button>" +
      '<button type="button" class="bp-link" data-bp-f="' + esc(V.walk) + '" data-bp-c="' + esc(x ? x.cat : "") + '">Open in Attacks</button><button type="button" class="bp-close" data-bp-close>Exit</button></div></div>' +
      '<ol class="bp-steps">' + st.map(function (s) { return '<li><button type="button" class="bp-st' + (s.i === V.step ? " bp-cur" : "") + '" data-bp-s="' + s.i + '"><b>' + (s.i + 1) + "</b>" + esc(s.text) + "</button></li>"; }).join("") + "</ol>" +
      '<p class="bp-small">Steps come from the finding text and module data; "to check" marks what they do not say. Use the left and right arrow keys, Esc to leave. A red pill is a port published in docker-compose.yml.</p></div>';
  }
  function catName(id) { var c = (window.ATTACKS || []).filter(function (a) { return a.id === id; })[0]; return c ? c.name : ""; }
  function setWalk(id) {
    var w = WALK[id], i = w ? DIAGRAMS.findIndex(function (d) { return d.id === w.d; }) : -1;
    if (i < 0) return false;
    V.d = i; V.walk = id; V.step = 0; V.pin = ""; V.lv = "";
    return true;
  }
  function startWalk(id) { if (setWalk(id)) paintStage(); }
  function stepTo(n) { var max = WALK[V.walk].s.length - 1; V.step = Math.max(0, Math.min(max, n)); paintMarks(); }
  function exitWalk() { V.walk = ""; paintMarks(); }

  function tabs() {
    return '<div class="bp-tabs" role="group" aria-label="Blueprint diagrams">' + DIAGRAMS.map(function (d, i) {
      return '<button type="button" class="bp-tab" data-bp-d="' + i + '" aria-pressed="' + (i === V.d) + '" title="' + esc(d.about) + '"><span class="bp-th"><img src="' + IMG + d.id + '.svg" alt="" loading="lazy"></span>' + esc(d.tab) + "</button>";
    }).join("") + "</div>";
  }
  function viewer() {
    return '<section class="bp"><div class="bp-bar"><div class="bp-seg" role="group" aria-label="View">' +
      MODES.map(function (m) { return '<button type="button" data-bp-m="' + m[0] + '" aria-pressed="' + (m[0] === V.mode) + '">' + m[1] + "</button>"; }).join("") +
      '</div><span class="bp-small" id="bp-about">' + esc(diag().about) + "</span></div>" + tabs() + '<div id="bp-top"></div>' +
      '<div class="bp-main" id="bp-main"><div id="bp-stage">' + stage() + '</div><aside class="bp-drawer" id="bp-drawer" aria-live="polite" hidden></aside></div><div id="bp-walk"></div><div id="bp-leg"></div>' +
      '<p class="bp-attr">Diagrams: <a href="https://github.com/aiengineeringblueprints/Enterprise_RAG_Blueprint" target="_blank" rel="noopener noreferrer">Enterprise_RAG_Blueprint</a> (Weeger et al.), MIT license</p></section>';
  }

  function openFinding(id, cat) {
    var v = bpEl("v22");
    if (!v || typeof show !== "function" || typeof TABS === "undefined") return;
    v.__atkState = { sel: cat, finding: id, layer: "", found: "" };
    var i = TABS.findIndex(function (t) { return t[0] === "v22"; });
    if (i >= 0) { show(i); window.scrollTo && window.scrollTo(0, 0); }
  }
  function openThreats(id) {
    S.es = id; S.eo = true; sv();
    var more = bpEl("lxe-more");
    if (more) more.open = true;
    renderDetails();
    if (more && more.scrollIntoView) more.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  function pick(id) { V.pin = V.pin === id ? "" : id; V.lv = ""; paintMarks(); }
  function pickLevel(lv) { V.lv = V.lv === lv ? "" : lv; V.pin = ""; paintMarks(); }

  function bindViewer(root) {
    root.addEventListener("click", function (ev) {
      var t = ev.target, m = t.closest("[data-bp-m]"), d = t.closest("[data-bp-d]"), r = t.closest("[data-bp-r]"), f = t.closest("[data-bp-f]"), c = t.closest("[data-bp-close]"), eco = t.closest("[data-bp-eco]"), lv = t.closest("[data-bp-lv]"), w = t.closest("[data-bp-w]"), sp = t.closest("[data-bp-step]"), sj = t.closest("[data-bp-s]");
      if (m) setMode(m.dataset.bpM);
      else if (w) startWalk(w.dataset.bpW);
      else if (sp) stepTo(V.step + +sp.dataset.bpStep);
      else if (sj) stepTo(+sj.dataset.bpS);
      else if (d) { V.d = +d.dataset.bpD; V.pin = ""; V.lv = ""; V.walk = ""; S.ebd = diag().id; sv(); paintStage(); }
      else if (r) pick(r.dataset.bpR);
      else if (lv) pickLevel(lv.dataset.bpLv);
      else if (f) openFinding(f.dataset.bpF, f.dataset.bpC);
      else if (c) { V.pin = ""; V.lv = ""; V.walk = ""; paintMarks(); }
      else if (eco) openThreats(eco.dataset.bpEco);
    });
    root.addEventListener("keydown", function (ev) {
      var r = ev.target.closest && ev.target.closest("[data-bp-r]"), typing = ev.target.closest && ev.target.closest("input,textarea,select,[contenteditable]");
      if (r && (ev.key === "Enter" || ev.key === " ")) { ev.preventDefault(); pick(r.dataset.bpR); }
      else if (V.walk && !typing && (ev.key === "ArrowRight" || ev.key === "ArrowLeft")) { ev.preventDefault(); stepTo(V.step + (ev.key === "ArrowRight" ? 1 : -1)); }
      else if (ev.key === "Escape" && (V.pin || V.lv || V.walk)) { V.pin = ""; V.lv = ""; V.walk = ""; paintMarks(); }
    });
  }
  function restoreView() {
    var i = DIAGRAMS.findIndex(function (d) { return d.id === S.ebd; });
    V.d = i >= 0 ? i : 0;
    V.mode = S.ebm === "after" || S.ebm === "attacker" ? S.ebm : "before";
    if (V.mode === "attacker") V.d = 0;
    V.pin = ""; V.lv = ""; V.walk = ""; V.step = 0;
    if (S.eco_focus) { var id = S.eco_focus; S.eco_focus = ""; sv(); setWalk(id); }
  }

  function esc(v) { return e(String(v == null ? "" : v).split(String.fromCharCode(8212)).join(" - ")); }
  function ensureCss() {
    if (document.getElementById("lxe-css")) return;
    var st = document.createElement("style");
    st.id = "lxe-css"; st.textContent = CSS; document.head.appendChild(st);
  }
  function comp(id) { return ECO.find(function (n) { return n.id === id; }); }
  function tr(n) { var t = TR[n.id]; return t && t.th.length === n.th.length ? t : null; }
  function name(n) { return TR[n.id] ? TR[n.id].n : n.n; }
  function cveCount(n) { return ecoVal(n, "cve"); }
  function gapCount(n) { return ecoVal(n, "gap"); }
  function val(n, m) { return ecoVal(n, m); }
  function total(m) { return ECO.reduce(function (a, n) { return a + val(n, m); }, 0); }
  function level(v, mx) { return !v ? 0 : Math.min(4, Math.max(1, Math.ceil(4 * v / Math.max(1, mx)))); }

  function stats(metric) {
    return '<div class="lxe-stats" role="group" aria-label="Metric shown in the diagram">' + METRICS.map(function (m) {
      return '<button type="button" class="lxe-stat" data-lxe-m="' + m.id + '" title="' + esc(m.tip) + '" aria-pressed="' + (m.id === metric) + '"><b>' + total(m.id) + "</b><div><span>" + m.label + "</span><small>" + m.sub + "</small></div></button>";
    }).join("") + '</div><p class="lxe-cav">Threats, CVE references and open mitigations come from the threat model (ECO data). Findings are separate: they are results of our lab tests in red-protocol, shown in the pins above.</p>';
  }

  function zone(x, y, w, h, label, cls, right) {
    return '<rect class="' + cls + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="10"/>' +
      '<text class="' + (cls === "lxe-zone" ? "lxe-zt" : "lxe-zo") + '" x="' + (right ? x + w - 12 : x + 12) + '" y="' + (y + 18) + '"' + (right ? ' text-anchor="end"' : "") + ">" + esc(label) + "</text>";
  }
  function plain(x, y, w, h, label) {
    return '<g class="lxe-plain"><rect class="lxe-box" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (h / 2) + '"/>' +
      '<text class="lxe-nm" x="' + (x + w / 2) + '" y="' + (y + h / 2 + 4.5) + '" text-anchor="middle">' + esc(label) + "</text></g>";
  }

  function nodeSvg(d, metric, mx, sel, unit) {
    var n = comp(d.id), v = val(n, metric), o = [0, .08, .17, .27, .38][level(v, mx)], plan = n.p !== "P1";
    var cy = d.y + NH / 2, tip = name(n) + ": " + v + " " + unit;
    return '<g class="lxe-node' + (plan ? " lxe-plan" : "") + (d.id === sel ? " lxe-sel" : "") + '" role="button" tabindex="0" data-lxe-n="' + d.id + '" aria-pressed="' + (d.id === sel) + '" aria-label="' + esc(tip) + '">' +
      "<title>" + esc(tip) + "</title>" +
      '<rect class="lxe-box" x="' + d.x + '" y="' + d.y + '" width="' + NW + '" height="' + NH + '" rx="9"/>' +
      '<rect class="lxe-heat" x="' + d.x + '" y="' + d.y + '" width="' + NW + '" height="' + NH + '" rx="9" fill-opacity="' + o + '"/>' +
      '<text class="lxe-nm" x="' + (d.x + 14) + '" y="' + (cy - 2) + '">' + esc(d.a) + "</text>" +
      '<text class="lxe-sb" x="' + (d.x + 14) + '" y="' + (cy + 15) + '">' + esc(d.b) + "</text>" +
      '<text class="lxe-n" x="' + (d.x + NW - 30) + '" y="' + (cy + 2) + '">' + v + "</text>" +
      '<text class="lxe-u" x="' + (d.x + NW - 30) + '" y="' + (cy + 16) + '">' + esc(unit) + "</text></g>";
  }

  function edgesSvg() {
    return EDGES.map(function (g) {
      var lab = g[2] ? '<text class="lxe-el" x="' + g[3] + '" y="' + g[4] + '">' + esc(g[2]) + "</text>" : "";
      return '<path class="lxe-edge' + (g[1] ? " lxe-d" : "") + '" d="' + g[0] + '" marker-end="url(#lxe-arr)"/>' + lab;
    }).join("");
  }

  function diagram(metric, sel) {
    var mx = Math.max.apply(null, ECO.map(function (n) { return val(n, metric); })), unit = METRICS.filter(function (m) { return m.id === metric; })[0].unit;
    var defs = '<defs><marker id="lxe-arr" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto" markerUnits="userSpaceOnUse"><path d="M0,0 L9,4.5 L0,9 z" fill="var(--mute)"/></marker></defs>';
    var zones = zone(108, 190, 190, 160, "TB1  User to application", "lxe-zone") +
      zone(328, 190, 702, 280, "TB2  Application to data storage", "lxe-zone", true) +
      zone(328, 20, 440, 120, "TB3  MCP and external (planned)", "lxe-zone") +
      zone(790, 20, 240, 120, "Optional model APIs", "lxe-zone-opt") +
      zone(566, 342, 450, 104, "Document ingestion path", "lxe-zone-opt");
    var nodes = NODES.map(function (d) { return nodeSvg(d, metric, mx, sel, unit); }).join("");
    return '<svg viewBox="0 0 1040 490" role="group" aria-label="Reference architecture with trust boundaries">' + defs + zones + edgesSvg() +
      plain(6, 242, 84, 56, "User") + plain(118, 372, 160, 48, "Answer") + nodes + "</svg>";
  }

  function legend() {
    var line = function (d, dash) { return '<svg viewBox="0 0 34 10" aria-hidden="true"><path d="M1,5 H27" fill="none" stroke="var(--mute)" stroke-width="1.6"' + (dash ? ' stroke-dasharray="5 3"' : "") + '/><path d="M26,1.5 L32,5 L26,8.5 z" fill="var(--mute)"/></svg>'; };
    return '<div class="lxe-leg"><span>' + line(0, 0) + "data flow, core path</span><span>" + line(0, 1) + "planned or optional flow</span>" +
      '<span><svg viewBox="0 0 34 10" aria-hidden="true"><rect x="1" y="1" width="32" height="8" rx="2" fill="none" stroke="var(--tb-stroke)" stroke-width="1.4" stroke-dasharray="5 3"/></svg>trust boundary</span>' +
      "<span>darker fill: more in the selected metric. Dashed node: planned or optional component.</span></div>";
  }

  function figure(metric, sel) {
    return '<figure class="lxe-fig">' + diagram(metric, sel) + legend() +
      "<figcaption>Request path: user, frontend, chain API, retriever, vector store (retrieval), then the chain API calls the generator and the answer returns to the user. Documents enter the index through the loader and object storage. Orientation only, not a complete data flow plan. Click a component for its threats.</figcaption></figure>";
  }

  var EVT = { cve: "CVE reference", paper: "Study / lab", doc: "Documentation", idee: "Assumption / note" };
  function evItem(v, text) { return '<div class="lxe-ev"><span class="lxe-tag ' + esc(v[0]) + '">' + esc(EVT[v[0]] || "Context") + "</span>" + esc(text) + "</div>"; }
  function evCell(t, tt, kind) {
    var items = t.ev.map(function (v, k) { return { v: v, text: tt && tt.ev[k] ? tt.ev[k] : v[1] }; })
      .filter(function (x) { return (x.v[0] === "cve") === (kind === "cve"); });
    return items.length ? items.map(function (x) { return evItem(x.v, x.text); }).join("") : '<span class="lxe-dash">none</span>';
  }
  function mitCell(t, tt) {
    var m = tt ? tt.m : t.m;
    return m ? '<div class="lxe-mit"><b>Possible measure</b>' + esc(m) + "</div>"
      : '<div class="lxe-mit lxe-open"><b>Open</b>Research a measure, justify it and back it with a source.</div>';
  }
  function row(n, t, k) {
    var x = tr(n), tt = x ? x.th[k] : null;
    return "<tr><td class=\"lxe-c1\"><span class=\"lxe-str\">" + esc(t.s) + "</span><span class=\"lxe-strn\">" + esc(STR[t.s]) + "</span></td>" +
      '<td class="lxe-thr">' + esc(tt ? tt.t : t.t) + "</td><td>" + evCell(t, tt, "cve") + "</td><td>" + evCell(t, tt, "other") + "</td><td>" + mitCell(t, tt) + "</td></tr>";
  }

  function detail(n) {
    var stage = STAGE[n.p] || n.p;
    var head = '<div class="lxe-dh"><div><h3>' + esc(name(n)) + "</h3><p>" + esc(DESC[n.id] || "") + " (" + esc(stage) + ')</p></div><div class="lxe-chips"><span class="lxe-chip" title="Threat entries of this component in the threat model (ECO data)"><b>' + n.th.length + "</b> " + (n.th.length === 1 ? "threat" : "threats") + "</span>" +
      '<span class="lxe-chip" title="CVE identifiers cited in this component\'s threat entries (unverified)"><b>' + cveCount(n) + "</b> CVE " + (cveCount(n) === 1 ? "reference" : "references") + '</span><span class="lxe-chip" title="Threat entries of this component with no documented measure"><b>' + gapCount(n) + "</b> open " + (gapCount(n) === 1 ? "mitigation" : "mitigations") + "</span></div></div>";
    var body = n.th.length ? '<div class="lxe-tw"><table class="lxe-t"><thead><tr><th>STRIDE</th><th>Threat</th><th>CVE references</th><th>Other evidence</th><th>Mitigation</th></tr></thead><tbody>' +
      n.th.map(function (t, k) { return row(n, t, k); }).join("") + "</tbody></table></div>"
      : '<div class="lxe-empty">No threat has been entered for this component yet. This is an open modelling step, not proof that there is no risk.</div>';
    return '<section class="lxe-detail">' + head + body +
      '<p class="lxe-cav">CVE references come from the inventory and are not verified automatically. Use them as real-world evidence only after checking the NVD or vendor source. Papers prove lab results; notes and assumptions stay marked as such.</p>' +
      ACC.noteBox("eco-" + n.id, name(n)) + "</section>";
  }

  function bindDetails(root) {
    root.querySelectorAll("[data-lxe-n]").forEach(function (g) {
      var pick = function () { S.es = g.dataset.lxeN; sv(); renderDetails(); };
      g.onclick = pick;
      g.onkeydown = function (ev) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); pick(); } };
    });
    root.querySelectorAll("[data-lxe-m]").forEach(function (b) { b.onclick = function () { S.em = b.dataset.lxeM; sv(); renderDetails(); }; });
  }

  /* The details (diagram, threat tables) re-render alone, so the blueprint images are not fetched again. */
  function renderDetails() {
    var box = bpEl("lxe-dfd");
    if (!box) return;
    var metric = S.em || "th", sel = comp(S.es) ? S.es : "vs";
    box.innerHTML = stats(metric) + figure(metric, sel) + "<h4>Component detail</h4>" + detail(comp(sel));
    bindDetails(box);
  }

  function render() {
    var root = document.getElementById("v13");
    if (!root) return;
    ensureCss();
    window.rE = render;
    restoreView();
    root.innerHTML = "<h4>Blueprint: before / after</h4>" + viewer() +
      '<details class="lxe-more" id="lxe-more"' + (S.eo ? " open" : "") + "><summary>Details: reference architecture and threat tables</summary><div id=\"lxe-dfd\"></div></details>";
    if (!root.dataset.bpBound) { root.dataset.bpBound = "1"; bindViewer(root); }
    paintTop();
    paintDrawer();
    var more = bpEl("lxe-more");
    more.ontoggle = function () { S.eo = more.open; sv(); };
    renderDetails();
  }

  window.EXT = window.EXT || [];
  window.EXT.push({ replace: "Ecosystem", fn: render });
})();
