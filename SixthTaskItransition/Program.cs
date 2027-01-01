using SixthTaskItransition.Models;
using Microsoft.Extensions.FileProviders;

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
int skip = 0;
string mainPagePath = Path.Combine(app.Environment.ContentRootPath, "Style", "main_page.html");

app.MapGet("/", async (HttpContext context) =>
{
    context.Response.ContentType = "text/html; charset=utf-8";
    if (!File.Exists(mainPagePath))
        return Results.NotFound("Страница недоступна");
    await context.Response.SendFileAsync(mainPagePath);

    return Results.Empty;
});

app.MapGet("/api/movie", async (HttpContext context) =>
{
    long currentSeed = 0;
    int movieCount = 20;
    double averageLikes = 5;
    double averageReviews = 3;

    string? seedParameter = context.Request.Query["seed"];
    if (int.TryParse(context.Request.Query["count"], out int parsedCount))
        movieCount = parsedCount;
    
    var logic = new ApplicationLogic(currentSeed);
    List<Movie> movies = await logic.MainLogic(movieCount, averageLikes, averageReviews, skip + 1);
    return Results.Ok(movies);
});

app.UseStaticFiles();

app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = new PhysicalFileProvider(Path.Combine(app.Environment.ContentRootPath, "Style")), RequestPath = "/Style"
});

app.Run();

