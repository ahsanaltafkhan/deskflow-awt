import { Router } from 'express';
import { auth, allow } from '../middleware/auth.js';
import { cache } from '../middleware/cache.js';
import { loginLimiter } from '../middleware/rateLimit.js';
import * as tenant from '../controllers/tenantController.js';
import * as authC from '../controllers/authController.js';
import * as user from '../controllers/userController.js';
import * as ticket from '../controllers/ticketController.js';
import * as plans from '../controllers/planController.js';

const r = Router();

// public pricing plans (used by the Assignment 4 /pricing page)
r.get('/plans', plans.list);

// tenants
r.post('/tenants', tenant.register); // public: company self-registration
r.get('/tenants/me', auth, tenant.getMine);
r.patch('/tenants/me', auth, allow('admin'), tenant.rename);

// auth
r.post('/auth/login', loginLimiter, authC.login);
r.post('/auth/refresh', authC.refresh);
r.post('/auth/logout', authC.logout);
r.get('/auth/me', auth, authC.me);

// users (admin only)
r.use('/users', auth, allow('admin'));
r.post('/users', user.create);
r.get('/users', user.list);
r.get('/users/:id', user.get);
r.patch('/users/:id', user.update);
r.delete('/users/:id', user.remove);

// tickets + comments
r.get('/tickets', auth, cache, ticket.list);
r.post('/tickets', auth, ticket.create);
r.get('/tickets/:id', auth, ticket.get);
r.patch('/tickets/:id', auth, allow('admin', 'agent'), ticket.update);
r.delete('/tickets/:id', auth, allow('admin'), ticket.remove);
r.get('/tickets/:id/comments', auth, ticket.listComments);
r.post('/tickets/:id/comments', auth, ticket.addComment);

// stats + audit
r.get('/stats', auth, cache, ticket.stats);
r.get('/audit', auth, allow('admin'), ticket.listAudit);

export default r;
