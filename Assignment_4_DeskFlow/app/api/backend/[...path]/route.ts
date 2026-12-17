import { cookies } from 'next/headers';
import { NextResponse, type NextRequest } from 'next/server';
import { API_URL } from '@/lib/config';
import { ACCESS_COOKIE } from '@/lib/cookies';

// Backend-for-frontend proxy: the browser calls /api/backend/<path>, this handler adds the
// access token from the httpOnly cookie and forwards to the Assignment 3 API.
// Authorization (roles, tenant) is still decided by the backend.
async function forward(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const token = (await cookies()).get(ACCESS_COOKIE)?.value;
  const res = await fetch(`${API_URL}/api/v1/${path.join('/')}${req.nextUrl.search}`, {
    method: req.method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: ['GET', 'HEAD'].includes(req.method) ? undefined : await req.text(),
    cache: 'no-store',
  });
  const headers = new Headers({ 'Content-Type': res.headers.get('content-type') ?? 'application/json' });
  const xCache = res.headers.get('x-cache');
  if (xCache) headers.set('X-Cache', xCache);
  return new NextResponse(res.status === 204 ? null : await res.text(), { status: res.status, headers });
}

export { forward as GET, forward as POST, forward as PATCH, forward as DELETE };
