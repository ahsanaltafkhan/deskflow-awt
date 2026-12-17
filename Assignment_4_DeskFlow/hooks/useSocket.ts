'use client';

import { useEffect, useRef } from 'react';
import { io, type Socket } from 'socket.io-client';
import { SOCKET_URL } from '@/lib/config';

let socket: Socket | null = null;
const joined = new Set<string>();

// One shared connection. The JWT for the handshake comes from the same-origin /api/socket-token
// route, which reads the httpOnly cookie; the auth callback runs again on every reconnect, so a
// refreshed token is picked up automatically. (Locally the cookie is also sent via withCredentials.)
const auth = (cb: (data: object) => void) => {
  fetch('/api/socket-token', { cache: 'no-store' })
    .then((r) => (r.ok ? r.json() : {}))
    .then((d: { token?: string }) => cb(d.token ? { token: d.token } : {}))
    .catch(() => cb({}));
};

export function getSocket() {
  if (!socket) {
    socket = io(SOCKET_URL, { auth, withCredentials: true, transports: ['websocket', 'polling'] });
    // after every (re)connect: re-join the ticket rooms and receive a fresh snapshot
    socket.on('connect', () => socket?.emit('sync', [...joined], () => {}));
  }
  return socket;
}

export function disconnectSocket() {
  socket?.disconnect();
  socket = null;
  joined.clear();
}

export function joinTicket(id: string) {
  joined.add(id);
  getSocket().emit('ticket:join', id, () => {});
}

export function useSocketEvent<T>(event: string, handler: (data: T) => void) {
  const ref = useRef(handler);
  useEffect(() => {
    ref.current = handler;
  });
  useEffect(() => {
    const s = getSocket();
    const fn = (data: T) => ref.current(data);
    s.on(event, fn);
    return () => {
      s.off(event, fn);
    };
  }, [event]);
}
