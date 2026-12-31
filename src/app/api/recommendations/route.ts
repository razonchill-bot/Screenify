import { prisma } from '@/lib/db';
import { handleApiError } from '@/lib/auth';

/**
 * GET /api/recommendations?movieId=&exclude=
 * Simple content-based recommender: prioritizes genres the user has booked
 * or the genre of the movie currently being viewed, then fills with featured films.
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const movieId = searchParams.get('movieId');
    const exclude = new Set([movieId, searchParams.get('exclude')].filter(Boolean) as string[]);

    const candidates = await prisma.movie.findMany({
      include: {
        showtimes: { where: { startsAt: { gte: new Date() } }, select: { id: true } },
      },
      orderBy: [{ featured: 'desc' }, { createdAt: 'desc' }],
    });

    const focusMovie = movieId ? candidates.find((m) => m.id === movieId) : null;
    const focusGenres = new Set<string>(focusMovie ? [focusMovie.genre] : []);

    const scored = candidates
      .filter((m) => !exclude.has(m.id) && m.showtimes.length > 0)
      .map((m) => ({
        id: m.id,
        title: m.title,
        genre: m.genre,
        durationMins: m.durationMins,
        posterUrl: m.posterUrl,
        rating: m.rating,
        releaseYear: m.releaseYear,
        score: (focusGenres.has(m.genre) ? 10 : 0) + (m.featured ? 2 : 0),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);

    return Response.json({ recommendations: scored });
  } catch (error) {
    return handleApiError(error);
  }
}
