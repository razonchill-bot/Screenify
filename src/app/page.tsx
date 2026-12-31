import Link from 'next/link';

import { prisma } from '@/lib/db';
import { MovieExplorer } from '@/components/MovieExplorer';
import { RecommendationsPanel } from '@/components/RecommendationsPanel';
import { formatPrice, TIER_PRICES } from '@/lib/seats';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const now = new Date();
  const movies = await prisma.movie.findMany({
    include: {
      showtimes: {
        where: { startsAt: { gte: now } },
        orderBy: { startsAt: 'asc' },
        select: { id: true, startsAt: true, hall: true },
      },
    },
    orderBy: [{ featured: 'desc' }, { createdAt: 'desc' }],
  });

  const catalog = movies.map((m) => ({
    ...m,
    showtimeCount: m.showtimes.length,
    showtimes: m.showtimes.map((s) => ({ ...s, startsAt: s.startsAt.toISOString() })),
  }));
  const genres = Array.from(new Set(movies.map((m) => m.genre))).sort();
  const marquee = catalog.slice(0, 3);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
      <section className="mb-12 grid items-center gap-8 border-b border-line pb-12 lg:grid-cols-[1fr_1.1fr] lg:gap-12">
        <div className="max-w-lg">
          <p className="text-sm text-accent-strong">Screenify Cinema</p>
          <h1 className="mt-4 font-display text-4xl font-medium leading-[1.12] tracking-tight text-ink sm:text-5xl">
            Pick your film, choose your seat, skip the queue
          </h1>
          <p className="mt-5 text-base leading-relaxed text-muted">
            See what is showing, pick exact seats on the hall map, and leave with a QR eTicket.
            Every price is calculated and checked by the server.
          </p>
          <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-sm text-muted">
            <span>
              <strong className="font-medium text-ink tabular-nums">{movies.length}</strong> films showing
            </span>
            <span>
              Seats from <strong className="font-medium text-ink tabular-nums">{formatPrice(TIER_PRICES.CHILD.priceCents)}</strong>
            </span>
            <span>QR eTicket included</span>
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-4 sm:p-6">
          <div className="mb-4 flex items-baseline justify-between">
            <span className="font-display text-lg font-medium text-ink">On the bill</span>
            <span className="text-xs text-muted tabular-nums">{movies.length} titles</span>
          </div>
          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            {marquee.map((movie) => (
              <Link
                key={movie.id}
                href={`/movies/${movie.id}`}
                className="group flex flex-col overflow-hidden rounded-xl border border-line transition-colors hover:border-accent"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={movie.posterUrl}
                  alt={`${movie.title} poster`}
                  className="aspect-[2/3] w-full object-cover"
                />
                <div className="p-2.5">
                  <p className="truncate text-xs font-medium text-ink transition-colors group-hover:text-accent-strong">
                    {movie.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted">
                    {movie.genre} · {movie.showtimeCount} shows
                  </p>
                </div>
              </Link>
            ))}
          </div>
          <div className="ticket-perforation mt-5 h-3 border-t border-dashed border-line" aria-hidden="true" />
        </div>
      </section>

      <MovieExplorer initialMovies={catalog} genres={genres} />

      <div className="mt-12">
        <RecommendationsPanel heading="You might also enjoy" />
      </div>
    </div>
  );
}
