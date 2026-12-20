import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Check, Clock, Info, Play, Star } from 'lucide-react';
import { getGenreNameById, getImageUrl } from '../services/tmdb';
import { useWatchlist } from '../context/WatchlistContext';

export default function HeroBanner({ movies = [], onWatchTrailer }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const { isInWatchlist, toggleWatchlist } = useWatchlist();

  const featured = movies.slice(0, 4);

  useEffect(() => {
    if (featured.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % featured.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [featured.length]);

  if (featured.length === 0) return null;

  const movie = featured[activeIndex] || featured[0];
  const saved = isInWatchlist(movie.id);
  const releaseYear = movie.release_date ? movie.release_date.slice(0, 4) : '—';
  const backdropUrl = getImageUrl(movie.backdrop_path || movie.poster_path, 'original');
  const genreNames = (movie.genre_ids || [])
    .slice(0, 3)
    .map((id) => getGenreNameById(id));

  return (
    <section className="relative overflow-hidden rounded-3xl border border-slate-200/70 bg-slate-950 shadow-2xl dark:border-white/10">
      {/* Background artwork */}
      <div className="relative min-h-[420px] sm:min-h-[480px] lg:min-h-[520px] flex items-end">
        <img
          src={backdropUrl}
          alt={`${movie.title} backdrop`}
          className="absolute inset-0 h-full w-full object-cover object-center transition-all duration-700"
        />

        {/* Atmospheric dark gradient scrims for crisp readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/75 to-slate-950/20" />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-950/65 to-transparent" />

        {/* Foreground Content */}
        <div className="relative z-10 w-full max-w-3xl p-6 sm:p-10 lg:p-12">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-slate-950">
              Featured Spotlight
            </span>
            {genreNames.map((name) => (
              <span
                key={name}
                className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm"
              >
                {name}
              </span>
            ))}
          </div>

          <h1 className="text-3xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-[52px]">
            {movie.title}
          </h1>

          {/* Meta line */}
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-200">
            <span className="inline-flex items-center gap-1.5 font-semibold text-amber-400">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
              {Number(movie.vote_average || 0).toFixed(1)}
              <span className="font-normal text-slate-400">/ 10</span>
            </span>
            <span className="font-medium text-slate-200">{releaseYear}</span>
            {movie.runtime && (
              <span className="inline-flex items-center gap-1.5 text-slate-300">
                <Clock className="h-4 w-4 text-slate-400" />
                {movie.runtime} min
              </span>
            )}
          </div>

          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-200/90 line-clamp-3 sm:text-base">
            {movie.overview}
          </p>

          {/* Actions */}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            {movie.trailerKey ? (
              <button
                type="button"
                onClick={() => onWatchTrailer?.(movie)}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-3 text-sm font-semibold text-slate-950 shadow-glow hover:bg-amber-400 transition-all active:scale-[0.98]"
              >
                <Play className="h-4 w-4 fill-slate-950" />
                Watch Trailer
              </button>
            ) : (
              <Link
                to={`/movie/${movie.id}`}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-3 text-sm font-semibold text-slate-950 shadow-glow hover:bg-amber-400 transition-all"
              >
                <Play className="h-4 w-4 fill-slate-950" />
                Explore Movie
              </Link>
            )}

            <Link
              to={`/movie/${movie.id}`}
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-md hover:bg-white/20 transition-all"
            >
              <Info className="h-4 w-4" />
              More Info
            </Link>

            <button
              type="button"
              onClick={() => toggleWatchlist(movie)}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium backdrop-blur-md transition-all ${
                saved
                  ? 'border-amber-400/60 bg-amber-500/20 text-amber-300'
                  : 'border-white/20 bg-white/5 text-white hover:bg-white/15'
              }`}
            >
              {saved ? <Check className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
              {saved ? 'In Watchlist' : 'Add to Watchlist'}
            </button>
          </div>
        </div>

        {/* Slide indicators */}
        {featured.length > 1 && (
          <div className="absolute bottom-6 right-6 z-10 hidden sm:flex items-center gap-2">
            {featured.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Show ${item.title}`}
                className={`h-2 rounded-full transition-all duration-300 ${
                  idx === activeIndex ? 'w-8 bg-amber-500' : 'w-2 bg-white/40 hover:bg-white/70'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
