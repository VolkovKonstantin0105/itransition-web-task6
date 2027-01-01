using SixthTaskItransition.Models;
using System.Text.Json;

namespace SixthTaskItransition.Service
{
    public class GenerateJsonParam
    {
        private readonly long _seed;
        private readonly string _dataPath;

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
        private TitleMovies _titles = new();

        public GenerateJsonParam(long seed)
        {
            _seed = seed;

            _dataPath = Path.Combine(
                Directory.GetCurrentDirectory(),
                "Data"
            );
        }

        public async Task InitializeAsync()
        {
            _femaleNames = await LoadArrayAsync("actors_female_names.json");
            _maleNames = await LoadArrayAsync("actors_male_names.json");
            _cities = await LoadArrayAsync("cities_production.json");
            _descriptions = await LoadArrayAsync("descriptions.json");
            _genres = await LoadArrayAsync("genres_movie.json");
            _reviewTexts = await LoadArrayAsync("review_texts.json");
            _reviewersNames = await LoadArrayAsync("reviewers_names.json");
            _studios = await LoadArrayAsync("studios_names.json");
            _typographicPhrases = await LoadArrayAsync("typographic_phrases.json");
            _years = await LoadArrayAsync("years.json");

            string titlesPath = Path.Combine(_dataPath, "titles_movie.json");

            if (!File.Exists(titlesPath))
            {
                throw new FileNotFoundException(
                    $"Файл не найден: {titlesPath}"
                );
            }

            string json = await File.ReadAllTextAsync(titlesPath);

            var options = new JsonSerializerOptions
            {
                PropertyNameCaseInsensitive = true
            };

            var file = JsonSerializer.Deserialize<DataFile<TitleMovies>>(
                json,
                options
            );

            _titles = file?.Data
                ?? throw new InvalidOperationException(
                    "В titles_movie.json отсутствует свойство data."
                );

            if (_titles.Adjectives == null || _titles.Adjectives.Length == 0 ||
                _titles.Nouns == null || _titles.Nouns.Length == 0 ||
                _titles.Suffixes == null || _titles.Suffixes.Length == 0)
            {
                throw new InvalidOperationException(
                    "В titles_movie.json отсутствуют необходимые массивы."
                );
            }
        }

        private async Task<string[]> LoadArrayAsync(string fileName)
        {
            string path = Path.Combine(_dataPath, fileName);

            if (!File.Exists(path))
            {
                throw new FileNotFoundException(
                    $"Файл не найден: {path}"
                );
            }

            string json = await File.ReadAllTextAsync(path);

            var options = new JsonSerializerOptions
            {
                PropertyNameCaseInsensitive = true
            };

            var file = JsonSerializer.Deserialize<DataFile<string[]>>(
                json,
                options
            );

            return file?.Data
                ?? throw new InvalidOperationException(
                    $"В файле {fileName} отсутствует массив data."
                );
        }

        private static string GetRandomValue(
            string[] values,
            Random random)
        {
            if (values.Length == 0)
            {
                throw new InvalidOperationException("Массив данных пуст.");
            }

            return values[random.Next(values.Length)];
        }

        // Создаёт отдельный seed для каждого фильма и типа данных.
        private ulong CreateSeed(int movieIndex, ulong stream)
        {
            ulong value = unchecked((ulong)_seed);

            value ^= (ulong)movieIndex * 0x9E3779B97F4A7C15UL;
            value ^= stream;

            value = (value ^ (value >> 30)) *
                0xBF58476D1CE4E5B9UL;

            value = (value ^ (value >> 27)) *
                0x94D049BB133111EBUL;

            return value ^ (value >> 31);
        }

        // Генерирует целое число с заданным математическим ожиданием.
        private static int GenerateAverageCount(
            double average,
            Random random)
        {
            int wholePart = (int)Math.Floor(average);
            double fractionalPart = average - wholePart;

            if (random.NextDouble() < fractionalPart)
            {
                wholePart++;
            }

            return wholePart;
        }

        public Movie GenerateMovie(
            int movieIndex,
            double averageLikes,
            double averageReviews)
        {
            // Отдельный генератор для основных данных фильма.
            var movieRandom = new SeededRandom(
                CreateSeed(movieIndex, 1)
            );

            // Отдельный генератор для лайков.
            var likesRandom = new SeededRandom(
                CreateSeed(movieIndex, 2)
            );

            // Отдельный генератор для отзывов.
            var reviewsRandom = new SeededRandom(
                CreateSeed(movieIndex, 3)
            );

            // Основные данные фильма.
            string genre = GetRandomValue(_genres, movieRandom);
            string city = GetRandomValue(_cities, movieRandom);
            string year = GetRandomValue(_years, movieRandom);

            string[] actors =
            [
                GetRandomValue(_femaleNames, movieRandom),
                GetRandomValue(_maleNames, movieRandom),
                GetRandomValue(
                    movieRandom.Next(2) == 0
                        ? _femaleNames
                        : _maleNames,
                    movieRandom)
            ];

            string actor = actors[0];

            string description = GetRandomValue(
                _descriptions,
                movieRandom
            )
                .Replace("{actor}", actor)
                .Replace("{genre}", genre)
                .Replace("{city}", city)
                .Replace("{year}", year);

            string title =
                $"{GetRandomValue(_titles.Adjectives ?? [], movieRandom)} " +
                $"{GetRandomValue(_titles.Nouns ?? [], movieRandom)}";

            if (movieRandom.Next(2) == 0)
            {
                title += " " +
                    GetRandomValue(_titles.Suffixes ?? [], movieRandom);
            }

            // Количество лайков.
            int likes = GenerateAverageCount(
                averageLikes,
                likesRandom
            );

            // Количество отзывов.
            int reviewsCount = GenerateAverageCount(
                averageReviews,
                reviewsRandom
            );

            List<Review> reviews = [];

            for (int i = 0; i < reviewsCount; i++)
            {
                string reviewText = GetRandomValue(
                    _reviewTexts,
                    reviewsRandom
                )
                    .Replace("{actor}", actor)
                    .Replace("{genre}", genre)
                    .Replace("{year}", year);

                double reviewRating = Math.Round(
                    reviewsRandom.NextDouble() * 10,
                    1
                );

                reviews.Add(new Review
                {
                    reviewer_name = GetRandomValue(
                        _reviewersNames,
                        reviewsRandom
                    ),

                    review_text = reviewText,
                    rating = reviewRating
                });
            }

            // Средняя оценка фильма.
            double movieRating = reviews.Count > 0
                ? Math.Round(reviews.Average(r => r.rating), 1)
                : 0;

            return new Movie
            {
                id = movieIndex,

                name_director =
                    GetRandomValue(_maleNames, movieRandom) + " " +
                    GetRandomValue(_femaleNames, movieRandom),

                names_actors = actors,
                cities_production = city,
                description = description,
                genres_movie = genre,

                studio_names = GetRandomValue(_studios, movieRandom),
                titles_movies = title,

                typographic_phrases = GetRandomValue(
                    _typographicPhrases,
                    movieRandom
                ),

                year = year,

                likes = likes,
                rating = movieRating,
                reviews = reviews,

                // Оставляем старые поля для совместимости.
                rewiew_text = reviews.Count > 0
                    ? reviews[0].review_text
                    : null,

                rewiewers_names = reviews.Count > 0
                    ? reviews[0].reviewer_name
                    : null
            };
        }

        // Детерминированный генератор случайных чисел на 64 битах.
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

                value = (value ^ (value >> 30)) *
                    0xBF58476D1CE4E5B9UL;

                value = (value ^ (value >> 27)) *
                    0x94D049BB133111EBUL;

                return value ^ (value >> 31);
            }
            public override int Next(int maxValue)
            {
                if (maxValue <= 0)
                {
                    throw new ArgumentOutOfRangeException(
                        nameof(maxValue)
                    );
                }

                return (int)(NextUInt64() % (uint)maxValue);
            }

            protected override double Sample()
            {
                return (NextUInt64() >> 11) *
                    (1.0 / 9007199254740992.0);
            }
        }
    }
}