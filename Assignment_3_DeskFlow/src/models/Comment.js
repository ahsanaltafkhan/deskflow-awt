import mongoose from 'mongoose';
import tenantPlugin from './tenantPlugin.js';

const { ObjectId } = mongoose.Schema.Types;

const schema = new mongoose.Schema(
  {
    ticketId: { type: ObjectId, ref: 'Ticket', required: true },
    authorId: { type: ObjectId, ref: 'User', required: true },
    body: { type: String, required: true },
  },
  { timestamps: true },
);
schema.plugin(tenantPlugin);
schema.index({ tenantId: 1, ticketId: 1, createdAt: 1 });

export const Comment = mongoose.model('Comment', schema);
