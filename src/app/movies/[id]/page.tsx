import Link from 'next/link';
import { notFound } from 'next/navigation';

import { prisma } from '@/lib/db';
import { formatDuration, formatShortDate, formatTime } from '@/lib/format';
import { formatPrice, TIER_PRICES } from '@/lib/seats';
import { RecommendationsPanel } from '@/components/RecommendationsPanel';

export const dynamic = 'force-dynamic';

export default async function MovieDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const movie = await prisma.movie.findUnique({
    where: { id },
    include: {
      showtimes: {
        where: { startsAt: { gte: new Date() } },
        orderBy: { startsAt: 'asc' },
      },
    },
  });
  if (!movie) notFound();

  // Group upcoming showtimes by calendar day for a clean schedule.
  const byDate = new Map<string, typeof movie.showtimes>();
  for (const showtime of movie.showtimes) {
    const dayKey = showtime.startsAt.toISOString().slice(0, 10);
    const list = byDate.get(dayKey) ?? [];
    list.push(showtime);
    byDate.set(dayKey, list);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <Link href="/" className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted hover:text-accent">
        ← Back to movies
      </Link>

      <div className="grid gap-8 rounded-3xl border border-line bg-surface p-5 shadow-sm sm:p-8 md:grid-cols-[260px_1fr]">
        <div className="overflow-hidden rounded-2xl border border-line bg-surface-alt">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={movie.posterUrl} alt={`${movie.title} poster`} className="h-full w-full object-cover" />
        </div>

        <div className="flex flex-col">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full bg-accent-soft px-2.5 py-1 font-semibold text-accent-strong">
              {movie.rating}
            </span>
            <span className="rounded-md bg-surface-alt px-2.5 py-1 font-medium text-ink">{movie.genre}</span>
            <span className="text-muted">{formatDuration(movie.durationMins)}</span>
            <span className="text-muted">· {movie.language}</span>
            {movie.releaseYear && <span className="text-muted">· {movie.releaseYear}</span>}
          </div>

          <h1 className="mt-3 font-display text-3xl font-bold text-ink sm:text-4xl">{movie.title}</h1>
          <p className="mt-4 max-w-2xl leading-relaxed text-muted">{movie.description}</p>

          <div className="mt-6 flex flex-wrap gap-3 text-xs text-muted">
            <span className="rounded-lg border border-line px-3 py-2">
              Child from <strong className="text-ink">{formatPrice(TIER_PRICES.CHILD.priceCents)}</strong>
            </span>
            <span className="rounded-lg border border-line px-3 py-2">
              Adult <strong className="text-ink">{formatPrice(TIER_PRICES.ADULT.priceCents)}</strong>
            </span>
            <span className="rounded-lg border border-line px-3 py-2">
              VIP <strong className="text-ink">{formatPrice(TIER_PRICES.VIP.priceCents)}</strong>
            </span>
          </div>

          <div className="mt-8">
            <h2 className="font-display text-xl font-bold text-ink">Select a showtime</h2>
            {movie.showtimes.length === 0 ? (
              <p className="mt-3 text-sm text-muted">No upcoming showtimes scheduled yet. Check back soon!</p>
            ) : (
              <div className="mt-4 space-y-5">
                {Array.from(byDate.entries()).map(([dayKey, list]) => (
                  <div key={dayKey}>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">
                      {formatShortDate(`${dayKey}T12:00:00`)}
                    </p>
                    <div className="flex flex-wrap gap-2.5">
                      {list.map((showtime) => (
                        <Link
                          key={showtime.id}
                          href={`/showtimes/${showtime.id}`}
                          className="group flex flex-col rounded-xl border border-line bg-bg px-4 py-2.5 transition hover:border-accent hover:bg-accent-soft"
                        >
                          <span className="text-sm font-semibold text-ink group-hover:text-accent-strong">
                            {formatTime(showtime.startsAt.toISOString())}
                          </span>
                          <span className="text-[11px] text-muted">{showtime.hall}</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-12">
        <RecommendationsPanel movieId={movie.id} />
      </div>
    </div>
  );
}
