# CineVerse — Movie App (React + Tailwind CSS)

A responsive movie discovery web application built with **React**, **Vite**, **React Router**, and **Tailwind CSS**, styled exclusively with the **Poppins** font.

## Features Implemented

### Core Requirements
- **Home Page**: Dedicated **Trending Now**, **Popular Movies**, and **Top Rated** horizontal carousels plus a rotating **Featured Spotlight** hero banner.
- **Search**: Live debounced search across titles, genres, directors, cast, and overviews with URL query sync (`/search?q=...`).
- **Movie Detail Page with Trailer**: Overview, tagline, rating, votes, runtime, release year, language, director, cast, Watchlist toggle, and embedded **YouTube official trailer player** (plus direct link to YouTube).
- **Persistent Watchlist**: Add/remove movies from any card or detail page. Stored in `localStorage` (`cineverse_watchlist`) so saved movies remain after refresh.
- **Mobile & Desktop Responsive**: Works cleanly from small phones to wide desktop screens with a responsive navigation drawer and adaptive grids.
- **Poppins Font Only**: Configured globally via Google Fonts and Tailwind `fontFamily`.

### Extra Features Added
1. **Genre Filter**: Filter Trending, Popular, Top Rated, Explore All, and Search results by genre pills.
2. **Dark / Light Mode Toggle**: Switch between dark cinema mode and light mode, persisted in `localStorage` (`cineverse_theme`).
3. **Sort by Rating / Release Year / Popularity** (plus alphabetical sort in Search and Watchlist).
4. **Load More Pagination** in the **Explore All Movies** grid.
5. **Similar Movies** recommendations on every Movie Detail page based on shared genres.

## Data Source (Dual Mode)
- **Default (No API key needed)**: Runs immediately out-of-the-box with a built-in curated catalog of 12 acclaimed movies, bespoke local minimalist SVG poster art (`public/posters/`), and embedded official YouTube trailers.
- **Live TMDB API Mode (Optional)**: Copy `.env.example` to `.env` and add your free TMDB v3 key:
  ```env
  VITE_TMDB_API_KEY=your_tmdb_api_key_here
  ```
  Restart the dev server to fetch live TMDB data automatically.

## Run Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Project Structure

```
src/
├── components/
│   ├── Footer.jsx          # Minimal footer showing active data mode
│   ├── HeroBanner.jsx      # Rotating spotlight hero with trailer trigger
│   ├── MovieCard.jsx       # Poster card with rating badge & quick bookmark
│   ├── MovieRow.jsx        # Scrollable carousel row with arrow controls
│   ├── Navbar.jsx          # Responsive header, search, watchlist count, theme toggle
│   └── TrailerModal.jsx    # Accessible modal for hero trailer playback
├── context/
│   ├── ThemeContext.jsx    # Dark/light theme state + localStorage sync
│   └── WatchlistContext.jsx# Watchlist CRUD state + localStorage sync
├── data/
│   └── mockMovies.js       # Curated 12-movie fallback catalog & genres
├── pages/
│   ├── HomePage.jsx        # Hero, genre filters, sort, Trending/Popular/Top Rated, Load More
│   ├── MovieDetailPage.jsx # Full metadata, embedded trailer, Similar Movies
│   ├── SearchPage.jsx      # Debounced search, URL sync, genre filter, sort
│   └── WatchlistPage.jsx   # Saved movies grid, sorting, clear all, empty state
├── services/
│   └── tmdb.js             # Dual-mode service (live TMDB API or built-in catalog)
├── App.jsx                 # Route definitions & shell layout
├── index.css               # Tailwind layers & Poppins-only font enforcement
└── main.jsx                # Router & Context providers entry point
```

## Deploying Live Demo (Vercel / Netlify)
1. Push this project to a GitHub repository.
2. Import the repository into **Vercel** or **Netlify**.
3. Build command: `npm run build`, Output directory: `dist`.
4. (Optional) Add `VITE_TMDB_API_KEY` in Environment Variables for live TMDB data.
5. `vercel.json` is already included to support client-side routing on page refresh.
