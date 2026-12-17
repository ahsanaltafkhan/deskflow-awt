let io;
export const setIo = (instance) => (io = instance);

// Staff (admin/agent) get the event through the tenant room. Customers also sit in the
// tenant room, so they are excluded from it and only get the event if they own the ticket.
export function emitTicketEvent(event, ticket, data) {
  const tenant = String(ticket.tenantId);
  io?.to(`tenant:${tenant}`).except(`customers:${tenant}`).emit(event, data);
  io?.to(`user:${ticket.createdBy}`).emit(event, data);
}
