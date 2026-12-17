import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { tenantContext } from '../models/tenantPlugin.js';
import * as tickets from '../services/ticketService.js';
import * as comments from '../services/commentService.js';
import { setIo } from './io.js';

// The Assignment 4 frontend keeps the access token in an httpOnly cookie (df_access).
// Browsers send cookies for localhost on every port, so the handshake can be authenticated with it.
const cookieToken = (header = '') =>
  header.split(';').map((c) => c.trim().split('=')).find(([k]) => k === 'df_access')?.[1];

export function initSockets(io) {
  setIo(io);

  // Handshake authentication: invalid or missing token -> connection rejected.
  io.use((socket, next) => {
    try {
      const p = jwt.verify(socket.handshake.auth?.token ?? cookieToken(socket.handshake.headers.cookie), config.jwtSecret);
      socket.data.user = { id: p.sub, tenantId: p.tenantId, role: p.role, name: p.name };
      next();
    } catch {
      next(new Error('unauthorized'));
    }
  });

  const onlineAgents = async (tenantId) => {
    const sockets = await io.in(`tenant:${tenantId}`).fetchSockets();
    const agents = new Map();
    for (const s of sockets) if (s.data.user.role === 'agent') agents.set(s.data.user.id, s.data.user.name);
    return [...agents].map(([id, name]) => ({ id, name }));
  };
  const broadcastPresence = async (tenantId) =>
    io.to(`tenant:${tenantId}`).emit('presence:update', await onlineAgents(tenantId));

  io.on('connection', (socket) => {
    const user = socket.data.user;
    const as = (fn) => tenantContext.run({ tenantId: user.tenantId }, fn); // same tenant scoping as REST

    socket.join(`tenant:${user.tenantId}`);
    if (user.role === 'customer') socket.join([`customers:${user.tenantId}`, `user:${user.id}`]);
    broadcastPresence(user.tenantId);

    // Joins ticket:<id> only if the ticket exists in this tenant and the user may see it.
    const joinTicket = async (id) => {
      const ticket = await as(() => tickets.getOne(user, id));
      socket.join(`ticket:${id}`);
      return ticket;
    };
    // Any error inside a handler goes to the client's acknowledgement instead of crashing the server.
    const safe = (fn) => async (...args) => {
      const ack = args.at(-1);
      try {
        await fn(...args);
      } catch (err) {
        if (typeof ack === 'function') ack({ ok: false, error: err.message });
      }
    };

    socket.on('ticket:join', safe(async (ticketId, ack) => {
      const ticket = await joinTicket(ticketId);
      ack({ ok: true, ticket, comments: await as(() => comments.list(user, ticketId)) });
    }));

    socket.on('ticket:typing', ({ ticketId, typing } = {}) => {
      if (socket.rooms.has(`ticket:${ticketId}`))
        socket.to(`ticket:${ticketId}`).emit('ticket:typing', { ticketId, userId: user.id, name: user.name, typing });
    });

    // Called by the client after every (re)connect: re-joins ticket rooms, returns a fresh snapshot.
    socket.on('sync', safe(async (ticketIds, ack) => {
      for (const id of ticketIds ?? []) await joinTicket(id).catch(() => {});
      const page = await as(() => tickets.list(user, { page: 1, limit: 20 }));
      ack({ ok: true, tickets: page.data, onlineAgents: await onlineAgents(user.tenantId) });
    }));

    socket.on('disconnect', () => broadcastPresence(user.tenantId));
  });
}
