var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

int seed = 0;

string mainPagePath = Path.Combine(app.Environment.ContentRootPath, "Style", "main_page.html");

app.MapGet("/", async (HttpContext context) =>
{
    await LoadMainPage(context, mainPagePath);
});

app.Run();

async Task LoadMainPage(HttpContext context, string path)
{
    var response = context.Response;
    response.ContentType = "text/html; charset=utf-8";

    if (File.Exists(path))
        await response.SendFileAsync(path);

    await GetSeed(context);
}
async Task GetSeed(HttpContext context)
{ 
    string? queryString = context.Request.Query["input_seed"];

    if (!int.TryParse(queryString, out int idValue))
    {
        await context.Response.WriteAsync("Сид должен быть целым числом.");
        return;
    }


    seed = idValue;

    await context.Response.WriteAsync($"{seed}");
}

