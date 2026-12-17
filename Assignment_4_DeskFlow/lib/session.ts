import { cache } from 'react';
import { cookies } from 'next/headers';
import { ACCESS_COOKIE } from './cookies';
import { serverApi } from './server-api';
import type { User } from './types';

// Server-side session verification: the backend verifies the JWT and returns the current user.
// cache() = at most one /auth/me call per request, shared by layout and page.
export const getSession = cache(async (): Promise<User | null> => {
  if (!(await cookies()).get(ACCESS_COOKIE)) return null;
  try {
    return await serverApi<User>('/auth/me');
  } catch {
    return null;
  }
});
