import { NextResponse, type NextRequest } from 'next/server';
import { ACCESS_COOKIE, ACCESS_MAX_AGE, REFRESH_COOKIE, REFRESH_MAX_AGE, cookieOptions, isExpired, type TokenPair } from './lib/cookies';

const API_URL = process.env.API_URL ?? 'http://localhost:5000';
const PROTECTED = ['/dashboard', '/tickets', '/admin', '/api/backend', '/api/socket-token'];
const AUTH_PAGES = ['/login', '/register'];

// 1. Protected routes need a session.  2. An expired access token is refreshed silently with the
// refresh token (rotation: the backend returns a NEW refresh token every time).
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const access = req.cookies.get(ACCESS_COOKIE)?.value;
  const refresh = req.cookies.get(REFRESH_COOKIE)?.value;
  const isProtected = PROTECTED.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  const hasSession = !isExpired(access) || !!refresh;

  if (AUTH_PAGES.includes(pathname)) {
    return hasSession ? NextResponse.redirect(new URL('/dashboard', req.url)) : NextResponse.next();
  }
  if (!isProtected || !isExpired(access)) return NextResponse.next();

  if (refresh) {
    const r = await fetch(`${API_URL}/api/v1/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: refresh }),
    }).catch(() => null);
    if (r?.ok) {
      const t = (await r.json()) as TokenPair;
      // make the new token visible to this request (server components) ...
      req.cookies.set(ACCESS_COOKIE, t.accessToken);
      req.cookies.set(REFRESH_COOKIE, t.refreshToken);
      const res = NextResponse.next({ request: { headers: req.headers } });
      // ... and store it in the browser
      res.cookies.set(ACCESS_COOKIE, t.accessToken, cookieOptions(ACCESS_MAX_AGE));
      res.cookies.set(REFRESH_COOKIE, t.refreshToken, cookieOptions(REFRESH_MAX_AGE));
      return res;
    }
  }

  const res = pathname.startsWith('/api/')
    ? NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Session expired' } }, { status: 401 })
    : NextResponse.redirect(new URL(`/login?next=${encodeURIComponent(pathname)}`, req.url));
  res.cookies.delete(ACCESS_COOKIE);
  res.cookies.delete(REFRESH_COOKIE);
  return res;
}

export const config = { matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'] };
