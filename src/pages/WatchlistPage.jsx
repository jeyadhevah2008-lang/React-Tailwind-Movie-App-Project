import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Compass, Trash2 } from 'lucide-react';
import { useWatchlist } from '../context/WatchlistContext';
import MovieCard from '../components/MovieCard';

export default function WatchlistPage() {
  const { watchlist, clearWatchlist } = useWatchlist();
  const [sortBy, setSortBy] = useState('recent');

  const sortedWatchlist = useMemo(() => {
    const list = [...watchlist];
    if (sortBy === 'rating') {
      list.sort((a, b) => (b.vote_average || 0) - (a.vote_average || 0));
    } else if (sortBy === 'title') {
      list.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
    } else if (sortBy === 'newest') {
      list.sort((a, b) => (b.release_date || '').localeCompare(a.release_date || ''));
    }
    return list;
  }, [watchlist, sortBy]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-cinema-surface sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500">
            <Bookmark className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              My Watchlist
            </h1>
            <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
              {watchlist.length === 0
                ? 'Saved movies stay right here even after refreshing the page.'
                : `${watchlist.length} ${watchlist.length === 1 ? 'movie' : 'movies'} saved locally in your browser`}
            </p>
          </div>
        </div>

        {watchlist.length > 0 && (
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort watchlist"
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 focus:border-amber-500 focus:outline-none dark:border-white/10 dark:bg-white/5 dark:text-white sm:text-sm"
            >
              <option value="recent" className="dark:bg-slate-900">
                Recently Added
              </option>
              <option value="rating" className="dark:bg-slate-900">
                Highest Rated
              </option>
              <option value="newest" className="dark:bg-slate-900">
                Newest Release
              </option>
              <option value="title" className="dark:bg-slate-900">
                Title (A–Z)
              </option>
            </select>

            <button
              type="button"
              onClick={clearWatchlist}
              className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-500 hover:text-white dark:text-red-400 dark:hover:text-white sm:text-sm transition-colors"
            >
              <Trash2 className="h-4 w-4" />
              Clear All
            </button>
          </div>
        )}
      </div>

      {/* Empty State or Grid */}
      {watchlist.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white/60 px-6 py-20 text-center dark:border-white/15 dark:bg-white/5">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-200 text-slate-500 dark:bg-white/10 dark:text-slate-300">
            <Bookmark className="h-8 w-8" />
          </div>
          <h2 className="mt-5 text-xl font-bold text-slate-900 dark:text-white">
            Your watchlist is empty
          </h2>
          <p className="mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">
            Tap the bookmark icon on any movie card to save it here for later. Your list is stored
            in localStorage so it stays after refresh.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-glow hover:bg-amber-400 transition-colors"
            >
              <Compass className="h-4 w-4" />
              Explore Movies
            </Link>
            <Link
              to="/search"
              className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:border-amber-500 hover:text-amber-500 dark:border-white/15 dark:bg-cinema-surface dark:text-white transition-colors"
            >
              Search Catalog
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:gap-5">
          {sortedWatchlist.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      )}
    </div>
  );
}
