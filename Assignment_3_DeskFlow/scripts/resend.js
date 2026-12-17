// Demonstrates idempotency: re-publishes the most recent event with the SAME eventId.
// The notification service must NOT log a second email.
import { connectMongo } from '../src/db.js';
import { AuditLog } from '../src/models/AuditLog.js';
import { send, TOPIC } from '../src/kafka.js';

await connectMongo();
const e = await AuditLog.findOne().sort({ createdAt: -1 });
if (!e) throw new Error('No events yet - change a ticket first');

const event = {
  eventId: e.eventId,
  type: e.type,
  tenantId: String(e.tenantId),
  ticketId: String(e.ticketId),
  occurredAt: e.occurredAt.toISOString(),
  payload: e.payload,
};
await send(TOPIC, event.ticketId, JSON.stringify(event));
console.log('Re-sent event', event.eventId, event.type);
process.exit(0);
