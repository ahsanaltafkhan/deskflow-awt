import { Router } from 'express';
import mongoose from 'mongoose';
import { redis } from '../redis.js';
import { kafkaUp } from '../kafka.js';

const r = Router();

r.get('/live', (req, res) => res.json({ status: 'ok' }));

// MongoDB down = "down" (503). Redis or Kafka down = "degraded" (200): the API still works.
r.get('/ready', async (req, res) => {
  const checks = { mongo: mongoose.connection.readyState === 1, redis: redis.isReady, kafka: await kafkaUp() };
  // kafka === 'disabled' (no KAFKA_BROKER configured) is an intentional setup, not a failure
  const status = !checks.mongo ? 'down' : checks.redis && checks.kafka ? 'ok' : 'degraded';
  res.status(checks.mongo ? 200 : 503).json({ status, checks });
});

export default r;
