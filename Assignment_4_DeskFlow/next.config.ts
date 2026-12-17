import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // enables forbidden() + app/forbidden.tsx (real HTTP 403 page for /admin/users)
  experimental: { authInterrupts: true },
};

export default nextConfig;
