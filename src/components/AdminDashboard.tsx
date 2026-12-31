'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { formatShowtime } from '@/lib/format';
import type { MovieSummary } from '@/lib/types';

interface AdminShowtime {
  id: string;
  startsAt: string;
  hall: string;
  movie: { id: string; title: string };
  _count: { bookings: number };
}

const POSTER_OPTIONS = [
  { value: '/posters/midnight-orbit.svg', label: 'Midnight Orbit' },
  { value: '/posters/the-last-monsoon.svg', label: 'The Last Monsoon' },
  { value: '/posters/neon-alley.svg', label: 'Neon Alley' },
  { value: '/posters/paper-cranes.svg', label: 'Paper Cranes' },
  { value: '/posters/echoes-of-kandy.svg', label: 'Echoes of Kandy' },
  { value: '/posters/quantum-heist.svg', label: 'Quantum Heist' },
  { value: '/posters/starlight-cafe.svg', label: 'Starlight Café' },
  { value: '/posters/wild-horizon.svg', label: 'Wild Horizon' },
];

/** Admin-only dashboard for adding movies and scheduling showtimes. */
export function AdminDashboard() {
  const [movies, setMovies] = useState<(MovieSummary & { _count: { showtimes: number } })[]>([]);
  const [showtimes, setShowtimes] = useState<AdminShowtime[]>([]);
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);

  // Movie form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [genre, setGenre] = useState('Drama');
  const [durationMins, setDurationMins] = useState('120');
  const [posterUrl, setPosterUrl] = useState(POSTER_OPTIONS[0].value);
  const [language, setLanguage] = useState('English');
  const [rating, setRating] = useState('PG');
  const [releaseYear, setReleaseYear] = useState(String(new Date().getFullYear()));
  const [featured, setFeatured] = useState(false);
  const [savingMovie, setSavingMovie] = useState(false);

  // Showtime form state
  const [movieId, setMovieId] = useState('');
  const [startsAt, setStartsAt] = useState('');
  const [hall, setHall] = useState('Main Hall');
  const [savingShowtime, setSavingShowtime] = useState(false);

  const loadData = useCallback(async () => {
    const [moviesRes, showtimesRes] = await Promise.all([
      fetch('/api/admin/movies', { cache: 'no-store' }),
      fetch('/api/admin/showtimes', { cache: 'no-store' }),
    ]);
    if (moviesRes.ok) {
      const json = await moviesRes.json();
      setMovies(json.movies ?? []);
      setMovieId((prev) => prev || json.movies?.[0]?.id || '');
    }
    if (showtimesRes.ok) {
      const json = await showtimesRes.json();
      setShowtimes(json.showtimes ?? []);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch('/api/admin/movies', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : { movies: [] })),
      fetch('/api/admin/showtimes', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : { showtimes: [] })),
    ])
      .then(([moviesJson, showtimesJson]) => {
        if (cancelled) return;
        setMovies(moviesJson.movies ?? []);
        setShowtimes(showtimesJson.showtimes ?? []);
        setMovieId((prev) => prev || moviesJson.movies?.[0]?.id || '');
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleAddMovie(event: FormEvent) {
    event.preventDefault();
    setSavingMovie(true);
    setMessage(null);
    try {
      const res = await fetch('/api/admin/movies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          description,
          genre,
          durationMins: Number(durationMins),
          posterUrl,
          language,
          rating,
          releaseYear: Number(releaseYear),
          featured,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setMessage({ text: json.error ?? 'Could not add movie.', ok: false });
        return;
      }
      setMessage({ text: `Added "${json.movie.title}" to the catalog.`, ok: true });
      setTitle('');
      setDescription('');
      setFeatured(false);
      await loadData();
    } catch {
      setMessage({ text: 'Network error.', ok: false });
    } finally {
      setSavingMovie(false);
    }
  }

  async function handleAddShowtime(event: FormEvent) {
    event.preventDefault();
    setSavingShowtime(true);
    setMessage(null);
    try {
      const res = await fetch('/api/admin/showtimes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          movieId,
          startsAt: new Date(startsAt).toISOString(),
          hall,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setMessage({ text: json.error ?? 'Could not schedule showtime.', ok: false });
        return;
      }
      setMessage({ text: `Scheduled ${json.showtime.movie.title} in ${hall}.`, ok: true });
      setStartsAt('');
      await loadData();
    } catch {
      setMessage({ text: 'Network error.', ok: false });
    } finally {
      setSavingShowtime(false);
    }
  }

  return (
    <div className="space-y-8">
      {message && (
        <p
          role="status"
          className={`rounded-xl border px-4 py-3 text-sm font-medium ${
            message.ok
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
              : 'border-red-500/40 bg-red-500/10 text-red-600 dark:text-red-300'
          }`}
        >
          {message.text}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Add Movie */}
        <form onSubmit={handleAddMovie} className="rounded-2xl border border-line bg-surface p-5 shadow-sm sm:p-6">
          <h2 className="font-display text-xl font-bold text-ink">Add a New Movie</h2>
          <p className="mt-1 text-xs text-muted">Movies appear immediately on the home page.</p>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <label className="sm:col-span-2">
              <span className="mb-1 block text-xs font-semibold text-muted">Title</span>
              <input required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm text-ink outline-none focus:border-accent" placeholder="e.g. Sunset Express" />
            </label>
            <label className="sm:col-span-2">
              <span className="mb-1 block text-xs font-semibold text-muted">Description</span>
              <textarea required minLength={10} rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className="w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm text-ink outline-none focus:border-accent" placeholder="Short synopsis of the film..." />
            </label>
            <label>
              <span className="mb-1 block text-xs font-semibold text-muted">Genre</span>
              <input required value={genre} onChange={(e) => setGenre(e.target.value)} className="w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm text-ink outline-none focus:border-accent" />
            </label>
            <label>
              <span className="mb-1 block text-xs font-semibold text-muted">Duration (minutes)</span>
              <input required type="number" min={30} max={400} value={durationMins} onChange={(e) => setDurationMins(e.target.value)} className="w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm text-ink outline-none focus:border-accent" />
            </label>
            <label>
              <span className="mb-1 block text-xs font-semibold text-muted">Poster artwork</span>
              <select value={posterUrl} onChange={(e) => setPosterUrl(e.target.value)} className="w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm text-ink outline-none focus:border-accent">
                {POSTER_OPTIONS.map((p) => (
                  <option key={p.value} value={p.value}>{p.label}</option>
                ))}
              </select>
            </label>
            <label>
              <span className="mb-1 block text-xs font-semibold text-muted">Rating</span>
              <select value={rating} onChange={(e) => setRating(e.target.value)} className="w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm text-ink outline-none focus:border-accent">
                {['G', 'PG', 'PG-13', 'R'].map((r) => <option key={r}>{r}</option>)}
              </select>
            </label>
            <label>
              <span className="mb-1 block text-xs font-semibold text-muted">Language</span>
              <input required value={language} onChange={(e) => setLanguage(e.target.value)} className="w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm text-ink outline-none focus:border-accent" />
            </label>
            <label>
              <span className="mb-1 block text-xs font-semibold text-muted">Release year</span>
              <input type="number" min={1900} max={2100} value={releaseYear} onChange={(e) => setReleaseYear(e.target.value)} className="w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm text-ink outline-none focus:border-accent" />
            </label>
            <label className="flex items-center gap-2 pt-5 text-sm text-ink sm:col-span-2">
              <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} className="h-4 w-4 accent-[var(--accent)]" />
              Mark as featured
            </label>
          </div>

          <button type="submit" disabled={savingMovie} className="mt-5 w-full rounded-xl bg-accent py-2.5 text-sm font-bold text-white hover:bg-accent-strong disabled:opacity-50">
            {savingMovie ? 'Saving...' : 'Add Movie'}
          </button>
        </form>

        {/* Schedule Showtime */}
        <form onSubmit={handleAddShowtime} className="h-fit rounded-2xl border border-line bg-surface p-5 shadow-sm sm:p-6">
          <h2 className="font-display text-xl font-bold text-ink">Schedule a Showtime</h2>
          <p className="mt-1 text-xs text-muted">Creates a new bookable screening with 96 seats.</p>

          <div className="mt-5 space-y-3">
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-muted">Movie</span>
              <select required value={movieId} onChange={(e) => setMovieId(e.target.value)} className="w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm text-ink outline-none focus:border-accent">
                {movies.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-muted">Date &amp; time</span>
              <input required type="datetime-local" value={startsAt} onChange={(e) => setStartsAt(e.target.value)} className="w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm text-ink outline-none focus:border-accent" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-muted">Hall / Screen</span>
              <select value={hall} onChange={(e) => setHall(e.target.value)} className="w-full rounded-xl border border-line bg-bg px-3 py-2 text-sm text-ink outline-none focus:border-accent">
                {['Main Hall', 'Hall 2', 'IMAX Screen', 'Lounge Screen'].map((h) => <option key={h}>{h}</option>)}
              </select>
            </label>
          </div>

          <button type="submit" disabled={savingShowtime || !movieId} className="mt-5 w-full rounded-xl bg-accent py-2.5 text-sm font-bold text-white hover:bg-accent-strong disabled:opacity-50">
            {savingShowtime ? 'Scheduling...' : 'Schedule Showtime'}
          </button>
        </form>
      </div>

      {/* Catalog overview */}
      <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm sm:p-6">
        <h2 className="font-display text-xl font-bold text-ink">Catalog ({movies.length})</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead>
              <tr className="border-b border-line text-xs uppercase tracking-wider text-muted">
                <th className="py-2 pr-4">Movie</th>
                <th className="py-2 pr-4">Genre</th>
                <th className="py-2 pr-4">Duration</th>
                <th className="py-2">Showtimes</th>
              </tr>
            </thead>
            <tbody>
              {movies.map((m) => (
                <tr key={m.id} className="border-b border-line/60 last:border-0">
                  <td className="py-2.5 pr-4 font-medium text-ink">{m.title}</td>
                  <td className="py-2.5 pr-4 text-muted">{m.genre}</td>
                  <td className="py-2.5 pr-4 text-muted">{m.durationMins} min</td>
                  <td className="py-2.5 text-muted">{m._count.showtimes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Upcoming showtimes */}
      <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm sm:p-6">
        <h2 className="font-display text-xl font-bold text-ink">Upcoming Showtimes ({showtimes.length})</h2>
        <div className="mt-4 max-h-96 overflow-y-auto">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead className="sticky top-0 bg-surface">
              <tr className="border-b border-line text-xs uppercase tracking-wider text-muted">
                <th className="py-2 pr-4">Time</th>
                <th className="py-2 pr-4">Movie</th>
                <th className="py-2 pr-4">Hall</th>
                <th className="py-2">Bookings</th>
              </tr>
            </thead>
            <tbody>
              {showtimes.map((s) => (
                <tr key={s.id} className="border-b border-line/60 last:border-0">
                  <td className="py-2.5 pr-4 text-ink">{formatShowtime(s.startsAt)}</td>
                  <td className="py-2.5 pr-4 font-medium text-ink">{s.movie.title}</td>
                  <td className="py-2.5 pr-4 text-muted">{s.hall}</td>
                  <td className="py-2.5 text-muted">{s._count.bookings}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
