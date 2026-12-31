import { prisma } from '@/lib/db';
import { ApiError, handleApiError } from '@/lib/auth';
import { TIER_PRICES, buildSeatLayout, getAllowedTiersForSeat } from '@/lib/seats';

/**
 * GET /api/showtimes/:id/seats
 * Returns the hall layout, pricing tiers per seat, and currently booked seat labels.
 */
export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const showtime = await prisma.showtime.findUnique({
      where: { id },
      include: { movie: { select: { id: true, title: true, posterUrl: true, durationMins: true } } },
    });
    if (!showtime) throw new ApiError(404, 'Showtime not found.');

    const booked = await prisma.bookingSeat.findMany({
      where: { showtimeId: id },
      select: { seatLabel: true, tier: true },
    });

    const layout = buildSeatLayout().map((row) => ({
      ...row,
      seats: row.seats.map((seatLabel) => ({
        label: seatLabel,
        tiers: getAllowedTiersForSeat(seatLabel).map((tier) => ({
          tier,
          priceCents: TIER_PRICES[tier].priceCents,
        })),
      })),
    }));

    return Response.json({
      showtime: {
        id: showtime.id,
        startsAt: showtime.startsAt,
        hall: showtime.hall,
        movie: showtime.movie,
      },
      layout,
      bookedSeats: booked.map((b) => b.seatLabel),
      tierPrices: TIER_PRICES,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
