# Test Report — EventPulse India (Event Ticket Booking System)

## Summary

| Suite | Framework | Files / Suites | Tests Passed | Status |
| :--- | :--- | :--- | :--- | :--- |
| Backend REST API & DB | Jest + Supertest + MongoDB Memory Server | 5 suites | 47 / 47 | Passed |
| Frontend SPA | Vitest + React Testing Library | 4 files | 7 / 7 | Passed |
| Production Frontend Build | Vite (`vite build`) | — | — | Passed |
| Live Deployment Check | Vercel (`incubyte-assesmant-server.vercel.app`) + MongoDB Atlas | — | — | HTTP 200 / DB Connected |

---

## Backend Test Suite (`server/`)

Command: `npm run test:coverage`

### Passing Test Suites (5/5 suites, 47/47 tests)
- `tests/health.test.js` (2 tests): `GET /api/health` status payload, `404` JSON fallback.
- `tests/db.test.js` (3 tests): missing `MONGODB_URI` validation, valid connection, connection caching reuse.
- `tests/auth.test.js` (11 tests): user registration, password hashing, admin role escalation prevention, duplicate email `409`, invalid payloads `400`, login JWT issuance, invalid credentials `401`, `GET /api/auth/me`, `protect` & `requireAdmin` guards.
- `tests/events.test.js` (12 tests): unauthenticated `401`, non-admin `403`, admin create event `201`, duplicate `eventCode` `409` (case-insensitive), validation `400`, upcoming-only sorted listing, multi-criteria search (`name`, `venue`, `city`, `category`, `minPrice`/`maxPrice`, `startDate`/`endDate`), update & `eventCode` conflict detection, delete & `404`, `GET /api/events/:id` (with `city`, `description`, `organizer`, `comments`), comment creation/validation (`POST /api/events/:id/comments`), and owner/admin comment deletion (`DELETE /api/events/:id/comments/:commentId`).
- `tests/bookings.test.js` (19 tests): auth & admin guards, atomic ticket booking, `totalPrice` snapshot at booking time, invalid/oversized ticket rejection without seat mutation, past-event booking rejection, concurrent oversell race protection, admin `add-seats`, `GET /api/bookings/me`, `GET /api/bookings/:id` (owner check + full populated event/organizer), `GET /api/bookings/analytics` (Admin-only revenue & tickets sold aggregation excluding cancelled bookings), owner-only cancellation before event start, double-cancel prevention, post-start cancellation rejection.

### Backend Coverage Summary

```text
-----------------------|---------|----------|---------|---------|-------------------------------
File                   | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
-----------------------|---------|----------|---------|---------|-------------------------------
All files              |    81.8 |    72.96 |   86.56 |   82.18 |
 src                   |   81.81 |    44.44 |      75 |   84.37 |
  app.js               |   81.81 |    44.44 |      75 |   84.37 | 55-56,60,64-65
 src/config            |   86.36 |    68.75 |     100 |   86.36 |
  db.js                |   86.36 |    68.75 |     100 |   86.36 | 37-39
 src/controllers       |   89.33 |       50 |   94.11 |   89.33 |
 src/middlewares       |   90.47 |    83.33 |     100 |   90.47 |
 src/models            |     100 |    82.35 |     100 |     100 |
 src/routes            |     100 |      100 |     100 |     100 |
 src/scripts           |       0 |        0 |       0 |       0 | (CLI seed script)
 src/services          |   89.12 |    81.57 |   90.62 |   89.36 |
 src/utils             |     100 |        0 |     100 |     100 |
-----------------------|---------|----------|---------|-------------------------------
```

---

## Frontend Test Suite (`client/`)

Command: `npm run test:client`

- `src/tests/EventCard.test.jsx` (3 tests): renders Indian INR (`₹`) pricing, venue/city, and `View More` link to `/events/:id`; displays `Sold Out` badge when `seatsAvailable === 0`; displays `Event Started` badge when past start time.
- `src/tests/EventDetailsPage.test.jsx` (2 tests): loads full event description, organizer profile, and comments; books tickets updating seat count and posts new attendee comments; disables `Book` button when sold out.
- `src/tests/AppFlow.test.jsx` (1 test): loads `My Bookings`, selects a booking to reveal full receipt + organizer details, opens Printable QR E-Ticket Pass (`Print / Save Pass`), and cancels an active booking.
- `src/tests/AdminPage.test.jsx` (1 test): renders Admin Analytics summary cards (`Confirmed Bookings`, `Tickets Sold`, `Total Revenue` in `₹`) and per-event sales breakdown.
