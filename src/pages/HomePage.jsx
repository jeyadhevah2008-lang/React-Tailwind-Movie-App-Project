import { useEffect, useMemo, useState } from 'react';
import { Award, Flame, Layers, Sparkles, SlidersHorizontal, TrendingUp } from 'lucide-react';
import {
  getAllCatalogMovies,
  getAllGenres,
  getMoviesByCategory,
  isLiveApiConfigured,
} from '../services/tmdb';
import HeroBanner from '../components/HeroBanner';
import MovieRow from '../components/MovieRow';
import MovieCard from '../components/MovieCard';
import TrailerModal from '../components/TrailerModal';

const INITIAL_VISIBLE = 8;

export default function HomePage() {
  const [trending, setTrending] = useState([]);
  const [popular, setPopular] = useState([]);
  const [topRated, setTopRated] = useState([]);
  const [allMovies, setAllMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Extra feature state: Genre filter + Sort + Load More
  const [selectedGenre, setSelectedGenre] = useState('all');
  const [sortBy, setSortBy] = useState('popularity');
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE);
  const [trailerMovie, setTrailerMovie] = useState(null);

  const genres = useMemo(() => getAllGenres(), []);

  useEffect(() => {
    let isMounted = true;

    async function loadHomeData() {
      setLoading(true);
      setError('');
      try {
        const [trendingRes, popularRes, topRatedRes, catalog] = await Promise.all([
          getMoviesByCategory('trending', 1),
          getMoviesByCategory('popular', 1),
          getMoviesByCategory('top_rated', 1),
          getAllCatalogMovies(),
        ]);

        if (!isMounted) return;
        setTrending(trendingRes.results);
        setPopular(popularRes.results);
        setTopRated(topRatedRes.results);
        setAllMovies(catalog);
      } catch (err) {
        if (!isMounted) return;
        setError(err.message || 'Could not load movies right now.');
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadHomeData();
    return () => {
      isMounted = false;
    };
  }, []);

  const applyFilterAndSort = (list) => {
    const filtered =
      selectedGenre === 'all'
        ? [...list]
        : list.filter((movie) => (movie.genre_ids || []).includes(Number(selectedGenre)));

    filtered.sort((a, b) => {
      if (sortBy === 'rating') return (b.vote_average || 0) - (a.vote_average || 0);
      if (sortBy === 'newest') {
        return (b.release_date || '').localeCompare(a.release_date || '');
      }
      return (b.popularity || 0) - (a.popularity || 0);
    });

    return filtered;
  };

  const filteredTrending = useMemo(
    () => applyFilterAndSort(trending),
    [trending, selectedGenre, sortBy]
  );
  const filteredPopular = useMemo(
    () => applyFilterAndSort(popular),
    [popular, selectedGenre, sortBy]
  );
  const filteredTopRated = useMemo(
    () => applyFilterAndSort(topRated),
    [topRated, selectedGenre, sortBy]
  );
  const filteredCatalog = useMemo(
    () => applyFilterAndSort(allMovies),
    [allMovies, selectedGenre, sortBy]
  );

  const visibleCatalog = filteredCatalog.slice(0, visibleCount);
  const hasMore = visibleCount < filteredCatalog.length;

  const handleGenreSelect = (genreId) => {
    setSelectedGenre(genreId);
    setVisibleCount(INITIAL_VISIBLE);
  };

  if (loading) {
    return (
      <div className="space-y-10">
        <div className="h-[440px] w-full animate-pulse rounded-3xl bg-slate-200 dark:bg-white/5" />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div
              key={idx}
              className="aspect-[2/3] animate-pulse rounded-2xl bg-slate-200 dark:bg-white/5"
            />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-500/30 bg-red-500/10 px-6 py-12 text-center">
        <h2 className="text-lg font-semibold text-red-600 dark:text-red-400">
          Failed to Load Movies
        </h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{error}</p>
        {isLiveApiConfigured && (
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Double-check your VITE_TMDB_API_KEY in .env and reload the page.
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-12">
      {/* Hero Spotlight */}
      <HeroBanner movies={trending} onWatchTrailer={(movie) => setTrailerMovie(movie)} />

      {/* Extra Features Bar: Genre Filter + Sort by Rating/Year/Popularity */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-cinema-surface sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
            <SlidersHorizontal className="h-4 w-4 text-amber-500" />
            <span>Filter by Genre</span>
          </div>

          <div className="flex items-center gap-2 self-start lg:self-auto">
            <label
              htmlFor="home-sort"
              className="text-xs font-medium text-slate-500 dark:text-slate-400"
            >
              Sort by:
            </label>
            <select
              id="home-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-amber-500 focus:outline-none dark:border-white/10 dark:bg-white/5 dark:text-white sm:text-sm"
            >
              <option value="popularity" className="dark:bg-slate-900">
                Most Popular
              </option>
              <option value="rating" className="dark:bg-slate-900">
                Highest Rated
              </option>
              <option value="newest" className="dark:bg-slate-900">
                Newest Release
              </option>
            </select>
          </div>
        </div>

        <div className="hide-scrollbar mt-4 flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => handleGenreSelect('all')}
            className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition-all sm:text-sm ${
              selectedGenre === 'all'
                ? 'bg-amber-500 text-slate-950 shadow-glow'
                : 'border border-slate-200 bg-slate-50 text-slate-600 hover:border-amber-500/50 hover:text-slate-900 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            All Genres
          </button>
          {genres.map((genre) => {
            const active = selectedGenre === String(genre.id);
            return (
              <button
                key={genre.id}
                type="button"
                onClick={() => handleGenreSelect(String(genre.id))}
                className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-medium transition-all sm:text-sm ${
                  active
                    ? 'bg-amber-500 font-semibold text-slate-950 shadow-glow'
                    : 'border border-slate-200 bg-slate-50 text-slate-600 hover:border-amber-500/50 hover:text-slate-900 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {genre.name}
              </button>
            );
          })}
        </div>
      </section>

      {/* Required Home Sections */}
      <MovieRow
        title="Trending Now"
        subtitle="The biggest buzzworthy movies everyone is watching"
        icon={TrendingUp}
        movies={filteredTrending}
      />

      <MovieRow
        title="Popular Movies"
        subtitle="Crowd favorites dominating screens worldwide"
        icon={Flame}
        movies={filteredPopular}
      />

      <MovieRow
        title="Top Rated"
        subtitle="Critically acclaimed cinema ranked highest by audiences"
        icon={Award}
        movies={filteredTopRated}
      />

      {/* Full Catalog Grid with Load More */}
      <section className="space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-500">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                Explore All Movies
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
                Showing {visibleCatalog.length} of {filteredCatalog.length} films
              </p>
            </div>
          </div>

          {selectedGenre !== 'all' && (
            <button
              type="button"
              onClick={() => handleGenreSelect('all')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-600 hover:bg-amber-500/20 dark:text-amber-400 transition-colors"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Clear Filter
            </button>
          )}
        </div>

        {visibleCatalog.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-100/60 px-6 py-12 text-center text-sm text-slate-500 dark:border-white/15 dark:bg-white/5 dark:text-slate-400">
            No movies found for this genre. Try selecting another filter above.
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:gap-5">
              {visibleCatalog.map((movie) => (
                <MovieCard key={movie.id} movie={movie} />
              ))}
            </div>

            {hasMore && (
              <div className="flex justify-center pt-4">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + 4)}
                  className="rounded-xl border border-slate-300 bg-white px-7 py-3 text-sm font-semibold text-slate-900 shadow-sm hover:border-amber-500 hover:bg-amber-500 hover:text-slate-950 dark:border-white/15 dark:bg-cinema-surface dark:text-white dark:hover:border-amber-500 dark:hover:bg-amber-500 dark:hover:text-slate-950 transition-all"
                >
                  Load More Movies
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {/* Trailer Modal */}
      {trailerMovie && (
        <TrailerModal movie={trailerMovie} onClose={() => setTrailerMovie(null)} />
      )}
    </div>
  );
}
