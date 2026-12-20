import { Film } from 'lucide-react';
import { Link } from 'react-router-dom';
import { isLiveApiConfigured } from '../services/tmdb';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white/70 dark:border-white/10 dark:bg-cinema-surface/60 transition-colors duration-300">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-center sm:flex-row sm:px-6 sm:text-left lg:px-8">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500 text-slate-950">
            <Film className="h-4 w-4 stroke-[2.2]" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900 dark:text-white">
              Cine<span className="text-amber-500">Verse</span>
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isLiveApiConfigured
                ? 'Connected to Live TMDB API'
                : 'Built-in Curated Catalog · Add VITE_TMDB_API_KEY for live TMDB data'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-5 text-xs font-medium text-slate-500 dark:text-slate-400">
          <Link to="/" className="hover:text-amber-500 transition-colors">
            Home
          </Link>
          <Link to="/search" className="hover:text-amber-500 transition-colors">
            Search
          </Link>
          <Link to="/watchlist" className="hover:text-amber-500 transition-colors">
            Watchlist
          </Link>
          <span className="hidden sm:inline text-slate-300 dark:text-white/15">|</span>
          <span>React + Tailwind CSS · Poppins</span>
        </div>
      </div>
    </footer>
  );
}
