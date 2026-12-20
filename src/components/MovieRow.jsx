import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import MovieCard from './MovieCard';

export default function MovieRow({ title, subtitle, icon: Icon, movies = [], emptyMessage }) {
  const scrollRef = useRef(null);

  const scroll = (direction) => {
    if (!scrollRef.current) return;
    const distance = scrollRef.current.clientWidth * 0.78;
    scrollRef.current.scrollBy({
      left: direction === 'left' ? -distance : distance,
      behavior: 'smooth',
    });
  };

  return (
    <section className="space-y-4">
      <div className="flex items-end justify-between gap-4">
        <div className="flex items-center gap-3">
          {Icon && (
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-500">
              <Icon className="h-5 w-5" />
            </div>
          )}
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs text-slate-500 dark:text-slate-400 sm:text-sm">{subtitle}</p>
            )}
          </div>
        </div>

        {/* Desktop Carousel Controls */}
        {movies.length > 0 && (
          <div className="hidden sm:flex items-center gap-2">
            <button
              type="button"
              onClick={() => scroll('left')}
              aria-label={`Scroll ${title} left`}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 hover:border-amber-500 hover:text-amber-500 dark:border-white/10 dark:bg-cinema-surface dark:text-slate-200 transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scroll('right')}
              aria-label={`Scroll ${title} right`}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 hover:border-amber-500 hover:text-amber-500 dark:border-white/10 dark:bg-cinema-surface dark:text-slate-200 transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {movies.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-100/60 px-6 py-10 text-center text-sm text-slate-500 dark:border-white/15 dark:bg-white/5 dark:text-slate-400">
          {emptyMessage || 'No movies match the selected filter in this section.'}
        </div>
      ) : (
        <div
          ref={scrollRef}
          className="hide-scrollbar -mx-1 flex gap-4 overflow-x-auto px-1 pb-2 snap-x snap-mandatory sm:gap-5"
        >
          {movies.map((movie) => (
            <div
              key={movie.id}
              className="w-[165px] shrink-0 snap-start sm:w-[200px] lg:w-[220px]"
            >
              <MovieCard movie={movie} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
