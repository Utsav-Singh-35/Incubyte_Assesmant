# Test Report — EventPulse (Event Ticket Booking System)

## Summary

| Suite | Framework | Files / Suites | Tests Passed | Status |
| :--- | :--- | :--- | :--- | :--- |
| Backend REST API & DB | Jest + Supertest + MongoDB Memory Server | 5 suites | 41 / 41 | Passed |
| Frontend SPA | Vitest + React Testing Library | 2 files | 5 / 5 | Passed |
| Production Frontend Build | Vite (`vite build`) | — | — | Passed |
| Live Atlas E2E Smoke Check | Express + Vite Proxy + MongoDB Atlas | 5 API steps | 5 / 5 | Passed |

---

## Backend Test Suite (`server/`)

Command: `npm run test:coverage` (in `server/`)

### Passing Test Suites (5/5 suites, 41/41 tests)
- `tests/health.test.js` (2 tests): `GET /api/health` status payload, `404` JSON fallback.
- `tests/db.test.js` (3 tests): missing `MONGODB_URI` validation, valid connection, connection caching reuse.
- `tests/auth.test.js` (11 tests): user registration, password hashing, admin role escalation prevention, duplicate email `409`, invalid payloads `400`, login JWT issuance, invalid credentials `401`, `GET /api/auth/me`, `protect` & `requireAdmin` guards.
- `tests/events.test.js` (9 tests): unauthenticated `401`, non-admin `403`, admin create event `201`, duplicate `eventCode` `409` (case-insensitive), validation `400`, upcoming-only sorted listing, multi-criteria search (`name`, `venue`, `category`, `minPrice`/`maxPrice`, `startDate`/`endDate`), update & `eventCode` conflict detection, delete & `404`.
- `tests/bookings.test.js` (16 tests): auth & admin guards, atomic ticket booking, `totalPrice` snapshot at booking time, invalid/oversized ticket rejection without seat mutation, past-event booking rejection, concurrent oversell race protection, admin `add-seats`, `GET /api/bookings/me`, owner-only cancellation before event start, double-cancel prevention, post-start cancellation rejection.

### Backend Coverage Summary

```text
-----------------------|---------|----------|---------|---------|------------------------------------
File                   | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
-----------------------|---------|----------|---------|---------|------------------------------------
All files              |   91.15 |    78.24 |   95.45 |   91.32 |
 src                   |   81.81 |    44.44 |      75 |   84.37 |
  app.js               |   81.81 |    44.44 |      75 |   84.37 | 55-56,60,64-65
 src/config            |   86.36 |    68.75 |     100 |   86.36 |
  db.js                |   86.36 |    68.75 |     100 |   86.36 | 37-39
 src/controllers       |   92.45 |       50 |     100 |   92.45 |
 src/middlewares       |   90.47 |    83.33 |     100 |   90.47 |
 src/models            |     100 |       75 |     100 |     100 |
 src/routes            |     100 |      100 |     100 |     100 |
 src/services          |   90.67 |     84.1 |      95 |   90.52 |
 src/utils             |     100 |        0 |     100 |     100 |
-----------------------|---------|----------|---------|---------|------------------------------------
```

---

## Frontend Test Suite (`client/`)

Command: `npm test` (in `client/`)

- `src/tests/EventCard.test.jsx` (3 tests): upcoming event rendering & enabled Book button, disabled state when sold out (`seatsAvailable === 0`), disabled state when event has already started.
- `src/tests/AppFlow.test.jsx` (2 tests): user login → upcoming events dashboard → booking modal total price calculation & seat update; My Bookings list & ticket cancellation flow.

---

## Live MongoDB Atlas Smoke Verification

Verified against the live MongoDB Atlas database (`incubyte-assesment`) through the Vite `/api` proxy (`http://localhost:5173/api`):
1. `GET /api/health` → `status: ok`, `database: connected`
2. `POST /api/auth/login` (`user@eventpulse.com`) → JWT issued
3. `GET /api/events` → returned 6 seeded upcoming events
4. `POST /api/events/:id/book` (`tickets: 1` for `CONC-2026-01`) → `seatsAvailable` decremented `120 → 119`
5. `POST /api/bookings/:id/cancel` → booking `status: cancelled`, `seatsAvailable` restored `119 → 120`
