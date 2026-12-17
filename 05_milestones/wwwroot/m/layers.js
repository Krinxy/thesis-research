/* Layer model: a visual stack of nine bands (L1 outermost to L9 deepest) plus a detail pane with progressive disclosure.
   Replaces the tab "Layer model". Data: LAY, TECH_GUIDE, EVL, lab() of the main script, window.ATTACKS (finding counts per layer).
   State: S.ly (selected level index, default 4), S.bn/S.bd/S.bb (byte lab inputs). Tile and lab open state is kept in this module only.

   Third-party assets (vendored inline as SVG path data, no runtime loading). Full table: 05_milestones/ASSETS.md
   Icon set: Lucide (https://lucide.dev, source https://github.com/lucide-icons/lucide, files in /icons, taken at commit 4efd7845f98665cbc764c055fa90f3ac526ffc90)
     Author: Lucide Contributors. License: ISC, Copyright (c) 2026 Lucide Icons and Contributors.
     Icons used: truck (L1), brain-circuit (L2), file-search (L3), app-window (L4), database (L5), code-xml (L6), square-terminal (L7),
                 cpu (L8), memory-stick (L9), crosshair, book-open-check, shield-check, bug (tile icons).
     Derived from Feather: database and crosshair. Author: Cole Bemis (https://github.com/feathericons/feather).
     License of those two: MIT, Copyright (c) 2013-present Cole Bemis.
   Both licenses require that the copyright and permission notice stay with copies: the full texts are in ASSETS.md.
   The hatch patterns of the bands are CSS gradients written for this app (no third-party asset). */
(function () {
  var CSS = [
    ".lxl-w{container-type:inline-size}",
    ".lxl{display:grid;grid-template-columns:minmax(320px,430px) minmax(0,1fr);gap:40px;align-items:start}",
    "@container (max-width:900px){.lxl{grid-template-columns:1fr}.lxl-fig{position:static!important;max-width:520px}}",
    "@container (max-width:620px){.lxl-tiles{grid-template-columns:1fr!important}.lxl-st{flex-wrap:wrap}}",
    ".lxl-ic{display:block;width:100%;height:100%;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}",
    ".lxl-fig{margin:0}",
    "@media(min-height:820px) and (min-width:1001px){.lxl-fig{position:sticky;top:72px}}",
    ".lxl-end{display:flex;align-items:center;gap:8px;margin:0 0 8px;font-size:10.5px;font-weight:700;letter-spacing:.09em;color:var(--mute)}",
    ".lxl-end.dn{margin:8px 0 0}",
    ".lxl-end i{width:0;height:0;border-left:5px solid transparent;border-right:5px solid transparent;border-bottom:7px solid var(--mute)}",
    ".lxl-end.dn i{border-bottom:0;border-top:7px solid var(--mute)}",
    ".lxl-stack,.lxl-stack:focus{outline:none}",
    ".lxl-stack{display:flex;flex-direction:column;gap:6px;border-radius:var(--rad)}",
    ".lxl-stack:focus-visible{outline:2px solid var(--acc);outline-offset:4px}",
    ".lxl-band{position:relative;display:flex;align-items:center;gap:12px;min-height:54px;padding:8px 12px;margin:0 calc(var(--k) * 7px);box-sizing:border-box;background:var(--surface);border:1px solid var(--line-strong);border-radius:var(--rad);cursor:pointer;overflow:hidden;transition:background .12s,border-color .12s}",
    ".lxl-band::after{content:'';position:absolute;top:0;right:0;bottom:0;width:42%;background:var(--hatch);opacity:.45;pointer-events:none;-webkit-mask-image:linear-gradient(to left,#000,transparent);mask-image:linear-gradient(to left,#000,transparent)}",
    ".lxl-band>*{position:relative;z-index:1}",
    ".lxl-band:hover{background:var(--surface-hover)}",
    ".lxl-band.lxl-sel{background:var(--acc-soft);border-color:var(--acc);box-shadow:0 0 0 1px var(--acc);padding-top:14px;padding-bottom:14px}",
    ".lxl-tile{flex:none;display:grid;place-items:center;width:36px;height:36px;padding:7px;box-sizing:border-box;border-radius:var(--rad-sm);background:var(--surface-alt);color:var(--ink-2);border:1px solid var(--line)}",
    ".lxl-sel .lxl-tile{width:44px;height:44px;padding:9px;background:var(--acc-solid);color:var(--acc-solid-ink);border-color:var(--acc-solid)}",
    ".lxl-bt{min-width:0;flex:1}",
    ".lxl-code{display:block;font:600 11px var(--font-mono);color:var(--mute)}",
    ".lxl-sel .lxl-code{color:var(--acc)}",
    ".lxl-name{display:block;font:550 13.5px/1.3 var(--font-sans);color:var(--ink-2)}",
    ".lxl-sel .lxl-name{font-weight:650;color:var(--ink);font-size:14.5px}",
    ".lxl-bsum{display:none;margin:5px 0 0;font-size:12.5px;line-height:1.45;color:var(--ink-2)}",
    ".lxl-sel .lxl-bsum{display:block}",
    ".lxl-cnt{flex:none;min-width:22px;height:22px;box-sizing:border-box;padding:0 7px;display:inline-grid;place-items:center;border-radius:11px;background:var(--warn-bg);color:var(--warn);border:1px solid var(--warn);font:600 11px var(--font-sans)}",
    ".lxl-sel .lxl-cnt{background:var(--acc-solid);color:var(--acc-solid-ink);border-color:var(--acc-solid)}",
    ".lxl-cap{margin:12px 2px 0;color:var(--mute);font-size:12px;line-height:1.5}",
    ".lxl-pane{min-width:0}",
    ".lxl-top{display:flex;align-items:center;justify-content:space-between;gap:12px}",
    ".lxl-crumb{color:var(--mute);font-size:12.5px}",
    ".lxl-nav{display:flex;gap:6px}",
    ".lxl-nav button{display:inline-flex;align-items:center;gap:6px;padding:5px 11px;border:1px solid var(--line-strong);border-radius:var(--rad-sm);background:var(--surface);color:var(--ink);font-size:13px;cursor:pointer}",
    ".lxl-nav button:hover:not(:disabled){background:var(--surface-hover);border-color:var(--acc)}",
    ".lxl-nav button:disabled{opacity:.4;cursor:default}",
    ".lxl-nav svg{width:12px;height:12px}",
    ".lxl-hero{display:flex;align-items:center;gap:20px;margin:16px 0 20px}",
    ".lxl-hico{flex:none;width:84px;height:84px;padding:20px;box-sizing:border-box;border-radius:var(--rad-lg);background:var(--acc-soft);border:1px solid var(--acc);color:var(--acc)}",
    ".lxl-hico .lxl-ic{stroke-width:1.6}",
    ".lxl-kick{display:block;font:600 12px var(--font-mono);color:var(--acc);letter-spacing:.04em}",
    "#v16 .lxl-hero h3{margin:2px 0 4px;font:650 26px/1.2 var(--font-sans);letter-spacing:-.02em;color:var(--ink)}",
    ".lxl-sub{margin:0;color:var(--ink-2);font-size:15.5px;line-height:1.5}",
    ".lxl-tiles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}",
    ".lxl-tbtn{display:flex;align-items:center;gap:12px;width:100%;box-sizing:border-box;padding:12px 14px;text-align:left;font:inherit;color:inherit;background:var(--surface);border:1px solid var(--line);border-radius:var(--rad);cursor:pointer;transition:background .12s,border-color .12s}",
    ".lxl-tbtn:hover{background:var(--surface-hover);border-color:var(--line-strong)}",
    ".lxl-tbtn:focus-visible{outline:2px solid var(--acc);outline-offset:2px}",
    ".lxl-tbtn[aria-expanded=true]{background:var(--acc-soft);border-color:var(--acc)}",
    ".lxl-ti{flex:none;width:34px;height:34px;padding:7px;box-sizing:border-box;border-radius:var(--rad-sm);background:var(--surface-alt);color:var(--acc)}",
    ".lxl-tbtn[aria-expanded=true] .lxl-ti{background:var(--acc-solid);color:var(--acc-solid-ink)}",
    ".lxl-tx{min-width:0;flex:1}",
    ".lxl-tl{display:block;font:700 11px/1.3 var(--font-sans);letter-spacing:.07em;text-transform:uppercase;color:var(--mute)}",
    ".lxl-tt{display:block;margin-top:2px;font-size:13px;line-height:1.4;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    ".lxl-tc{flex:none;width:0;height:0;border-left:5px solid transparent;border-right:5px solid transparent;border-top:6px solid var(--mute);transition:transform .12s}",
    ".lxl-tbtn[aria-expanded=true] .lxl-tc{transform:rotate(180deg);border-top-color:var(--acc)}",
    ".lxl-panel{margin-top:10px;padding:2px 18px 6px;background:var(--surface);border:1px solid var(--acc);border-radius:var(--rad)}",
    ".lxl-panel[hidden]{display:none}",
    ".lxl-sec{padding:14px 0;border-top:1px solid var(--line)}",
    ".lxl-sec:first-child{border-top:0}",
    "#v16 .lxl-sec h5{margin:0 0 6px;font:700 11px/1.3 var(--font-sans);letter-spacing:.07em;text-transform:uppercase;color:var(--mute)}",
    ".lxl-sec p{margin:0;font-size:14.5px;line-height:1.65;color:var(--ink)}",
    ".lxl-sec small{display:block;margin-top:6px;color:var(--mute);font-size:12.5px}",
    ".lxl-ex{display:grid;grid-template-columns:auto 1fr;gap:4px 12px;align-items:baseline;margin:0 0 8px}",
    ".lxl-tag{display:inline-block;padding:1px 8px;border-radius:10px;border:1px solid var(--line-strong);background:var(--surface-alt);color:var(--ink-2);font-size:11px;font-weight:600;white-space:nowrap}",
    ".lxl-tag.cve{background:var(--err-bg);color:var(--err);border-color:var(--err)}",
    ".lxl-tag.paper{background:var(--ok-bg);color:var(--ok);border-color:var(--ok)}",
    ".lxl-tag.idee,.lxl-tag.wissen{background:var(--warn-bg);color:var(--warn);border-color:var(--warn)}",
    ".lxl-tag.doc{background:var(--acc-soft);color:var(--acc);border-color:var(--acc)}",
    ".lxl-fd{display:grid;grid-template-columns:62px 82px 1fr;gap:4px 10px;align-items:baseline;margin:0 0 6px;font-size:13.5px}",
    ".lxl-fd code{font:600 12px var(--font-mono);color:var(--acc)}",
    ".lxl-fd .lxl-tag{justify-self:start}",
    ".lxl-none{color:var(--mute);font-style:italic}",
    ".lxl-st{display:flex;gap:0;margin:0;padding:0;list-style:none}",
    ".lxl-st li{flex:1 1 0;min-width:0;display:flex;align-items:center;gap:8px;padding-right:10px;font-size:12px;line-height:1.3;color:var(--ink-2)}",
    ".lxl-st li:not(:last-child)::after{content:'';flex:1 1 12px;min-width:12px;height:1px;background:var(--line-strong)}",
    ".lxl-st b{flex:none;display:grid;place-items:center;width:20px;height:20px;border-radius:50%;background:var(--surface-alt);border:1px solid var(--line-strong);font:600 10.5px var(--font-mono);color:var(--acc)}",
    ".lxl-sth{margin:24px 0 8px;font-size:10.5px;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:var(--mute)}",
    ".lxl-fold{margin:18px 0 0;border:1px solid var(--line);border-radius:var(--rad);background:var(--surface)}",
    ".lxl-fold>summary{cursor:pointer;padding:11px 14px;font-size:13.5px;font-weight:600;color:var(--ink);list-style:revert}",
    ".lxl-fold>summary small{margin-left:8px;color:var(--mute);font-weight:400}",
    ".lxl-fold>div{padding:0 14px 14px}"
  ].join("");

  /* Inline icons: Lucide path data, see the license block at the top of this file. */
  var ICON = {
    "truck": "<path d='M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2'/><path d='M15 18H9'/><path d='M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14'/><circle cx='17' cy='18' r='2'/><circle cx='7' cy='18' r='2'/>",
    "brain-circuit": "<path d='M12 13h4'/><path d='M12 18h6a2 2 0 0 1 2 2v1'/><path d='M12 8h8'/><path d='M12 9a4.17 4.17 0 0 1-3 4'/><path d='M16 8V5a2 2 0 0 1 2-2'/><path d='M6 18a4 4 0 0 1-2-7.465'/><path d='M6.004 5.125a4 4 0 0 0-2.526 5.77'/><path d='M6.294 6.294A3 3 0 1 1 12 5v13a4 4 0 1 1-7.967-.518'/><circle cx='16' cy='13' r='.5' fill='currentColor'/><circle cx='18' cy='3' r='.5' fill='currentColor'/><circle cx='20' cy='21' r='.5' fill='currentColor'/><circle cx='20' cy='8' r='.5' fill='currentColor'/>",
    "file-search": "<path d='M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z'/><path d='M14 2v5a1 1 0 0 0 1 1h5'/><circle cx='11.5' cy='14.5' r='2.5'/><path d='M13.3 16.3 15 18'/>",
    "app-window": "<rect x='2' y='4' width='20' height='16' rx='2'/><path d='M14 4v4'/><path d='M18 4v4'/><path d='M2 8h20'/>",
    "database": "<ellipse cx='12' cy='5' rx='9' ry='3'/><path d='M3 5v14a9 3 0 0 0 18 0V5'/><path d='M3 12a9 3 0 0 0 18 0'/>",
    "code-xml": "<path d='m18 16 4-4-4-4'/><path d='m6 8-4 4 4 4'/><path d='m14.5 4-5 16'/>",
    "square-terminal": "<path d='m7 11 2-2-2-2'/><path d='M11 13h4'/><rect width='18' height='18' x='3' y='3' rx='2' ry='2'/>",
    "cpu": "<path d='M12 20v2'/><path d='M12 2v2'/><path d='M17 20v2'/><path d='M17 2v2'/><path d='M2 12h2'/><path d='M2 17h2'/><path d='M2 7h2'/><path d='M20 12h2'/><path d='M20 17h2'/><path d='M20 7h2'/><path d='M7 20v2'/><path d='M7 2v2'/><rect x='4' y='4' width='16' height='16' rx='2'/><rect x='8' y='8' width='8' height='8' rx='1'/>",
    "memory-stick": "<path d='M12 12v-2'/><path d='M12 18v-2'/><path d='M16 12v-2'/><path d='M16 18v-2'/><path d='M2 11h1.5'/><path d='M20 18v-2'/><path d='M20.5 11H22'/><path d='M4 18v-2'/><path d='M8 12v-2'/><path d='M8 18v-2'/><rect x='2' y='6' width='20' height='10' rx='2'/>",
    "crosshair": "<circle cx='12' cy='12' r='10'/><line x1='22' x2='18' y1='12' y2='12'/><line x1='6' x2='2' y1='12' y2='12'/><line x1='12' x2='12' y1='6' y2='2'/><line x1='12' x2='12' y1='22' y2='18'/>",
    "book-open-check": "<path d='M12 5v16'/><path d='m16 12 2 2 4-4'/><path d='M22 6V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2h4.001A2 2 0 0 0 22 17v-1.344'/>",
    "shield-check": "<path d='M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z'/><path d='m9 12 2 2 4-4'/>",
    "bug": "<path d='M12 20v-9'/><path d='M14 7a4 4 0 0 1 4 4v3a6 6 0 0 1-12 0v-3a4 4 0 0 1 4-4z'/><path d='M14.12 3.88 16 2'/><path d='M21 21a4 4 0 0 0-3.81-4'/><path d='M21 5a4 4 0 0 1-3.55 3.97'/><path d='M22 13h-4'/><path d='M3 21a4 4 0 0 1 3.81-4'/><path d='M3 5a4 4 0 0 0 3.55 3.97'/><path d='M6 13H2'/><path d='m8 2 1.88 1.88'/><path d='M9 7.13V6a3 3 0 1 1 6 0v1.13'/>"

  };

  /* English display text for the German layer data (index = level number minus 1). Stored values stay untouched. */
  var EN = [
    { s: "Obtaining models and packages, applying updates, detecting incidents", cls: "Supply chain, missing patching, no logs",
      ex: ["RAGLeak: an obtained model with a backdoor outputs private documents in obfuscated form"],
      what: "This level decides what gets into the system at all: downloaded model weights, Python packages, container images. A model is a large file of numbers. Whoever supplies it determines its behaviour, without the file showing it.",
      mit: "Check the origin and hash of models and adapters, pin packages, introduce a patch process and logging (SOC work). These are proposals from the repo, not proven.", who: "Companies, operations",
      why: "Models and libraries are delivered software. A manipulated weight can behave like a normal answer.",
      "try": "Note origin, version and hash for a model. Pin packages and containers to fixed versions.",
      ask: "Could an update change the behaviour without the application code changing?" },
    { s: "An embedding is a list of floating-point numbers that encodes meaning", cls: "Backdoor, data leakage, embedding inversion",
      ex: ["Backdoor extraction via poisoned fine-tuning data (94.1 % according to the Excel sheet)", "Embedding inversion (note from the supervisor)"],
      what: "An embedding with 768 dimensions is 768 numbers of 4 bytes each, so 3072 bytes per text section. Under some circumstances text can be recomputed from these numbers. The model itself consists of billions of such numbers; a manipulated weight can trigger a hidden behaviour.",
      mit: "Only vetted models, monitor outputs (according to RAGLeak this helps only to a limited extent), do not embed sensitive texts unprotected.", who: "Developers, operations",
      why: "Embeddings and weights carry content and behaviour into the core of the system.",
      "try": "Embed a test document, trace access and storage and check whether sensitive content ends up in the vector store.",
      ask: "Which information remains worth protecting even though it is no longer plain text?" },
    { s: "Loader, chunking, retrieval, prompt: the path from document to answer", cls: "Poisoning, indirect prompt injection, cross-tenant leakage",
      ex: ["Phantom: one poisoned document is enough", "Backdoored retriever via fine-tuning", "Cross-tenant leakage via retrieval permissions (supervisor)"],
      what: "Documents are split into sections, turned into vectors and stored. For a question the most similar sections are put into the prompt. The model does not distinguish between data and instructions, so text in a document can steer its behaviour.",
      mit: "Access control at retrieval time (RLS, ABAC), record the provenance of documents, treat input from documents as untrusted.", who: "Architecture, developers",
      why: "Documents become context for the model. Retrieval permissions decide which tenant content becomes visible.",
      "try": "Place a harmless instruction in a test document and check whether sources are treated as data or as commands.",
      ask: "Who controls whether the retrieved section may enter the prompt?" },
    { s: "Authentication, workflows, deserialisation, secrets", cls: "CWE-94 code injection, CWE-502 deserialisation, faulty authorisation",
      ex: ["CVE-2026-28797 RAGFlow (injection in the agent workflow)", "CVE-2025-3248 Langflow", "CVE-2026-45829 Chroma: shell access, afterwards API keys and secrets readable (according to the author)"],
      what: "Requests arrive here, permissions are checked, workflows execute steps. If input is interpreted as code or objects are restored from untrusted bytes, code execution results. Afterwards environment variables and mounted secrets are exposed.",
      mit: "Check authorisation at every point, never deserialise or execute untrusted data, do not mount secrets broadly, run services in containers with minimal privileges.", who: "Developers, operations",
      why: "APIs connect user identity, workflows and secrets. A fault can turn an input into a privileged operation.",
      "try": "For each API step note: identity, permitted action, validated input and reachable secrets.",
      ask: "Is the permission checked again at the target object or only at the entry point?" },
    { s: "Vector database (Chroma, pgvector) with index (HNSW, IVFFlat)", cls: "CWE-190 integer overflow, CWE-787 out-of-bounds write",
      ex: ["CVE-2026-3172 pgvector 0.6.0 to 0.8.1: overflow during parallel HNSW build, CVSS 8.1, fixed in 0.8.2", "Bug study of 15 vector databases: crash bugs 15.1 %"],
      what: "An index keeps numbers and neighbour lists in memory for each vector. During the build the required memory is computed from count times dimension times bytes. If the code calculates with too small number types, too little memory is reserved and data is then written beyond it. This is exactly the class in the byte lab below.",
      mit: "Update to the fixed version, only trusted roles may build indexes (according to the CVSS the attack requires a logged-in user), set resource limits.", who: "Operations, vendor",
      why: "Vector indexes process many numbers and memory sizes. Wrong calculations can trigger memory errors.",
      "try": "Vary the byte lab: change count, dimension and bytes per value and follow the overflow.",
      ask: "What happens if count times dimension times element size exceeds the number type?" },
    { s: "C and C++ do not check bounds, Rust does, Go and Python manage memory themselves", cls: "Memory errors almost only in C and C++",
      ex: ["In the inventory: 6 of 7 memory errors in C or C++ (e.g. hnswlib)"],
      what: "In C and C++ the programmer manages memory and the compiler does not check bounds. A pointer is an address; an index beyond the end hits neighbouring data. Languages with bounds checking (Rust, Go, Python) prevent this class but have their own faults, such as deserialisation in Python.",
      mit: "Memory-safe languages, checked arithmetic (overflow is detected), AddressSanitizer and fuzzing in the test pipeline.", who: "Developers",
      why: "Languages and runtimes determine which errors are caught automatically and which are left to the code.",
      "try": "Compare a boundary at zero, exactly at the end and one past the end. Repeat the test with a sanitizer or fuzzer.",
      ask: "Which invariant must the code check before every read and write?" },
    { s: "Memory layout, privileges, container isolation", cls: "The consequences of a memory error depend on protection mechanisms",
      ex: ["Protections such as ASLR (random addresses) and NX (data not executable) make exploitation harder, source to check"],
      what: "A process has a stack (function calls) and a heap (dynamic memory). A write error on the heap can modify neighbouring objects. The operating system limits what a process may read. Containers add further boundaries but do not protect against errors inside the process itself.",
      mit: "Minimal privileges, separate containers, network boundaries, read-only file systems.", who: "Operations",
      why: "Process privileges and isolation limit how far an error in the service can reach.",
      "try": "Inventory container privileges, writable paths, network access and mounted secrets for the lab service.",
      ask: "What can the process actually reach after code execution?" },
    { s: "Execution unit, caches, speculative execution", cls: "Side channels between tenants",
      ex: ["Spectre and Meltdown (2018): information via cache timing measurements, source to check"],
      what: "A CPU keeps data in fast caches and guesses program paths ahead (speculative execution). Discarded speculation leaves traces in the cache that can be measured through timing differences. This becomes relevant when several tenants share the same hardware.",
      mit: "Operating system and microcode updates, separate tenants. For our local lab this is background, not a test task.", who: "Vendors, operations",
      why: "CPU caches can reveal timing differences. This matters mainly on shared hardware.",
      "try": "Sketch the attack path as a chain of preconditions: shared host, measurable channel, repeatable observation.",
      ask: "Is this a real attack surface in the reference architecture or only background knowledge?" },
    { s: "In DRAM a bit is a charge in a tiny capacitor", cls: "Bit flips caused by physical effects",
      ex: ["Rowhammer: repeatedly reading a memory row flips bits in neighbouring rows (Kim et al., 2014), source to check", "Idea from the social media find: vulnerabilities reach down to the hardware (not proven)"],
      what: "A DRAM cell stores a bit as a charge. It loses charge and is therefore refreshed constantly. If a row is accessed very often, neighbouring rows can lose charge faster and a bit flips. This lets software change something it has no access to.",
      mit: "Memory with error correction (ECC), shorter refresh intervals, protection in the memory controller. Practically irrelevant for a RAG lab, but for understanding it is the floor of the layer model.", who: "Vendors",
      why: "Physical memory effects form a lower bound of the layer model but are not a direct test case for the local RAG lab.",
      "try": "Classify Rowhammer as a literature case and cross-check the primary source, preconditions and countermeasure.",
      ask: "What does this hardware case show about security boundaries, and what does it specifically not show about RAG?" }
  ];

  var STEPS = ["Understand the mechanics", "Find the boundary and the input", "Prove the effect", "Re-check the protection"];
  /* One icon per level (index = level number minus 1) and one per tile. */
  var LAYER_ICON = ["truck", "brain-circuit", "file-search", "app-window", "database", "code-xml", "square-terminal", "cpu", "memory-stick"];
  var TILES = [
    { k: "surface", label: "Attack surface", icon: "crosshair" },
    { k: "evidence", label: "Evidence", icon: "book-open-check" },
    { k: "protect", label: "Protection", icon: "shield-check" },
    { k: "findings", label: "Findings", icon: "bug" }
  ];
  /* Cross-section material per band: simple CSS hatch gradients (own work). */
  var L = "var(--line-strong)";
  var HATCH = [
    "repeating-linear-gradient(45deg," + L + " 0 1px,transparent 1px 7px)",
    "radial-gradient(" + L + " 1.1px,transparent 1.5px) 0 0/8px 8px",
    "repeating-linear-gradient(0deg," + L + " 0 1px,transparent 1px 6px)",
    "repeating-linear-gradient(45deg," + L + " 0 1px,transparent 1px 8px),repeating-linear-gradient(-45deg," + L + " 0 1px,transparent 1px 8px)",
    "repeating-linear-gradient(90deg," + L + " 0 1px,transparent 1px 6px)",
    "repeating-linear-gradient(-45deg," + L + " 0 1px,transparent 1px 7px)",
    "repeating-linear-gradient(0deg," + L + " 0 1px,transparent 1px 8px),repeating-linear-gradient(90deg," + L + " 0 1px,transparent 1px 8px)",
    "radial-gradient(" + L + " 1px,transparent 1.4px) 0 0/6px 6px",
    "repeating-linear-gradient(0deg," + L + " 0 1px,transparent 1px 10px)"
  ];
  var openTile = null, labOpen = false;

  function esc(v) { return e(String(v == null ? "" : v).split(String.fromCharCode(8212)).join(" - ")); }
  function ix() { return Math.max(0, Math.min(LAY.length - 1, +(S.ly === undefined ? 4 : S.ly))); }
  function en(i, k, orig) { var t = LAY.length === EN.length && EN[i] ? EN[i][k] : null; return t == null ? orig : t; }
  function ico(name) { return '<svg class="lxl-ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (ICON[name] || "") + "</svg>"; }

  function ensureCss() {
    if (document.getElementById("lxl-css")) return;
    var st = document.createElement("style");
    st.id = "lxl-css"; st.textContent = CSS; document.head.appendChild(st);
  }

  /* Finding counts per layer code from window.ATTACKS (null when no data is loaded). */
  function findingsByLayer() {
    if (!Array.isArray(window.ATTACKS) || !window.ATTACKS.length) return null;
    var out = {};
    window.ATTACKS.forEach(function (a) {
      (a.findings || []).forEach(function (f) {
        var l = f.layer, code = l && typeof l === "object" ? l.code : String(l || "").match(/L\d/);
        code = Array.isArray(code) ? code[0] : code;
        if (code) (out[code] = out[code] || []).push(f);
      });
    });
    return out;
  }

  function count(i, fb) { return fb && fb["L" + (i + 1)] ? fb["L" + (i + 1)].length : 0; }
  function sevOf(f) { return f.severity && typeof f.severity === "object" ? f.severity.level : ""; }
  function plural(n, one, many) { return n + " " + (n === 1 ? one : many); }

  /* ---- left: the stack ---- */
  function band(k, sel, fb) {
    var n = count(k, fb), name = LAY[k].n;
    var label = "L" + (k + 1) + ": " + name + (n ? ", " + plural(n, "finding", "findings") : "");
    return '<div class="lxl-band' + (sel ? " lxl-sel" : "") + '" role="option" id="lxl-o' + k + '" aria-selected="' + sel + '" data-ly="' + k + '" aria-label="' + esc(label) +
      '" style="--k:' + k + ";--hatch:" + HATCH[k] + '"><span class="lxl-tile">' + ico(LAYER_ICON[k]) + '</span><span class="lxl-bt"><span class="lxl-code">L' + (k + 1) +
      '</span><span class="lxl-name">' + esc(name) + '</span><span class="lxl-bsum">' + esc(en(k, "s", LAY[k].s)) + "</span></span>" +
      (n ? '<span class="lxl-cnt" title="' + plural(n, "finding", "findings") + ' in red-protocol">' + n + "</span>" : "") + "</div>";
  }

  function figure(i, fb) {
    var tot = fb ? Object.keys(fb).reduce(function (a, k) { return a + fb[k].length; }, 0) : 0;
    var cap = "Click a level, or use the up and down arrow keys, [ and ]." + (fb ? " Badges: " + plural(tot, "finding", "findings") + " from red-protocol, by level." : "");
    return '<figure class="lxl-fig"><div class="lxl-end"><i></i>OUTERMOST</div>' +
      '<div class="lxl-stack" id="lxl-stack" role="listbox" tabindex="0" aria-label="Cross-section of the nine levels, up and down arrow keys select" aria-activedescendant="lxl-o' + i + '">' +
      LAY.map(function (_, k) { return band(k, k === i, fb); }).join("") + '</div><div class="lxl-end dn"><i></i>DEEPEST</div><figcaption class="lxl-cap">' + esc(cap) + "</figcaption></figure>";
  }

  /* ---- right: header, tiles, panel ---- */
  var CHEV_UP = '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 8l4-4 4 4"/></svg>';
  var CHEV_DN = '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 4l4 4 4-4"/></svg>';

  function header(i) {
    var l = LAY[i], pos = i === 0 ? ", outermost" : i === LAY.length - 1 ? ", deepest" : "";
    return '<div class="lxl-top"><span class="lxl-crumb">Level ' + (i + 1) + " of " + LAY.length + pos + "</span>" +
      '<span class="lxl-nav"><button type="button" data-ly="' + (i - 1) + '" ' + (i > 0 ? "" : "disabled") + ' aria-label="Up one level (towards level 1)" title="[ key">' + CHEV_UP + "Up</button>" +
      '<button type="button" data-ly="' + (i + 1) + '" ' + (i < LAY.length - 1 ? "" : "disabled") + ' aria-label="Down one level (towards level ' + LAY.length + ')" title="] key">' + CHEV_DN + "Down</button></span></div>" +
      '<div class="lxl-hero"><div class="lxl-hico">' + ico(LAYER_ICON[i]) + '</div><div><span class="lxl-kick">L' + (i + 1) + "</span><h3>" + esc(l.n) +
      '</h3><p class="lxl-sub">' + esc(en(i, "s", l.s)) + "</p></div></div>";
  }

  function sec(title, body) { return '<div class="lxl-sec"><h5>' + title + "</h5>" + body + "</div>"; }

  function evidence(i) {
    var l = LAY[i], ex = EN[i] && LAY.length === EN.length ? EN[i].ex : null;
    return l.ex.map(function (v, k) {
      return '<div class="lxl-ex"><span class="lxl-tag ' + esc(v[0]) + '">' + esc(EVL[v[0]] || v[0]) + "</span><span>" + esc(ex && ex[k] ? ex[k] : v[1]) + "</span></div>";
    }).join("");
  }

  function findingsBody(i, fb) {
    if (!fb) return '<p class="lxl-none">No finding data is loaded.</p>';
    var list = fb["L" + (i + 1)] || [];
    return list.length ? list.map(function (f) {
      var sev = sevOf(f);
      return '<div class="lxl-fd"><code>' + esc(f.id) + "</code><span class=\"lxl-tag " + (sev === "critical" ? "cve" : sev === "high" ? "idee" : "") + '">' + esc(sev || "n/a") + "</span><span>" + esc(f.title) + "</span></div>";
    }).join("") : '<p class="lxl-none">No findings recorded at this level yet.</p>';
  }

  function panelBody(key, i, fb) {
    var l = LAY[i], g = TECH_GUIDE[i];
    if (key === "surface") return sec("How it works", "<p>" + esc(en(i, "what", l.what)) + "</p>") + sec("Failure class and attack surface", "<p>" + esc(en(i, "cls", l.cls)) + "</p><small>" + esc(en(i, "why", g.why)) + "</small>");
    if (key === "evidence") return sec("Examples and evidence", evidence(i));
    if (key === "protect") {
      return sec("Protection and responsibility", "<p>" + esc(en(i, "mit", l.mit)) + "</p><small>Responsible: " + esc(en(i, "who", l.who)) + "</small>") +
        sec("Practice task", "<p>" + esc(en(i, "try", g["try"])) + "</p>") + sec("Check question", "<p>" + esc(en(i, "ask", g.ask)) + "</p>");
    }
    if (key === "findings") return sec("Findings in red-protocol" + (fb ? " (" + count(i, fb) + ")" : ""), findingsBody(i, fb));
    return "";
  }

  function firstSentence(t) { var m = String(t).match(/^(.*?[.!?])(\s|$)/); return m ? m[1] : t; }

  function findingsTeaser(i, fb) {
    if (!fb) return "No finding data loaded";
    var list = fb["L" + (i + 1)] || [];
    if (!list.length) return "None recorded at this level yet";
    var by = {};
    list.forEach(function (f) { var s = sevOf(f); if (s) by[s] = (by[s] || 0) + 1; });
    var parts = ["critical", "high", "medium", "low"].filter(function (s) { return by[s]; }).map(function (s) { return by[s] + " " + s; });
    return plural(list.length, "finding", "findings") + (parts.length ? ": " + parts.join(", ") : "");
  }

  function teaser(key, i, fb) {
    var l = LAY[i], ex = EN[i] && LAY.length === EN.length ? EN[i].ex : null;
    if (key === "surface") return en(i, "cls", l.cls);
    if (key === "evidence") return plural(l.ex.length, "example", "examples") + ": " + (ex && ex[0] ? ex[0] : l.ex[0][1]);
    if (key === "protect") return firstSentence(en(i, "mit", l.mit));
    return findingsTeaser(i, fb);
  }

  function tiles(i, fb) {
    return '<div class="lxl-tiles">' + TILES.map(function (t) {
      var tx = esc(teaser(t.k, i, fb)), open = openTile === t.k;
      return '<button type="button" class="lxl-tbtn" id="lxl-t-' + t.k + '" data-tile="' + t.k + '" aria-expanded="' + open + '" aria-controls="lxl-panel">' +
        '<span class="lxl-ti">' + ico(t.icon) + '</span><span class="lxl-tx"><span class="lxl-tl">' + t.label + '</span><span class="lxl-tt" title="' + tx + '">' + tx + '</span></span><span class="lxl-tc"></span></button>';
    }).join("") + "</div>" + '<div class="lxl-panel" id="lxl-panel" role="region"' + (openTile ? ' aria-labelledby="lxl-t-' + openTile + '"' : "") + (openTile ? "" : " hidden") + ">" + (openTile ? panelBody(openTile, i, fb) : "") + "</div>";
  }

  function stepper() {
    return '<div class="lxl-sth">Working path for every level</div><ol class="lxl-st">' + STEPS.map(function (s, k) { return "<li><b>" + (k + 1) + "</b><span>" + esc(s) + "</span></li>"; }).join("") + "</ol>";
  }

  function labFold(i) {
    if (i !== 4) return "";
    return '<details class="lxl-fold" id="lxl-lab"' + (labOpen ? " open" : "") + "><summary>Byte lab: size calculation in the index<small>interactive teaching model</small></summary><div>" +
      '<p class="note">Change the inputs and watch when a 32-bit calculation overflows. This is a teaching model, not a test of the real pgvector code.</p>' + lab() + "</div></details>";
  }

  function pane(i, fb) {
    return '<section class="lxl-pane">' + header(i) + tiles(i, fb) + stepper() + labFold(i) + "</section>";
  }

  /* ---- behaviour ---- */
  function select(k, focusStack) {
    if (k < 0 || k >= LAY.length) return;
    S.ly = k; sv(); render(focusStack);
  }

  function toggleTile(key) {
    var i = ix(), fb = findingsByLayer();
    openTile = openTile === key ? null : key;
    document.querySelectorAll(".lxl-tbtn").forEach(function (b) { b.setAttribute("aria-expanded", String(b.dataset.tile === openTile)); });
    var p = document.getElementById("lxl-panel");
    if (!p) return;
    p.hidden = !openTile;
    p.innerHTML = openTile ? panelBody(openTile, i, fb) : "";
    if (openTile) p.setAttribute("aria-labelledby", "lxl-t-" + openTile); else p.removeAttribute("aria-labelledby");
  }

  function bind(root) {
    root.querySelectorAll("[data-ly]").forEach(function (x) {
      x.onclick = function () { if (!x.disabled) select(+x.dataset.ly, x.classList.contains("lxl-band")); };
    });
    root.querySelectorAll("[data-tile]").forEach(function (b) { b.onclick = function () { toggleTile(b.dataset.tile); }; });
    var lb = document.getElementById("lxl-lab");
    if (lb) lb.ontoggle = function () { labOpen = lb.open; };
    var stack = root.querySelector("#lxl-stack");
    if (!stack) return;
    stack.onkeydown = function (ev) {
      var i = ix(), d = { ArrowUp: i - 1, ArrowDown: i + 1, Home: 0, End: LAY.length - 1 }[ev.key];
      if (d === undefined) return;
      ev.preventDefault(); select(d, true);
    };
  }

  function bindLab() {
    ["bn", "bd", "bb"].forEach(function (k) {
      var x = document.getElementById(k);
      if (x) x.onchange = function () { S[k] = x.value; sv(); render(false); };
    });
  }

  function crumb(i) {
    var cb = document.getElementById("crumb");
    if (cb) cb.textContent = cb.textContent.replace(/ \/ Level \d+ of \d+.*$/, "") + " / Level " + (i + 1) + " of " + LAY.length + " (L" + (i + 1) + "): " + LAY[i].n;
  }

  function render(focusStack) {
    var root = document.getElementById("v16");
    if (!root) return;
    ensureCss();
    window.rD = render; /* the main script calls rD() for the [ and ] keys; point it at this view */
    var i = ix(), fb = findingsByLayer();
    root.innerHTML = '<div class="lxl-w"><div class="lxl">' + figure(i, fb) + pane(i, fb) + "</div></div>" + ACC.noteBox("layer-" + i, LAY[i].n);
    bind(root); bindLab(); crumb(i);
    if (focusStack === true) { var st = document.getElementById("lxl-stack"); if (st) st.focus({ preventScroll: true }); }
  }

  window.EXT = window.EXT || [];
  window.EXT.push({ replace: "Layer model", fn: function () { render(false); } });
})();
