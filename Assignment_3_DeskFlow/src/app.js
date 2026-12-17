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
app.use(express.json());
app.use(express.static('public')); // socket test page
app.use('/health', health);
app.use('/api/v1', routes);
app.use(notFound);
app.use(errorHandler);

export default app;
