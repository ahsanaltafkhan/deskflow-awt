import http from 'node:http';
import { Server } from 'socket.io';
import app from './app.js';
import { config } from './config.js';
import { connectMongo } from './db.js';
import { connectRedis } from './redis.js';
import { initSockets } from './sockets/index.js';
import { logger } from './logger.js';
import { Tenant } from './models/Tenant.js';
import { seedDemo } from './seedData.js';

await connectMongo();
// First start on an empty cloud database (MongoDB Atlas): create the Acme/Globex demo data.
if (config.seedIfEmpty && (await Tenant.estimatedDocumentCount()) === 0) {
  await seedDemo();
  logger.info('empty database seeded with demo tenants');
}
connectRedis(); // not awaited: API starts even if Redis is down

const server = http.createServer(app);
initSockets(new Server(server, { cors: { origin: config.clientOrigin, credentials: true } }));
server.listen(config.port, () => logger.info('DeskFlow API started', { port: config.port }));
