import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { AppError } from '../errors.js';
import { tenantContext } from '../models/tenantPlugin.js';

// Verifies the JWT, then runs the rest of the request inside the tenant context.
// tenantId therefore always comes from the signed token, never from the request body.
export function auth(req, res, next) {
  try {
    const token = req.get('authorization')?.replace(/^Bearer /, '');
    const p = jwt.verify(token, config.jwtSecret);
    req.user = { id: p.sub, tenantId: p.tenantId, role: p.role, name: p.name };
  } catch {
    throw new AppError(401, 'UNAUTHORIZED', 'Missing or invalid access token');
  }
  tenantContext.run({ tenantId: req.user.tenantId }, next);
}

// Role-based access control: allow('admin', 'agent')
export const allow = (...roles) => (req, res, next) =>
  roles.includes(req.user.role) ? next() : next(new AppError(403, 'FORBIDDEN', 'You do not have permission'));
