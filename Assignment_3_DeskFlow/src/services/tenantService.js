import bcrypt from 'bcryptjs';
import { Tenant } from '../models/Tenant.js';
import { User } from '../models/User.js';
import { AppError } from '../errors.js';

// A company registers itself: creates the tenant and its first admin.
export async function register({ companyName, name, email, password }) {
  if (await User.exists({ email })) throw new AppError(409, 'DUPLICATE', 'Email already registered');
  const tenant = await Tenant.create({ name: companyName });
  const user = await User.create({
    tenantId: tenant._id,
    name,
    email,
    role: 'admin',
    passwordHash: await bcrypt.hash(password, 10),
  });
  return { tenant, user };
}

export const getMine = (tenantId) => Tenant.findById(tenantId);

export const rename = (tenantId, name) => Tenant.findByIdAndUpdate(tenantId, { name }, { new: true });
