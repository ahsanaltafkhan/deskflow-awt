import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { AppError } from '../errors.js';
import { paginate } from '../utils/paginate.js';

export async function create({ password, ...data }) {
  return User.create({ ...data, passwordHash: await bcrypt.hash(password, 10) });
}

export const list = (query) => paginate(User, {}, query);

export async function getOne(id) {
  const user = await User.findById(id);
  if (!user) throw new AppError(404, 'NOT_FOUND', 'User not found');
  return user;
}

export async function update(id, data) {
  const user = await getOne(id);
  user.set(data);
  return user.save();
}

export async function remove(id) {
  const user = await getOne(id);
  await user.deleteOne();
}
