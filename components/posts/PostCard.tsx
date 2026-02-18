import Link from 'next/link';
import type { IPost, IUser, UserRole } from '@/lib/types';
import DeletePostButton from './DeletePostButton';

interface PostCardProps {
  post: IPost;
  currentUserId?: string;
  currentUserRole?: UserRole;
  showActions?: boolean;
}

function formatDate(date: Date | string) {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function PostCard({
  post,
  currentUserId,
  currentUserRole,
  showActions = false,
}: PostCardProps) {
  const authorId =
    typeof post.author === 'string'
      ? post.author
      : (post.author as IUser)?._id?.toString();

  const authorName =
    typeof post.author === 'object'
      ? (post.author as IUser)?.name
      : 'Unknown';

  const canModify =
    showActions &&
    currentUserId &&
    (currentUserRole === 'admin' || currentUserId === authorId);

  return (
    <article className="post-card">
      <div className="post-card__meta">
        <span>{authorName}</span>
        <span>·</span>
        <time>{formatDate(post.createdAt)}</time>
        <span>·</span>
        <span className={`badge badge--${post.published ? 'published' : 'draft'}`}>
          {post.published ? 'Published' : 'Draft'}
        </span>
      </div>

      <h2 className="post-card__title">
        <Link href={`/posts/${post._id}`}>{post.title}</Link>
      </h2>

      {post.excerpt && (
        <p className="post-card__excerpt">{post.excerpt}</p>
      )}

      <div className="post-card__footer">
        <Link href={`/posts/${post._id}`} className="btn btn--ghost btn--sm">
          Read more →
        </Link>

        {canModify && (
          <div className="post-card__actions">
            <Link
              href={`/posts/${post._id}/edit`}
              className="btn btn--secondary btn--sm"
            >
              Edit
            </Link>
            <DeletePostButton postId={post._id.toString()} />
          </div>
        )}
      </div>
    </article>
  );
}
