// Milestones: local tool for tracking milestones, tasks, research and notes of a long project. One file, Windows and Linux.
// Start:  milestones --vault <folder> [--port 8765] [--ui <html>] [--no-open]
// Protection: 127.0.0.1 only, Host/Origin checks, Sec-Fetch-Site check, X-App header on POST, fixed git calls without a shell.
using System.Diagnostics;
using System.Reflection;
using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;
using System.Text.RegularExpressions;

var opt = Args.Parse(args);
var vault = Path.GetFullPath(opt.Vault);
var cfgDir = Path.Combine(vault, ".milestones");
var oldCfgDir = Path.Combine(vault, ".accelerator");
Directory.CreateDirectory(cfgDir);
// Migration: if the old state folder exists, copy missing files over (never overwrite, never delete the old folder).
if (Directory.Exists(oldCfgDir))
    foreach (var f in Directory.GetFiles(oldCfgDir))
    {
        var target = Path.Combine(cfgDir, Path.GetFileName(f));
        if (!File.Exists(target) && !f.EndsWith(".tmp")) File.Copy(f, target);
    }
var statePath = Path.Combine(cfgDir, "state.json");
var cfg = Config.Load(Path.Combine(cfgDir, "config.json"));

var builder = WebApplication.CreateSlimBuilder();
builder.WebHost.UseUrls($"http://127.0.0.1:{opt.Port}");
builder.Logging.SetMinimumLevel(LogLevel.Warning);
var app = builder.Build();

app.Use(async (ctx, next) =>
{
    var host = ctx.Request.Host.Value;
    if (host != $"127.0.0.1:{opt.Port}" && host != $"localhost:{opt.Port}") { ctx.Response.StatusCode = 403; return; }
    // Other websites must not pull data (not even by script inclusion): check Fetch Metadata.
    var site = ctx.Request.Headers["Sec-Fetch-Site"].ToString();
    if (site != "" && site != "same-origin" && site != "none") { ctx.Response.StatusCode = 403; return; }
    ctx.Response.Headers["X-Content-Type-Options"] = "nosniff";
    ctx.Response.Headers["Cross-Origin-Resource-Policy"] = "same-origin";
    var isMcp = ctx.Request.Path.StartsWithSegments("/mcp");   // MCP endpoint: bearer token instead of X-App (see Mcp.cs)
    if (isMcp && !Mcp.IsAuthorized(ctx)) { ctx.Response.StatusCode = 401; ctx.Response.Headers.WWWAuthenticate = "Bearer realm=\"milestones\""; return; }
    var origin = ctx.Request.Headers.Origin.ToString();
    var okOrigin = origin == "" || origin == $"http://127.0.0.1:{opt.Port}" || origin == $"http://localhost:{opt.Port}";
    if (isMcp && !okOrigin) { ctx.Response.StatusCode = 403; return; }   // MCP spec: a present, invalid Origin gets 403 on every method
    if (ctx.Request.Method == "POST")
    {
        if (!okOrigin || (!isMcp && ctx.Request.Headers["X-App"] != "thesis-desk")) { ctx.Response.StatusCode = 403; return; }
    }
    ctx.Response.Headers.CacheControl = "no-store";
    await next();
});

app.MapGet("/", async ctx =>
{
    ctx.Response.ContentType = "text/html; charset=utf-8";
    if (opt.Ui is not null && File.Exists(opt.Ui)) { await ctx.Response.WriteAsync(await File.ReadAllTextAsync(opt.Ui)); return; }
    using var s = Assembly.GetExecutingAssembly().GetManifestResourceStream("index.html")!;
    await s.CopyToAsync(ctx.Response.Body);
});
app.MapGet("/assets/milestones.css", async ctx =>
{
    using var s = Assembly.GetExecutingAssembly().GetManifestResourceStream("milestones.css");
    if (s is null) { ctx.Response.StatusCode = StatusCodes.Status404NotFound; return; }
    ctx.Response.ContentType = "text/css; charset=utf-8";
    await s.CopyToAsync(ctx.Response.Body);
});
app.MapGet("/api/health", () => Results.Json(new { ok = true, vault }));
app.MapGet("/api/state", () => Results.Content(Mcp.ReadStateText(), "application/json"));
app.MapPost("/api/state", async ctx =>
{
    if (ctx.Request.ContentLength is null or > 2_000_000) { ctx.Response.StatusCode = 413; return; }
    using var ms = new MemoryStream();
    await ctx.Request.Body.CopyToAsync(ms);
    try { if (JsonNode.Parse(ms.ToArray()) is not JsonObject) { ctx.Response.StatusCode = 400; return; } }
    catch (JsonException) { ctx.Response.StatusCode = 400; return; }
    Mcp.SaveState(ms.ToArray());   // shared lock, atomic write, bumps /api/rev
    await ctx.Response.WriteAsJsonAsync(new { ok = true });
});
string[] DataNames = { "papers", "cves", "attacks", "research", "library", "progress", "waves" };
app.MapGet("/data/{name}.js", async (string name, HttpContext ctx) =>
{
    if (!DataNames.Contains(name)) { ctx.Response.StatusCode = StatusCodes.Status404NotFound; return; }
    ctx.Response.ContentType = "application/javascript; charset=utf-8";
    var f = Path.Combine(vault, "05_milestones", "data", name + ".js");
    if (File.Exists(f)) { await ctx.Response.WriteAsync(await File.ReadAllTextAsync(f)); return; }
    using var embedded = Assembly.GetExecutingAssembly().GetManifestResourceStream($"data.{name}.js");
    if (embedded is null) { ctx.Response.StatusCode = StatusCodes.Status404NotFound; return; }
    await embedded.CopyToAsync(ctx.Response.Body);
});
app.MapGet("/assets/modules/{name}.js", async (string name, HttpContext ctx) =>
{
    // Modules are embedded resources only (never read from disk), so a name check is enough.
    if (!System.Text.RegularExpressions.Regex.IsMatch(name, "^[a-z]{2,24}$")) { ctx.Response.StatusCode = StatusCodes.Status404NotFound; return; }
    using var embedded = Assembly.GetExecutingAssembly().GetManifestResourceStream($"m.{name}.js");
    if (embedded is null) { ctx.Response.StatusCode = StatusCodes.Status404NotFound; return; }
    ctx.Response.ContentType = "application/javascript; charset=utf-8";
    await embedded.CopyToAsync(ctx.Response.Body);
});
// Images: embedded resources only (img.<dir>.<name>); strict name check, so no path ever reaches the file system.
app.MapGet("/assets/img/{dir}/{name}", async (string dir, string name, HttpContext ctx) =>
{
    if (!Regex.IsMatch(dir, "^[a-z0-9-]{1,40}$") || !Regex.IsMatch(name, @"^[a-z0-9-]{1,80}\.(svg|png)$")) { ctx.Response.StatusCode = StatusCodes.Status404NotFound; return; }
    using var embedded = Assembly.GetExecutingAssembly().GetManifestResourceStream($"img.{dir}.{name}");
    if (embedded is null) { ctx.Response.StatusCode = StatusCodes.Status404NotFound; return; }
    var svg = name.EndsWith(".svg");
    ctx.Response.ContentType = svg ? "image/svg+xml" : "image/png";
    // An SVG opened directly may not run script or load anything; img-src data: only because some diagrams embed raster icons (CI/CD gear).
    if (svg) ctx.Response.Headers.ContentSecurityPolicy = "default-src 'none'; style-src 'unsafe-inline'; img-src data:";
    await embedded.CopyToAsync(ctx.Response.Body);
});
// Notes and meetings: Markdown only, under 00_project/notes/ and 00_project/meetings/ in the vault.
static bool SafeRel(string rel) => System.Text.RegularExpressions.Regex.IsMatch(rel, @"^00_project/(notes|meetings)/[A-Za-z0-9_\-][A-Za-z0-9_\-.]{0,100}\.md$") && !rel.Contains("..");
app.MapGet("/api/vaultnotes", () =>
{
    var o = new JsonObject();
    foreach (var d in new[] { "notes", "meetings" })
    {
        var dir = Path.Combine(vault, "00_project", d);
        if (!Directory.Exists(dir)) continue;
        foreach (var f in Directory.GetFiles(dir, "*.md")) o["00_project/" + d + "/" + Path.GetFileName(f)] = File.ReadAllText(f);
    }
    return Results.Content(o.ToJsonString(), "application/json");
});
app.MapPost("/api/file", async ctx =>
{
    if (ctx.Request.ContentLength is null or > 500_000) { ctx.Response.StatusCode = 413; return; }
    JsonNode? n;
    try { n = await JsonNode.ParseAsync(ctx.Request.Body); } catch (JsonException) { ctx.Response.StatusCode = 400; return; }
    var rel = n?["path"]?.GetValue<string>() ?? ""; var text = n?["text"]?.GetValue<string>() ?? "";
    if (!SafeRel(rel)) { ctx.Response.StatusCode = 400; return; }
    var full = Path.GetFullPath(Path.Combine(vault, rel));
    Directory.CreateDirectory(Path.GetDirectoryName(full)!);
    var tmp = full + ".tmp"; await File.WriteAllTextAsync(tmp, text, new UTF8Encoding(false)); File.Move(tmp, full, true);
    await ctx.Response.WriteAsJsonAsync(new { ok = true, path = rel });
});
// Reader sources: reading notes plus the research sources note. The id is only looked up in the enumerated list, never joined into a path.
app.MapGet("/api/sources", () =>
{
    var arr = new JsonArray();
    foreach (var (id, rel) in SourceIndex.List(vault)) arr.Add(new JsonObject { ["id"] = id, ["path"] = rel });
    return Results.Content(arr.ToJsonString(), "application/json");
});
app.MapGet("/api/source", (HttpContext ctx) =>
{
    var id = ctx.Request.Query["id"].ToString();
    if (!SourceIndex.IdOk(id)) return Results.NotFound();
    foreach (var (sid, rel) in SourceIndex.List(vault))
        if (sid == id)
            return Results.Content(new JsonObject { ["id"] = sid, ["path"] = rel, ["text"] = File.ReadAllText(Path.Combine(vault, rel), Encoding.UTF8) }.ToJsonString(new JsonSerializerOptions { Encoder = System.Text.Encodings.Web.JavaScriptEncoder.UnsafeRelaxedJsonEscaping }), "application/json");
    return Results.NotFound();
});
app.MapGet("/data/journey.js", () => Results.Content("window.JOURNEY=" + Journey.Build(vault, cfg) + ";\n", "application/javascript; charset=utf-8"));

Mcp.Map(app, vault, statePath, opt.Ui, cfg.Diary);

var url = $"http://127.0.0.1:{opt.Port}/";
Console.WriteLine($"Milestones running at {url}  (vault: {vault}, Ctrl+C to stop)");
Console.WriteLine($"MCP URL: {url}mcp");
if (!opt.NoOpen) Launcher.Open(url);
app.Run();

record Args(string Vault, int Port, string? Ui, bool NoOpen)
{
    public static Args Parse(string[] a)
    {
        string v = Directory.GetCurrentDirectory(), ui = ""; int p = 8765; bool no = false;
        for (int i = 0; i < a.Length; i++)
            switch (a[i])
            {
                case "--vault" when i + 1 < a.Length: v = a[++i]; break;
                case "--port" when i + 1 < a.Length: p = int.Parse(a[++i]); break;
                case "--ui" when i + 1 < a.Length: ui = a[++i]; break;
                case "--no-open": no = true; break;
            }
        return new Args(v, p, ui == "" ? null : Path.GetFullPath(ui), no);
    }
}

record Config(string[] Repos, string Diary)
{
    public static Config Load(string path)
    {
        if (!File.Exists(path))
        {
            var d = new Config(new[] { "." }, "00_project/diary");
            File.WriteAllText(path, JsonSerializer.Serialize(d, new JsonSerializerOptions { WriteIndented = true }));
            return d;
        }
        return JsonSerializer.Deserialize<Config>(File.ReadAllText(path), new JsonSerializerOptions { PropertyNameCaseInsensitive = true }) ?? new Config(new[] { "." }, "00_project/diary");
    }
}

static class SourceIndex
{
    const string NotesDir = "01_literature/reading-notes";
    const string ResearchNote = "03_analysis/research_sources_2026-12-17.md";
    public static bool IdOk(string id) => Regex.IsMatch(id, "^[A-Za-z0-9._-]{1,80}$");

    // (id, vault-relative path with forward slashes), sorted by id; only files that exist.
    public static List<(string Id, string Rel)> List(string vault)
    {
        var list = new List<(string, string)>();
        var dir = Path.Combine(vault, NotesDir);
        if (Directory.Exists(dir))
            foreach (var f in Directory.GetFiles(dir, "*.md"))
            {
                var name = Path.GetFileName(f);
                if (name.Equals("README.md", StringComparison.OrdinalIgnoreCase) || name.Equals("VORLAGE.md", StringComparison.OrdinalIgnoreCase)) continue;
                var id = Path.GetFileNameWithoutExtension(f);
                if (IdOk(id)) list.Add((id, NotesDir + "/" + name));
            }
        list.Sort((a, b) => string.CompareOrdinal(a.Item1, b.Item1));
        if (File.Exists(Path.Combine(vault, ResearchNote))) list.Add((Path.GetFileNameWithoutExtension(ResearchNote), ResearchNote));
        return list;
    }
}

static class Launcher
{
    public static void Open(string url)
    {
        try
        {
            if (OperatingSystem.IsWindows()) Process.Start(new ProcessStartInfo(url) { UseShellExecute = true });
            else Process.Start(OperatingSystem.IsMacOS() ? "open" : "xdg-open", url);
        }
        catch { /* browser could not start: the URL is printed in the console */ }
    }
}

static class Journey
{
    static readonly (string Name, string Rx)[] Topics =
    {
        ("PASTA und Threat Model", @"pasta|threat.?model|stride|linddun|trust.?bound|\bdfd\b|bedrohung"),
        ("RAG-Angriffe", @"\brag\b|poison|backdoor|leak|prompt.?inject|retriev"),
        ("AI-Pentest", @"artex|ai.?pentest|llm.*pentest|artemis|agent"),
        ("Manuell und Fuzzing", @"fuzz|asan|manual|code.?review|hypothes|manuell"),
        ("Vektor-DB und CVEs", @"\bcve\b|cve-|vector|chroma|pgvector|vektor|\bcwe\b"),
        ("Mitigation", @"mitigat|re-?test|hardening|defen|fix"),
        ("Literatur", @"paper|zotero|screening|prisma|literatur|quelle|source|arxiv|excel|lesenotiz"),
        ("Schreiben", @"writing|latex|abstract|gliederung|thesis_paper|\.tex|chapter|kapitel"),
        ("Tooling", @"tool|script|hook|audit|\bci\b|build|header|index|app"),
    };
    static string[] TopicsOf(string text) => Topics.Where(t => Regex.IsMatch(text, t.Rx, RegexOptions.IgnoreCase)).Select(t => t.Name).ToArray();

    public static string Build(string vault, Config cfg)
    {
        var commits = new JsonArray();
        foreach (var rel in cfg.Repos)
        {
            var dir = Path.GetFullPath(Path.Combine(vault, rel));
            if (!Directory.Exists(Path.Combine(dir, ".git"))) continue;
            var name = Path.GetFileName(dir.TrimEnd(Path.DirectorySeparatorChar));
            foreach (var line in Git(dir, "log", "-400", "--format=%H%x1f%aI%x1f%s"))
            {
                var p = line.Split('\x1f');
                if (p.Length < 3) continue;
                commits.Add(new JsonObject { ["repo"] = name, ["id"] = p[0][..7], ["date"] = p[1][..10], ["text"] = p[2], ["topics"] = new JsonArray(TopicsOf(p[2]).Select(x => (JsonNode)x).ToArray()) });
            }
        }
        var notes = new JsonArray();
        var diary = Path.Combine(vault, cfg.Diary);
        if (Directory.Exists(diary))
            foreach (var f in Directory.GetFiles(diary, "*.md").OrderBy(x => x))
            {
                if (Path.GetFileName(f).Equals("README.md", StringComparison.OrdinalIgnoreCase) || Path.GetFileName(f).Equals("INDEX.md", StringComparison.OrdinalIgnoreCase)) continue;
                var txt = File.ReadAllText(f);
                var m = Regex.Match(txt, @"^---\r?\n(.*?)\r?\n---\r?\n(.*)", RegexOptions.Singleline);
                var meta = m.Success ? Regex.Matches(m.Groups[1].Value, @"^(\w+):\s*(.*)$", RegexOptions.Multiline).ToDictionary(x => x.Groups[1].Value, x => x.Groups[2].Value.TrimEnd('\r')) : new();
                var body = m.Success ? m.Groups[2].Value : txt;
                string[] L(string k) => meta.TryGetValue(k, out var v) ? v.Trim('[', ']').Split(',').Select(s => s.Trim()).Where(s => s != "").ToArray() : Array.Empty<string>();
                var title = meta.GetValueOrDefault("title") ?? Regex.Match(body, @"^# (.+)$", RegexOptions.Multiline).Groups[1].Value;
                var topics = L("topics").Length > 0 ? L("topics") : TopicsOf(title + body);
                notes.Add(new JsonObject
                {
                    ["file"] = Path.GetRelativePath(vault, f).Replace('\\', '/'), ["date"] = meta.GetValueOrDefault("date") ?? (Path.GetFileName(f).Length >= 10 ? Path.GetFileName(f)[..10] : Path.GetFileNameWithoutExtension(f)), ["title"] = title,
                    ["tags"] = new JsonArray(L("tags").Select(x => (JsonNode)x).ToArray()), ["topics"] = new JsonArray(topics.Select(x => (JsonNode)x).ToArray()), ["repos"] = new JsonArray(L("repos").Select(x => (JsonNode)x).ToArray())
                });
            }
        var root = new JsonObject { ["built"] = DateTime.UtcNow.ToString("s"), ["commits"] = commits, ["notes"] = notes, ["topics"] = new JsonArray(Topics.Select(t => (JsonNode)t.Name).ToArray()) };
        return root.ToJsonString(new JsonSerializerOptions { Encoder = System.Text.Encodings.Web.JavaScriptEncoder.UnsafeRelaxedJsonEscaping });
    }

    static IEnumerable<string> Git(string dir, params string[] args)
    {
        var psi = new ProcessStartInfo("git") { RedirectStandardOutput = true, RedirectStandardError = true, UseShellExecute = false, StandardOutputEncoding = Encoding.UTF8 };
        psi.ArgumentList.Add("-C"); psi.ArgumentList.Add(dir);
        foreach (var a in args) psi.ArgumentList.Add(a);
        using var p = Process.Start(psi)!;
        var lines = new List<string>();
        string? l; while ((l = p.StandardOutput.ReadLine()) is not null) lines.Add(l);
        if (!p.WaitForExit(15000)) { try { p.Kill(); } catch { } }
        return lines;
    }
}
