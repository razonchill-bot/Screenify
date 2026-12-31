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

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
      <section className="hero-glow mb-10 rounded-3xl border border-line bg-surface px-6 py-10 sm:px-12 sm:py-14">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-accent">
          Your seat awaits
        </p>
        <h1 className="max-w-2xl font-display text-4xl font-bold leading-tight text-ink sm:text-5xl">
          Movie nights, booked in a few clicks.
        </h1>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-muted">
          Browse what&apos;s showing, pick your exact seat on the hall map, and walk in with a QR eTicket.
          No queues, no guesswork.
        </p>
        <div className="mt-6 flex flex-wrap gap-3 text-xs text-muted">
          <span className="rounded-full border border-line bg-bg px-3 py-1.5">
            {movies.length} films showing
          </span>
          <span className="rounded-full border border-line bg-bg px-3 py-1.5">
            Seats from {formatPrice(TIER_PRICES.CHILD.priceCents)}
          </span>
          <span className="rounded-full border border-line bg-bg px-3 py-1.5">
            Instant QR eTicket
          </span>
        </div>
      </section>

      <MovieExplorer initialMovies={catalog} genres={genres} />

      <div className="mt-12">
        <RecommendationsPanel heading="You might also enjoy" />
      </div>
    </div>
  );
}
