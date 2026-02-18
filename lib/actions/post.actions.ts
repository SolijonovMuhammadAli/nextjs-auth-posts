'use server';

import { redirect } from 'next/navigation';
import { PostService } from '@/lib/services/post.service';
import { handleActionError } from '@/lib/errors';
import { rateLimitMutation } from '@/lib/auth/rate-limit';
import { requireAuth } from '@/lib/auth/session';
import type { ActionResult, IPost } from '@/lib/types';

// ==========================================
// CREATE POST ACTION
// ==========================================

export async function createPostAction(
  _prevState: ActionResult<IPost> | null,
  formData: FormData
): Promise<ActionResult<IPost>> {
  try {
    const session = await requireAuth();
    await rateLimitMutation(session.id);

    const rawData = {
      title: formData.get('title'),
      content: formData.get('content'),
      excerpt: formData.get('excerpt') || undefined,
      published: formData.get('published') === 'true',
    };

    const post = await PostService.createPost(rawData);

    return {
      success: true,
      data: post,
      message: 'Post created successfully!',
    };
  } catch (error) {
    const { error: errorMessage, fieldErrors } = handleActionError(error);
    return { success: false, error: errorMessage, fieldErrors };
  }
}

// ==========================================
// UPDATE POST ACTION
// ==========================================

export async function updatePostAction(
  id: string,
  _prevState: ActionResult<IPost> | null,
  formData: FormData
): Promise<ActionResult<IPost>> {
  try {
    const session = await requireAuth();
    await rateLimitMutation(session.id);

    const rawData = {
      title: formData.get('title') || undefined,
      content: formData.get('content') || undefined,
      excerpt: formData.get('excerpt') || undefined,
      published: formData.get('published') === 'true',
    };

    const post = await PostService.updatePost(id, rawData);

    return {
      success: true,
      data: post,
      message: 'Post updated successfully!',
    };
  } catch (error) {
    const { error: errorMessage, fieldErrors } = handleActionError(error);
    return { success: false, error: errorMessage, fieldErrors };
  }
}

// ==========================================
// DELETE POST ACTION
// ==========================================

export async function deletePostAction(id: string): Promise<ActionResult<void>> {
  try {
    await PostService.deletePost(id);
    redirect('/dashboard');
  } catch (error) {
    // redirect throws — let it propagate
    if ((error as Error).message === 'NEXT_REDIRECT') throw error;
    const { error: errorMessage } = handleActionError(error);
    return { success: false, error: errorMessage };
  }
}
