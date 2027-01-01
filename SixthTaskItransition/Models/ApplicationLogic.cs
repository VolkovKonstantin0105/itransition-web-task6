using SixthTaskItransition.Service;
namespace SixthTaskItransition.Models
{
    public class ApplicationLogic
    {
        private readonly long _seed;
        private readonly GenerateJsonParam _generateJSP;

        public ApplicationLogic(long seed)
        {
            _seed = seed;
            _generateJSP = new GenerateJsonParam(_seed);
        }

        public async Task<List<Movie>> MainLogic(int count, double averageLikes, double averageReviews, int startIndex)
        {
            count = 20;
            averageLikes = 5;
            averageReviews = 3;
            startIndex = 1;
            await _generateJSP.InitializeAsync();

            List<Movie> movies = [];

            for (int i = startIndex; i < startIndex + count; i++)
                movies.Add(_generateJSP.GenerateMovie(i,averageLikes,averageReviews));
           
            return movies;
        }
    }
}