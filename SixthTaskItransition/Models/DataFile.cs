using System.Text.Json;

public class DataFile<T>
{
    public JsonElement Schema { get; set; }
    public T? Data { get; set; }
}