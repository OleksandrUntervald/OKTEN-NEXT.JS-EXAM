"use client";

import { useEffect, useState, ChangeEvent } from "react";
import { TmdbGenre, TmdbLanguage } from "@/modules/tmdb.types";

interface FilterSectionProps {
    genres: TmdbGenre[];
    languages: TmdbLanguage[];
    placeholder: string;
}

interface FiltersState {
    genre: string;
    year: string;
    rating: string;
    language: string;
    sortBy: string;
    query: string;
}

export default function FilterSection({
                                          genres = [],
                                          languages = [],
                                          placeholder,
                                      }: FilterSectionProps) {
    const [filters, setFilters] = useState<FiltersState>({
        genre: "",
        year: "",
        rating: "",
        language: "",
        sortBy: "",
        query: "",
    });

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        setFilters({
            genre: params.get("genre") || "",
            year: params.get("year") || "",
            rating: params.get("rating") || "",
            language: params.get("language") || "",
            sortBy: params.get("sortBy") || "",
            query: params.get("query") || "",
        });
    }, []);

    const handleChange = (e: ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
        const { name, value } = e.target;
        setFilters((prev) => ({ ...prev, [name]: value }));
    };

    const handleSearch = () => {
        const params = new URLSearchParams();
        Object.entries(filters).forEach(([key, value]) => {
            if (value) params.set(key, value);
        });
        params.set("page", "1");
        window.history.pushState({}, "", `?${params.toString()}`);
    };

    const filterOptions = {
        years: ["2025", "2024", "2020-now", "2010-2019", "2000-2009", "1990-1999"],
        ratings: ["9", "8", "7", "6", "5", "4", "3", "2", "1"],
        sortBy: [
            { label: "Most Popular", value: "popularity.desc" },
            { label: "Newest", value: "release_date.desc" },
            { label: "Oldest", value: "release_date.asc" },
            { label: "Top Rated", value: "vote_average.desc" },
        ],
    };

    function Dropdown({
                          label,
                          name,
                          value,
                          onChange,
                          options,
                      }: {
        label: string;
        name: keyof FiltersState;
        value: string;
        onChange: (e: ChangeEvent<HTMLSelectElement>) => void;
        options: { label: string; value: string | number }[];
    }) {
        return (
            <div>
                <label className="block mb-2 ml-1 text-sm text-gray-300">{label}</label>
                <select
                    name={name}
                    value={value}
                    onChange={onChange}
                    className="bg-[#252525] rounded-md px-3 py-2 text-white w-full text-sm border border-[#333]"
                >
                    <option value="">All</option>
                    {options.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                            {opt.label}
                        </option>
                    ))}
                </select>
            </div>
        );
    }

    return (
        <section className="bg-gradient-to-b from-black to-[#050505] text-white py-6 mt-20 border-b border-white/5">
            <div className="px-4 md:px-10 xl:px-36 space-y-4">
                <div>
                    <label className="block mb-2 ml-1 text-sm font-semibold text-gray-200">
                        Search
                    </label>
                    <input
                        type="text"
                        name="query"
                        placeholder={placeholder}
                        autoComplete="off"
                        value={filters.query}
                        onChange={handleChange}
                        className="w-full px-4 py-2 bg-[#252525] text-sm text-white placeholder-gray-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-400 border border-[#333]"
                    />
                </div>

                <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
                    <Dropdown
                        label="Genre"
                        name="genre"
                        value={filters.genre}
                        onChange={handleChange}
                        options={genres.map((g) => ({
                            label: g.name,
                            value: g.id,
                        }))}
                    />

                    <Dropdown
                        label="Year"
                        name="year"
                        value={filters.year}
                        onChange={handleChange}
                        options={filterOptions.years.map((y) => ({ label: y, value: y }))}
                    />

                    <Dropdown
                        label="Rating"
                        name="rating"
                        value={filters.rating}
                        onChange={handleChange}
                        options={filterOptions.ratings.map((r) => ({
                            label: `${r}+`,
                            value: r,
                        }))}
                    />

                    <Dropdown
                        label="Language"
                        name="language"
                        value={filters.language}
                        onChange={handleChange}
                        options={languages.map((l) => ({
                            label: l.english_name,
                            value: l.iso_639_1,
                        }))}
                    />

                    <Dropdown
                        label="Sort by"
                        name="sortBy"
                        value={filters.sortBy}
                        onChange={handleChange}
                        options={filterOptions.sortBy}
                    />

                    <div className="flex items-end">
                        <button
                            onClick={handleSearch}
                            className="bg-yellow-400 text-black font-semibold w-full px-5 py-2 rounded-md hover:bg-yellow-500 transition text-sm"
                        >
                            Apply
                        </button>
                    </div>
                </div>
            </div>
        </section>
    );
}
