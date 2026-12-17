import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { createHash, randomBytes } from 'node:crypto';
import { config } from '../config.js';
import { AppError } from '../errors.js';
import { User } from '../models/User.js';
import { RefreshToken } from '../models/RefreshToken.js';

const REFRESH_DAYS = 7;
const sha256 = (s) => createHash('sha256').update(s).digest('hex');

async function issueTokens(user) {
  const accessToken = jwt.sign(
    { sub: user.id, tenantId: String(user.tenantId), role: user.role, name: user.name },
    config.jwtSecret,
    { expiresIn: config.accessTtl },
  );
  const refreshToken = randomBytes(40).toString('hex');
  await RefreshToken.create({
    userId: user.id,
    tokenHash: sha256(refreshToken),
    expiresAt: new Date(Date.now() + REFRESH_DAYS * 24 * 3600 * 1000),
  });
  return { accessToken, refreshToken };
}

export async function login({ email, password }) {
  const user = await User.findOne({ email });
  if (!user || !(await bcrypt.compare(password, user.passwordHash)))
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Wrong email or password');
  return { ...(await issueTokens(user)), user };
}

// Rotation: the old refresh token is deleted while it is used, so it can only be used once.
export async function refresh(token) {
  const stored = await RefreshToken.findOneAndDelete({ tokenHash: sha256(token), expiresAt: { $gt: new Date() } });
  const user = stored && (await User.findById(stored.userId));
  if (!user) throw new AppError(401, 'INVALID_REFRESH_TOKEN', 'Refresh token is invalid or already used');
  return issueTokens(user);
}

export async function me(id) {
  const user = await User.findById(id);
  if (!user) throw new AppError(401, 'UNAUTHORIZED', 'User no longer exists');
  return user;
}

export const logout = (token) => RefreshToken.deleteOne({ tokenHash: sha256(token) });
