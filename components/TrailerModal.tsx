"use client";

import { useEffect } from "react";

interface TrailerModalProps {
    isOpen: boolean;
    onClose: () => void;
    trailerUrl: string | null;
    title: string;
}

export default function TrailerModal({
                                         isOpen,
                                         onClose,
                                         trailerUrl,
                                         title,
                                     }: TrailerModalProps) {
    useEffect(() => {
        const handleEsc = (event: KeyboardEvent) => {
            if (event.key === "Escape") onClose();
        };

        if (isOpen) {
            document.addEventListener("keydown", handleEsc);
        }

        return () => document.removeEventListener("keydown", handleEsc);
    }, [isOpen, onClose]);

    if (!isOpen || !trailerUrl) return null;

    return (
        <div
            className="fixed inset-0 bg-black/70 flex items-center justify-center z-50"
            onClick={onClose}
            role="dialog"
            aria-label={title}
        >
            <div
                className="bg-[#18181b] p-4 rounded-2xl max-w-3xl w-[90%] shadow-2xl shadow-black/60"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="relative w-full" style={{ paddingTop: "56.25%" }}>
                    <iframe
                        src={trailerUrl}
                        title={title}
                        allow="autoplay; encrypted-media"
                        allowFullScreen
                        className="absolute top-0 left-0 w-full h-full rounded-xl"
                    />
                </div>
            </div>
        </div>
    );
}
