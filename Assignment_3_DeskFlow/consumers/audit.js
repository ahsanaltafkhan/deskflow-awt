// audit-service: consumer group that stores every event in the auditLogs collection.
import { kafka, TOPIC } from '../src/kafka.js';
import { connectMongo } from '../src/db.js';
import { logger } from '../src/logger.js';
import { AuditLog } from '../src/models/AuditLog.js';

await connectMongo();
const consumer = kafka.consumer({ groupId: 'audit-service' });
await consumer.connect();
await consumer.subscribe({ topic: TOPIC, fromBeginning: true });

await consumer.run({
  eachMessage: async ({ message }) => {
    const event = JSON.parse(message.value.toString());
    try {
      await AuditLog.create(event);
      logger.info('audit stored', { eventId: event.eventId, type: event.type });
    } catch (err) {
      if (err.code !== 11000) throw err; // 11000 = eventId already stored (duplicate delivery) -> ignore
    }
  },
});
logger.info('audit-service running');
