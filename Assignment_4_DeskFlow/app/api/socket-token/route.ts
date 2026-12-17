import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { ACCESS_COOKIE } from '@/lib/cookies';

// The Socket.IO server runs on another domain in the cloud deployment (Render), so the browser
// cannot send it the httpOnly cookie. This same-origin route hands the short-lived (15 min) access
// token to the socket handshake only. The long-lived refresh token never leaves the httpOnly cookie,
// and middleware.ts refreshes an expired access token before this handler runs.
export const dynamic = 'force-dynamic';

export async function GET() {
  const token = (await cookies()).get(ACCESS_COOKIE)?.value;
  if (!token) return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Not signed in' } }, { status: 401 });
  return NextResponse.json({ token }, { headers: { 'Cache-Control': 'no-store' } });
}
