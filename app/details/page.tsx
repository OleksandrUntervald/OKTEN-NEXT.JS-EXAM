// app/details/page.tsx
import { Suspense } from "react";
import DetailsClient from "./DetailsClient";

export default function DetailsPage() {
    return (
        <Suspense
            fallback={
                <div className="text-white text-center mt-20 text-xl">
                    Loading…
                </div>
            }
        >
            <DetailsClient />
        </Suspense>
    );
}
