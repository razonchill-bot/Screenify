import { prisma } from '@/lib/db';
import { ApiError, handleApiError } from '@/lib/auth';

/** GET /api/movies/:id — movie details plus upcoming showtimes. */
export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const movie = await prisma.movie.findUnique({
      where: { id },
      include: {
        showtimes: {
          where: { startsAt: { gte: new Date() } },
          orderBy: { startsAt: 'asc' },
        },
      },
    });
    if (!movie) throw new ApiError(404, 'Movie not found.');
    return Response.json({ movie });
  } catch (error) {
    return handleApiError(error);
  }
}
