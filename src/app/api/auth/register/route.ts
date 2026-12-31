import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { cookies } from 'next/headers';

import { prisma } from '@/lib/db';
import {
  ApiError,
  SESSION_COOKIE,
  handleApiError,
  sessionCookieOptions,
  signSessionToken,
} from '@/lib/auth';

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters').max(100),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, password } = registerSchema.parse(body);

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) throw new ApiError(409, 'An account with this email already exists.');

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { name, email, passwordHash, role: 'USER' },
      select: { id: true, name: true, email: true, role: true },
    });

    const token = await signSessionToken({
      userId: user.id,
      name: user.name,
      email: user.email,
      role: 'USER',
    });
    (await cookies()).set(SESSION_COOKIE, token, sessionCookieOptions);

    return Response.json({ user }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return Response.json({ error: error.issues[0]?.message ?? 'Invalid input' }, { status: 400 });
    }
    return handleApiError(error);
  }
}
