import mongoose from 'mongoose';
import tenantPlugin from './tenantPlugin.js';
import { PRIORITIES, STATUSES } from '../constants.js';

const { ObjectId } = mongoose.Schema.Types;

const schema = new mongoose.Schema(
  {
    number: { type: Number, required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    priority: { type: String, enum: PRIORITIES, default: 'medium' },
    status: { type: String, enum: STATUSES, default: 'open' },
    assignee: { type: ObjectId, ref: 'User' },
    createdBy: { type: ObjectId, ref: 'User', required: true },
  },
  { timestamps: true },
);
schema.plugin(tenantPlugin);
schema.index({ tenantId: 1, number: 1 }, { unique: true }); // ticket number unique per tenant
schema.index({ tenantId: 1, status: 1, priority: 1 });

export const Ticket = mongoose.model('Ticket', schema);
