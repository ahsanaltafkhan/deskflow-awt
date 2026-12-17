import { createClient } from 'redis';
import { config } from './config.js';
import { logger } from './logger.js';

// disableOfflineQueue: when Redis is down, commands fail immediately instead of hanging.
export const redis = createClient({
  url: config.redisUrl,
  disableOfflineQueue: true,
  socket: { connectTimeout: 1000, reconnectStrategy: (n) => Math.min(n * 200, 2000) },
});
redis.on('error', (err) => logger.warn('redis error', { error: err.code ?? err.message }));

// Not awaited on purpose: the API must start even if Redis is down.
// Without REDIS_URL (e.g. a cloud deployment with no Redis) the API simply runs uncached.
export const connectRedis = () => (config.redisUrl ? redis.connect().catch(() => {}) : undefined);

// Delete every cached response of one tenant (called after each write).
export async function invalidateTenant(tenantId) {
  if (!redis.isReady) return;
  try {
    const keys = [];
    for await (const key of redis.scanIterator({ MATCH: `cache:${tenantId}:*` })) keys.push(key);
    if (keys.length) await redis.del(keys);
  } catch (err) {
    logger.warn('cache invalidation failed', { error: err.message });
  }
}
