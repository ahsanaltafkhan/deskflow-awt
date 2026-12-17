// End-to-end verification of the DeskFlow API (needs: docker compose up, npm run setup, npm start).
// Prints one PASS/FAIL line per requirement.   Run: npm run verify
const BASE = process.env.BASE_URL ?? 'http://localhost:5000';
const API = `${BASE}/api/v1`;
const PW = 'Password123!';

let failed = 0;
const check = (name, ok, info = '') => {
  if (!ok) failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${info ? `  [${info}]` : ''}`);
};
const section = (t) => console.log(`\n--- ${t} ---`);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function call(method, path, { token, body, base = API, headers = {} } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }), ...headers },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, headers: res.headers, body: await res.json().catch(() => null) };
}
const login = async (email, password = PW) => (await call('POST', '/auth/login', { body: { email, password } })).body;

section('Health');
const live = await call('GET', '/health/live', { base: BASE });
check('GET /health/live -> 200 ok', live.status === 200 && live.body.status === 'ok');
const ready = await call('GET', '/health/ready', { base: BASE });
check('GET /health/ready -> mongo, redis, kafka all up', ready.body.status === 'ok', JSON.stringify(ready.body.checks));
check('X-Correlation-Id header returned', !!live.headers.get('x-correlation-id'));

section('Tenant registration & authentication');
const stamp = Date.now();
const reg = await call('POST', '/tenants', {
  body: { companyName: `Initech ${stamp}`, name: 'Initech Admin', email: `admin${stamp}@initech.com`, password: PW },
});
check('POST /tenants creates tenant + admin -> 201', reg.status === 201 && reg.body.user.role === 'admin');
check('Password hash never returned', reg.body.user && !('passwordHash' in reg.body.user));
const dup = await call('POST', '/tenants', { body: { companyName: 'X Co', name: 'X Y', email: `admin${stamp}@initech.com`, password: PW } });
check('Duplicate admin email -> 409', dup.status === 409);

const acmeAdmin = await login('admin1@acme.com');
check('Login returns access + refresh token', !!acmeAdmin.accessToken && !!acmeAdmin.refreshToken);
const me = await call('GET', '/auth/me', { token: acmeAdmin.accessToken });
check('GET /auth/me -> current user', me.status === 200 && me.body.email === 'admin1@acme.com');

const r1 = await call('POST', '/auth/refresh', { body: { refreshToken: acmeAdmin.refreshToken } });
check('Refresh -> new token pair', r1.status === 200 && r1.body.refreshToken !== acmeAdmin.refreshToken);
const reuse = await call('POST', '/auth/refresh', { body: { refreshToken: acmeAdmin.refreshToken } });
check('Re-using a rotated refresh token -> 401', reuse.status === 401);
const out = await call('POST', '/auth/logout', { body: { refreshToken: r1.body.refreshToken } });
const afterLogout = await call('POST', '/auth/refresh', { body: { refreshToken: r1.body.refreshToken } });
check('Logout -> 204 and refresh token invalidated (401)', out.status === 204 && afterLogout.status === 401);
const wrong = await call('POST', '/auth/login', { body: { email: 'agent2@acme.com', password: 'nope' } });
check('Wrong password -> 401', wrong.status === 401);

section('RBAC & validation');
const admin = acmeAdmin.accessToken;
const agent = (await login('agent1@acme.com')).accessToken;
const cust1 = (await login('customer1@acme.com')).accessToken;
const cust2 = (await login('customer2@acme.com')).accessToken;
check('No token -> 401', (await call('GET', '/tickets')).status === 401);
check('Forged token -> 401', (await call('GET', '/tickets', { token: 'abc.def.ghi' })).status === 401);
check('Agent GET /users -> 403', (await call('GET', '/users', { token: agent })).status === 403);
check('Customer GET /audit -> 403', (await call('GET', '/audit', { token: cust1 })).status === 403);
const anyTicket = (await call('GET', '/tickets', { token: admin })).body.data[0];
check('Customer PATCH ticket status -> 403', (await call('PATCH', `/tickets/${anyTicket._id}`, { token: cust1, body: { status: 'in_progress' } })).status === 403);
check('Agent DELETE ticket -> 403', (await call('DELETE', `/tickets/${anyTicket._id}`, { token: agent })).status === 403);
const bad = await call('POST', '/tickets', { token: cust1, body: { title: 'x', priority: 'urgent' } });
check('Invalid ticket body -> 400 VALIDATION_ERROR with field details', bad.status === 400 && bad.body.error.details.length >= 2, bad.body.error.details.map((d) => d.field).join(','));
check('Malformed id -> 404', (await call('GET', '/tickets/not-an-id', { token: admin })).status === 404);

section('Ticket lifecycle');
const globexId = (await call('GET', '/tenants/me', { token: (await login('admin1@globex.com')).accessToken })).body._id;
const created = await call('POST', '/tickets', {
  token: cust1,
  body: { title: 'Printer on fire', description: 'Smoke from tray 2', priority: 'high', tenantId: globexId },
});
const t = created.body;
check('Customer creates ticket -> 201, status open', created.status === 201 && t.status === 'open');
check('Client-supplied tenantId ignored (ticket stays in Acme)', t.tenantId !== globexId);
check('Other customer cannot see it -> 404', (await call('GET', `/tickets/${t._id}`, { token: cust2 })).status === 404);
const c = await call('POST', `/tickets/${t._id}/comments`, { token: cust1, body: { body: 'Please hurry' } });
check('Customer adds comment -> 201', c.status === 201);
const steps = ['in_progress', 'resolved', 'closed'];
const skip = await call('PATCH', `/tickets/${t._id}`, { token: agent, body: { status: 'resolved' } });
check('open -> resolved (skipping a step) -> 409 INVALID_TRANSITION', skip.status === 409 && skip.body.error.code === 'INVALID_TRANSITION');
for (const s of steps) {
  const r = await call('PATCH', `/tickets/${t._id}`, { token: agent, body: { status: s } });
  check(`Agent moves ticket to ${s} -> 200`, r.status === 200 && r.body.status === s);
}
const back = await call('PATCH', `/tickets/${t._id}`, { token: agent, body: { status: 'open' } });
check('closed -> open -> 409', back.status === 409, back.body.error.message);

section('Search, filters, pagination');
const search = await call('GET', '/tickets?q=printer', { token: agent });
check('Search q=printer finds the ticket', search.body.data.some((x) => x._id === t._id));
const filt = await call('GET', '/tickets?status=closed&priority=high', { token: agent });
check('Filter status=closed&priority=high', filt.body.data.length > 0 && filt.body.data.every((x) => x.status === 'closed' && x.priority === 'high'));
const p = await call('GET', '/tickets?page=2&limit=2', { token: admin });
check('Pagination page=2 limit=2', p.body.page === 2 && p.body.limit === 2 && p.body.data.length === 2, `total=${p.body.total}`);
const own = await call('GET', '/tickets?limit=100', { token: cust1 });
check('Customer list only contains own tickets', own.body.data.every((x) => (x.createdBy._id ?? x.createdBy) === cust1Id(cust1)));

section('Redis cache');
const url = `/tickets?limit=3&_=${stamp}`;
const m1 = await call('GET', url, { token: agent });
const h1 = await call('GET', url, { token: agent });
check('1st GET -> X-Cache: MISS', m1.headers.get('x-cache') === 'MISS');
check('2nd GET -> X-Cache: HIT', h1.headers.get('x-cache') === 'HIT');
await call('PATCH', `/tickets/${anyTicket._id}`, { token: agent, body: { priority: 'low' } });
check('After a write the tenant cache is invalidated -> MISS', (await call('GET', url, { token: agent })).headers.get('x-cache') === 'MISS');
await call('GET', '/stats', { token: agent });
const st = await call('GET', '/stats', { token: agent });
check('GET /stats cached (HIT) with status counts', st.headers.get('x-cache') === 'HIT' && 'open' in st.body, JSON.stringify(st.body));

section('Plans (public)');
const plans = await call('GET', '/plans');
check('GET /plans -> Free, Pro, Enterprise', plans.body.data.map((x) => x.name).join() === 'Free,Pro,Enterprise');

section('Kafka -> audit service');
await sleep(3000);
const audit = await call('GET', `/audit?limit=50`, { token: admin });
const types = new Set(audit.body.data.filter((a) => a.ticketId === t._id).map((a) => a.type));
check('Audit has ticket.created, comment.added, ticket.status_changed', ['ticket.created', 'comment.added', 'ticket.status_changed'].every((x) => types.has(x)), [...types].join(','));
const gAudit = await call('GET', '/audit?limit=100', { token: (await login('admin1@globex.com')).accessToken });
check('Globex audit log has no Acme events', !gAudit.body.data.some((a) => a.ticketId === t._id));

section('Login rate limit');
const victim = `ratelimit${stamp}@acme.com`;
const codes = [];
let last;
for (let i = 0; i < 6; i++) {
  last = await call('POST', '/auth/login', { body: { email: victim, password: 'wrong-password' } });
  codes.push(last.status);
}
check('Attempts 1-5 -> 401, 6th -> 429', codes.slice(0, 5).every((x) => x === 401) && codes[5] === 429, codes.join(','));
check('429 has Retry-After header', !!last.headers.get('retry-after'), `Retry-After: ${last.headers.get('retry-after')}`);

console.log(failed ? `\n${failed} check(s) FAILED` : '\nALL CHECKS PASSED');
process.exit(failed ? 1 : 0);

function cust1Id(token) {
  return JSON.parse(Buffer.from(token.split('.')[1], 'base64url')).sub;
}
