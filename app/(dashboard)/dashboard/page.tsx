import type { Metadata } from 'next';
import Link from 'next/link';
import { getSession } from '@/lib/auth/session';
import { PostService } from '@/lib/services/post.service';
import PostCard from '@/components/posts/PostCard';

export const metadata: Metadata = { title: 'Dashboard' };

// This page uses Next.js caching with tags
export const revalidate = 0; // Always dynamic for personalized content

export default async function DashboardPage() {
  const session = await getSession();

  if (!session) return null;

  // Fetch user's own posts
  const userPosts = await PostService.getUserPosts(session.id);
  const publishedCount = userPosts.filter((p) => p.published).length;
  const draftCount = userPosts.filter((p) => !p.published).length;

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-header__title">
            Welcome back 👋
          </h1>
          <p className="page-header__subtitle">
            Here&apos;s an overview of your content
          </p>
        </div>
        <Link href="/posts/new" className="btn btn--primary">
          + New Post
        </Link>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card__number">{userPosts.length}</div>
          <div className="stat-card__label">Total Posts</div>
        </div>
        <div className="stat-card">
          <div className="stat-card__number">{publishedCount}</div>
          <div className="stat-card__label">Published</div>
        </div>
        <div className="stat-card">
          <div className="stat-card__number">{draftCount}</div>
          <div className="stat-card__label">Drafts</div>
        </div>
        <div className="stat-card">
          <div className="stat-card__number">
            <span className={`badge badge--${session.role}`}>{session.role}</span>
          </div>
          <div className="stat-card__label">Your Role</div>
        </div>
      </div>

      <hr className="divider" />

      {/* Posts list */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-5)' }}>
        <h2>Your Posts</h2>
      </div>

      {userPosts.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state__icon">📝</div>
          <h3 className="empty-state__title">No posts yet</h3>
          <p className="empty-state__text">
            Create your first post to get started.
          </p>
          <Link href="/posts/new" className="btn btn--primary">
            Write your first post
          </Link>
        </div>
      ) : (
        <div className="posts-grid">
          {userPosts.map((post) => (
            <PostCard
              key={post._id.toString()}
              post={post}
              currentUserId={session.id}
              currentUserRole={session.role}
              showActions
            />
          ))}
        </div>
      )}
    </>
  );
}
