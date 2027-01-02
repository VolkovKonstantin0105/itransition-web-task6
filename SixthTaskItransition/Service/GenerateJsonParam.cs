using SixthTaskItransition.Models;
using System.Text.Json;

namespace SixthTaskItransition.Service
{
    public class GenerateJsonParam
    {
        private readonly long _seed;
        private readonly string _dataPath;
        private readonly string _language;
        private string[] _femaleNames = [];
        private string[] _maleNames = [];
        private string[] _cities = [];
        private string[] _descriptions = [];
        private string[] _genres = [];
        private string[] _reviewTexts = [];
        private string[] _reviewersNames = [];
        private string[] _studios = [];
        private string[] _typographicPhrases = [];
        private string[] _years = [];
        private TitleMovies _titles;

        public GenerateJsonParam(long seed, string language)
        {
            _titles = new();
            _seed = seed;
            _language = language == "ru" ? "_ru" : "";
            _dataPath = Path.Combine(Directory.GetCurrentDirectory(), "Data");
        }

        private async Task LoadArrays()
        {
            _femaleNames = await LoadArrayAsync($"actors_female_names{_language}.json");
            _maleNames = await LoadArrayAsync($"actors_male_names{_language}.json");
            _cities = await LoadArrayAsync($"cities_production{_language}.json");
            _descriptions = await LoadArrayAsync($"descriptions{_language}.json");
            _genres = await LoadArrayAsync($"genres_movie{_language}.json");
            _reviewTexts = await LoadArrayAsync($"review_texts{_language}.json");
            _reviewersNames = await LoadArrayAsync($"reviewers_names{_language}.json");
            _studios = await LoadArrayAsync($"studios_names{_language}.json");
            _typographicPhrases = await LoadArrayAsync($"typographic_phrases{_language}.json");
            _years = await LoadArrayAsync($"years{_language}.json");
        }

        public async Task InitializeAsync()
        {
            await LoadArrays();

            string titlesPath = Path.Combine(_dataPath, $"titles_movie{_language}.json");
            string json = await File.ReadAllTextAsync(titlesPath);

            var options = new JsonSerializerOptions
            {
                PropertyNameCaseInsensitive = true
            };

            var file = JsonSerializer.Deserialize<DataFile<TitleMovies>>(json, options);
            _titles = file.Data;
        }

        private async Task<string[]> LoadArrayAsync(string fileName)
        {
            string path = Path.Combine(_dataPath, fileName);
            string json = await File.ReadAllTextAsync(path);

            var options = new JsonSerializerOptions
            {
                PropertyNameCaseInsensitive = true
            };

            var file = JsonSerializer.Deserialize<DataFile<string[]>>(json, options);
            return file.Data;
        }

        private static string GetRandomValue(string[] values, Random random) => values[random.Next(values.Length)];

        private ulong CreateSeed(int movieIndex, ulong stream)
        {
            ulong value = unchecked((ulong)_seed);
            value ^= (ulong)movieIndex * 0x9E3779B97F4A7C15UL;
            value ^= stream;
            value = (value ^ (value >> 30)) * 0xBF58476D1CE4E5B9UL;
            value = (value ^ (value >> 27)) * 0x94D049BB133111EBUL;
            return value ^ (value >> 31);
        }

        private static int GenerateAverageCount(double average, Random random)
        {
            int wholePart = (int)Math.Floor(average);
            double fractionalPart = average - wholePart;

            if (random.NextDouble() < fractionalPart)
                wholePart++;

            return wholePart;
        }

        public Movie GenerateMovie(int movieIndex, double averageLikes, double averageReviews)
        {
            var movieRandom = new SeededRandom(CreateSeed(movieIndex, 1));
            var likesRandom = new SeededRandom(CreateSeed(movieIndex, 2));
            var reviewsRandom = new SeededRandom(CreateSeed(movieIndex, 3));

            string genre = GetRandomValue(_genres, movieRandom);
            string city = GetRandomValue(_cities, movieRandom);
            string year = GetRandomValue(_years, movieRandom);
            string randomName;

            if (movieRandom.Next(2) == 0)
                randomName = GetRandomValue(_femaleNames, movieRandom);
            else
                randomName = GetRandomValue(_maleNames, movieRandom);

            string[] actors = [GetRandomValue(_femaleNames, movieRandom), GetRandomValue(_maleNames, movieRandom), randomName];

            string actor = actors[0];

            string description = GetRandomValue(_descriptions, movieRandom).Replace("{actor}", actor).Replace("{genre}", genre)
                .Replace("{city}", city).Replace("{year}", year);

            string adjective = GetRandomValue(_titles.Adjectives, movieRandom);
            string noun = GetRandomValue(_titles.Nouns, movieRandom);
            string title = adjective + " " + noun;

            if (movieRandom.Next(2) == 0)
            {
                string suffix = GetRandomValue(_titles.Suffixes, movieRandom);
                title = title + " " + suffix;
            }

            if (movieRandom.Next(2) == 0)
                title += " " + GetRandomValue(_titles.Suffixes ?? [], movieRandom);

            int likes = GenerateAverageCount(averageLikes, likesRandom);
            int reviewsCount = GenerateAverageCount(averageReviews, reviewsRandom);
            List<Review> reviews = [];

            for (int i = 0; i < reviewsCount; i++)
            {
                string reviewText = GetRandomValue(_reviewTexts, reviewsRandom).Replace("{actor}", actor)
                    .Replace("{genre}", genre).Replace("{year}", year);

                double reviewRating = Math.Round(reviewsRandom.NextDouble() * 10, 1);

                reviews.Add(new Review
                {
                    reviewer_name = GetRandomValue(_reviewersNames, reviewsRandom),
                    review_text = reviewText,
                    rating = reviewRating
                });
            }

            double movieRating = reviews.Count > 0 ? Math.Round(reviews.Average(r => r.rating), 1) : 0;

            return new Movie
            {
                id = movieIndex,
                name_director = GetRandomValue(_maleNames, movieRandom) + " " + GetRandomValue(_femaleNames, movieRandom),
                names_actors = actors,
                cities_production = city,
                description = description,
                genres_movie = genre,
                studio_names = GetRandomValue(_studios, movieRandom),
                titles_movies = title,
                typographic_phrases = GetRandomValue(_typographicPhrases, movieRandom),
                year = year,
                likes = likes,
                rating = movieRating,
                reviews = reviews,
                rewiew_text = reviews.Count > 0 ? reviews[0].review_text : null,
                rewiewers_names = reviews.Count > 0 ? reviews[0].reviewer_name : null
            };
        }

        private sealed class SeededRandom : Random
        {
            private ulong _state;
            public SeededRandom(ulong seed)
            {
                _state = seed;
            }
            private ulong NextUInt64()
            {
                _state += 0x9E3779B97F4A7C15UL;
                ulong value = _state;
                value = (value ^ (value >> 30)) * 0xBF58476D1CE4E5B9UL;
                value = (value ^ (value >> 27)) * 0x94D049BB133111EBUL;
                return value ^ (value >> 31);
            }

            public override int Next(int maxValue) => (int)(NextUInt64() % (uint)maxValue);

            protected override double Sample() => (NextUInt64() >> 11) * (1.0 / 9007199254740992.0);
        }
    }
}
