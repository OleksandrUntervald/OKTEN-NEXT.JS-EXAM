// app/movies/page.tsx
import { Suspense } from "react";
import MoviesClient from "./MoviesClient";

export default function MoviesPage() {
    return (
        <Suspense
            fallback={
                <div className="text-white text-center mt-20 text-xl">
                    Loading…
                </div>
            }
        >
            <MoviesClient />
        </Suspense>
    );
}
