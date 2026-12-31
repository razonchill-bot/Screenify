import { prisma } from '@/lib/db';
import { ApiError, handleApiError, requireUser } from '@/lib/auth';

/** GET /api/bookings/:code — ticket details for the owner or an admin. */
export async function GET(
  _request: Request,
  context: { params: Promise<{ code: string }> },
) {
  try {
    const session = await requireUser();
    const { code } = await context.params;

    const booking = await prisma.booking.findUnique({
      where: { bookingCode: code },
      include: {
        seats: { orderBy: { seatLabel: 'asc' } },
        user: { select: { name: true, email: true } },
        showtime: {
          include: {
            movie: {
              select: {
                id: true,
                title: true,
                genre: true,
                posterUrl: true,
                durationMins: true,
                rating: true,
              },
            },
          },
        },
      },
    });

    if (!booking) throw new ApiError(404, 'Booking not found.');
    if (booking.userId !== session.userId && session.role !== 'ADMIN') {
      throw new ApiError(403, 'You do not have access to this booking.');
    }

    return Response.json({ booking });
  } catch (error) {
    return handleApiError(error);
  }
}
