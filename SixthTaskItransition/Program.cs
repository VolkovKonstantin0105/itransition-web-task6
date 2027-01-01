var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

string mainPagePath = Path.Combine(app.Environment.ContentRootPath, "Style", "main_page.html");

app.MapGet("/", (HttpContext context) => LoadMainPage(context, mainPagePath));

app.Run();
async Task LoadMainPage(HttpContext context, string path)
{
    var response = context.Response;
    response.ContentType = "text/html; charset=utf-8";

    if (File.Exists(path))
        await response.SendFileAsync(path);

}