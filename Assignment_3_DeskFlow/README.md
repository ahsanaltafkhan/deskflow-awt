# DeskFlow – Assignment 3 (Multi-Tenant Helpdesk Backend)

Node.js · Express 5 · MongoDB (Mongoose) · Socket.IO 4.8 · JWT · Redis 7 · Kafka 3.9 (KafkaJS) · Zod · Docker Compose

Locally, Docker is used **only** for MongoDB, Redis and Kafka; the API and the two Kafka consumers
run with Node on your machine. The API is also deployed in the cloud (see *Cloud deployment* below).

| Service | Address |
|---|---|
| DeskFlow API (REST + Socket.IO) | http://localhost:5000 (`/api/v1`, `/health/live`, `/health/ready`) |
| MongoDB | localhost:27018 |
| Redis | localhost:6380 |
| Kafka | localhost:9092 |

(Ports 27018/6380 are used so DeskFlow does not clash with other projects using the default ports.)

## Cloud deployment

| Part | Where |
|---|---|
| API (REST + Socket.IO) | https://deskflow-api-bn4l.onrender.com — Render free web service, `npm run start:cloud` |
| Database | MongoDB Atlas M0 (free), AWS N. Virginia |
| Redis | Render Key Value (free, private network only) |
| Kafka + notification/audit | not deployed (no free hosting) — run locally |

The free Render instance sleeps when idle; the first request after a pause can take ~1 minute.
Cloud settings are environment variables in the Render dashboard (never in the repo):
`MONGO_URI`, `JWT_SECRET`, `REDIS_URL`, `CLIENT_ORIGIN`, `TRUST_PROXY=1`, `SEED_IF_EMPTY=true`, `NODE_VERSION=22`.
Without `KAFKA_BROKER` / `REDIS_URL` the API simply runs without Kafka / cache (readiness shows `"disabled"`).
`render.yaml` describes the same setup as a Render Blueprint.

Run the isolation tests against the live API:

```powershell
$env:BASE_URL='https://deskflow-api-bn4l.onrender.com/api/v1'; node scripts/tenantTest.js
```

## Start it

Requirements: Node.js 22 or newer, Docker Desktop running. Open PowerShell in this folder:

```powershell
copy .env.example .env        # first time only; then put a long random value in JWT_SECRET
docker compose up -d          # MongoDB, Redis, Kafka (wait ~15 s for Kafka)
npm install                   # first time only
npm run setup                 # creates Kafka topics (3 partitions) and seeds Acme + Globex
npm start                     # API + notification-service + audit-service
```

Stop: `Ctrl+C`, then `docker compose stop`.

### Seeded users (password `Password123!` for everyone)

| Tenant | Admin | Agents | Customers |
|---|---|---|---|
| Acme | admin1@acme.com | agent1@acme.com, agent2@acme.com | customer1@acme.com, customer2@acme.com |
| Globex | admin1@globex.com | agent1@globex.com, agent2@globex.com | customer1@globex.com, customer2@globex.com |

Each tenant has 5 seeded tickets.

## Tests (API must be running)

```powershell
npm run verify         # 41 end-to-end checks: auth, refresh rotation, RBAC, validation, lifecycle, 409, search, cache, rate limit, audit
npm run test:tenant    # tenantTest.js – cross-tenant read / update / delete must return 404
npm run test:socket    # Socket.IO handshake auth + tenant / role isolation + typing + presence + reconnect snapshot
npm run resend         # re-publishes the last event with the same eventId -> notification log shows "duplicate event skipped"
```

Dead-letter queue: stop the notification service, start it with failures switched on, change a ticket status:

```powershell
$env:FAIL_NOTIFY="true"; npm run start:notify
```

The log shows 3 retries (1 s, 2 s, 4 s back-off) and then `event moved to dead-letter topic`. Read the DLQ:

```powershell
docker compose exec kafka /opt/kafka/bin/kafka-console-consumer.sh --bootstrap-server localhost:9092 --topic ticket.events.dlq --from-beginning
```

Outages: `docker compose stop redis` → API still answers (`X-Cache: BYPASS`), `/health/ready` = `degraded`.
`docker compose stop kafka` → ticket writes still return 201, `/health/ready` = `degraded`.

Postman: import `postman/DeskFlow.postman_collection.json` (baseUrl `http://localhost:5000`).
Socket test page: http://localhost:5000/socket.html

## Project layout

```
src/routes       -> src/controllers -> src/services -> src/models   (layers)
src/middleware   auth + RBAC, cache, rate limit, CORS, request log + correlation id, errors
src/models/tenantPlugin.js   central tenant scoping of every query (tenantId from the JWT)
src/sockets      Socket.IO auth, rooms, presence, typing, reconnect sync
src/kafka.js, src/redis.js, src/validators.js (zod)
consumers/       notification.js, audit.js   (separate processes)
scripts/         createTopics, seed, tenantTest, verify, socketTest, resend
docs/            architecture.drawio (editable) + architecture.png
postman/         Postman collection
screenshots/     evidence used in the report
```

The full write-up is in `DeskFlow_Assignment3_Report.docx`.
