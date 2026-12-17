// Proves Socket.IO auth + tenant/role isolation with 5 independent clients.
// Needs the API running and seeded data.   Run: npm run test:socket
import { io } from 'socket.io-client';

const BASE = process.env.BASE_URL ?? 'http://localhost:5000';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let failed = 0;
const check = (name, ok, info = '') => {
  if (!ok) failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${info ? `  [${info}]` : ''}`);
};

async function api(method, path, token, body) {
  const res = await fetch(`${BASE}/api/v1${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  return res.json();
}
const login = async (email) => (await api('POST', '/auth/login', null, { email, password: 'Password123!' })).accessToken;

// Connect one client and record every event it receives
function client(label, token) {
  return new Promise((resolve, reject) => {
    const s = io(BASE, { auth: { token }, transports: ['websocket'], reconnection: false });
    s.events = [];
    s.onAny((event, data) => s.events.push({ event, data }));
    s.on('connect', () => resolve(s));
    s.on('connect_error', (e) => reject(Object.assign(e, { label })));
  });
}
const got = (s, event, ticketId) => s.events.some((e) => e.event === event && (e.data?._id ?? e.data?.ticketId) === ticketId);

// 1. handshake auth
try {
  await client('bad', 'not-a-jwt');
  check('Handshake with invalid JWT rejected', false);
} catch (e) {
  check('Handshake with invalid JWT rejected', e.message === 'unauthorized', e.message);
}

const tokens = {
  acmeCustomer1: await login('customer1@acme.com'),
  acmeCustomer2: await login('customer2@acme.com'),
  acmeAgent: await login('agent1@acme.com'),
  acmeAdmin: await login('admin1@acme.com'),
  globexAgent: await login('agent1@globex.com'),
};
const c = {};
for (const [k, tok] of Object.entries(tokens)) c[k] = await client(k, tok);
check('5 clients connected with valid JWTs', Object.values(c).every((s) => s.connected));
await sleep(300);
check('Presence: Acme agent online is broadcast to Acme', c.acmeCustomer1.events.some((e) => e.event === 'presence:update' && e.data.some((a) => a.name.startsWith('Acme agent'))));
check('Presence: Globex sees no Acme agents', !c.globexAgent.events.some((e) => e.event === 'presence:update' && e.data.some((a) => a.name.startsWith('Acme'))));

// 2. ticket:created
const ticket = await api('POST', '/tickets', tokens.acmeCustomer1, { title: 'Socket test ticket', description: 'created by socketTest.js' });
await sleep(500);
console.log(`\nCustomer 1 created ticket ${ticket._id}`);
check('ticket:created -> Acme agent receives it', got(c.acmeAgent, 'ticket:created', ticket._id));
check('ticket:created -> Acme admin receives it', got(c.acmeAdmin, 'ticket:created', ticket._id));
check('ticket:created -> owner (customer 1) receives it', got(c.acmeCustomer1, 'ticket:created', ticket._id));
check('ticket:created -> other customer (customer 2) does NOT', !got(c.acmeCustomer2, 'ticket:created', ticket._id));
check('ticket:created -> Globex agent does NOT', !got(c.globexAgent, 'ticket:created', ticket._id));

// 3. ticket:updated
await api('PATCH', `/tickets/${ticket._id}`, tokens.acmeAgent, { status: 'in_progress' });
await sleep(500);
check('ticket:updated -> owner receives new status', c.acmeCustomer1.events.some((e) => e.event === 'ticket:updated' && e.data.status === 'in_progress'));
check('ticket:updated -> Globex agent does NOT', !got(c.globexAgent, 'ticket:updated', ticket._id));

// 4. ticket rooms, typing, comment:added
const joinAck = (s, id) => new Promise((r) => s.emit('ticket:join', id, r));
check('Owner joins ticket room', (await joinAck(c.acmeCustomer1, ticket._id)).ok);
check('Agent joins ticket room (ack includes snapshot)', !!(await joinAck(c.acmeAgent, ticket._id)).ticket);
const gj = await joinAck(c.globexAgent, ticket._id);
check('Globex agent cannot join Acme ticket room', !gj.ok, gj.error);
const cj = await joinAck(c.acmeCustomer2, ticket._id);
check('Other customer cannot join the ticket room', !cj.ok, cj.error);
c.acmeAgent.emit('ticket:typing', { ticketId: ticket._id, typing: true });
await api('POST', `/tickets/${ticket._id}/comments`, tokens.acmeAgent, { body: 'Working on it' });
await sleep(500);
check('Typing indicator reaches the customer in the room', got(c.acmeCustomer1, 'ticket:typing', ticket._id));
check('comment:added -> owner receives it', c.acmeCustomer1.events.some((e) => e.event === 'comment:added' && e.data.ticketId === ticket._id));
check('comment:added -> Globex agent does NOT', !c.globexAgent.events.some((e) => e.event === 'comment:added'));

// 5. reconnection snapshot
c.acmeCustomer1.disconnect();
const again = await client('acmeCustomer1', tokens.acmeCustomer1);
const snap = await new Promise((r) => again.emit('sync', [ticket._id], r));
check('Reconnect + sync -> ack with fresh snapshot', snap.ok && snap.tickets.some((t) => t._id === ticket._id && t.status === 'in_progress'), `${snap.tickets.length} tickets, ${snap.onlineAgents.length} agents online`);

for (const s of [...Object.values(c), again]) s.disconnect();
console.log(failed ? `\n${failed} check(s) FAILED` : '\nALL SOCKET CHECKS PASSED');
process.exit(failed ? 1 : 0);
