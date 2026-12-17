import { ApiError } from './errors';

// Browser-side calls go to the Next.js route handler /api/backend/*, which adds the token
// from the httpOnly cookie on the server. The token never reaches client JavaScript.
export async function apiClient<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`/api/backend${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init.headers },
  });
  if (res.status === 204) return undefined as T;
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, body?.error?.message ?? 'Request failed', body?.error?.code);
  return body as T;
}
