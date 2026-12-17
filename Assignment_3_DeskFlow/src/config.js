export const config = {
  port: process.env.PORT ?? 3000,
  mongoUri: process.env.MONGO_URI,
  redisUrl: process.env.REDIS_URL,
  kafkaBroker: process.env.KAFKA_BROKER,
  // Cloud deployment (Render) runs without Kafka: leave KAFKA_BROKER empty to switch it off.
  kafkaEnabled: Boolean(process.env.KAFKA_BROKER),
  // Behind a reverse proxy (Render) req.ip must come from X-Forwarded-For.
  trustProxy: process.env.TRUST_PROXY === '1',
  // Seed the demo tenants on first start when the database is empty (used for MongoDB Atlas).
  seedIfEmpty: process.env.SEED_IF_EMPTY === 'true',
  jwtSecret: process.env.JWT_SECRET,
  accessTtl: process.env.ACCESS_TOKEN_TTL ?? '15m',
  clientOrigin: process.env.CLIENT_ORIGIN ?? 'http://localhost:3100',
  failNotify: process.env.FAIL_NOTIFY === 'true',
};
