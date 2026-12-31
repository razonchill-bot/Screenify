import { z } from 'zod';

import { prisma } from '@/lib/db';
import { ApiError, handleApiError, requireAdmin } from '@/lib/auth';

const showtimeSchema = z.object({
  movieId: z.string().min(1),
  startsAt: z.string().datetime({ offset: true }).or(z.string().min(10)),
  hall: z.string().trim().min(2).max(60).default('Main Hall'),
});

/** GET /api/admin/showtimes — admin-only upcoming showtimes. */
export async function GET() {
  try {
    await requireAdmin();
    const showtimes = await prisma.showtime.findMany({
      where: { startsAt: { gte: new Date() } },
      include: { movie: { select: { id: true, title: true } }, _count: { select: { bookings: true } } },
      orderBy: { startsAt: 'asc' },
      take: 100,
    });
    return Response.json({ showtimes });
  } catch (error) {
    return handleApiError(error);
  }
}

/** POST /api/admin/showtimes — admin-only: schedule a showtime. */
export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const { movieId, startsAt, hall } = showtimeSchema.parse(body);

    const movie = await prisma.movie.findUnique({ where: { id: movieId } });
    if (!movie) throw new ApiError(404, 'Selected movie does not exist.');

    const startDate = new Date(startsAt);
    if (Number.isNaN(startDate.getTime())) throw new ApiError(400, 'Invalid date/time.');
    if (startDate <= new Date()) throw new ApiError(400, 'Showtime must be in the future.');

    const showtime = await prisma.showtime.create({
      data: { movieId, startsAt: startDate, hall },
      include: { movie: { select: { title: true } } },
    });
    return Response.json({ showtime }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return Response.json({ error: error.issues[0]?.message ?? 'Invalid showtime data' }, { status: 400 });
    }
    return handleApiError(error);
  }
}
