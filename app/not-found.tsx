import Link from 'next/link';

export default function NotFound() {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center',
      padding: 'var(--space-4)',
    }}>
      <div>
        <div style={{ fontSize: '5rem', fontWeight: 800, color: 'var(--text-muted)' }}>
          404
        </div>
        <h1 style={{ marginBottom: 'var(--space-3)' }}>Page not found</h1>
        <p style={{ marginBottom: 'var(--space-6)', color: 'var(--text-secondary)' }}>
          The page you&apos;re looking for doesn&apos;t exist.
        </p>
        <Link href="/" className="btn btn--primary">
          Go home
        </Link>
      </div>
    </div>
  );
}
