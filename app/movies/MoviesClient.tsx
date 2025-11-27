// app/movies/MoviesClient.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import useSWR from "swr";
import { useRouter, usePathname, useSearchParams } from "next/navigation";

import MediaDisplay from "../../components/MediaDisplay";
import Pagination from "../../components/Pagination";
import FilterSection from "../../components/FilterSection";

import { fetcher } from "@/modules/fetcher";
import {
    TmdbMovie,
    TmdbGenre,
    TmdbLanguage,
    TmdbPagedResponse,
} from "@/modules/tmdb.types";

// ті ж самі yearRanges
const yearRanges: Record<string, { gte?: string; lte?: string }> = {
    2025: { gte: "2025-01-01", lte: "2025-12-31" },
    2024: { gte: "2024-01-01", lte: "2024-12-31" },
    "2020-now": { gte: "2020-01-01" },
    "2010-2019": { gte: "2010-01-01", lte: "2019-12-31" },
    "2000-2009": { gte: "2000-01-01", lte: "2009-12-31" },
    "1990-1999": { gte: "1990-01-01", lte: "1999-12-31" },
};

interface FilterParams {
    genre: string;
    yearRange: { gte?: string; lte?: string };
    rating: string;
    language: string;
}

// helper для фільтрації у search mode
function filterMovies(
    movies: TmdbMovie[],
    { genre, yearRange, rating, language }: FilterParams
): TmdbMovie[] {
    return movies.filter((movie) => {
        const date = new Date(movie.release_date || "");

        return (
            (genre === "all" || movie.genre_ids?.includes(Number(genre))) &&
            (language === "all" || movie.original_language === language) &&
            (rating === "all" || movie.vote_average >= Number(rating)) &&
            (!yearRange.gte || date >= new Date(yearRange.gte)) &&
            (!yearRange.lte || date <= new Date(yearRange.lte))
        );
    });
}

export default function MoviesClient() {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const [page, setPage] = useState<number>(1);

    // PAGE SYNC
    useEffect(() => {
        const pageParam = parseInt(searchParams.get("page") || "1", 10);
        setPage(isNaN(pageParam) || pageParam < 1 ? 1 : pageParam);
    }, [searchParams]);

    // FILTERS
    const genre = searchParams.get("genre") || "all";
    const year = searchParams.get("year") || "all";
    const rating = searchParams.get("rating") || "all";
    const language = searchParams.get("language") || "all";
    const sortBy = searchParams.get("sortBy") || "popularity.desc";
    const query = searchParams.get("query") || "";

    const yearRange = yearRanges[year] || {};

    const apiKey = process.env.NEXT_PUBLIC_TMDB_API_KEY;

    const baseUrl = query
        ? `https://api.themoviedb.org/3/search/movie?api_key=${apiKey}&query=${encodeURIComponent(
            query
        )}`
        : `https://api.themoviedb.org/3/discover/movie?api_key=${apiKey}`;

    const apiUrl = new URL(baseUrl);
    apiUrl.searchParams.set("page", page.toString());

    if (!query) {
        if (genre !== "all") apiUrl.searchParams.set("with_genres", genre);
        if (language !== "all")
            apiUrl.searchParams.set("with_original_language", language);
        if (rating !== "all")
            apiUrl.searchParams.set("vote_average.gte", rating);
        if (sortBy) apiUrl.searchParams.set("sort_by", sortBy);
        if (yearRange.gte)
            apiUrl.searchParams.set("primary_release_date.gte", yearRange.gte);
        if (yearRange.lte)
            apiUrl.searchParams.set("primary_release_date.lte", yearRange.lte);
    }

    const { data: moviesData } = useSWR<TmdbPagedResponse<TmdbMovie>>(
        apiUrl.toString(),
        fetcher
    );

    const { data: languagesData } = useSWR<TmdbLanguage[]>(
        `https://api.themoviedb.org/3/configuration/languages?api_key=${apiKey}`,
        fetcher
    );

    const { data: genresData } = useSWR<{ genres: TmdbGenre[] }>(
        `https://api.themoviedb.org/3/genre/movie/list?api_key=${apiKey}&language=en-US`,
        fetcher
    );

    const filteredMovies = useMemo<TmdbMovie[]>(() => {
        if (!moviesData?.results) return [];
        return query
            ? filterMovies(moviesData.results, {
                genre,
                yearRange,
                rating,
                language,
            })
            : moviesData.results;
    }, [moviesData, query, genre, yearRange, rating, language]);

    const totalPages = moviesData?.total_pages || 1;
    const genres = genresData?.genres || [];
    const languages = languagesData || [];

    const handlePageChange = (newPage: number) => {
        const params = new URLSearchParams(searchParams.toString());
        params.set("page", newPage.toString());
        router.push(`${pathname}?${params.toString()}`);
    };

    if (!moviesData || !genresData || !languagesData) {
        return <div className="text-white text-center mt-10">Loading...</div>;
    }

    return (
        <div className="container mx-auto px-4">
            <FilterSection
                genres={genres}
                languages={languages}
                placeholder="Search Movies"
            />

            <MediaDisplay items={filteredMovies} />

            {filteredMovies.length >= 15 && totalPages > 1 && (
                <Pagination
                    currentPage={page}
                    totalPages={totalPages}
                    onPageChange={handlePageChange}
                />
            )}
        </div>
    );
}
