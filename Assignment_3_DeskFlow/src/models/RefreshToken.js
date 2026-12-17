import mongoose from 'mongoose';

// Only a hash of the refresh token is stored. MongoDB deletes expired rows automatically (TTL index).
const schema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, required: true },
  tokenHash: { type: String, required: true, unique: true },
  expiresAt: { type: Date, required: true, index: { expires: 0 } },
});
export const RefreshToken = mongoose.model('RefreshToken', schema);
