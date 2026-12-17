'use client';

import { logoutAction } from '@/app/actions/auth';
import { disconnectSocket } from '@/hooks/useSocket';

export function LogoutButton() {
  return (
    <form action={logoutAction} onSubmit={() => disconnectSocket()}>
      <button type="submit" className="btn-secondary px-3 py-1.5">
        Log out
      </button>
    </form>
  );
}
