using SixthTaskItransition.Models;

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
int skip = 0;

string mainPagePath = Path.Combine(
    app.Environment.ContentRootPath,
    "Style",
    "main_page.html"
);

app.MapGet("/", async (HttpContext context) =>
{
    if (!File.Exists(mainPagePath))
        return Results.NotFound("Файл main_page.html не найден.");

    context.Response.ContentType = "text/html; charset=utf-8";
    await context.Response.SendFileAsync(mainPagePath);

    return Results.Empty;
});


app.MapGet("/api/movie", async (HttpContext context) =>
{
    long currentSeed = 0;
    int movieCount = 20;

    double averageLikes = 5;
    double averageReviews = 3;

    const long MaxSeed = (1L << 48) - 1;

    string? seedParameter = context.Request.Query["seed"];

    if (context.Request.Query.ContainsKey("skip"))
    {
        if (!int.TryParse(context.Request.Query["skip"], out skip) ||
            skip < 0)
        {
            return Results.BadRequest(
                "Skip должен быть неотрицательным числом."
            );
        }
    }

    if (!string.IsNullOrEmpty(seedParameter))
    {
        if (!long.TryParse(seedParameter, out currentSeed) ||
            currentSeed < 0 ||
            currentSeed > MaxSeed)
        {
            return Results.BadRequest(
                "Seed должен быть числом от 0 до 281474976710655."
            );
        }
    }

    if (int.TryParse(context.Request.Query["count"], out int parsedCount))
    {
        movieCount = parsedCount;
    }

    if (movieCount < 1)
    {
        return Results.BadRequest(
            "Количество фильмов должно быть больше нуля."
        );
    }

    if (context.Request.Query.ContainsKey("likes"))
    {
        if (!double.TryParse(
                context.Request.Query["likes"],
                System.Globalization.NumberStyles.Float,
                System.Globalization.CultureInfo.InvariantCulture,
                out averageLikes))
        {
            return Results.BadRequest(
                "Likes должен быть числом от 0 до 10."
            );
        }
    }

    if (context.Request.Query.ContainsKey("reviews"))
    {
        if (!double.TryParse(
                context.Request.Query["reviews"],
                System.Globalization.NumberStyles.Float,
                System.Globalization.CultureInfo.InvariantCulture,
                out averageReviews))
        {
            return Results.BadRequest(
                "Reviews должен быть числом от 0 до 10."
            );
        }
    }

    if (averageLikes < 0 || averageLikes > 10)
    {
        return Results.BadRequest(
            "Likes должен находиться в диапазоне от 0 до 10."
        );
    }

    if (averageReviews < 0 || averageReviews > 10)
    {
        return Results.BadRequest(
            "Reviews должен находиться в диапазоне от 0 до 10."
        );
    }

    var logic = new ApplicationLogic(currentSeed);

    List<Movie> movies = await logic.MainLogic(
    movieCount,
    averageLikes,
    averageReviews,
    skip + 1
    );

    return Results.Ok(movies);
});


app.UseStaticFiles();
app.Run();