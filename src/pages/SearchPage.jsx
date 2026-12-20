import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Film, Search, X } from 'lucide-react';
import { getAllCatalogMovies, getAllGenres, searchMovies } from '../services/tmdb';
import MovieCard from '../components/MovieCard';

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';

  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedGenre, setSelectedGenre] = useState('all');
  const [sortBy, setSortBy] = useState('relevance');

  const genres = useMemo(() => getAllGenres(), []);

  useEffect(() => {
    setQuery(searchParams.get('q') || '');
  }, [searchParams]);

  useEffect(() => {
    let isMounted = true;
    const trimmed = query.trim();

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        if (trimmed) {
          const data = await searchMovies(trimmed, 1);
          if (isMounted) setResults(data.results);
        } else {
          const catalog = await getAllCatalogMovies();
          if (isMounted) setResults(catalog);
        }
      } catch {
        if (isMounted) setResults([]);
      } finally {
        if (isMounted) setLoading(false);
      }
    }, 220);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [query]);

  const handleInputChange = (e) => {
    const value = e.target.value;
    setQuery(value);
    if (value.trim()) {
      setSearchParams({ q: value }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  const clearSearch = () => {
    setQuery('');
    setSelectedGenre('all');
    setSearchParams({}, { replace: true });
  };

  const filteredResults = useMemo(() => {
    const list =
      selectedGenre === 'all'
        ? [...results]
        : results.filter((movie) => (movie.genre_ids || []).includes(Number(selectedGenre)));

    if (sortBy === 'rating') {
      list.sort((a, b) => (b.vote_average || 0) - (a.vote_average || 0));
    } else if (sortBy === 'newest') {
      list.sort((a, b) => (b.release_date || '').localeCompare(a.release_date || ''));
    } else if (sortBy === 'title') {
      list.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
    }

    return list;
  }, [results, selectedGenre, sortBy]);

  return (
    <div className="space-y-8">
      {/* Header & Search Input */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-cinema-surface sm:p-8">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          Search Movies
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Discover films by title, genre, director, cast, or story keyword.
        </p>

        <div className="relative mt-5">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={handleInputChange}
            placeholder="Try “Dune”, “Nolan”, “Sci-Fi”, or “Interstellar”..."
            autoFocus
            aria-label="Search movies"
            className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 pl-12 pr-12 text-sm text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 dark:border-white/10 dark:bg-white/5 dark:text-white dark:focus:bg-white/10 sm:text-base transition-all"
          />
          {query && (
            <button
              type="button"
              onClick={clearSearch}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-slate-200 text-slate-600 hover:bg-amber-500 hover:text-slate-950 dark:bg-white/10 dark:text-slate-300 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Filters Row */}
        <div className="mt-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="hide-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setSelectedGenre('all')}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                selectedGenre === 'all'
                  ? 'bg-amber-500 text-slate-950'
                  : 'border border-slate-200 bg-slate-50 text-slate-600 hover:border-amber-500/50 dark:border-white/10 dark:bg-white/5 dark:text-slate-300'
              }`}
            >
              All Genres
            </button>
            {genres.map((genre) => (
              <button
                key={genre.id}
                type="button"
                onClick={() => setSelectedGenre(String(genre.id))}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                  selectedGenre === String(genre.id)
                    ? 'bg-amber-500 font-semibold text-slate-950'
                    : 'border border-slate-200 bg-slate-50 text-slate-600 hover:border-amber-500/50 dark:border-white/10 dark:bg-white/5 dark:text-slate-300'
                }`}
              >
                {genre.name}
              </button>
            ))}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <label
              htmlFor="search-sort"
              className="text-xs font-medium text-slate-500 dark:text-slate-400"
            >
              Sort:
            </label>
            <select
              id="search-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-amber-500 focus:outline-none dark:border-white/10 dark:bg-white/5 dark:text-white"
            >
              <option value="relevance" className="dark:bg-slate-900">
                Relevance
              </option>
              <option value="rating" className="dark:bg-slate-900">
                Highest Rated
              </option>
              <option value="newest" className="dark:bg-slate-900">
                Newest First
              </option>
              <option value="title" className="dark:bg-slate-900">
                Title (A–Z)
              </option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-sm text-slate-500 dark:text-slate-400">
        <span>
          {loading
            ? 'Searching...'
            : `${filteredResults.length} ${
                filteredResults.length === 1 ? 'movie' : 'movies'
              }${query.trim() ? ` found for “${query.trim()}”` : ' available'}`}
        </span>
      </div>

      {/* Results Grid */}
      {loading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:gap-5">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="aspect-[2/3] animate-pulse rounded-2xl bg-slate-200 dark:bg-white/5"
            />
          ))}
        </div>
      ) : filteredResults.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white/60 px-6 py-16 text-center dark:border-white/15 dark:bg-white/5">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500">
            <Film className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">
            No matching movies found
          </h2>
          <p className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">
            Try a different title, clear the genre filter, or browse the full catalog.
          </p>
          <button
            type="button"
            onClick={clearSearch}
            className="mt-5 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-400 transition-colors"
          >
            Show All Movies
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:gap-5">
          {filteredResults.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      )}
    </div>
  );
}
