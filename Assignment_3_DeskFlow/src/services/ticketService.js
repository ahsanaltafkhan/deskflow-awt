import mongoose from 'mongoose';
import { Ticket } from '../models/Ticket.js';
import { Comment } from '../models/Comment.js';
import { Counter } from '../models/Counter.js';
import { User } from '../models/User.js';
import { AppError } from '../errors.js';
import { STATUSES } from '../constants.js';
import { paginate } from '../utils/paginate.js';
import { invalidateTenant } from '../redis.js';
import { afterWrite } from './sideEffects.js';

// Allowed status workflow. Anything else -> 409.
const FLOW = { open: ['in_progress'], in_progress: ['resolved'], resolved: ['closed'], closed: [] };

// Ownership check: customers can only touch their own tickets.
const ownOnly = (user) => (user.role === 'customer' ? { createdBy: user.id } : {});

export async function getOne(user, id) {
  const ticket = await Ticket.findOne({ _id: id, ...ownOnly(user) });
  if (!ticket) throw new AppError(404, 'NOT_FOUND', 'Ticket not found');
  return ticket;
}

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Filters (status, priority, assignee) + free-text search on title/description + pagination.
export function list(user, { page, limit, q, ...filters }) {
  const search = q ? { $or: [{ title: new RegExp(escape(q), 'i') }, { description: new RegExp(escape(q), 'i') }] } : {};
  return paginate(Ticket, { ...filters, ...search, ...ownOnly(user) }, { page, limit }, ['assignee', 'createdBy']);
}

// Same as getOne, but with names of the assignee and the creator (for the detail page).
export const getDetail = async (user, id) =>
  (await getOne(user, id)).populate([{ path: 'assignee', select: 'name email' }, { path: 'createdBy', select: 'name email' }]);

export async function create(user, data) {
  // Atomic per-tenant counter -> ticket number
  const { seq } = await Counter.findOneAndUpdate({}, { $inc: { seq: 1 } }, { upsert: true, new: true });
  const ticket = await Ticket.create({ ...data, number: seq, createdBy: user.id });
  await afterWrite({
    ticket,
    socketEvent: 'ticket:created',
    data: ticket,
    eventType: 'ticket.created',
    payload: { customerId: ticket.createdBy, title: ticket.title, priority: ticket.priority },
  });
  return ticket;
}

export async function update(user, id, data) {
  const ticket = await getOne(user, id);
  const from = ticket.status;
  if (data.status && !FLOW[from].includes(data.status))
    throw new AppError(409, 'INVALID_TRANSITION', `Cannot change status from ${from} to ${data.status}`);
  if (data.assignee && !(await User.exists({ _id: data.assignee, role: 'agent' })))
    throw new AppError(400, 'INVALID_ASSIGNEE', 'Assignee must be an agent of this tenant');

  ticket.set(data);
  await ticket.save();
  await afterWrite({
    ticket,
    socketEvent: 'ticket:updated',
    data: ticket,
    eventType: data.status ? 'ticket.status_changed' : null,
    payload: { customerId: ticket.createdBy, title: ticket.title, from, to: ticket.status },
  });
  return ticket;
}

export async function remove(user, id) {
  const ticket = await getOne(user, id);
  await ticket.deleteOne();
  await Comment.deleteMany({ ticketId: ticket._id });
  await invalidateTenant(ticket.tenantId);
}

// Ticket counts per status
export async function stats(user) {
  const match = user.role === 'customer' ? { createdBy: new mongoose.Types.ObjectId(user.id) } : {};
  const rows = await Ticket.aggregate([{ $match: match }, { $group: { _id: '$status', count: { $sum: 1 } } }]);
  const result = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  rows.forEach((r) => (result[r._id] = r.count));
  return result;
}
