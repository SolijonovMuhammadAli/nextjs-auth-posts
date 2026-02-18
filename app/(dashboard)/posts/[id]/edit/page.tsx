import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PostService } from '@/lib/services/post.service';
import { getSession } from '@/lib/auth/session';
import PostForm from '@/components/posts/PostForm';

export const metadata: Metadata = { title: 'Edit Post' };

interface EditPostPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditPostPage({ params }: EditPostPageProps) {
  const { id } = await params;
  const session = await getSession();

  if (!session) return null;

  let post;
  try {
    post = await PostService.getPost(id);
  } catch {
    notFound();
  }

  // Authorization: only owner or admin can edit
  const authorId = typeof post.author === 'string'
    ? post.author
    : (post.author as { _id: string })._id?.toString();

  const canEdit = session.role === 'admin' || session.id === authorId;

  if (!canEdit) {
    return (
      <div className="empty-state">
        <div className="empty-state__icon">🚫</div>
        <h3 className="empty-state__title">Access Denied</h3>
        <p className="empty-state__text">
          You don&apos;t have permission to edit this post.
        </p>
        <Link href="/dashboard" className="btn btn--primary">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="page-header">
        <div>
          <Link href="/dashboard" className="btn btn--ghost btn--sm" style={{ marginBottom: 'var(--space-2)' }}>
            ← Back
          </Link>
          <h1 className="page-header__title">Edit Post</h1>
        </div>
      </div>

      <div style={{ maxWidth: '720px' }}>
        <PostForm
          mode="edit"
          postId={id}
          defaultValues={{
            title: post.title,
            content: post.content,
            excerpt: post.excerpt,
            published: post.published,
          }}
        />
      </div>
    </>
  );
}
