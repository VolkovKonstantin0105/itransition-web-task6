using SixthTaskItransition.Models;
using System.Text.Json;
namespace SixthTaskItransition.Service
{
    public class GenerateJsonParam
    {
        private Random _random = new();
        private int _id = 1;

        public const int MIN_INDEX_VALUE = 0;
        public const int MAX_TITLES_INDEX_VALUE = 3;

        async public Task GenerateResultJsonFile()
        {
            List<string> param = await GenerateParams();
            Movie movie = GenerateMovie(param);

            using (FileStream fs = new FileStream("result.json", FileMode.Create))
            {
                await JsonSerializer.SerializeAsync(fs, movie);
            }
        }

        async private Task<List<string>> GenerateParams()
        {
            string path = Path.Combine(Directory.GetCurrentDirectory(), "Data");
            string[] files = Directory.GetFiles(path, "*.json", SearchOption.AllDirectories);
            List<string> param = new List<string>();

            foreach (string file in files)
            {
                var newParam = await GetRandomParam(file);
                param.Add(newParam);
            }
            return param;
        }

        private async Task<string> GetRandomParam(string file)
        {
            var json = await File.ReadAllTextAsync(file);

            if (!file.EndsWith("titles_movie.json", StringComparison.OrdinalIgnoreCase))
            {
                var thisData = JsonSerializer.Deserialize<DataFile<string[]>>(json);
                string[]? data = thisData?.Data;
                int index = _random.Next(MIN_INDEX_VALUE, data.Length);
                return data[index];
            }

            var thisArray = JsonSerializer.Deserialize<DataFile<TitleMovies>>(json);
            var dataTitles = thisArray!.Data;

            string[]? part = _random.Next(MIN_INDEX_VALUE, MAX_TITLES_INDEX_VALUE)
            switch
            {
                0 => dataTitles?.Adjectives,
                1 => dataTitles?.Nouns,
                _ => dataTitles?.Suffixes
            };

            int idx = _random.Next(MIN_INDEX_VALUE, part.Length);
            return part[idx];
        }

        private Movie GenerateMovie(List<string> p)
        {
            string actor = _random.Next(MIN_INDEX_VALUE, MAX_TITLES_INDEX_VALUE) == MIN_INDEX_VALUE
                ? p[0]
                : p[1];

            return new Movie()
            {
                id = _id,
                name_director = p[8],
                names_actors = new[] { actor },
                cities_production = p[2],
                description = p[3],
                genres_movie = p[4],
                rewiew_text = p[5],
                rewiewers_names = p[6],
                studio_names = p[7],
                titles_movies = p[9],
                typographic_phrases = p[10],
                year = p[11]
            };
        }
    }
}