// Shared by middleware (edge) and server actions. Tokens are never readable from JavaScript.
export const ACCESS_COOKIE = 'df_access';
export const REFRESH_COOKIE = 'df_refresh';
export const ACCESS_MAX_AGE = 15 * 60;
export const REFRESH_MAX_AGE = 7 * 24 * 3600;

export const cookieOptions = (maxAge: number) => ({
  httpOnly: true,
  secure: process.env.COOKIE_SECURE !== 'false',
  sameSite: 'lax' as const,
  path: '/',
  maxAge,
});

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

// Reads the exp claim without verifying (verification is done by the backend on every call).
export function isExpired(token?: string, skewMs = 10_000) {
  if (!token) return true;
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return payload.exp * 1000 < Date.now() + skewMs;
  } catch {
    return true;
  }
}
