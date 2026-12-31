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
  type UserRole,
} from '@/lib/auth';

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password } = loginSchema.parse(body);

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      throw new ApiError(401, 'Invalid email or password.');
    }

    const role = user.role as UserRole;
    const token = await signSessionToken({
      userId: user.id,
      name: user.name,
      email: user.email,
      role,
    });
    (await cookies()).set(SESSION_COOKIE, token, sessionCookieOptions);

    return Response.json({
      user: { id: user.id, name: user.name, email: user.email, role },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return Response.json({ error: error.issues[0]?.message ?? 'Invalid input' }, { status: 400 });
    }
    return handleApiError(error);
  }
}
