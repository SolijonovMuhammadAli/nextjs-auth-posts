'use client';

import { useTransition } from 'react';
import { logoutAction } from '@/lib/actions/auth.actions';

export default function LogoutButton() {
  const [isPending, startTransition] = useTransition();

  function handleLogout() {
    startTransition(async () => {
      await logoutAction();
    });
  }

  return (
    <button
      onClick={handleLogout}
      disabled={isPending}
      className={`btn btn--secondary btn--sm ${isPending ? 'btn--loading' : ''}`}
    >
      {isPending ? '' : 'Logout'}
    </button>
  );
}
