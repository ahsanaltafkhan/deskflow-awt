import mongoose from 'mongoose';

// Used by the notification service for idempotency: eventIds that were already handled.
const schema = new mongoose.Schema({ eventId: { type: String, required: true, unique: true } }, { timestamps: true });
export const ProcessedEvent = mongoose.model('ProcessedEvent', schema);
