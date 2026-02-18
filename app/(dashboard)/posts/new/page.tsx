import type { Metadata } from 'next';
import Link from 'next/link';
import PostForm from '@/components/posts/PostForm';

export const metadata: Metadata = { title: 'New Post' };

export default function NewPostPage() {
  return (
    <>
      <div className="page-header">
        <div>
          <Link href="/dashboard" className="btn btn--ghost btn--sm" style={{ marginBottom: 'var(--space-2)' }}>
            ← Back
          </Link>
          <h1 className="page-header__title">Create New Post</h1>
        </div>
      </div>

      <div style={{ maxWidth: '720px' }}>
        <PostForm mode="create" />
      </div>
    </>
  );
}
