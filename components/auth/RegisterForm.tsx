'use client';

import { useActionState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { registerAction } from '@/lib/actions/auth.actions';
import type { ActionResult, AuthUser } from '@/lib/types';

export default function RegisterForm() {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState<
    ActionResult<AuthUser> | null,
    FormData
  >(registerAction, null);

  useEffect(() => {
    if (state?.success) {
      router.push('/dashboard');
      router.refresh();
    }
  }, [state, router]);

  const fieldErrors = !state?.success ? state?.fieldErrors : undefined;

  return (
    <form action={formAction} noValidate>
      {state && !state.success && (
        <div className="alert alert--error" style={{ marginBottom: 'var(--space-5)' }}>
          {state.error}
        </div>
      )}

      <div className="form-group">
        <label htmlFor="name" className="form-label form-label--required">
          Full name
        </label>
        <input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          required
          className={`form-input ${fieldErrors?.name ? 'form-input--error' : ''}`}
          placeholder="John Doe"
        />
        {fieldErrors?.name && (
          <p className="form-error">{fieldErrors.name[0]}</p>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="email" className="form-label form-label--required">
          Email address
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className={`form-input ${fieldErrors?.email ? 'form-input--error' : ''}`}
          placeholder="you@example.com"
        />
        {fieldErrors?.email && (
          <p className="form-error">{fieldErrors.email[0]}</p>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="password" className="form-label form-label--required">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          className={`form-input ${fieldErrors?.password ? 'form-input--error' : ''}`}
          placeholder="Min 8 chars, uppercase, number"
        />
        {fieldErrors?.password && (
          <p className="form-error">{fieldErrors.password[0]}</p>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="confirmPassword" className="form-label form-label--required">
          Confirm password
        </label>
        <input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
          className={`form-input ${fieldErrors?.confirmPassword ? 'form-input--error' : ''}`}
          placeholder="Repeat your password"
        />
        {fieldErrors?.confirmPassword && (
          <p className="form-error">{fieldErrors.confirmPassword[0]}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className={`btn btn--primary btn--full btn--lg ${isPending ? 'btn--loading' : ''}`}
      >
        {isPending ? '' : 'Create Account'}
      </button>
    </form>
  );
}
