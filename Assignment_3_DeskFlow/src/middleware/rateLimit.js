import { redis } from '../redis.js';
import { AppError } from '../errors.js';
import { config } from '../config.js';

// Real client IP. On Render, requests pass Cloudflare + Render's load balancer, so req.ip (from
// X-Forwarded-For) can be a different proxy hop on every request. Cloudflare overwrites
// CF-Connecting-IP / True-Client-IP with the real client address, so those are used when deployed.
const clientIp = (req) =>
  (config.trustProxy && (req.get('cf-connecting-ip') || req.get('true-client-ip'))) || req.ip;

// Max 5 login attempts per minute per IP + email. Fixed window counter in Redis.
// If Redis is down the limiter is skipped (fail open) so logins still work.
export async function loginLimiter(req, res, next) {
  if (!redis.isReady) return next();
  let blocked = false;
  try {
    const key = `rl:login:${clientIp(req)}:${String(req.body?.email).toLowerCase()}`;
    const attempts = await redis.incr(key);
    if (attempts === 1) await redis.expire(key, 60);
    if (attempts > 5) {
      res.set('Retry-After', String(Math.max(await redis.ttl(key), 1)));
      blocked = true;
    }
  } catch {
    return next();
  }
  next(blocked ? new AppError(429, 'TOO_MANY_REQUESTS', 'Too many login attempts, try again later') : undefined);
}
