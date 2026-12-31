import Link from 'next/link';
import { redirect } from 'next/navigation';

import { prisma } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { formatPrice } from '@/lib/seats';
import { formatShowtime } from '@/lib/format';
import { RecommendationsPanel } from '@/components/RecommendationsPanel';

export const dynamic = 'force-dynamic';

export default async function MyBookingsPage() {
  const session = await getSession();
  if (!session) redirect('/login?next=/my-bookings');

  const bookings = await prisma.booking.findMany({
    where: { userId: session.userId },
    include: {
      seats: { orderBy: { seatLabel: 'asc' } },
      showtime: { include: { movie: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Personal history</p>
          <h1 className="mt-1 font-display text-3xl font-bold text-ink">My Bookings</h1>
          <p className="mt-1 text-sm text-muted">{session.name} · {bookings.length} bookings</p>
        </div>
        <Link href="/" className="rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent-strong">
          Book another movie
        </Link>
      </div>

      {bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-surface p-12 text-center">
          <p className="font-display text-xl font-bold text-ink">No bookings yet</p>
          <p className="mt-1 text-sm text-muted">Pick a movie and reserve your favorite seats to see them here.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => {
            const isUpcoming = booking.showtime.startsAt >= new Date();
            return (
              <div
                key={booking.id}
                className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-4 shadow-sm sm:flex-row sm:items-center sm:p-5"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={booking.showtime.movie.posterUrl}
                  alt={`${booking.showtime.movie.title} poster`}
                  className="h-32 w-22 shrink-0 rounded-xl border border-line object-cover"
                />
                <div className="flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                      {booking.status}
                    </span>
                    <span className="rounded-full bg-surface-alt px-2.5 py-0.5 text-[11px] font-medium text-muted">
                      {isUpcoming ? 'Upcoming' : 'Past showtime'}
                    </span>
                    <span className="font-mono text-xs font-semibold text-accent-strong">
                      {booking.bookingCode}
                    </span>
                  </div>
                  <h2 className="font-display text-xl font-bold text-ink">{booking.showtime.movie.title}</h2>
                  <p className="text-sm text-muted">
                    {formatShowtime(booking.showtime.startsAt.toISOString())} · {booking.showtime.hall}
                  </p>
                  <p className="text-sm text-ink">
                    Seats: <strong>{booking.seats.map((s) => `${s.seatLabel} (${s.tier})`).join(', ')}</strong>
                  </p>
                </div>
                <div className="flex flex-col items-start gap-2 sm:items-end">
                  <p className="font-display text-xl font-bold text-ink">{formatPrice(booking.totalCents)}</p>
                  <Link
                    href={`/booking/${booking.bookingCode}`}
                    className="rounded-xl border border-accent px-4 py-2 text-sm font-semibold text-accent transition hover:bg-accent hover:text-white"
                  >
                    View eTicket
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-12">
        <RecommendationsPanel />
      </div>
    </div>
  );
}
