import { config } from '../config.js';

// Minimal CORS: only the configured frontend origin may call the API from a browser.
export function cors(req, res, next) {
  if (req.get('origin') === config.clientOrigin) {
    res.set({
      'Access-Control-Allow-Origin': config.clientOrigin,
      'Access-Control-Allow-Credentials': 'true',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Correlation-Id',
      'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
      'Access-Control-Expose-Headers': 'X-Cache, X-Correlation-Id, Retry-After',
      Vary: 'Origin',
    });
    if (req.method === 'OPTIONS') return res.sendStatus(204);
  }
  next();
}
