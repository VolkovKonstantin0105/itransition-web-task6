using SixthTaskItransition.Service;
namespace SixthTaskItransition.Models
{
    public class ApplicationLogic
    {
        private readonly long _seed;
        private readonly GenerateJsonParam _generateJSP;

        public ApplicationLogic(long seed, string lang)
        {
            _seed = seed;
            _generateJSP = new GenerateJsonParam(_seed, lang);
        }

        public async Task<List<Movie>> MainLogic(int count, double averLikes, double averReviews, int startIndex)
        {
            await _generateJSP.InitializeAsync();
            List<Movie> movies = [];

            for (int i = startIndex; i < startIndex + count; i++)
                movies.Add(_generateJSP.GenerateMovie(i, averLikes, averReviews));

            return movies;
        }
    }
}