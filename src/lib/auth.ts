/**
 * Authentication & authorization helpers (server-side only).
 *
 * Sessions are signed JWTs stored in an httpOnly cookie. The role claim is
 * verified from the signature on every request; admin API route handlers call
 * requireAdmin() so role enforcement never depends on hiding UI elements.
 */
import { cookies } from 'next/headers';
import { SignJWT, jwtVerify } from 'jose';

import { prisma } from '@/lib/db';

export const SESSION_COOKIE = 'screenify_session';
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

export type UserRole = 'USER' | 'ADMIN';

export interface SessionPayload {
  userId: string;
  email: string;
  name: string;
  role: UserRole;
}

/** Thrown by route handlers to produce a consistent JSON error response. */
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/** Converts thrown errors into a JSON Response for API route handlers. */
export function handleApiError(error: unknown): Response {
  if (error instanceof ApiError) {
    return Response.json({ error: error.message }, { status: error.status });
  }
  console.error('[Screenify API error]', error);
  return Response.json({ error: 'Internal server error' }, { status: 500 });
}

function getSecretKey(): Uint8Array {
  const secret = process.env.AUTH_SECRET || 'screenify-local-dev-secret-change-me-32-chars';
  return new TextEncoder().encode(secret);
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(getSecretKey());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (
      typeof payload.userId !== 'string' ||
      typeof payload.email !== 'string' ||
      typeof payload.name !== 'string' ||
      (payload.role !== 'USER' && payload.role !== 'ADMIN')
    ) {
      return null;
    }
    return {
      userId: payload.userId,
      email: payload.email,
      name: payload.name,
      role: payload.role,
    };
  } catch {
    return null;
  }
}

/** Reads and verifies the session cookie, then confirms the user still exists in DB. */
export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const payload = await verifySessionToken(token);
  if (!payload) return null;

  // Ensure deleted users / downgraded roles cannot keep using stale tokens.
  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: { id: true, email: true, name: true, role: true },
  });
  if (!user) return null;

  return {
    userId: user.id,
    email: user.email,
    name: user.name,
    role: user.role as UserRole,
  };
}

/** Requires a signed-in user; otherwise throws 401. */
export async function requireUser(): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) throw new ApiError(401, 'Please sign in to continue.');
  return session;
}

/** Requires an admin account; enforces role on the server (403 for normal users). */
export async function requireAdmin(): Promise<SessionPayload> {
  const session = await requireUser();
  if (session.role !== 'ADMIN') {
    throw new ApiError(403, 'Administrator access required.');
  }
  return session;
}

/** Cookie options shared by login and register endpoints. */
export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge: SESSION_MAX_AGE_SECONDS,
};
