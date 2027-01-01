
using Microsoft.AspNetCore.Mvc.ViewEngines;

namespace SixthTaskItransition.Models
{
    public class Movie
    {
        public int id { get; set; }
        public string? name_director { get; set; }
        public string[]? names_actors { get; set; }
        public string? cities_production { get; set; }
        public string? description { get; set; }
        public string? genres_movie { get; set; }
        public string? rewiew_text { get; set; }
        public string? rewiewers_names { get; set; }
        public string? studio_names { get; set; }
        public string? titles_movies { get; set; }
        public string? typographic_phrases { get; set; }
        public string? year { get; set; }
        public int likes { get; set; }
        public double rating { get; set; }

        
        public List<Review> reviews { get; set; } = [];

        // Путь к трейлеру
        public string? trailer_path { get; set; }
    }
}
