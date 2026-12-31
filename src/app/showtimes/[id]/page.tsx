import Link from 'next/link';
import { notFound } from 'next/navigation';

import { prisma } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { formatShowtime } from '@/lib/format';
import { BookingBoard } from '@/components/BookingBoard';

export const dynamic = 'force-dynamic';

export default async function ShowtimeBookingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [showtime, session] = await Promise.all([
    prisma.showtime.findUnique({
      where: { id },
      include: { movie: true },
    }),
    getSession(),
  ]);

  if (!showtime) notFound();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-6 flex flex-col gap-2">
        <Link href={`/movies/${showtime.movie.id}`} className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-accent">
          ← Back to {showtime.movie.title}
        </Link>
        <h1 className="font-display text-3xl font-medium text-ink sm:text-4xl">
          {showtime.movie.title}
        </h1>
        <p className="text-sm text-muted">
          {formatShowtime(showtime.startsAt.toISOString())} · {showtime.hall}
        </p>
      </div>

      <BookingBoard showtimeId={showtime.id} user={session} />
    </div>
  );
}
