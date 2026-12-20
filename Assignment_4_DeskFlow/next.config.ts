import type { NextConfig } from 'next';

const isDev = process.env.NODE_ENV !== 'production';
const api = process.env.NEXT_PUBLIC_SOCKET_URL ?? 'http://localhost:5000';
const apiWs = api.replace(/^http/, 'ws');

// Content-Security-Policy: only load code/data from our own origin and the DeskFlow API.
// 'unsafe-inline' for scripts is needed by Next.js' inline bootstrap and the theme script;
// 'unsafe-eval' only in development (React Refresh).
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src 'self' ${api} ${apiWs}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join('; ');

const securityHeaders = [
  { key: 'Content-Security-Policy', value: csp },
  { key: 'X-Frame-Options', value: 'DENY' }, // clickjacking (older browsers)
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
];

const nextConfig: NextConfig = {
  // enables forbidden() + app/forbidden.tsx (real HTTP 403 page for /admin/users)
  experimental: { authInterrupts: true },
  poweredByHeader: false, // do not advertise "X-Powered-By: Next.js"
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
};

export default nextConfig;
