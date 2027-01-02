using SixthTaskItransition.Models;
using Microsoft.Extensions.FileProviders;
using System.Globalization;

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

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
    int skip = 0;
    double averageLikes = 5;
    double averageReviews = 3;
    string language = context.Request.Query["lang"] == "ru" ? "ru" : "en";

    if (long.TryParse(context.Request.Query["seed"], out long parsedSeed) && parsedSeed >= 0 && parsedSeed <= 281474976710655)
        currentSeed = parsedSeed;

    if (int.TryParse(context.Request.Query["count"], out int parsedCount) && parsedCount > 0)
        movieCount = parsedCount;

    if (int.TryParse(context.Request.Query["skip"], out int parsedSkip) && parsedSkip >= 0)
        skip = parsedSkip;

    if (double.TryParse(context.Request.Query["likes"], 
        NumberStyles.Float, CultureInfo.InvariantCulture, out double parsedLikes) && (parsedLikes >= 0 && parsedLikes <= 10))
        averageLikes = parsedLikes;

    if (double.TryParse(context.Request.Query["reviews"], 
        NumberStyles.Float, CultureInfo.InvariantCulture, out double parsedReviews) && (parsedReviews >= 0 && parsedReviews <= 10))
        averageReviews = parsedReviews;

    var logic = new ApplicationLogic(currentSeed, language);
    List<Movie> movies = await logic.MainLogic(movieCount, averageLikes, averageReviews, skip + 1);

    return Results.Ok(movies);
});

app.UseStaticFiles();

app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = new PhysicalFileProvider(Path.Combine(app.Environment.ContentRootPath, "Style")),
    RequestPath = "/Style"
});

app.Run();