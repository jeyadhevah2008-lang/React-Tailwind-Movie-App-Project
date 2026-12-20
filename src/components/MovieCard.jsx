import { Link } from 'react-router-dom';
import { Bookmark, Check, Star } from 'lucide-react';
import { getGenreNameById, getImageUrl } from '../services/tmdb';
import { useWatchlist } from '../context/WatchlistContext';

export default function MovieCard({ movie }) {
  const { isInWatchlist, toggleWatchlist } = useWatchlist();
  const saved = isInWatchlist(movie.id);

  const posterUrl = getImageUrl(movie.poster_path, 'w500');
  const year = movie.release_date ? movie.release_date.slice(0, 4) : '—';
  const primaryGenre =
    movie.genre_ids?.length > 0
      ? getGenreNameById(movie.genre_ids[0])
      : movie.genres?.[0]?.name || 'Movie';

  const handleBookmarkClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWatchlist(movie);
  };

  return (
    <Link
      to={`/movie/${movie.id}`}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-amber-500/60 hover:shadow-xl dark:border-white/10 dark:bg-cinema-surface dark:hover:border-amber-500/60 dark:hover:shadow-glow"
    >
      {/* Poster Image Wrapper */}
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-slate-900">
        {posterUrl ? (
          <img
            src={posterUrl}
            alt={movie.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-slate-800 px-4 text-center text-sm font-medium text-slate-400">
            No Poster Available
          </div>
        )}

        {/* Subtle bottom hover sheen */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent opacity-80 transition-opacity duration-300 group-hover:opacity-100" />

        {/* Rating Badge */}
        <div className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-slate-950/80 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-md">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          <span>{Number(movie.vote_average || 0).toFixed(1)}</span>
        </div>

        {/* Watchlist Toggle Button */}
        <button
          type="button"
          onClick={handleBookmarkClick}
          aria-label={saved ? `Remove ${movie.title} from watchlist` : `Add ${movie.title} to watchlist`}
          title={saved ? 'Remove from watchlist' : 'Add to watchlist'}
          className={`absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-md transition-all duration-200 ${
            saved
              ? 'bg-amber-500 text-slate-950 shadow-glow'
              : 'bg-slate-950/75 text-white hover:bg-amber-500 hover:text-slate-950'
          }`}
        >
          {saved ? <Check className="h-4 w-4 stroke-[2.5]" /> : <Bookmark className="h-4 w-4" />}
        </button>
      </div>

      {/* Text Content */}
      <div className="flex flex-1 flex-col justify-between p-3.5">
        <h3 className="text-sm font-semibold leading-snug text-slate-900 line-clamp-2 group-hover:text-amber-500 dark:text-white dark:group-hover:text-amber-400 transition-colors">
          {movie.title}
        </h3>
        <div className="mt-2 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>{year}</span>
          <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-600 dark:bg-white/10 dark:text-slate-300">
            {primaryGenre}
          </span>
        </div>
      </div>
    </Link>
  );
}
