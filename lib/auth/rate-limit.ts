import { RateLimiterMemory } from 'rate-limiter-flexible';
import { RateLimitError } from '@/lib/errors';

// ==========================================
// RATE LIMITERS
// In production, use RateLimiterRedis or RateLimiterMongo
// ==========================================

// Auth endpoints: 5 attempts per 15 minutes
const authLimiter = new RateLimiterMemory({
  keyPrefix: 'auth',
  points: 5,
  duration: 15 * 60, // 15 minutes
  blockDuration: 15 * 60,
});

// General API: 100 requests per minute
const apiLimiter = new RateLimiterMemory({
  keyPrefix: 'api',
  points: 100,
  duration: 60,
});

// Post mutations: 20 per minute
const mutationLimiter = new RateLimiterMemory({
  keyPrefix: 'mutation',
  points: 20,
  duration: 60,
});

// ==========================================
// RATE LIMIT HELPERS
// ==========================================

export async function rateLimit(
  limiter: RateLimiterMemory,
  key: string
): Promise<void> {
  try {
    await limiter.consume(key);
  } catch {
    throw new RateLimitError();
  }
}

export async function rateLimitAuth(ip: string): Promise<void> {
  await rateLimit(authLimiter, ip);
}

export async function rateLimitApi(ip: string): Promise<void> {
  await rateLimit(apiLimiter, ip);
}

export async function rateLimitMutation(userId: string): Promise<void> {
  await rateLimit(mutationLimiter, userId);
}

// ==========================================
// GET CLIENT IP (for Server Actions)
// ==========================================

export async function getClientIp(): Promise<string> {
  try {
    const { headers } = await import('next/headers');
    const headersList = await headers();
    return (
      headersList.get('x-forwarded-for')?.split(',')[0]?.trim() ??
      headersList.get('x-real-ip') ??
      '127.0.0.1'
    );
  } catch {
    return '127.0.0.1';
  }
}
