import { redis } from '../redis.js';
import { AppError } from '../errors.js';

// Max 5 login attempts per minute per IP + email. Fixed window counter in Redis.
// If Redis is down the limiter is skipped (fail open) so logins still work.
export async function loginLimiter(req, res, next) {
  if (!redis.isReady) return next();
  let blocked = false;
  try {
    const key = `rl:login:${req.ip}:${String(req.body?.email).toLowerCase()}`;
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
