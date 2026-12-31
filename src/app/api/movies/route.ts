import { prisma } from '@/lib/db';
import { handleApiError } from '@/lib/auth';

/**
 * GET /api/movies?q=&genre=&date=
 * Lists movies with their upcoming showtime count.
 * - q: matches title or genre (case-insensitive)
 * - genre: exact genre match
 * - date: YYYY-MM-DD; only movies with a showtime on that date
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = (searchParams.get('q') ?? '').trim();
    const genre = (searchParams.get('genre') ?? '').trim();
    const date = (searchParams.get('date') ?? '').trim();

    const now = new Date();
    const dayStart = /^\d{4}-\d{2}-\d{2}$/.test(date) ? new Date(`${date}T00:00:00`) : null;
    const dayEnd = dayStart ? new Date(dayStart.getTime() + 24 * 60 * 60 * 1000) : null;
    const effectiveStart = dayStart && dayStart > now ? dayStart : now;

    const movies = await prisma.movie.findMany({
      where: {
        ...(genre ? { genre: { equals: genre } } : {}),
        ...(q
          ? {
              OR: [
                { title: { contains: q } },
                { genre: { contains: q } },
                { description: { contains: q } },
              ],
            }
          : {}),
        ...(dayEnd
          ? { showtimes: { some: { startsAt: { gte: effectiveStart, lt: dayEnd } } } }
          : {}),
      },
      include: {
        showtimes: {
          where: {
            startsAt: { gte: now, ...(dayEnd ? { lt: dayEnd } : {}) },
          },
          orderBy: { startsAt: 'asc' },
          select: { id: true, startsAt: true, hall: true },
        },
      },
      orderBy: [{ featured: 'desc' }, { createdAt: 'desc' }],
    });

    const result = movies.map((movie) => ({
      ...movie,
      showtimeCount: movie.showtimes.length,
    }));

    return Response.json({ movies: result });
  } catch (error) {
    return handleApiError(error);
  }
}
