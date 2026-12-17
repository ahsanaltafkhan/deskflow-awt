// Proves tenant isolation: a user of tenant B can not read, update or delete data of tenant A.
// Needs the API running and the seeded data.  Run: npm run test:tenant
const BASE = process.env.BASE_URL ?? 'http://localhost:5000/api/v1';

async function call(method, path, token, body) {
  const res = await fetch(BASE + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, body: await res.json().catch(() => null) };
}
const login = async (email) => (await call('POST', '/auth/login', null, { email, password: 'Password123!' })).body.accessToken;

let failed = 0;
function expect(name, actual, wanted) {
  const ok = actual === wanted;
  if (!ok) failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name} -> ${actual} (expected ${wanted})`);
}

const acmeAdmin = await login('admin1@acme.com');
const globexAdmin = await login('admin1@globex.com');
const globexAgent = await login('agent1@globex.com');

const ticket = (await call('GET', '/tickets', acmeAdmin)).body.data[0];
const acmeUser = (await call('GET', '/users', acmeAdmin)).body.data[0];
console.log(`Acme ticket: ${ticket._id}   Acme user: ${acmeUser._id}\n`);

for (const [who, token] of [['Globex admin', globexAdmin], ['Globex agent', globexAgent]]) {
  expect(`${who} GET    Acme ticket`, (await call('GET', `/tickets/${ticket._id}`, token)).status, 404);
  expect(`${who} PATCH  Acme ticket`, (await call('PATCH', `/tickets/${ticket._id}`, token, { priority: 'high' })).status, 404);
  expect(`${who} GET    Acme ticket comments`, (await call('GET', `/tickets/${ticket._id}/comments`, token)).status, 404);
  expect(`${who} POST   comment on Acme ticket`, (await call('POST', `/tickets/${ticket._id}/comments`, token, { body: 'hi' })).status, 404);
}
expect('Globex admin GET    Acme user', (await call('GET', `/users/${acmeUser._id}`, globexAdmin)).status, 404);
expect('Globex admin PATCH  Acme user', (await call('PATCH', `/users/${acmeUser._id}`, globexAdmin, { name: 'Hacked' })).status, 404);
expect('Globex admin DELETE Acme user', (await call('DELETE', `/users/${acmeUser._id}`, globexAdmin)).status, 404);
expect('Globex admin DELETE Acme ticket', (await call('DELETE', `/tickets/${ticket._id}`, globexAdmin)).status, 404);

const ids = (await call('GET', '/tickets?limit=100', globexAdmin)).body.data.map((t) => t._id);
expect('Globex ticket list contains no Acme ticket', ids.includes(ticket._id), false);
expect('Acme ticket still exists afterwards', (await call('GET', `/tickets/${ticket._id}`, acmeAdmin)).status, 200);

console.log(failed ? `\n${failed} check(s) FAILED` : '\nAll checks passed: tenants are isolated');
process.exit(failed ? 1 : 0);
