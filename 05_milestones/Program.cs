// Accelerator: lokales Werkzeug fuer Abschlussarbeiten und Projekte. Eine Datei, Windows und Linux.
// Start:  accelerator --vault <Ordner> [--port 8765] [--ui <html>] [--no-open]
// Schutz: nur 127.0.0.1, Host- und Origin-Pruefung, Kopfzeile X-App bei POST, feste Git-Aufrufe ohne Shell.
using System.Diagnostics;
using System.Reflection;
using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;
using System.Text.RegularExpressions;

var opt = Args.Parse(args);
var vault = Path.GetFullPath(opt.Vault);
var cfgDir = Path.Combine(vault, ".accelerator");
Directory.CreateDirectory(cfgDir);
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
    if (ctx.Request.Method == "POST")
    {
        var origin = ctx.Request.Headers.Origin.ToString();
        var okOrigin = origin == "" || origin == $"http://127.0.0.1:{opt.Port}" || origin == $"http://localhost:{opt.Port}";
        if (!okOrigin || ctx.Request.Headers["X-App"] != "thesis-desk") { ctx.Response.StatusCode = 403; return; }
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
app.MapGet("/assets/layers-sprite.png", async ctx =>
{
    using var s = Assembly.GetExecutingAssembly().GetManifestResourceStream("layers-sprite.png");
    if (s is null) { ctx.Response.StatusCode = StatusCodes.Status404NotFound; return; }
    ctx.Response.ContentType = "image/png";
    await s.CopyToAsync(ctx.Response.Body);
});
app.MapGet("/assets/accelerator.css", async ctx =>
{
    using var s = Assembly.GetExecutingAssembly().GetManifestResourceStream("accelerator.css");
    if (s is null) { ctx.Response.StatusCode = StatusCodes.Status404NotFound; return; }
    ctx.Response.ContentType = "text/css; charset=utf-8";
    await s.CopyToAsync(ctx.Response.Body);
});
app.MapGet("/api/health", () => Results.Json(new { ok = true, vault }));
app.MapGet("/api/state", () => Results.Content(File.Exists(statePath) ? File.ReadAllText(statePath) : "{}", "application/json"));
app.MapPost("/api/state", async ctx =>
{
    if (ctx.Request.ContentLength is null or > 2_000_000) { ctx.Response.StatusCode = 413; return; }
    using var ms = new MemoryStream();
    await ctx.Request.Body.CopyToAsync(ms);
    try { if (JsonNode.Parse(ms.ToArray()) is not JsonObject) { ctx.Response.StatusCode = 400; return; } }
    catch (JsonException) { ctx.Response.StatusCode = 400; return; }
    var tmp = statePath + ".tmp";
    await File.WriteAllBytesAsync(tmp, ms.ToArray());
    File.Move(tmp, statePath, true);
    await ctx.Response.WriteAsJsonAsync(new { ok = true });
});
app.MapGet("/data/{name}.js", async (string name, HttpContext ctx) =>
{
    if (name != "papers" && name != "cves") { ctx.Response.StatusCode = StatusCodes.Status404NotFound; return; }
    ctx.Response.ContentType = "application/javascript; charset=utf-8";
    var f = Path.Combine(vault, "docs", "data", name + ".js");
    if (File.Exists(f)) { await ctx.Response.WriteAsync(await File.ReadAllTextAsync(f)); return; }
    using var embedded = Assembly.GetExecutingAssembly().GetManifestResourceStream($"data.{name}.js");
    if (embedded is null) { ctx.Response.StatusCode = StatusCodes.Status404NotFound; return; }
    await embedded.CopyToAsync(ctx.Response.Body);
});
app.MapGet("/assets/modules/{name}.js", async (string name, HttpContext ctx) =>
{
    if (name != "papers" && name != "cves") { ctx.Response.StatusCode = StatusCodes.Status404NotFound; return; }
    using var embedded = Assembly.GetExecutingAssembly().GetManifestResourceStream($"m.{name}.js");
    if (embedded is null) { ctx.Response.StatusCode = StatusCodes.Status404NotFound; return; }
    ctx.Response.ContentType = "application/javascript; charset=utf-8";
    await embedded.CopyToAsync(ctx.Response.Body);
});
// Notizen und Besprechungen: nur Markdown unter notes/ und meetings/ im Vault.
static bool SafeRel(string rel) => System.Text.RegularExpressions.Regex.IsMatch(rel, @"^(notes|meetings)/[A-Za-z0-9_\-][A-Za-z0-9_\-.]{0,100}\.md$") && !rel.Contains("..");
app.MapGet("/api/vaultnotes", () =>
{
    var o = new JsonObject();
    foreach (var d in new[] { "notes", "meetings" })
    {
        var dir = Path.Combine(vault, d);
        if (!Directory.Exists(dir)) continue;
        foreach (var f in Directory.GetFiles(dir, "*.md")) o[d + "/" + Path.GetFileName(f)] = File.ReadAllText(f);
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
app.MapGet("/data/journey.js", () => Results.Content("window.JOURNEY=" + Journey.Build(vault, cfg) + ";\n", "application/javascript; charset=utf-8"));

var url = $"http://127.0.0.1:{opt.Port}/";
Console.WriteLine($"Accelerator laeuft auf {url}  (Vault: {vault}, Strg+C beendet)");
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
            var d = new Config(new[] { "." }, "docs/tagebuch");
            File.WriteAllText(path, JsonSerializer.Serialize(d, new JsonSerializerOptions { WriteIndented = true }));
            return d;
        }
        return JsonSerializer.Deserialize<Config>(File.ReadAllText(path), new JsonSerializerOptions { PropertyNameCaseInsensitive = true }) ?? new Config(new[] { "." }, "docs/tagebuch");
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
        catch { /* Browser nicht startbar: URL steht in der Konsole */ }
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
                var txt = File.ReadAllText(f);
                var m = Regex.Match(txt, @"^---\r?\n(.*?)\r?\n---\r?\n(.*)", RegexOptions.Singleline);
                var meta = m.Success ? Regex.Matches(m.Groups[1].Value, @"^(\w+):\s*(.*)$", RegexOptions.Multiline).ToDictionary(x => x.Groups[1].Value, x => x.Groups[2].Value.TrimEnd('\r')) : new();
                var body = m.Success ? m.Groups[2].Value : txt;
                string[] L(string k) => meta.TryGetValue(k, out var v) ? v.Trim('[', ']').Split(',').Select(s => s.Trim()).Where(s => s != "").ToArray() : Array.Empty<string>();
                var title = meta.GetValueOrDefault("title") ?? Regex.Match(body, @"^# (.+)$", RegexOptions.Multiline).Groups[1].Value;
                var topics = L("topics").Length > 0 ? L("topics") : TopicsOf(title + body);
                notes.Add(new JsonObject
                {
                    ["file"] = Path.GetRelativePath(vault, f).Replace('\\', '/'), ["date"] = meta.GetValueOrDefault("date") ?? Path.GetFileName(f)[..10], ["title"] = title,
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
