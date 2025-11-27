// app/tv-series/SeriesClient.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import useSWR from "swr";
import { useRouter, usePathname, useSearchParams } from "next/navigation";

import MediaDisplay from "../../components/MediaDisplay";
import Pagination from "../../components/Pagination";
import FilterSection from "../../components/FilterSection";

import { fetcher } from "@/modules/fetcher";
import {
    TmdbTv,
    TmdbGenre,
    TmdbLanguage,
    TmdbPagedResponse,
} from "@/modules/tmdb.types";
import {
    getLanguagesUrl,
    getSeriesUrl,
    getTvGenresUrl,
} from "@/services/api.service";

// YEAR RANGES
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

// manual filtering for search mode
function filterSeries(
    series: TmdbTv[],
    { genre, yearRange, rating, language }: FilterParams
): TmdbTv[] {
    return series.filter((show) => {
        const date = new Date(show.first_air_date || "");

        return (
            (genre === "all" || show.genre_ids?.includes(Number(genre))) &&
            (language === "all" || show.original_language === language) &&
            (rating === "all" || show.vote_average >= Number(rating)) &&
            (!yearRange.gte || date >= new Date(yearRange.gte)) &&
            (!yearRange.lte || date <= new Date(yearRange.lte))
        );
    });
}

export default function SeriesClient() {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const [page, setPage] = useState<number>(1);

    const apiKey = process.env.NEXT_PUBLIC_TMDB_API_KEY ?? "";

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

    // URL через сервіс
    const seriesUrl =
        apiKey &&
        getSeriesUrl({
            page,
            genre,
            yearRange,
            rating,
            language,
            sortBy,
            query,
            apiKey,
        });

    // FETCH SERIES
    const { data: seriesData } = useSWR<TmdbPagedResponse<TmdbTv>>(
        seriesUrl || null,
        fetcher
    );

    // GENRES & LANGUAGES
    const { data: languagesData } = useSWR<TmdbLanguage[]>(
        apiKey ? getLanguagesUrl(apiKey) : null,
        fetcher
    );

    const { data: genresData } = useSWR<{ genres: TmdbGenre[] }>(
        apiKey ? getTvGenresUrl(apiKey) : null,
        fetcher
    );

    // FILTERED SERIES
    const filteredSeries = useMemo<TmdbTv[]>(() => {
        if (!seriesData?.results) return [];
        return query
            ? filterSeries(seriesData.results, {
                genre,
                yearRange,
                rating,
                language,
            })
            : seriesData.results;
    }, [seriesData, query, genre, yearRange, rating, language]);

    const totalPages = seriesData?.total_pages || 1;
    const genres = genresData?.genres || [];
    const languages = languagesData || [];

    // PAGINATION
    const handlePageChange = (newPage: number) => {
        const params = new URLSearchParams(searchParams.toString());
        params.set("page", newPage.toString());
        router.push(`${pathname}?${params.toString()}`);
    };

    if (!seriesData || !genresData || !languagesData) {
        return <div className="text-white text-center mt-10">Loading...</div>;
    }

    return (
        <div className="container mx-auto px-4">
            <FilterSection
                genres={genres}
                languages={languages}
                placeholder="Search TV Series"
            />

            <MediaDisplay items={filteredSeries} />

            {filteredSeries.length >= 15 && totalPages > 1 && (
                <Pagination
                    currentPage={page}
                    totalPages={totalPages}
                    onPageChange={handlePageChange}
                />
            )}
        </div>
    );
}
