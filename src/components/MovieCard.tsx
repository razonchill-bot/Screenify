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
      className="group flex flex-col overflow-hidden rounded-xl border border-line bg-surface transition-colors hover:border-accent"
    >
      <div className="relative aspect-[2/3] overflow-hidden bg-surface-alt">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={movie.posterUrl} alt={`${movie.title} poster`} className="h-full w-full object-cover" />
        <span className="absolute left-3 top-3 rounded-md bg-black/75 px-2 py-0.5 text-[11px] font-medium text-white">
          {movie.rating}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="font-display text-lg font-medium leading-snug text-ink transition-colors group-hover:text-accent-strong">
          {movie.title}
        </h3>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
          <span>{movie.genre}</span>
          <span>·</span>
          <span className="tabular-nums">{formatDuration(movie.durationMins)}</span>
          {movie.releaseYear && (
            <>
              <span>·</span>
              <span className="tabular-nums">{movie.releaseYear}</span>
            </>
          )}
        </div>
        <div className="mt-auto flex items-center justify-between pt-3 text-xs text-muted">
          <span className="tabular-nums">
            {typeof movie.showtimeCount === 'number'
              ? `${movie.showtimeCount} upcoming showtimes`
              : 'View showtimes'}
          </span>
          <span className="font-medium text-accent-strong transition-colors group-hover:text-ink">Book</span>
        </div>
      </div>
    </Link>
  );
}
