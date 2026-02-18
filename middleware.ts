import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

// ==========================================
// ROUTE PROTECTION MIDDLEWARE
// Uses edge-compatible jose library (not jsonwebtoken)
// Runs before every request matching the config
// ==========================================

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET ?? '');
const COOKIE_NAME = process.env.COOKIE_NAME ?? 'auth_token';

// Routes that require authentication
const PROTECTED_ROUTES = ['/dashboard', '/posts/new'];
// Routes that require admin role
const ADMIN_ROUTES = ['/admin'];
// Routes that should redirect logged-in users
const AUTH_ROUTES = ['/login', '/register'];

function isProtectedRoute(pathname: string): boolean {
  return PROTECTED_ROUTES.some((route) => pathname.startsWith(route));
}

function isAdminRoute(pathname: string): boolean {
  return ADMIN_ROUTES.some((route) => pathname.startsWith(route));
}

function isAuthRoute(pathname: string): boolean {
  return AUTH_ROUTES.some((route) => pathname.startsWith(route));
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(COOKIE_NAME)?.value;

  // ----------------------------------------
  // Verify JWT token (edge-compatible)
  // ----------------------------------------
  let payload: { sub: string; email: string; role: string } | null = null;

  if (token) {
    try {
      const { payload: jwtPayload } = await jwtVerify(token, JWT_SECRET, {
        issuer: 'nextjs-auth-posts',
        audience: 'web-client',
      });
      payload = jwtPayload as typeof payload;
    } catch {
      // Token invalid or expired — clear it
      const response = NextResponse.redirect(new URL('/login', request.url));
      response.cookies.delete(COOKIE_NAME);
      if (isProtectedRoute(pathname) || isAdminRoute(pathname)) {
        return response;
      }
    }
  }

  const isAuthenticated = !!payload;
  const isAdmin = payload?.role === 'admin';

  // ----------------------------------------
  // ADMIN routes — require admin role
  // ----------------------------------------
  if (isAdminRoute(pathname)) {
    if (!isAuthenticated) {
      const url = new URL('/login', request.url);
      url.searchParams.set('callbackUrl', pathname);
      return NextResponse.redirect(url);
    }
    if (!isAdmin) {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
  }

  // ----------------------------------------
  // PROTECTED routes — require authentication
  // ----------------------------------------
  if (isProtectedRoute(pathname)) {
    if (!isAuthenticated) {
      const url = new URL('/login', request.url);
      url.searchParams.set('callbackUrl', pathname);
      return NextResponse.redirect(url);
    }
  }

  // ----------------------------------------
  // AUTH routes — redirect if already logged in
  // ----------------------------------------
  if (isAuthRoute(pathname) && isAuthenticated) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  // ----------------------------------------
  // Pass user info to downstream via headers
  // ----------------------------------------
  const requestHeaders = new Headers(request.headers);
  if (payload) {
    requestHeaders.set('x-user-id', payload.sub ?? '');
    requestHeaders.set('x-user-email', payload.email ?? '');
    requestHeaders.set('x-user-role', payload.role ?? '');
  }

  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization)
     * - favicon.ico
     * - public files
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
