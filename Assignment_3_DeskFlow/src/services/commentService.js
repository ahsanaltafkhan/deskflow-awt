import { Comment } from '../models/Comment.js';
import { getOne } from './ticketService.js';
import { afterWrite } from './sideEffects.js';

export async function list(user, ticketId) {
  await getOne(user, ticketId); // also enforces tenant + ownership
  return Comment.find({ ticketId }).sort({ createdAt: 1 }).populate('authorId', 'name role');
}

export async function add(user, ticketId, { body }) {
  const ticket = await getOne(user, ticketId);
  const comment = await (await Comment.create({ ticketId, authorId: user.id, body })).populate('authorId', 'name role');
  await afterWrite({
    ticket,
    socketEvent: 'comment:added',
    data: comment,
    eventType: 'comment.added',
    payload: { customerId: ticket.createdBy, title: ticket.title, authorId: user.id, commentId: comment._id },
  });
  return comment;
}
