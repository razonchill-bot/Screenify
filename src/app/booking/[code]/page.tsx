import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';

import { prisma } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { ETicket } from '@/components/ETicket';
import { RecommendationsPanel } from '@/components/RecommendationsPanel';
import type { BookingRecord } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function BookingConfirmationPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const session = await getSession();
  if (!session) redirect('/login');

  const { code } = await params;
  const booking = await prisma.booking.findUnique({
    where: { bookingCode: code },
    include: {
      seats: { orderBy: { seatLabel: 'asc' } },
      user: { select: { name: true, email: true } },
      showtime: {
        include: {
          movie: true,
        },
      },
    },
  });

  if (!booking) notFound();
  if (booking.userId !== session.userId && session.role !== 'ADMIN') notFound();

  const record: BookingRecord = {
    ...booking,
    createdAt: booking.createdAt.toISOString(),
    showtime: {
      ...booking.showtime,
      startsAt: booking.showtime.startsAt.toISOString(),
    },
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-8 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-6 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500 text-white">
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="m5 13 4 4L19 7" />
          </svg>
        </div>
        <h1 className="font-display text-3xl font-bold text-ink">Booking Confirmed!</h1>
        <p className="mt-2 text-sm text-muted">
          Your seats are reserved. Show the QR code below at the cinema entrance.
        </p>
      </div>

      <ETicket booking={record} />

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/my-bookings" className="rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-accent-strong">
          View My Bookings
        </Link>
        <Link href="/" className="rounded-xl border border-line px-5 py-2.5 text-sm font-semibold text-ink hover:border-accent">
          Browse More Movies
        </Link>
      </div>

      <div className="mt-12">
        <RecommendationsPanel movieId={booking.showtime.movie.id} />
      </div>
    </div>
  );
}
