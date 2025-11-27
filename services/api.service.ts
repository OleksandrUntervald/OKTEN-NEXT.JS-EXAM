// services/api.service.ts

import {
    MediaType,
    TmdbMovie,
    TmdbMovieDetails,
    TmdbPagedResponse,
} from "@/modules/tmdb.types";

export const TMDB_BASE_URL = "https://api.themoviedb.org/3";

// ---------- DETAILS ----------

export function getMediaDetailsUrl(
    mediaType: MediaType,
    id: string,
    apiKey: string
): string {
    return `${TMDB_BASE_URL}/${mediaType}/${id}?api_key=${apiKey}&language=en-US&append_to_response=credits,videos`;
}

// ---------- MOVIES LIST (discover/search) ----------

export interface YearRange {
    gte?: string;
    lte?: string;
}

export interface GetMoviesParams {
    page: number;
    genre: string;
    yearRange: YearRange;
    rating: string;
    language: string;
    sortBy: string;
    query: string;
    apiKey: string;
}

export function getMoviesUrl(params: GetMoviesParams): string {
    const { page, genre, yearRange, rating, language, sortBy, query, apiKey } =
        params;

    const baseUrl = query
        ? `${TMDB_BASE_URL}/search/movie?api_key=${apiKey}&query=${encodeURIComponent(
            query
        )}`
        : `${TMDB_BASE_URL}/discover/movie?api_key=${apiKey}`;

    const url = new URL(baseUrl);
    url.searchParams.set("page", page.toString());

    if (!query) {
        if (genre !== "all") url.searchParams.set("with_genres", genre);
        if (language !== "all")
            url.searchParams.set("with_original_language", language);
        if (rating !== "all") url.searchParams.set("vote_average.gte", rating);
        if (sortBy) url.searchParams.set("sort_by", sortBy);
        if (yearRange.gte)
            url.searchParams.set("primary_release_date.gte", yearRange.gte);
        if (yearRange.lte)
            url.searchParams.set("primary_release_date.lte", yearRange.lte);
    }

    return url.toString();
}

// ---------- SERIES LIST (discover/search) ----------

export interface GetSeriesParams {
    page: number;
    genre: string;
    yearRange: YearRange;
    rating: string;
    language: string;
    sortBy: string;
    query: string;
    apiKey: string;
}

export function getSeriesUrl(params: GetSeriesParams): string {
    const { page, genre, yearRange, rating, language, sortBy, query, apiKey } =
        params;

    const baseUrl = query
        ? `${TMDB_BASE_URL}/search/tv?api_key=${apiKey}&query=${encodeURIComponent(
            query
        )}`
        : `${TMDB_BASE_URL}/discover/tv?api_key=${apiKey}`;

    const url = new URL(baseUrl);
    url.searchParams.set("page", page.toString());

    if (!query) {
        if (genre !== "all") url.searchParams.set("with_genres", genre);
        if (language !== "all")
            url.searchParams.set("with_original_language", language);
        if (rating !== "all") url.searchParams.set("vote_average.gte", rating);
        if (sortBy) url.searchParams.set("sort_by", sortBy);
        if (yearRange.gte)
            url.searchParams.set("first_air_date.gte", yearRange.gte);
        if (yearRange.lte)
            url.searchParams.set("first_air_date.lte", yearRange.lte);
    }

    return url.toString();
}

// ---------- COMMON (languages & genres) ----------

export function getLanguagesUrl(apiKey: string): string {
    return `${TMDB_BASE_URL}/configuration/languages?api_key=${apiKey}`;
}

export function getMovieGenresUrl(apiKey: string): string {
    return `${TMDB_BASE_URL}/genre/movie/list?api_key=${apiKey}&language=en-US`;
}

export function getTvGenresUrl(apiKey: string): string {
    return `${TMDB_BASE_URL}/genre/tv/list?api_key=${apiKey}&language=en-US`;
}

// ---------- VIDEOS (trailers etc.) ----------

export function getMediaVideosUrl(
    mediaType: MediaType,
    id: number,
    apiKey: string
): string {
    return `${TMDB_BASE_URL}/${mediaType}/${id}/videos?api_key=${apiKey}&language=en-US`;
}

// ---------- TRENDING MOVIES (for HeroSection) ----------

export async function getTrendingMovies(): Promise<TmdbMovieDetails[]> {
    const apiKey = process.env.NEXT_PUBLIC_TMDB_API_KEY;

    if (!apiKey) {
        console.error("Missing NEXT_PUBLIC_TMDB_API_KEY");
        return [];
    }

// basic trending
    const res = await fetch(
        `${TMDB_BASE_URL}/trending/movie/week?api_key=${apiKey}`,
        { next: { revalidate: 60 } } // ISR
    );

    if (!res.ok) return [];

    const data: TmdbPagedResponse<TmdbMovie> = await res.json();
    const movies = (data.results ?? []).slice(0, 3);

    // details of each movie (to include genres, runtime, etc.)
    const detailedMovies = await Promise.all(
        movies.map(async (movie): Promise<TmdbMovieDetails> => {
            const detailRes = await fetch(
                `${TMDB_BASE_URL}/movie/${movie.id}?api_key=${apiKey}`
            );

            if (detailRes.ok) {
                const detailData: TmdbMovieDetails = await detailRes.json();
                return detailData;
            }

            // fallback if detailed query failed
            return movie as TmdbMovieDetails;
        })
    );

    return detailedMovies;
}


export async function getTrendingMoviesList(): Promise<TmdbMovie[]> {
    const apiKey = process.env.NEXT_PUBLIC_TMDB_API_KEY;

    if (!apiKey) {
        console.error("Missing NEXT_PUBLIC_TMDB_API_KEY");
        return [];
    }

    const res = await fetch(
        `${TMDB_BASE_URL}/trending/movie/week?api_key=${apiKey}`,
        { next: { revalidate: 60 } }
    );

    if (!res.ok) return [];

    const data: TmdbPagedResponse<TmdbMovie> = await res.json();

// how was yours: we take 5 movies, starting with index 3
    return (data.results ?? []).slice(3, 8);
}