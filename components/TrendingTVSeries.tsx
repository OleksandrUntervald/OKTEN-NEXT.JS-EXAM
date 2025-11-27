import Card from "./Card";
import { TmdbMovie } from "@/modules/tmdb.types";
import { getTrendingMoviesList } from "@/services/api.service";

export default async function TrendingMovies() {
    const movies: TmdbMovie[] = await getTrendingMoviesList();

    return (
        <section className="py-8 px-4 md:px-20 bg-black text-white">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-yellow-400 mb-4">
                Trending Movies
            </h2>

            <div className="flex overflow-x-auto gap-14 pb-4">
                {movies.length > 0 ? (
                    movies.map((movie) => (
                        <Card key={movie.id} media={movie} />
                    ))
                ) : (
                    <p className="text-gray-400">No Trending Movies Found</p>
                )}
            </div>
        </section>
    );
}
