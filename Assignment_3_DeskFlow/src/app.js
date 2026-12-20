import express from 'express';
import { requestLogger } from './middleware/requestLogger.js';
import { notFound, errorHandler } from './middleware/error.js';
import routes from './routes/index.js';
import health from './routes/health.js';
import { cors } from './middleware/cors.js';
import { config } from './config.js';

const app = express();
if (config.trustProxy) app.set('trust proxy', 1);
app.use(requestLogger);
app.use(cors);
app.use(express.json({ limit: '100kb' })); // cap request bodies (DoS protection)
app.use(express.static('public')); // socket test page
// Root: short description of the service instead of a 404 (useful when someone opens the API URL)
app.get('/', (req, res) =>
  res.json({
    name: 'DeskFlow API',
    description: 'Multi-tenant helpdesk backend (CSC337 AWT Assignment 3)',
    status: 'running',
    endpoints: {
      health: '/health/live',
      readiness: '/health/ready',
      plans: '/api/v1/plans',
      api: '/api/v1 (JWT required for most routes)',
    },
    frontend: config.clientOrigin,
  }),
);
app.use('/health', health);
app.use('/api/v1', routes);
app.use(notFound);
app.use(errorHandler);

export default app;
