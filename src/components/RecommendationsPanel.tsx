'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { formatDuration } from '@/lib/format';
import type { MovieSummary } from '@/lib/types';

interface RecommendationsPanelProps {
  movieId?: string;
  excludeId?: string;
  heading?: string;
}

/** Content-based "Recommended for you" panel using genre + featured signals. */
export function RecommendationsPanel({ movieId, excludeId, heading = 'Recommended for you' }: RecommendationsPanelProps) {
  const [movies, setMovies] = useState<MovieSummary[]>([]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (movieId) params.set('movieId', movieId);
    if (excludeId) params.set('exclude', excludeId);
    fetch(`/api/recommendations?${params.toString()}`)
      .then((r) => r.json())
      .then((data) => setMovies(data.recommendations ?? []))
      .catch(() => setMovies([]));
  }, [movieId, excludeId]);

  if (movies.length === 0) return null;

  return (
    <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
      <div className="mb-4 flex items-baseline justify-between">
        <h2 className="font-display text-xl font-bold text-ink">{heading}</h2>
        <span className="text-xs text-muted">Based on genre &amp; popularity</span>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {movies.map((movie) => (
          <Link
            key={movie.id}
            href={`/movies/${movie.id}`}
            className="group flex flex-col overflow-hidden rounded-xl border border-line bg-bg transition hover:border-accent"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={movie.posterUrl}
              alt={`${movie.title} poster`}
              className="aspect-[2/3] w-full object-cover transition group-hover:scale-105"
            />
            <div className="p-2.5">
              <p className="truncate text-sm font-semibold text-ink group-hover:text-accent">{movie.title}</p>
              <p className="text-xs text-muted">
                {movie.genre} · {formatDuration(movie.durationMins)}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
