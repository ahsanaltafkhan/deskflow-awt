# DeskFlow – Assignment 4 (Full-Stack Helpdesk Frontend)

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · TanStack Query 5 · Zod · Socket.IO client · Jest + React Testing Library · Playwright

This is the frontend only. It uses the **Assignment 3 backend** (`D:\AWT_Assignments\Assignment_3_DeskFlow`)
at `http://localhost:5000` (locally) or `https://deskflow-api-bn4l.onrender.com` (cloud); there is no second backend.

**Live:** https://deskflow-awt.vercel.app (Vercel, built from `Assignment_4_DeskFlow` in the GitHub repo
`ahsanaltafkhan/deskflow-awt`; env vars `API_URL` and `NEXT_PUBLIC_SOCKET_URL` point to the Render API).
Run the e2e suite against it with `$env:E2E_BASE_URL='https://deskflow-awt.vercel.app'; npx playwright test`.

## Start it

1. Start the backend first (in `Assignment_3_DeskFlow`):

```powershell
docker compose up -d
npm start
```

2. Start the frontend (in this folder):

```powershell
copy .env.example .env.local     # first time only
npm install                      # first time only
npm run build
npm start                        # http://localhost:3100
```

For development with hot reload use `npm run dev` instead of build + start.

Log in with any seeded user, password `Password123!`:
`admin1@acme.com` (admin), `agent1@acme.com` (agent), `customer1@acme.com` (customer), same for `@globex.com`.
Or register a new company at `/register`.

## Tests

```powershell
npm test            # Jest + React Testing Library (10 tests)
npm run test:e2e    # Playwright, uses the installed Microsoft Edge (backend must be running)
```

Note: the backend allows 5 login attempts per minute per e-mail. Wait one minute before running the
Playwright suite twice in a row.

## Pages

| Route | Rendering | Notes |
|---|---|---|
| `/` | SSG | landing page |
| `/pricing` | ISR (120 s) | plans from `GET /api/v1/plans` |
| `/login`, `/register` | dynamic / static shell | Server Actions + zod |
| `/dashboard` | SSR | stats, 5 recent tickets, role-aware |
| `/tickets` | SSR shell + TanStack Query | search, filters, pagination, create (Server Action), live updates |
| `/tickets/[id]` | SSR + client | comments, optimistic status change with rollback, typing indicator |
| `/admin/users` | SSR | admin only, others get HTTP 403 |

## Security model

- Tokens live only in httpOnly cookies (`df_access`, `df_refresh`), never in localStorage.
- `middleware.ts` protects routes and silently refreshes (rotates) tokens.
- Browser data requests go through `/api/backend/*`, which adds the token on the server.
- Socket.IO sends the short-lived access token from the same-origin `/api/socket-token` route in the handshake
  (needed in the cloud, where frontend and API are on different domains); locally the cookie is also sent.
- The backend enforces all permissions; the UI only hides what a role cannot use.

## Layout

```
app/            pages, layouts, loading/error/not-found/forbidden, Server Actions, BFF route handler
components/     UI and feature components
hooks/          useTickets (TanStack Query), useSocket
lib/            validation (zod), session, API clients, types
middleware.ts   route protection + refresh
__tests__/      Jest tests        e2e/  Playwright tests
screenshots/    evidence used in the report
```

The full write-up is in `DeskFlow_Assignment4_Report.docx`.
