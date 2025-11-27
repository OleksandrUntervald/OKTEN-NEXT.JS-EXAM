"use client";

import { AnimatePresence, motion } from "framer-motion";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Menu, Search, X } from "lucide-react";
import { useState } from "react";
import Image from "next/image";

// Тип для елементів навігації
interface NavLink {
    name: string;
    href: string;
}

// Тип результату пошуку TMDB /search/multi
interface SearchSuggestion {
    id: number;
    media_type: "movie" | "tv" | "person" | string;
    poster_path: string | null;
    title?: string;
    name?: string;
    release_date?: string;
    first_air_date?: string;
}

export default function Header() {
    const pathname = usePathname(); // for highlight active navigate link

    const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false); // state for control mobile menu
    const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false); // state to control the search visibility
    const [searchTerm, setSearchTerm] = useState<string>(""); // state to store the search input value
    const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]); // state to store the search suggestion result
    const [isLoading, setIsLoading] = useState<boolean>(false); // state to track loading status

    // navigation links
    const navLinks: NavLink[] = [
        { name: "Home", href: "/" },
        { name: "Movies", href: "/movies" },
        { name: "TV Series", href: "/tv-series" },
    ];

    // fetch search suggestion from TMDB based on input value
    const fetchSuggestion = async (query: string): Promise<void> => {
        // clear suggestions if query is empty or spaces
        if (!query.trim()) {
            setSuggestions([]);
            return;
        }

        setIsLoading(true);

        try {
            const apiKey = process.env.NEXT_PUBLIC_TMDB_API_KEY;
            if (!apiKey) {
                console.error("TMDB API key is missing");
                setSuggestions([]);
                return;
            }

            const url = `https://api.themoviedb.org/3/search/multi?api_key=${apiKey}&query=${encodeURIComponent(
                query
            )}`;

            const res = await fetch(url, { cache: "no-store" });

            if (res.ok) {
                const data = await res.json();

                const filteredResults: SearchSuggestion[] =
                    data.results
                        ?.filter(
                            (item: SearchSuggestion) =>
                                item.media_type === "movie" || item.media_type === "tv"
                        )
                        .slice(0, 5) || [];

                setSuggestions(filteredResults);
            } else {
                setSuggestions([]);
            }
        } catch (error) {
            console.error(error);
            setSuggestions([]);
        } finally {
            setIsLoading(false);
        }
    };

    // handle search button click behavior
    const handleSearchClick = () => {
        if (isSearchOpen && suggestions.length > 0) {
            // close search and reset
            setIsSearchOpen(false);
            setSearchTerm("");
            setSuggestions([]);
        } else if (searchTerm.trim()) {
            // open search and fetch suggestions
            setIsSearchOpen(true);
            void fetchSuggestion(searchTerm);
        }
    };

    // auxiliary URL to go to details
    const buildDetailsHref = (item: SearchSuggestion): string => {
        const mediaType =
            item.media_type === "movie" || item.media_type === "tv"
                ? item.media_type
                : "movie";
        return `/details?id=${item.id}&media_type=${mediaType}`;
    };

    return (
        <motion.header
            className="bg-transparent text-white w-full py-2 z-50 px-4 md:px-10 xl:px-36 absolute top-0 left-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
        >
            {/* desktop design section */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                {/* logo section */}
                <div className="flex items-center justify-between w-full md:w-auto">
                    <Link href="/" className="flex flex-col items-center">
            <span className="text-2xl md:text-xl lg:text-3xl font-bold text-yellow-400">
              Rise of Coding
            </span>
                        <span className="text-xs lg:text-base text-white">
              Movies and TV Series
            </span>
                    </Link>

                    {/* mobile menu toggle button */}
                    <motion.button
                        className="md:hidden text-white hover:text-white/80 cursor-pointer"
                        onClick={() => setIsMenuOpen((prev) => !prev)}
                        whileTap={{ scale: 0.9 }}
                    >
                        {isMenuOpen ? (
                            <X className="w-6 h-6 text-red-950" />
                        ) : (
                            <Menu className="w-6 h-6" />
                        )}
                    </motion.button>
                </div>

                {/* search bar (desktop) */}
                <motion.div className="relative w-full md:w-1/3 md:mx-8 hidden md:block">
                    <input
                        type="text"
                        placeholder="Quick Search..."
                        className="w-full px-4 py-1.5 lg:py-3 bg-white text-sm text-gray-500 placeholder-gray-500 rounded-xl border border-gray-500 focus:outline-none focus:border-white pr-10"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <button
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 cursor-pointer"
                        onClick={handleSearchClick}
                    >
                        {isLoading ? (
                            <div className="w-5 h-5 border-2 border-yellow-400 border-t-transparent rounded-full animate-spin" />
                        ) : isSearchOpen && suggestions.length > 0 ? (
                            <X className="w-5 h-5 text-gray-500" />
                        ) : (
                            <Search className="w-5 h-5 text-gray-500" />
                        )}
                    </button>

                    <AnimatePresence>
                        {isSearchOpen && (
                            <motion.div
                                className="absolute top-full mt-1 w-full bg-[#18181b] border border-gray-500 rounded-lg shadow-lg z-50"
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.2 }}
                            >
                                {suggestions.length > 0 ? (
                                    suggestions.map((item) => (
                                        <Link
                                            key={item.id}
                                            href={buildDetailsHref(item)}
                                            onClick={() => {
                                                setIsSearchOpen(false);
                                                setSearchTerm("");
                                                setSuggestions([]);
                                            }}
                                        >
                                            <div className="flex items-center gap-2 hover:bg-[#252525] rounded-lg cursor-pointer p-2">
                                                <Image
                                                    src={
                                                        item.poster_path
                                                            ? `https://image.tmdb.org/t/p/w500${item.poster_path}`
                                                            : "/default_poster.jpg"
                                                    }
                                                    alt={item.name || item.title || "Poster"}
                                                    width={32}
                                                    height={48}
                                                    className="w-8 aspect-[2/3] object-cover rounded"
                                                />
                                                <div className="flex-1">
                                                    <h3 className="text-sm text-white line-clamp-2 h-10">
                                                        {item.title || item.name || "Unnamed"}
                                                    </h3>
                                                    <p className="text-xs text-gray-400">
                                                        {(item.release_date || item.first_air_date)?.split(
                                                            "-"
                                                        )[0] || "N/A"}
                                                    </p>
                                                </div>
                                            </div>
                                        </Link>
                                    ))
                                ) : (
                                    <div className="p-2 text-sm text-gray-400 text-center">
                                        No Results Found
                                    </div>
                                )}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>

                {/* navigation links (desktop) */}
                <nav className="hidden md:flex md:items-center md:space-x-6">
                    {navLinks.map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            className={`text-xs sm:text-base font-medium relative text-white ${
                                pathname === link.href
                                    ? "text-white"
                                    : "hover:text-white/80"
                            }`}
                        >
                            {link.name}
                            {pathname === link.href && (
                                <motion.span
                                    className="absolute left-0 right-0 bottom-0 h-0.5 bg-yellow-400"
                                    layoutId="underline"
                                    transition={{ duration: 0.3 }}
                                />
                            )}
                        </Link>
                    ))}
                </nav>
            </div>

            {/* mobile menu */}
            <motion.div
                className={`md:hidden backdrop-blur-xl bg-[rgba(24,24,27,0.6)] z-50 absolute left-0 w-full px-4 py-4 ${
                    isMenuOpen ? "block" : "hidden"
                }`}
                initial={{ y: -20, opacity: 0 }}
                animate={isMenuOpen ? { y: 0, opacity: 1 } : { y: -20, opacity: 0 }}
                transition={{ duration: 0.3 }}
            >
                {/* mobile search bar */}
                <motion.div className="relative w-full mb-4">
                    <input
                        type="text"
                        placeholder="Quick Search..."
                        className="w-full px-4 bg-white text-gray-500 placeholder-gray-500 rounded-xl border border-gray-500 focus:outline-none focus:border-white pr-10"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <button
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 cursor-pointer"
                        onClick={handleSearchClick}
                    >
                        {isLoading ? (
                            <div className="w-5 h-5 border-2 border-yellow-400 border-t-transparent rounded-full animate-spin" />
                        ) : isSearchOpen && suggestions.length > 0 ? (
                            <X className="w-5 h-5 text-red-950" />
                        ) : (
                            <Search className="w-5 h-5 text-gray-500" />
                        )}
                    </button>

                    <AnimatePresence>
                        {isSearchOpen && (
                            <motion.div
                                className="absolute top-full mt-1 w-full bg-[#18181b] border border-gray-500 rounded-lg shadow-lg z-50"
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.2 }}
                            >
                                {suggestions.length > 0 ? (
                                    suggestions.map((item) => (
                                        <Link
                                            key={item.id}
                                            href={buildDetailsHref(item)}
                                            onClick={() => {
                                                setIsSearchOpen(false);
                                                setSearchTerm("");
                                                setSuggestions([]);
                                                setIsMenuOpen(false);
                                            }}
                                        >
                                            <div className="flex items-center gap-2 hover:bg-[#252525] rounded-lg cursor-pointer p-2">
                                                <Image
                                                    src={
                                                        item.poster_path
                                                            ? `https://image.tmdb.org/t/p/w500${item.poster_path}`
                                                            : "/default_poster.jpg"
                                                    }
                                                    alt={item.name || item.title || "Poster"}
                                                    width={32}
                                                    height={48}
                                                    className="w-8 aspect-[2/3] object-cover rounded"
                                                />
                                                <div className="flex-1">
                                                    <h3 className="text-sm text-white line-clamp-2 h-10">
                                                        {item.title || item.name || "Unnamed"}
                                                    </h3>
                                                    <p className="text-xs text-gray-400">
                                                        {(item.release_date || item.first_air_date)?.split(
                                                            "-"
                                                        )[0] || "N/A"}
                                                    </p>
                                                </div>
                                            </div>
                                        </Link>
                                    ))
                                ) : (
                                    <div className="p-2 text-sm text-gray-400 text-center">
                                        No Results Found
                                    </div>
                                )}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>

                {/* mobile navigation links */}
                <nav className="flex flex-col items-center gap-2">
                    {navLinks.map((link) => (
                        <Link
                            key={link.name}
                            href={link.href}
                            className="block text-white text-base font-medium hover:text-white/80"
                            onClick={() => setIsMenuOpen(false)}
                        >
                            {link.name}
                        </Link>
                    ))}
                </nav>
            </motion.div>
        </motion.header>
    );
}
