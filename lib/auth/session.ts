import { verifyToken } from './jwt';
import { getAuthCookie } from './cookies';
import type { AuthUser, UserRole } from '@/lib/types';
import { AuthenticationError, AuthorizationError } from '@/lib/errors';

// ==========================================
// GET CURRENT SESSION
// Returns null if not authenticated (for conditional rendering)
// ==========================================

export async function getSession(): Promise<AuthUser | null> {
  try {
    const token = await getAuthCookie();
    if (!token) return null;

    const payload = verifyToken(token);
    return {
      id: payload.sub,
      email: payload.email,
      name: '', // Not stored in JWT — fetch from DB if needed
      role: payload.role,
    };
  } catch {
    return null;
  }
}

// ==========================================
// REQUIRE AUTH
// Throws if not authenticated (for Server Actions)
// ==========================================

export async function requireAuth(): Promise<AuthUser> {
  const session = await getSession();

  if (!session) {
    throw new AuthenticationError('You must be logged in to perform this action');
  }

  return session;
}

// ==========================================
// REQUIRE ROLE
// Throws if not authenticated or wrong role
// ==========================================

export async function requireRole(role: UserRole): Promise<AuthUser> {
  const session = await requireAuth();

  if (session.role !== role && session.role !== 'admin') {
    throw new AuthorizationError(
      `This action requires ${role} role or higher`
    );
  }

  return session;
}

// ==========================================
// REQUIRE ADMIN
// ==========================================

export async function requireAdmin(): Promise<AuthUser> {
  const session = await requireAuth();

  if (session.role !== 'admin') {
    throw new AuthorizationError('Admin access required');
  }

  return session;
}

// ==========================================
// CHECK OWNERSHIP
// User must own resource OR be admin
// ==========================================

export function checkOwnership(
  session: AuthUser,
  resourceOwnerId: string
): void {
  if (session.role === 'admin') return;

  if (session.id !== resourceOwnerId) {
    throw new AuthorizationError(
      'You do not have permission to modify this resource'
    );
  }
}
