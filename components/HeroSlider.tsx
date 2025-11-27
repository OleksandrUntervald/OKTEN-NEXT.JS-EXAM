"use client";

import { useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";
import { Autoplay, EffectFade, Pagination } from "swiper/modules";
import Link from "next/link";
import "swiper/css";
import "swiper/css/effect-fade";
import "swiper/css/pagination";
import useSWR from "swr";
import TrailerModal from "@/components/TrailerModal";

import { fetcher } from "@/modules/fetcher";
import {
    TmdbMovieDetails,
    TmdbVideosResponse,
} from "@/modules/tmdb.types";

// slider props - we expect an array of detailed movies
interface HeroSliderProps {
    movies: TmdbMovieDetails[];
}

// helper functions can work with any TmdbMovieDetails
const getMediaTitle = (media: TmdbMovieDetails): string => {
    // на всяк випадок, якщо ти колись захочеш сюди передавати й серіали
    if ("title" in media && media.title) return media.title;
    if ("name" in media && media.name) return media.name;
    return "Untitled";
};

const getGenres = (media: TmdbMovieDetails): string => {
    if (media.genres && media.genres.length > 0) {
        return media.genres.map((g) => g.name).join(", ");
    }
    return "";
};

const formatDuration = (media: TmdbMovieDetails): string => {
    if (media.runtime) {
        const h = Math.floor(media.runtime / 60);
        const m = media.runtime % 60;
        return `${h}h ${m}m`;
    }
    return "";
};

export function HeroSlider({ movies }: HeroSliderProps) {
    const [currentSlide, setCurrentSlide] = useState<number>(0); // поточний слайд
    const [swiperInstance, setSwiperInstance] = useState<SwiperType | null>(null); // інстанс слайдера
    const [isModalOpen, setIsModalOpen] = useState<boolean>(false); // модалка з трейлером
    const [selectedMedia, setSelectedMedia] = useState<TmdbMovieDetails | null>(
        null
    );// selected movie for trailer

    // navigation buttons on the right
    const handleButtonClick = (index: number) => {
        if (swiperInstance) {
            swiperInstance.slideToLoop(index);
            setCurrentSlide(index);
        }
    };

    // SWR: get a trailer for the selected movie
    const { data: trailerData } = useSWR<TmdbVideosResponse>(
        selectedMedia
            ? `https://api.themoviedb.org/3/${
                selectedMedia.media_type ?? "movie"
            }/${selectedMedia.id}/videos?api_key=${
                process.env.NEXT_PUBLIC_TMDB_API_KEY
            }&language=en-US`
            : null,
        fetcher
    );

    const trailer = trailerData?.results?.find(
        (video) => video.site === "YouTube" && video.type === "Trailer"
    );

    const trailerUrl = trailer
        ? `https://www.youtube.com/embed/${trailer.key}?autoplay=1`
        : null;

    const openModal = (media: TmdbMovieDetails) => {
        setSelectedMedia(media);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setSelectedMedia(null);
    };

    return (
        <section className="relative min-h-[360px] sm:min-h-[480px] md:min-h-[720px] w-full">
            <Swiper
                modules={[Autoplay, Pagination, EffectFade]}
                effect="fade"
                autoplay={{ delay: 5000, disableOnInteraction: false }}
                loop={movies.length > 1}
                onSlideChange={(swiper) => setCurrentSlide(swiper.realIndex)}
                onSwiper={(swiper) => setSwiperInstance(swiper)}
                className="w-full h-full"
            >
                {/* slides */}
                {movies.map((media) => (
                    <SwiperSlide key={media.id}>
                        <div className="relative w-full h-[360px] sm:h-[480px] md:h-[720px]">
                            <div
                                className="absolute inset-0 bg-cover bg-center"
                                style={{
                                    backgroundImage: `url(https://image.tmdb.org/t/p/w1280${
                                        media.backdrop_path || "/placeholder.jpg"
                                    })`,
                                }}
                            />
                            <div className="absolute inset-0 bg-gradient-to-b from-black/40 to-black/80" />

                            <div
                                className="absolute inset-0 flex items-center sm:items-end p-4 sm:p-8 md:p-20
                            text-white max-w-xs sm:max-w-md md:max-w-2xl"
                            >
                                <div>
                                    <Link
                                        href={`/details?id=${media.id}&media_type=${
                                            media.media_type ?? "movie"
                                        }`}
                                    >
                                        <h1 className="text-2xl sm:text-2xl md:text-5xl font-bold leading-tight sm:leading-snug">
                                            {getMediaTitle(media)}
                                        </h1>
                                    </Link>

                                    <p className="text-sm sm:text-sm md:text-lg mt-0.5 sm:mt-2 text-yellow-400 font-semibold sm:leading-5">
                                        {getGenres(media)}
                                    </p>

                                    <p className="text-sm sm:text-sm md:text-lg mt-5 line-clamp-5 hidden sm:block sm:leading-5">
                                        {media.overview || "No Description Available"}
                                    </p>

                                    <p className="text-sm sm:text-sm md:text-lg mt-5 sm:leading-5">
                    <span className="mr-4">
                      ⭐ {media.vote_average.toFixed(1)}
                    </span>
                                        <span className="mr-4" />
                                        <span>{formatDuration(media)}</span>
                                    </p>

                                    <button
                                        onClick={() => openModal(media)}
                                        disabled={!media.id}
                                        className={`mt-5 sm:mt-8 inline-block bg-yellow-400 text-black px-4 py-2 sm:px-4 sm:py-2 md:px-6 md:py-3 rounded-lg font-semibold hover:bg-yellow-500 transition text-sm sm:text-base md:text-base ${
                                            !media.id
                                                ? "opacity-50 cursor-not-allowed"
                                                : "cursor-pointer"
                                        }`}
                                    >
                                        Watch Trailer
                                    </button>
                                </div>
                            </div>
                        </div>
                    </SwiperSlide>
                ))}
            </Swiper>

            {/* navigation circles on the right */}
            {movies.length > 1 && (
                <div className="absolute right-4 sm:right-8 md:right-12 top-1/2 -translate-y-1/2 flex flex-col gap-2 z-10">
                    {movies.map((_, index) => (
                        <button
                            key={index}
                            className={`w-4 h-4 sm:w-4 sm:h-4 md:w-5 md:h-5 rounded-full border-2 transition-colors ${
                                currentSlide === index
                                    ? "bg-yellow-400 border-yellow-400"
                                    : "bg-transparent border-white"
                            }`}
                            onClick={() => handleButtonClick(index)}
                            aria-label={`slide ${index + 1}`}
                        />
                    ))}
                </div>
            )}

            <TrailerModal
                isOpen={isModalOpen}
                onClose={closeModal}
                trailerUrl={trailerUrl}
                title={selectedMedia ? getMediaTitle(selectedMedia) : "Trailer"}
            />
        </section>
    );
}
