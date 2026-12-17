import mongoose from 'mongoose';
import tenantPlugin from './tenantPlugin.js';

// One document per tenant: holds the last ticket number used.
const schema = new mongoose.Schema({ seq: { type: Number, default: 0 } });
schema.plugin(tenantPlugin);
schema.index({ tenantId: 1 }, { unique: true });

export const Counter = mongoose.model('Counter', schema);
