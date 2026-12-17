import { redis } from '../redis.js';

// Caches a GET response for 60 s. Key = tenant + scope + full URL (incl. query string).
// Customers only see their own tickets, so their cache entries are separate (scope = userId).
export async function cache(req, res, next) {
  if (!redis.isReady) {
    res.set('X-Cache', 'BYPASS'); // Redis down: skip the cache, keep serving
    return next();
  }
  const scope = req.user.role === 'customer' ? req.user.id : 'all';
  const key = `cache:${req.user.tenantId}:${scope}:${req.originalUrl}`;
  try {
    const hit = await redis.get(key);
    if (hit) {
      res.set('X-Cache', 'HIT');
      return res.json(JSON.parse(hit));
    }
  } catch {
    return next();
  }
  res.set('X-Cache', 'MISS');
  const json = res.json.bind(res);
  res.json = (body) => {
    if (res.statusCode === 200) redis.setEx(key, 60, JSON.stringify(body)).catch(() => {});
    return json(body);
  };
  next();
}
