// components/HeroSection.tsx (або app/.../HeroSection.tsx)

import { HeroSlider } from "@/components/HeroSlider";
import { getTrendingMovies } from "@/services/api.service";

export default async function HeroSection() {
    const movies = await getTrendingMovies();

    return <HeroSlider movies={movies} />;
}
