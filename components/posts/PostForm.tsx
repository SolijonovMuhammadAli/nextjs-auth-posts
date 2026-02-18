'use client';

import { useActionState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { createPostAction, updatePostAction } from '@/lib/actions/post.actions';
import type { ActionResult, IPost } from '@/lib/types';

interface PostFormProps {
  mode: 'create' | 'edit';
  postId?: string;
  defaultValues?: {
    title?: string;
    content?: string;
    excerpt?: string;
    published?: boolean;
  };
}

export default function PostForm({ mode, postId, defaultValues }: PostFormProps) {
  const router = useRouter();

  // Bind updatePostAction to postId for edit mode
  const boundUpdateAction = useCallback(
    (prevState: ActionResult<IPost> | null, formData: FormData) => {
      if (!postId) return Promise.resolve({ success: false as const, error: 'No post ID' });
      return updatePostAction(postId, prevState, formData);
    },
    [postId]
  );

  const action = mode === 'create' ? createPostAction : boundUpdateAction;

  const [state, formAction, isPending] = useActionState<
    ActionResult<IPost> | null,
    FormData
  >(action, null);

  useEffect(() => {
    if (state?.success) {
      router.push('/dashboard');
      router.refresh();
    }
  }, [state, router]);

  const fieldErrors = !state?.success ? state?.fieldErrors : undefined;

  return (
    <div className="card card--elevated">
      <form action={formAction} noValidate>
        {state && !state.success && (
          <div className="alert alert--error" style={{ marginBottom: 'var(--space-5)' }}>
            {state.error}
          </div>
        )}

        {state?.success && (
          <div className="alert alert--success" style={{ marginBottom: 'var(--space-5)' }}>
            {state.message}
          </div>
        )}

        <div className="form-group">
          <label htmlFor="title" className="form-label form-label--required">
            Title
          </label>
          <input
            id="title"
            name="title"
            type="text"
            required
            defaultValue={defaultValues?.title ?? ''}
            className={`form-input ${fieldErrors?.title ? 'form-input--error' : ''}`}
            placeholder="Enter post title"
          />
          {fieldErrors?.title && (
            <p className="form-error">{fieldErrors.title[0]}</p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="excerpt" className="form-label">
            Excerpt
          </label>
          <input
            id="excerpt"
            name="excerpt"
            type="text"
            defaultValue={defaultValues?.excerpt ?? ''}
            className="form-input"
            placeholder="Short description (optional)"
          />
          <p className="form-hint">If empty, auto-generated from content</p>
        </div>

        <div className="form-group">
          <label htmlFor="content" className="form-label form-label--required">
            Content
          </label>
          <textarea
            id="content"
            name="content"
            required
            rows={12}
            defaultValue={defaultValues?.content ?? ''}
            className={`form-textarea ${fieldErrors?.content ? 'form-textarea--error' : ''}`}
            placeholder="Write your post content here..."
          />
          {fieldErrors?.content && (
            <p className="form-error">{fieldErrors.content[0]}</p>
          )}
        </div>

        <div className="form-group">
          <div className="form-checkbox-group">
            <input
              id="published"
              name="published"
              type="checkbox"
              value="true"
              defaultChecked={defaultValues?.published ?? false}
              className="form-checkbox"
            />
            <label htmlFor="published" className="form-label" style={{ margin: 0 }}>
              Publish immediately
            </label>
          </div>
          <p className="form-hint">Unchecked posts are saved as drafts</p>
        </div>

        <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'flex-end' }}>
          <a href="/dashboard" className="btn btn--secondary">
            Cancel
          </a>
          <button
            type="submit"
            disabled={isPending}
            className={`btn btn--primary ${isPending ? 'btn--loading' : ''}`}
          >
            {isPending ? '' : mode === 'create' ? 'Create Post' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
