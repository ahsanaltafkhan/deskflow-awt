import mongoose from 'mongoose';
import tenantPlugin from './tenantPlugin.js';
import { ROLES } from '../constants.js';

const schema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ROLES, required: true },
  },
  {
    timestamps: true,
    toJSON: { transform: (_doc, ret) => { delete ret.passwordHash; delete ret.__v; return ret; } },
  },
);
schema.plugin(tenantPlugin);
schema.index({ tenantId: 1, role: 1 });

export const User = mongoose.model('User', schema);
