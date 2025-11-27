//fetch the top rated tv series of the week from TMDB
import Card from "./Card";
import { TmdbTv, TmdbPagedResponse } from "@/modules/tmdb.types";

async function fetchTopRatedTvSeries(): Promise<TmdbTv[]> {
    const apiKey = process.env.NEXT_PUBLIC_TMDB_API_KEY;

    if (!apiKey) {
        console.error("Missing NEXT_PUBLIC_TMDB_API_KEY");
        return [];
    }

    const res = await fetch(
        `https://api.themoviedb.org/3/tv/top_rated?api_key=${apiKey}`
    );

    if (!res.ok) return [];

    const data: TmdbPagedResponse<TmdbTv> = await res.json();

// take only the first 5 series
    return (data.results ?? []).slice(0, 5);
}

export default async function TopRatedTvSeries() {
    const series = await fetchTopRatedTvSeries();

    return (
        <section className="py-8 px-4 md:px-20 bg-black text-white">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-yellow-400 mb-4">
                Top Rated TV Series
            </h2>

            <div className="flex overflow-x-auto gap-14 pb-4">
                {series.length > 0 ? (
                    series.map((item: TmdbTv) => (
                        <Card key={item.id} media={item} />
                    ))
                ) : (
                    <p className="text-gray-400">No Top Rated TV Series Found</p>
                )}
            </div>
        </section>
    );
}
