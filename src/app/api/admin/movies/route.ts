import { z } from 'zod';

import { prisma } from '@/lib/db';
import { handleApiError, requireAdmin } from '@/lib/auth';

const movieSchema = z.object({
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().min(10).max(1500),
  genre: z.string().trim().min(2).max(50),
  durationMins: z.coerce.number().int().min(30).max(400),
  posterUrl: z.string().trim().min(1).max(300).default('/posters/midnight-orbit.svg'),
  language: z.string().trim().min(2).max(50).default('English'),
  rating: z.string().trim().min(1).max(10).default('PG'),
  releaseYear: z.coerce.number().int().min(1900).max(2100).optional(),
  featured: z.boolean().default(false),
});

/** GET /api/admin/movies — admin-only catalog listing. */
export async function GET() {
  try {
    await requireAdmin();
    const movies = await prisma.movie.findMany({
      orderBy: { createdAt: 'desc' },
      include: { _count: { select: { showtimes: true } } },
    });
    return Response.json({ movies });
  } catch (error) {
    return handleApiError(error);
  }
}

/** POST /api/admin/movies — admin-only: add a new movie. */
export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const data = movieSchema.parse(body);
    const movie = await prisma.movie.create({ data });
    return Response.json({ movie }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return Response.json({ error: error.issues[0]?.message ?? 'Invalid movie data' }, { status: 400 });
    }
    return handleApiError(error);
  }
}
