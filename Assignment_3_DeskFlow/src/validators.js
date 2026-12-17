import { z } from 'zod';
import { ROLES, PRIORITIES, STATUSES } from './constants.js';

const email = z.string().email().toLowerCase();
const password = z.string().min(8);
const name = z.string().min(2);
const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'invalid id');
const paging = {
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
};

export const registerTenant = z.object({ companyName: name, name, email, password });
export const login = z.object({ email, password: z.string().min(1) });
export const refreshToken = z.object({ refreshToken: z.string().min(1) });

export const createUser = z.object({ name, email, password, role: z.enum(ROLES) });
export const updateUser = z.object({ name, role: z.enum(ROLES) }).partial();

export const createTicket = z.object({
  title: z.string().min(3).max(120),
  description: z.string().min(1),
  priority: z.enum(PRIORITIES).default('medium'),
});
export const updateTicket = z
  .object({
    title: z.string().min(3).max(120),
    description: z.string().min(1),
    priority: z.enum(PRIORITIES),
    status: z.enum(STATUSES),
    assignee: objectId,
  })
  .partial();
export const ticketQuery = z.object({
  ...paging,
  status: z.enum(STATUSES).optional(),
  priority: z.enum(PRIORITIES).optional(),
  assignee: objectId.optional(),
  q: z.string().trim().max(100).optional(),
});
export const createComment = z.object({ body: z.string().min(1).max(2000) });
export const pageQuery = z.object(paging);
