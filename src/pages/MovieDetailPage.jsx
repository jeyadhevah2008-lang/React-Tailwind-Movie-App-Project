import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  Calendar,
  Check,
  Clock,
  ExternalLink,
  Globe,
  Play,
  Star,
  User,
} from 'lucide-react';
import { getImageUrl, getMovieDetails } from '../services/tmdb';
import { useWatchlist } from '../context/WatchlistContext';
import MovieCard from '../components/MovieCard';

export default function MovieDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isInWatchlist, toggleWatchlist } = useWatchlist();

  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    let isMounted = true;

    async function loadMovie() {
      setLoading(true);
      setError('');
      try {
        const data = await getMovieDetails(id);
        if (!isMounted) return;
        if (!data) {
          setError('Movie not found.');
        } else {
          setMovie(data);
        }
      } catch (err) {
        if (!isMounted) return;
        setError(err.message || 'Unable to load movie details.');
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadMovie();
    return () => {
      isMounted = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="h-[380px] animate-pulse rounded-3xl bg-slate-200 dark:bg-white/5" />
        <div className="h-[360px] animate-pulse rounded-3xl bg-slate-200 dark:bg-white/5" />
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white px-6 py-16 text-center dark:border-white/10 dark:bg-cinema-surface">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          {error || 'Movie not found'}
        </h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          We couldn&apos;t find the movie you&apos;re looking for.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-400 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>
      </div>
    );
  }

  const saved = isInWatchlist(movie.id);
  const posterUrl = getImageUrl(movie.poster_path, 'w500');
  const backdropUrl = getImageUrl(movie.backdrop_path || movie.poster_path, 'original');
  const releaseYear = movie.release_date ? movie.release_date.slice(0, 4) : '—';

  return (
    <div className="space-y-12">
      {/* Back Navigation */}
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:border-amber-500 hover:text-amber-500 dark:border-white/10 dark:bg-cinema-surface dark:text-slate-200 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      {/* Main Hero Detail Card */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-slate-950 shadow-2xl dark:border-white/10">
        <img
          src={backdropUrl}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover opacity-35 blur-sm"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/85 to-slate-950/60" />

        <div className="relative z-10 grid gap-8 p-6 sm:p-10 lg:grid-cols-[290px_1fr] lg:items-start lg:gap-10">
          {/* Poster */}
          <div className="mx-auto w-56 shrink-0 overflow-hidden rounded-2xl border border-white/15 shadow-2xl sm:w-64 lg:w-full">
            {posterUrl ? (
              <img src={posterUrl} alt={movie.title} className="aspect-[2/3] w-full object-cover" />
            ) : (
              <div className="flex aspect-[2/3] items-center justify-center bg-slate-800 text-sm text-slate-400">
                No Poster
              </div>
            )}
          </div>

          {/* Info Column */}
          <div className="flex flex-col justify-center text-white">
            {/* Genre pills */}
            <div className="flex flex-wrap items-center gap-2">
              {(movie.genres || []).map((genre) => (
                <span
                  key={genre.id}
                  className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-slate-100 backdrop-blur-sm"
                >
                  {genre.name}
                </span>
              ))}
            </div>

            <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
              {movie.title}
            </h1>

            {movie.tagline && (
              <p className="mt-2 text-sm italic text-amber-300/90 sm:text-base">
                &ldquo;{movie.tagline}&rdquo;
              </p>
            )}

            {/* Stats Row */}
            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-slate-200">
              <span className="inline-flex items-center gap-1.5 font-semibold text-amber-400">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                {Number(movie.vote_average || 0).toFixed(1)}
                <span className="font-normal text-slate-400">
                  ({Number(movie.vote_count || 0).toLocaleString()} votes)
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-slate-400" />
                {releaseYear}
              </span>
              {movie.runtime && (
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-slate-400" />
                  {movie.runtime} min
                </span>
              )}
              {movie.language && (
                <span className="inline-flex items-center gap-1.5">
                  <Globe className="h-4 w-4 text-slate-400" />
                  {movie.language}
                </span>
              )}
            </div>

            {/* Synopsis */}
            <div className="mt-6">
              <h2 className="text-xs font-semibold uppercase tracking-widest text-amber-400">
                Overview
              </h2>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-200 sm:text-base">
                {movie.overview}
              </p>
            </div>

            {/* Credits */}
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {movie.director && (
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-400">
                    Director
                  </h3>
                  <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-medium text-white">
                    <User className="h-4 w-4 text-amber-400" />
                    {movie.director}
                  </p>
                </div>
              )}

              {movie.cast?.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-400">
                    Cast
                  </h3>
                  <p className="mt-1 text-sm text-slate-200">{movie.cast.join(', ')}</p>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              {movie.trailerKey && (
                <a
                  href="#trailer"
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-6 py-3 text-sm font-semibold text-slate-950 shadow-glow hover:bg-amber-400 transition-all"
                >
                  <Play className="h-4 w-4 fill-slate-950" />
                  Watch Trailer
                </a>
              )}

              <button
                type="button"
                onClick={() => toggleWatchlist(movie)}
                className={`inline-flex items-center gap-2 rounded-xl border px-6 py-3 text-sm font-semibold transition-all ${
                  saved
                    ? 'border-amber-400 bg-amber-500/20 text-amber-300'
                    : 'border-white/25 bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                {saved ? <Check className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                {saved ? 'Saved in Watchlist' : 'Add to Watchlist'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Embedded Official Trailer Section */}
      <section id="trailer" className="scroll-mt-24 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
              Official Trailer
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
              Watch the preview directly inside CineVerse
            </p>
          </div>
          {movie.trailerKey && (
            <a
              href={`https://www.youtube.com/watch?v=${movie.trailerKey}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:border-amber-500 hover:text-amber-500 dark:border-white/10 dark:bg-cinema-surface dark:text-slate-200 transition-colors"
            >
              Open on YouTube
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>

        {movie.trailerKey ? (
          <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-black shadow-xl dark:border-white/10">
            <div className="relative aspect-video w-full">
              <iframe
                className="h-full w-full"
                src={`https://www.youtube.com/embed/${movie.trailerKey}?rel=0`}
                title={`${movie.title} Official Trailer`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-100/70 px-6 py-12 text-center text-sm text-slate-500 dark:border-white/15 dark:bg-white/5 dark:text-slate-400">
            No YouTube trailer is currently available for this title.
          </div>
        )}
      </section>

      {/* Extra Feature: Similar Movies */}
      {movie.similar?.length > 0 && (
        <section className="space-y-5">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
              Similar Movies
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
              Recommended based on shared genres with {movie.title}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:gap-5">
            {movie.similar.map((item) => (
              <MovieCard key={item.id} movie={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
