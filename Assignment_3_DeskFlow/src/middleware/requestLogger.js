import { randomUUID } from 'node:crypto';
import { logger } from '../logger.js';

// Gives every request a correlation id and logs one structured line when it finishes.
export function requestLogger(req, res, next) {
  req.id = req.get('x-correlation-id') ?? randomUUID();
  res.set('X-Correlation-Id', req.id);
  const start = Date.now();
  res.on('finish', () =>
    logger.info('request', {
      correlationId: req.id,
      method: req.method,
      url: req.originalUrl,
      status: res.statusCode,
      ms: Date.now() - start,
    }),
  );
  next();
}
