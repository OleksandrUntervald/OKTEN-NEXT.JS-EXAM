// modules/tmdb.types.ts

export type MediaType = "movie" | "tv";

export interface TmdbGenre {
    id: number;
    name: string;
}

export interface TmdbProductionCountry {
    iso_3166_1: string;
    name: string;
}

export interface TmdbLanguage {
    iso_639_1: string;
    english_name: string;
    name: string;
}

export interface TmdbVideo {
    id: string;
    key: string;
    name: string;
    site: string; // "YouTube" і т.д.
    type: string; // "Trailer" і т.д.
}

export interface TmdbVideosResponse {
    id: number;
    results: TmdbVideo[];
}

export interface TmdbCastMember {
    id: number;
    name: string;
    character?: string;
    profile_path: string | null;
}

export interface TmdbCrewMember {
    id: number;
    name: string;
    job?: string;
}

export interface TmdbCredits {
    cast: TmdbCastMember[];
    crew: TmdbCrewMember[];
}

interface TmdbMediaBase {
    id: number;
    overview: string;
    vote_average: number;
    backdrop_path: string | null;
    poster_path: string | null;
    popularity?: number;
    original_language?: string;

    // у списках:
    genre_ids?: number[];

    // у деталях:
    genres?: TmdbGenre[];

    media_type?: MediaType;

    title?: string; // for movie
    name?: string;  // for tv
}


export interface TmdbMovie extends TmdbMediaBase {
    media_type?: "movie";
    title: string;
    release_date?: string;
    runtime?: number;
    production_countries?: TmdbProductionCountry[];
}

export interface TmdbTv extends TmdbMediaBase {
    media_type?: "tv";
    name: string;
    first_air_date?: string;
    number_of_seasons?: number;
    created_by?: { id: number; name: string }[];
    production_countries?: TmdbProductionCountry[];
}

// детальні відповіді
export interface TmdbMovieDetails extends TmdbMovie {
    videos?: TmdbVideosResponse;
    credits?: TmdbCredits;
}

export interface TmdbTvDetails extends TmdbTv {
    videos?: TmdbVideosResponse;
    credits?: TmdbCredits;
}

export type TmdbMediaDetails = TmdbMovieDetails | TmdbTvDetails;

// paginated responses (universal type)
export interface TmdbPagedResponse<T> {
    page: number;
    results: T[];
    total_pages: number;
    total_results: number;
}


// sometimes it's more convenient to have a "TvShow" name
export type TmdbTvShow = TmdbTv;

// top rated / trending movies
export type TmdbTopRatedMoviesResponse = TmdbPagedResponse<TmdbMovie>;
export type TmdbTrendingMoviesResponse = TmdbPagedResponse<TmdbMovie>;

// top rated / trending tv
export type TmdbTopRatedTvResponse = TmdbPagedResponse<TmdbTv>;
export type TmdbTrendingTvResponse = TmdbPagedResponse<TmdbTv>;
