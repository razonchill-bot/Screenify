'use client';

import { useEffect, useState } from 'react';

import { MovieCard } from '@/components/MovieCard';
import type { MovieSummary } from '@/lib/types';

interface MovieExplorerProps {
  initialMovies: MovieSummary[];
  genres: string[];
}

/** Searchable / filterable movie catalog (bonus feature). */
export function MovieExplorer({ initialMovies, genres }: MovieExplorerProps) {
  const [filteredMovies, setFilteredMovies] = useState<MovieSummary[] | null>(null);
  const [query, setQuery] = useState('');
  const [genre, setGenre] = useState('');
  const [date, setDate] = useState('');
  const [loading, setLoading] = useState(false);

  const hasFilters = Boolean(query.trim() || genre || date);
  const movies = hasFilters ? (filteredMovies ?? []) : initialMovies;

  useEffect(() => {
    if (!hasFilters) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (query.trim()) params.set('q', query.trim());
        if (genre) params.set('genre', genre);
        if (date) params.set('date', date);
        const res = await fetch(`/api/movies?${params.toString()}`, { signal: controller.signal });
        const data = await res.json();
        setFilteredMovies(data.movies ?? []);
      } catch {
        // Ignore aborted requests.
      } finally {
        setLoading(false);
      }
    }, 200);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, genre, date, hasFilters]);

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 rounded-xl border border-line bg-surface p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="relative flex-1">
            <span className="sr-only">Search movies</span>
            <svg
              viewBox="0 0 24 24"
              className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search movies"
              className="w-full rounded-lg border border-line bg-bg py-2.5 pl-11 pr-3 text-sm text-ink outline-none transition-colors placeholder:text-muted focus:border-accent"
            />
          </label>

          <div className="flex gap-2">
            <select
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              aria-label="Filter by genre"
              className="rounded-lg border border-line bg-bg px-3 py-2.5 text-sm text-ink outline-none focus:border-accent"
            >
              <option value="">All genres</option>
              {genres.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>

            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              aria-label="Filter by showtime date"
              className="rounded-lg border border-line bg-bg px-3 py-2.5 text-sm text-ink outline-none focus:border-accent"
            />
            {(query || genre || date) && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setGenre('');
                  setDate('');
                }}
                className="rounded-lg border border-line px-3 text-sm text-muted transition-colors hover:border-accent hover:text-ink"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {['', ...genres].map((g) => (
            <button
              key={g || 'all'}
              type="button"
              onClick={() => setGenre(g)}
              className={`rounded-lg border px-3 py-1.5 text-xs transition-colors ${
                genre === g
                  ? 'border-accent bg-accent-soft text-accent-strong'
                  : 'border-line bg-bg text-muted hover:text-ink'
              }`}
            >
              {g || 'All'}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-display text-2xl font-medium text-ink">Now showing</h2>
        <span className="text-sm text-muted tabular-nums">
          {loading ? 'Filtering' : `${movies.length} ${movies.length === 1 ? 'movie' : 'movies'}`}
        </span>
      </div>

      {movies.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line bg-surface p-12 text-center">
          <p className="font-display text-lg font-medium text-ink">No movies match your filters</p>
          <p className="mt-1 text-sm text-muted">Try a different title, genre, or showtime date</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {movies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      )}
    </div>
  );
}
