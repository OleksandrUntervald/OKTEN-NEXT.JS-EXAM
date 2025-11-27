// app/tv-series/page.tsx
import { Suspense } from "react";
import SeriesClient from "./SeriesClient";

export default function SeriesPage() {
    return (
        <Suspense
            fallback={
                <div className="text-white text-center mt-20 text-xl">
                    Loading…
                </div>
            }
        >
            <SeriesClient />
        </Suspense>
    );
}
