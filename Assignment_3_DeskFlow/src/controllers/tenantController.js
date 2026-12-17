import { z } from 'zod';
import * as v from '../validators.js';
import * as tenants from '../services/tenantService.js';

export const register = async (req, res) => {
  const result = await tenants.register(v.registerTenant.parse(req.body));
  res.status(201).json(result);
};
export const getMine = async (req, res) => res.json(await tenants.getMine(req.user.tenantId));
export const rename = async (req, res) => {
  const { name } = z.object({ name: z.string().min(2) }).parse(req.body);
  res.json(await tenants.rename(req.user.tenantId, name));
};
