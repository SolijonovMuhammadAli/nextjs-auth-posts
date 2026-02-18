import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth/session';
import LogoutButton from '@/components/auth/LogoutButton';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Server-side auth check (middleware handles redirect, but double-check here)
  const session = await getSession();

  if (!session) {
    redirect('/login');
  }

  return (
    <>
      <nav className="navbar">
        <div className="container navbar__inner">
          <Link href="/" className="navbar__brand">
            ✦ Posts App
          </Link>

          <div className="navbar__nav">
            <Link href="/dashboard" className="btn btn--ghost btn--sm">
              Dashboard
            </Link>
            <Link href="/posts/new" className="btn btn--ghost btn--sm">
              New Post
            </Link>

            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
              <span className="navbar__user">{session.email}</span>
              <span className={`badge badge--${session.role}`}>
                {session.role}
              </span>
            </div>

            <LogoutButton />
          </div>
        </div>
      </nav>

      <main className="page">
        <div className="container">{children}</div>
      </main>
    </>
  );
}
