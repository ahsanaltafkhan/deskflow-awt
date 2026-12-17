import { Kafka, Partitioners, logLevel } from 'kafkajs';
import { randomUUID } from 'node:crypto';
import { config } from './config.js';
import { logger } from './logger.js';

export const TOPIC = 'ticket.events';
export const DLQ = 'ticket.events.dlq';

export const kafka = new Kafka({
  clientId: 'deskflow',
  brokers: [config.kafkaBroker ?? 'localhost:9092'],
  connectionTimeout: 1000,
  requestTimeout: 3000,
  retry: { retries: 2 },
  logLevel: logLevel.NOTHING,
});

const producer = kafka.producer({ createPartitioner: Partitioners.DefaultPartitioner });
let connecting;

// Low-level send (throws on failure). Connects lazily on first use.
export async function send(topic, key, value, headers) {
  connecting ??= producer.connect().catch((err) => {
    connecting = undefined;
    throw err;
  });
  await connecting;
  await producer.send({ topic, messages: [{ key, value, headers }] });
}

// Domain event used by the API. Key = ticketId -> all events of one ticket go to the
// same partition, so they are consumed in order. Never throws: if Kafka is down the
// request still succeeds (error is only logged).
export function publishEvent(type, ticket, payload) {
  if (!config.kafkaEnabled) return; // Kafka switched off (cloud deployment)
  const event = {
    eventId: randomUUID(),
    type,
    tenantId: String(ticket.tenantId),
    ticketId: String(ticket._id),
    occurredAt: new Date().toISOString(),
    payload,
  };
  send(TOPIC, event.ticketId, JSON.stringify(event)).catch((err) =>
    logger.warn('kafka publish failed', { type, error: err.message }),
  );
}

// Used by /health/ready
export async function kafkaUp() {
  if (!config.kafkaEnabled) return 'disabled';
  const admin = kafka.admin();
  try {
    await Promise.race([
      admin.connect().then(() => admin.describeCluster()),
      new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 2000)),
    ]);
    return true;
  } catch {
    return false;
  } finally {
    admin.disconnect().catch(() => {});
  }
}
