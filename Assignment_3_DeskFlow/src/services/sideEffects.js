import { invalidateTenant } from '../redis.js';
import { publishEvent } from '../kafka.js';
import { emitTicketEvent } from '../sockets/io.js';

// Everything that must happen after a successful write: clear cache, push to sockets, publish to Kafka.
export async function afterWrite({ ticket, socketEvent, data, eventType, payload }) {
  await invalidateTenant(ticket.tenantId);
  emitTicketEvent(socketEvent, ticket, data);
  if (eventType) publishEvent(eventType, ticket, payload);
}
