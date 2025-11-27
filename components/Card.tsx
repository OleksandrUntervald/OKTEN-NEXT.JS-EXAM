"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import useSWR from "swr";
import TrailerModal from "@/components/TrailerModal";
import { fetcher } from "@/modules/fetcher";
import {
    TmdbMovie,
    TmdbTv,
    TmdbVideosResponse,
    MediaType,
} from "@/modules/tmdb.types";
import { getMediaVideosUrl } from "@/services/api.service";

type CardMedia = TmdbMovie | TmdbTv;

interface CardProps {
    media: CardMedia;
}

export default function Card({ media }: CardProps) {
    const { id, poster_path, vote_average, media_type } = media;

    // коректно виводимо заголовок
    const displayTitle =
        "title" in media
            ? media.title || "Untitled"
            : "name" in media
                ? media.name || "Untitled"
                : "Untitled";

    // визначаємо тип медіа: movie / tv
    const resolvedMediaType: MediaType =
        media_type ??
        ("title" in media
            ? "movie"
            : "tv"); // fallback, якщо media_type відсутній у відповіді

    const [isModalOpen, setIsModalOpen] = useState(false);

    const apiKey = process.env.NEXT_PUBLIC_TMDB_API_KEY ?? "";

    const videosUrl =
        id && apiKey
            ? getMediaVideosUrl(resolvedMediaType, id, apiKey)
            : null;

    const { data: trailerData } = useSWR<TmdbVideosResponse>(
        videosUrl,
        fetcher
    );

    const trailer = trailerData?.results?.find(
        (video) => video.site === "YouTube" && video.type === "Trailer"
    );

    const trailerUrl = trailer
        ? `https://www.youtube.com/embed/${trailer.key}?autoplay=1`
        : null;

    const openModal = () => {
        if (trailerUrl) setIsModalOpen(true);
    };

    const closeModal = () => setIsModalOpen(false);

    const ratingText =
        typeof vote_average === "number" ? vote_average.toFixed(1) : "N/A";

    return (
        <div className="flex-none w-40 sm:w-48 md:w-56 min-w-[160px] max-w-[224px] bg-[#18181b] rounded-2xl overflow-hidden shadow-lg shadow-black/40 snap-start">
            <Link href={`/details?id=${id}&media_type=${resolvedMediaType}`}>
                <div className="relative aspect-[2/3] group cursor-pointer">
                    <Image
                        src={
                            poster_path
                                ? `https://image.tmdb.org/t/p/w500${poster_path}`
                                : "/default_poster.jpg"
                        }
                        alt={displayTitle}
                        fill
                        className="object-cover rounded-t-2xl group-hover:brightness-95 group-hover:scale-[1.01] transition-all"
                        sizes="33vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition" />
                </div>
            </Link>

            <div className="p-4 flex flex-col gap-2">
                <p className="text-xs sm:text-sm text-yellow-400 flex items-center gap-1">
                    <span>⭐</span> <span>{ratingText}</span>
                </p>
                <Link href={`/details?id=${id}&media_type=${resolvedMediaType}`}>
                    <h3 className="text-base sm:text-lg my-1 font-semibold text-white line-clamp-2 h-12 sm:h-14 cursor-pointer hover:text-yellow-300 transition">
                        {displayTitle}
                    </h3>
                </Link>
                <button
                    onClick={openModal}
                    disabled={!trailerUrl}
                    className={`flex items-center justify-center gap-1 w-full py-2 bg-[#18181b] text-white font-semibold border border-gray-700
                 rounded-full hover:bg-[#252525] transition-colors text-sm sm:text-base 
                 ${
                        !trailerUrl
                            ? "opacity-50 cursor-not-allowed"
                            : "cursor-pointer"
                    }
                 `}
                >
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="#FF0000"
                        className="w-6 h-5"
                    >
                        <path d="M23.5 6.2s-.2-1.6-.8-2.3c-.8-.8-1.7-.8-2.1-.9C17.7 2.7 12 2.7 12 2.7h-.1s-5.7 0-8.6.3c-.4.1-1.3.1-2.1.9C.6 4.6.5 6.2.5 6.2S.3 8.1.3 10v1.9c0 1.9.2 3.8.2 3.8s.2 1.6.8 2.3c.8.8 1.8.8 2.3.9 1.7.1 7.2.3 7.2.3s5.7 0 8.6-.3c.4 0 1.3-.1 2.1-.9.6-.6.8-2.3.8-2.3s.2-1.9.2-3.8V10c0-1.9-.2-3.8-.2-3.8zM9.8 14.6V8.4l6.3 3.1-6.3 3.1z" />
                    </svg>
                    Trailer
                </button>
            </div>

            <TrailerModal
                isOpen={isModalOpen}
                onClose={closeModal}
                trailerUrl={trailerUrl}
                title={displayTitle}
            />
        </div>
    );
}
