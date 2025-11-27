🎬 Rise of Coding — Movie & TV Explorer

A modern, high-performance web application built with Next.js, TypeScript, and Tailwind CSS that allows users to explore movies and TV series using data from The Movie Database (TMDb) API.

The application provides an elegant UI, smooth animations, detailed media pages, search functionality, advanced filtering, server-side rendering, and optimized API handling through a clean service-based architecture.

🚀 Features
🔥 Trending & Top-Rated Content

Weekly trending movies and TV shows

Top-rated selections

Dedicated hero section with high-quality backdrops and animated slider

🎥 Detailed Media Pages

Each movie or TV show includes:

Title, genres, rating, runtime/seasons

Description & backdrop

Cast list (with images)

Production details

Embedded YouTube trailer

Clean UI with modal player

🔎 Search & Advanced Filters

Powerful filter system with:

Genre

Year range

Rating

Language

Sort options

Full-text search (via TMDb search endpoint)

⚙️ Strong Architecture & API Layer

Modular services/api.service.ts

URL builders for movies, series, details, languages, genres, and videos

Server-side fetching for SEO-critical sections

SWR caching for client components

🎨 Modern & Responsive UI

Tailwind CSS styling

Smooth animations (Framer Motion)

Mobile-first adaptive layout

Dark theme optimized for media browsing

🧩 Reusable Components

Card for movies/series

HeroSlider

MediaDisplay

TrailerModal

FilterSection

Pagination

🛠️ Tech Stack

Frontend:

Next.js 14 (App Router)

TypeScript

Tailwind CSS

SWR for data fetching

Framer Motion

TMDb API

Architecture:

Clean service layer (services/api.service.ts)

Typed API models (tmdb.types.ts)

Server Components + Client Components

Revalidation & caching strategies

📦 Environment Variables

Create a .env.local file:

NEXT_PUBLIC_TMDB_API_KEY=your_tmdb_api_key_here


You can get the key from:
👉 https://www.themoviedb.org/settings/api

▶️ Running the App
npm install
npm run dev