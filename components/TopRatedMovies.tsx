// fetch the top rated movies from TMDB
import Card from "./Card";
import { TmdbMovie, TmdbPagedResponse } from "@/modules/tmdb.types";

async function fetchTopRatedMovies(): Promise<TmdbMovie[]> {
    const apiKey = process.env.NEXT_PUBLIC_TMDB_API_KEY;

    if (!apiKey) {
        console.error("Missing NEXT_PUBLIC_TMDB_API_KEY");
        return [];
    }

    const res = await fetch(
        `https://api.themoviedb.org/3/movie/top_rated?api_key=${apiKey}`
    );

    if (!res.ok) return [];

    const data: TmdbPagedResponse<TmdbMovie> = await res.json();

    // take only the first 5
    return (data.results ?? []).slice(0, 5);
}

export default async function TopRatedMovies() {
    const movies = await fetchTopRatedMovies();

    return (
        <section className="py-8 px-4 md:px-20 bg-black text-white">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-yellow-400 mb-4">
                Top Rated Movies
            </h2>

            <div className="flex overflow-x-auto gap-14 pb-4">
                {movies.length > 0 ? (
                    movies.map((movie: TmdbMovie) => (
                        <Card key={movie.id} media={movie} />
                    ))
                ) : (
                    <p className="text-gray-400">No Top Rated Movies Found</p>
                )}
            </div>
        </section>
    );
}
