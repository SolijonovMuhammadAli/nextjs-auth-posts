import { cookies } from 'next/headers';
import type { ResponseCookie } from 'next/dist/compiled/@edge-runtime/cookies';

// ==========================================
// COOKIE CONFIGURATION
// ==========================================

export const COOKIE_NAME = process.env.COOKIE_NAME ?? 'auth_token';
const COOKIE_MAX_AGE = parseInt(process.env.COOKIE_MAX_AGE ?? '604800', 10); // 7 days
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

const COOKIE_OPTIONS: Partial<ResponseCookie> = {
  httpOnly: true,
  secure: IS_PRODUCTION,
  sameSite: 'lax',
  maxAge: COOKIE_MAX_AGE,
  path: '/',
};

// ==========================================
// SET COOKIE
// ==========================================

export async function setAuthCookie(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, COOKIE_OPTIONS);
}

// ==========================================
// GET COOKIE
// ==========================================

export async function getAuthCookie(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get(COOKIE_NAME)?.value;
}

// ==========================================
// DELETE COOKIE
// ==========================================

export async function deleteAuthCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}
