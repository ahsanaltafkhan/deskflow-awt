// notification-service: consumer group that "sends" an email for every ticket event.
import { kafka, TOPIC, DLQ, send } from '../src/kafka.js';
import { connectMongo } from '../src/db.js';
import { config } from '../src/config.js';
import { logger } from '../src/logger.js';
import { User } from '../src/models/User.js';
import { ProcessedEvent } from '../src/models/ProcessedEvent.js';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function sendEmail(event) {
  if (config.failNotify) throw new Error('FAIL_NOTIFY is on: simulated email failure');
  const customer = await User.findById(event.payload.customerId);
  logger.info('EMAIL SENT', { eventId: event.eventId, to: customer?.email, subject: `${event.type}: ${event.payload.title}` });
}

// First attempt + 3 retries with exponential back-off (1 s, 2 s, 4 s), then the last error is thrown.
async function withRetry(fn, retries = 3) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await fn();
    } catch (err) {
      if (attempt === retries) throw err;
      const delay = 1000 * 2 ** attempt;
      logger.warn('email failed, retrying', { retry: attempt + 1, of: retries, inMs: delay, error: err.message });
      await sleep(delay);
    }
  }
}

await connectMongo();
const consumer = kafka.consumer({ groupId: 'notification-service' });
await consumer.connect();
await consumer.subscribe({ topic: TOPIC, fromBeginning: true });

await consumer.run({
  eachMessage: async ({ message }) => {
    const event = JSON.parse(message.value.toString());

    // Idempotency: Kafka delivers at-least-once, so the same eventId may arrive twice.
    if (await ProcessedEvent.exists({ eventId: event.eventId })) {
      logger.info('duplicate event skipped', { eventId: event.eventId });
      return;
    }

    try {
      await withRetry(() => sendEmail(event));
    } catch (err) {
      await send(DLQ, message.key.toString(), message.value.toString(), { error: err.message });
      logger.error('event moved to dead-letter topic', { eventId: event.eventId, topic: DLQ, error: err.message });
      return;
    }
    await ProcessedEvent.create({ eventId: event.eventId }); // remember it only after success
  },
});
logger.info('notification-service running');
