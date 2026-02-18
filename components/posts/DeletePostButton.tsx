'use client';

import { useTransition } from 'react';
import { deletePostAction } from '@/lib/actions/post.actions';

interface DeletePostButtonProps {
  postId: string;
}

export default function DeletePostButton({ postId }: DeletePostButtonProps) {
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    if (!confirm('Are you sure you want to delete this post? This cannot be undone.')) {
      return;
    }

    startTransition(async () => {
      const result = await deletePostAction(postId);
      if (result && !result.success) {
        alert(result.error ?? 'Failed to delete post');
      }
    });
  }

  return (
    <button
      onClick={handleDelete}
      disabled={isPending}
      className={`btn btn--danger btn--sm ${isPending ? 'btn--loading' : ''}`}
      aria-label="Delete post"
    >
      {isPending ? '' : 'Delete'}
    </button>
  );
}
