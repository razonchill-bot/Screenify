import Link from 'next/link';
import { formatDuration } from '@/lib/format';
import type { MovieSummary } from '@/lib/types';

interface MovieCardProps {
  movie: MovieSummary;
}

export function MovieCard({ movie }: MovieCardProps) {
  return (
    <Link
      href={`/movies/${movie.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-sm transition duration-200 hover:-translate-y-1 hover:border-accent hover:shadow-lg"
    >
      <div className="relative aspect-[2/3] overflow-hidden bg-surface-alt">
        {/* Original procedural SVG posters stored locally in public/posters. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={movie.posterUrl}
          alt={`${movie.title} poster`}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
        />
        <div className="absolute left-3 top-3 flex gap-1.5">
          <span className="rounded-full bg-black/70 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm">
            {movie.rating}
          </span>
          {movie.featured && (
            <span className="rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-semibold text-white">
              Featured
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="font-display text-lg font-bold leading-snug text-ink group-hover:text-accent">
          {movie.title}
        </h3>
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
          <span className="rounded-md bg-surface-alt px-2 py-0.5 font-medium text-ink">{movie.genre}</span>
          <span>{formatDuration(movie.durationMins)}</span>
          {movie.releaseYear && <span>· {movie.releaseYear}</span>}
        </div>
        <div className="mt-auto flex items-center justify-between pt-2 text-xs">
          <span className="text-muted">
            {typeof movie.showtimeCount === 'number'
              ? `${movie.showtimeCount} upcoming showtimes`
              : 'View showtimes'}
          </span>
          <span className="font-semibold text-accent">Book →</span>
        </div>
      </div>
    </Link>
  );
}
