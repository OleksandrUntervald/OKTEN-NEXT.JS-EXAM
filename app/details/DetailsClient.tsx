// app/details/DetailsClient.tsx
"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import useSWR from "swr";
import Image from "next/image";

import { fetcher } from "@/modules/fetcher";
import {
    MediaType,
    TmdbMediaDetails,
    TmdbMovieDetails,
    TmdbTvDetails,
    TmdbCastMember,
} from "@/modules/tmdb.types";

// ---- type guards ----
function isMovieDetails(media: TmdbMediaDetails): media is TmdbMovieDetails {
    return "title" in media;
}

function isTvDetails(media: TmdbMediaDetails): media is TmdbTvDetails {
    return "name" in media;
}

export default function DetailsClient() {
    const searchParams = useSearchParams();
    const id = searchParams.get("id");
    const mediaType = (searchParams.get("media_type") as MediaType) || "movie";

    const [isModalOpen, setIsModalOpen] = useState(false);
    const apiKey = process.env.NEXT_PUBLIC_TMDB_API_KEY;

    const { data: media } = useSWR<TmdbMediaDetails>(
        id
            ? `https://api.themoviedb.org/3/${mediaType}/${id}?api_key=${apiKey}&language=en-US&append_to_response=credits,videos`
            : null,
        fetcher
    );

    if (!media) {
        return (
            <div className="text-white text-center mt-20 text-xl">
                Loading…
            </div>
        );
    }

    // ----------- TRAILER -----------
    const trailer = media.videos?.results?.find(
        (v) => v.site === "YouTube" && v.type === "Trailer"
    );

    const trailerUrl = trailer
        ? `https://www.youtube.com/embed/${trailer.key}?autoplay=1`
        : null;

    const openModal = () => {
        if (trailerUrl) setIsModalOpen(true);
    };
    const closeModal = () => setIsModalOpen(false);

    // ----------- HELPERS -----------

    const getTitle = (): string => {
        if (isMovieDetails(media)) return media.title;
        if (isTvDetails(media)) return media.name;
        return "Untitled";
    };

    const getGenres = (): string =>
        media.genres?.map((g) => g.name).join(", ") || "N/A";

    const getRating = (): string =>
        media.vote_average ? media.vote_average.toFixed(1) : "N/A";

    const getRunTime = (): string => {
        if (isMovieDetails(media)) {
            const runtime = media.runtime;
            if (!runtime) return "N/A";
            const h = Math.floor(runtime / 60);
            const m = runtime % 60;
            return `${h}h ${m}m`;
        }

        if (isTvDetails(media)) {
            const seasons = media.number_of_seasons;
            return seasons ? `${seasons} Season(s)` : "N/A";
        }

        return "N/A";
    };

    const getDirector = (): string => {
        if (isMovieDetails(media)) {
            return (
                media.credits?.crew?.find((p) => p.job === "Director")?.name ||
                "N/A"
            );
        }

        if (isTvDetails(media)) {
            return media.created_by?.map((p) => p.name).join(", ") || "N/A";
        }

        return "N/A";
    };

    const getCast = (): TmdbCastMember[] =>
        media.credits?.cast?.slice(0, 12) || [];

    // ------------------------------------------------------------------------

    return (
        <div className="bg-black text-white min-h-screen pb-20">
            {/* BACKDROP */}
            <section
                className="relative h-[260px] sm:h-[360px] md:h-[480px] w-full bg-cover bg-center"
                style={{
                    backgroundImage: `url(https://image.tmdb.org/t/p/original${
                        media.backdrop_path || ""
                    })`,
                }}
            >
                <div className="absolute inset-0 bg-gradient-to-b from-black/20 to-black/90" />
            </section>

            {/* MAIN CONTENT */}
            <section className="container mx-auto px-6 sm:px-12 md:px-28 mt-[-150px] relative z-10">
                <div className="flex flex-col md:flex-row gap-10">
                    {/* POSTER */}
                    <div className="w-full md:w-[320px]">
                        <Image
                            src={
                                media.poster_path
                                    ? `https://image.tmdb.org/t/p/w500${media.poster_path}`
                                    : "/default_poster.jpg"
                            }
                            alt={getTitle()}
                            width={400}
                            height={600}
                            className="rounded-xl shadow-lg w-full"
                        />

                        {/* TRAILER BUTTON */}
                        <button
                            onClick={openModal}
                            disabled={!trailerUrl}
                            className={`mt-4 w-full bg-red-600 text-white py-3 rounded-lg font-semibold text-lg ${
                                !trailerUrl
                                    ? "opacity-50 cursor-not-allowed"
                                    : "hover:bg-red-700"
                            }`}
                        >
                            ▶ Watch Trailer
                        </button>
                    </div>

                    {/* INFO */}
                    <div className="flex-1">
                        <h1 className="text-3xl md:text-4xl font-bold">
                            {getTitle()}
                        </h1>

                        <p className="text-yellow-400 mt-2 text-lg">
                            {getGenres()}
                        </p>

                        <p className="mt-1 text-lg">⭐ {getRating()}</p>

                        <p className="text-gray-300 mt-4 text-lg leading-relaxed">
                            {media.overview || "No description."}
                        </p>

                        <div className="mt-6 grid grid-cols-2 gap-y-2 text-gray-300 text-sm md:text-base">
                            <p>
                                <span className="font-semibold">Release: </span>
                                {("release_date" in media &&
                                        media.release_date) ||
                                    ("first_air_date" in media &&
                                        media.first_air_date) ||
                                    "N/A"}
                            </p>
                            <p>
                                <span className="font-semibold">Runtime: </span>
                                {getRunTime()}
                            </p>
                            <p>
                                <span className="font-semibold">
                                    Director:{" "}
                                </span>
                                {getDirector()}
                            </p>
                            <p>
                                <span className="font-semibold">
                                    Country:{" "}
                                </span>
                                {media.production_countries
                                    ?.map((c) => c.name)
                                    .join(", ") || "N/A"}
                            </p>
                        </div>

                        {/* CAST */}
                        <h2 className="text-2xl font-semibold mt-10">
                            Top Cast
                        </h2>
                        <div className="grid grid-cols-3 md:grid-cols-6 gap-4 mt-4">
                            {getCast().map((actor) => (
                                <div key={actor.id} className="text-center">
                                    <Image
                                        src={
                                            actor.profile_path
                                                ? `https://image.tmdb.org/t/p/w200${actor.profile_path}`
                                                : "/default_poster.jpg"
                                        }
                                        alt={actor.name}
                                        width={150}
                                        height={200}
                                        className="rounded-lg mx-auto"
                                    />
                                    <p className="mt-2 text-sm">
                                        {actor.name}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* TRAILER MODAL */}
            {isModalOpen && trailerUrl && (
                <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
                    <div className="w-[90%] max-w-3xl">
                        <iframe
                            width="100%"
                            height="400"
                            src={trailerUrl}
                            allow="autoplay"
                            className="rounded-lg"
                        />
                        <button
                            onClick={closeModal}
                            className="mt-4 w-full bg-red-600 py-3 rounded-lg font-semibold"
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
