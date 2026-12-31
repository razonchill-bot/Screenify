import crypto from 'node:crypto';
import { Prisma } from '@prisma/client';
import { z } from 'zod';

import { prisma } from '@/lib/db';
import { ApiError, handleApiError, requireUser } from '@/lib/auth';
import { TIER_PRICES, getAllowedTiersForSeat, isValidSeatLabel } from '@/lib/seats';

const seatSchema = z.object({
  seatLabel: z.string(),
  tier: z.enum(['VIP', 'ADULT', 'CHILD']),
});

const bookingSchema = z.object({
  showtimeId: z.string().min(1),
  seats: z.array(seatSchema).min(1, 'Select at least one seat').max(20, 'Max 20 seats per booking'),
  paymentMethod: z.literal('SIMULATED').optional(),
});

/** GET /api/bookings — booking history for the signed-in user. */
export async function GET() {
  try {
    const session = await requireUser();
    const bookings = await prisma.booking.findMany({
      where: { userId: session.userId },
      include: {
        seats: { orderBy: { seatLabel: 'asc' } },
        showtime: {
          include: {
            movie: {
              select: { id: true, title: true, genre: true, posterUrl: true, durationMins: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    return Response.json({ bookings });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * POST /api/bookings — creates a confirmed booking with simulated payment.
 * The server validates every seat and recalculates the total independently.
 * A unique (showtimeId, seatLabel) constraint prevents double-booking races.
 */
export async function POST(request: Request) {
  try {
    const session = await requireUser();
    const body = await request.json();
    const { showtimeId, seats } = bookingSchema.parse(body);

    const showtime = await prisma.showtime.findUnique({
      where: { id: showtimeId },
      include: { movie: { select: { title: true } } },
    });
    if (!showtime) throw new ApiError(404, 'Showtime not found.');
    if (showtime.startsAt <= new Date()) {
      throw new ApiError(400, 'This showtime has already started.');
    }

    const seen = new Set<string>();
    for (const seat of seats) {
      if (!isValidSeatLabel(seat.seatLabel)) {
        throw new ApiError(400, `Invalid seat label: ${seat.seatLabel}`);
      }
      if (!getAllowedTiersForSeat(seat.seatLabel).includes(seat.tier)) {
        throw new ApiError(400, `Ticket tier ${seat.tier} is not valid for seat ${seat.seatLabel}.`);
      }
      if (seen.has(seat.seatLabel)) {
        throw new ApiError(400, `Duplicate seat selected: ${seat.seatLabel}`);
      }
      seen.add(seat.seatLabel);
    }

    // Server-side price calculation (client totals are never trusted).
    const pricedSeats = seats.map((seat) => ({
      ...seat,
      priceCents: TIER_PRICES[seat.tier].priceCents,
    }));
    const totalCents = pricedSeats.reduce((sum, s) => sum + s.priceCents, 0);

    const bookingCode = `SCF-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    const booking = await prisma.$transaction(async (tx) => {
      const created = await tx.booking.create({
        data: {
          bookingCode,
          userId: session.userId,
          showtimeId,
          totalCents,
          status: 'CONFIRMED',
          paymentMethod: 'SIMULATED',
        },
      });
      await tx.bookingSeat.createMany({
        data: pricedSeats.map((s) => ({
          bookingId: created.id,
          showtimeId,
          seatLabel: s.seatLabel,
          tier: s.tier,
          priceCents: s.priceCents,
        })),
      });
      return created;
    });

    return Response.json(
      {
        booking: {
          id: booking.id,
          bookingCode: booking.bookingCode,
          totalCents: booking.totalCents,
          status: booking.status,
          movieTitle: showtime.movie.title,
          startsAt: showtime.startsAt,
          hall: showtime.hall,
          seats: pricedSeats,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return Response.json({ error: error.issues[0]?.message ?? 'Invalid input' }, { status: 400 });
    }
    // Unique constraint violation on (showtimeId, seatLabel) => seat already taken.
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return Response.json(
        { error: 'One or more selected seats were just booked by someone else. Please refresh and choose again.' },
        { status: 409 },
      );
    }
    return handleApiError(error);
  }
}
