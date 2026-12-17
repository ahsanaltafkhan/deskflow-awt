import mongoose from 'mongoose';
import tenantPlugin from './tenantPlugin.js';

const schema = new mongoose.Schema(
  {
    eventId: { type: String, required: true, unique: true }, // unique -> storing an event twice is impossible
    type: { type: String, required: true },
    ticketId: { type: mongoose.Schema.Types.ObjectId, required: true },
    occurredAt: { type: Date, required: true },
    payload: mongoose.Schema.Types.Mixed,
  },
  { timestamps: true, collection: 'auditLogs' },
);
schema.plugin(tenantPlugin);
schema.index({ tenantId: 1, createdAt: -1 });

export const AuditLog = mongoose.model('AuditLog', schema);
