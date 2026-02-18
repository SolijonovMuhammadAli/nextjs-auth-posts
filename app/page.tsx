import Link from 'next/link';
import { getSession } from '@/lib/auth/session';

export default async function HomePage() {
  const session = await getSession();

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Minimal Navbar */}
      <nav className="navbar">
        <div className="container navbar__inner">
          <Link href="/" className="navbar__brand">
            ✦ Posts App
          </Link>
          <div className="navbar__nav">
            {session ? (
              <>
                <span className="navbar__user">
                  {session.email}
                </span>
                <Link href="/dashboard" className="btn btn--primary btn--sm">
                  Dashboard
                </Link>
              </>
            ) : (
              <>
                <Link href="/login" className="btn btn--ghost btn--sm">
                  Login
                </Link>
                <Link href="/register" className="btn btn--primary btn--sm">
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero */}
      <main style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'var(--space-8) var(--space-4)',
        textAlign: 'center',
      }}>
        <div style={{ maxWidth: '600px' }}>
          <div style={{ fontSize: '3.5rem', marginBottom: 'var(--space-4)' }}>✦</div>
          <h1 style={{ fontSize: '2.75rem', fontWeight: 800, marginBottom: 'var(--space-4)', lineHeight: 1.2 }}>
            Production-Grade Next.js<br />Auth + CRUD
          </h1>
          <p style={{ fontSize: '1.125rem', marginBottom: 'var(--space-8)', color: 'var(--text-secondary)' }}>
            JWT authentication, role-based authorization, and a complete
            posts management system built with Next.js 15 App Router.
          </p>
          <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'center', flexWrap: 'wrap' }}>
            {session ? (
              <Link href="/dashboard" className="btn btn--primary btn--lg">
                Go to Dashboard →
              </Link>
            ) : (
              <>
                <Link href="/register" className="btn btn--primary btn--lg">
                  Get Started
                </Link>
                <Link href="/login" className="btn btn--secondary btn--lg">
                  Login
                </Link>
              </>
            )}
          </div>

          {/* Feature badges */}
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 'var(--space-2)',
            justifyContent: 'center',
            marginTop: 'var(--space-12)',
          }}>
            {[
              'JWT + httpOnly Cookies',
              'Role-Based Auth',
              'Server Actions',
              'MongoDB',
              'Zod Validation',
              'Rate Limiting',
              'App Router',
            ].map((tag) => (
              <span
                key={tag}
                style={{
                  background: 'var(--bg-tertiary)',
                  color: 'var(--text-secondary)',
                  padding: '4px 12px',
                  borderRadius: '100px',
                  fontSize: '0.8125rem',
                  fontWeight: 500,
                }}
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
