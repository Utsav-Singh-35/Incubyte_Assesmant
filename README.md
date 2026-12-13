<div align="center">

<h1>EventPulse India</h1>

### An Indian live-event ticketing &amp; organizer platform built with MERN &amp; strict TDD

**Atomic seat reservations in INR. Full organizer profiles and attendee notes on every event.**

Built for the **Incubyte TDD Kata Assessment** with **Express, MongoDB Atlas, React, Tailwind CSS &amp; Vercel**

<p>
<a href="https://incubyte-assesmant-server.vercel.app/"><img src="https://img.shields.io/badge/Live%20App-incubyte--assesmant--server.vercel.app-714B67?style=for-the-badge" alt="Live App" /></a>
<img src="https://img.shields.io/badge/Incubyte%20Assessment-TDD%20Kata-017E84?style=for-the-badge" alt="Incubyte TDD Kata" />
</p>
<p>
<a href="https://github.com/Utsav-Singh-35/Incubyte_Assesmant/actions/workflows/ci.yml"><img src="https://github.com/Utsav-Singh-35/Incubyte_Assesmant/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
<img src="https://img.shields.io/badge/tests-54%20passing-2E7D4F?style=flat-square" alt="54 tests passing" />
<img src="https://img.shields.io/badge/backend%20Jest-47%20passing-2E7D4F?style=flat-square" alt="47 Jest tests" />
<img src="https://img.shields.io/badge/frontend%20Vitest-7%20passing-2E7D4F?style=flat-square" alt="7 Vitest tests" />
<img src="https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React 18" />
<img src="https://img.shields.io/badge/Tailwind%20CSS-3.4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
<img src="https://img.shields.io/badge/MongoDB-Atlas-47A248?style=flat-square&logo=mongodb&logoColor=white" alt="MongoDB Atlas" />
<img src="https://img.shields.io/badge/Vercel-Serverless-000000?style=flat-square&logo=vercel&logoColor=white" alt="Vercel" />
<img src="https://img.shields.io/badge/license-MIT-lightgrey?style=flat-square" alt="MIT license" />
</p>

[**Book in two minutes**](#-book-in-two-minutes) · [**The problem**](#-the-problem) · [**The solution**](#-the-solution) · [**How booking stays fair**](#-how-booking-stays-fair) · [**See it in action**](#-see-it-in-action) · [**Design that does a job**](#-design-that-does-a-job) · [**My AI Usage**](#-my-ai-usage) · [**Developer**](#-meet-the-developer) · [**For developers**](#-for-developers)

</div>

---

## 🎟️ Book in two minutes

Open **https://incubyte-assesmant-server.vercel.app/** on desktop or mobile. Demo accounts are ready right on the sign-in screen.

1. Click **Aarav (Attendee)** on the login page (`user@eventpulse.com` / `User@123`) and click **Sign In** — or register a fresh account.
2. Filter upcoming Indian events by city (**Mumbai**, **Bengaluru**, **New Delhi**, **Hyderabad**, **Chennai**, **Ahmedabad**, **Jaipur**, **Pune**), category, date range, or price in **₹**.
3. Click **View More** on any event card to open its dedicated detail page with full description, **Organizer Details**, and **Attendee Comments**. Choose your ticket count, click **Book**, or post a comment.
4. Open **My Bookings**, click any booking card to inspect its full receipt (reference ID, venue, city, organizer contact, INR breakdown), and click **Cancel Booking** on upcoming confirmed bookings to return seats atomically.
5. Sign in with **Priya (Admin)** (`admin@eventpulse.com` / `Admin@123`) to open **Admin Console** and create, edit, delete events, or add seats.

## 🧩 The problem

<table>
<tr>
<td width="33%" valign="top">

### 🎫 Concurrent overselling
Naive read-then-write ticket endpoints let two concurrent requests book the last remaining seats, driving `seatsAvailable` below zero.

</td>
<td width="33%" valign="top">

### 🔍 Blind booking cards
Forcing users to book straight from a cramped grid hides event context, organizer contact details, and questions from past attendees.

</td>
<td width="33%" valign="top">

### 📱 Desktop-only layouts
Unresponsive filter bars, fixed tables, and dollar-formatted templates break on Indian mobile viewports and feel disconnected from real venues.

</td>
</tr>
</table>

## 💡 The solution

**EventPulse India** is a full-stack MERN ticketing system where:

- ⚖️ **MongoDB decides every seat atomically.** `POST /api/events/:id/book` uses a conditional `findOneAndUpdate` (`dateTime > now` and `seatsAvailable >= tickets`) so concurrent requests never oversell and invalid requests never mutate seats.
- 🧾 **every card leads to full context.** Clicking **View More** opens `/events/:id` with venue & IST schedule, organizer contact & bio, attendee comments, and ticket checkout. Selecting any item in **My Bookings** opens its full booking receipt.
- 🇮🇳 **localized across Indian cities and INR.** Priced in `₹` (`en-IN` formatting), scheduled in IST (`Asia/Kolkata`), and styled in a calm Odoo-inspired aubergine and teal palette that adapts cleanly from `360px` mobile screens to desktop.

---

## 🔄 How booking stays fair

The server validates every business rule and executes atomic updates in MongoDB before issuing or cancelling a booking.

```mermaid
flowchart LR
    A["1. Browse & Filter<br/>City · Category · ₹ Price · Dates"] --> B["2. View More (/events/:id)<br/>Description · Organizer · Comments"]
    B --> C{"3. Atomic Book<br/>dateTime > now &<br/>seats >= tickets?"}
    C -- yes --> D["Decrement seats ($inc)<br/>Snapshot totalPrice in ₹"]
    C -- no --> E["400 Reject<br/>Seats untouched"]
    D --> F["4. My Bookings<br/>Select booking for receipt"]
    F -. "before event start" .-> G["Cancel once ($set)<br/>Return seats atomically"]
```

```mermaid
sequenceDiagram
    autonumber
    actor Attendee
    participant Client as React SPA
    participant API as Express API (/api)
    participant DB as MongoDB Atlas

    Attendee->>Client: Click "View More" -> Select tickets -> Click "Book"
    Client->>API: POST /api/events/:id/book { tickets }
    API->>DB: findOneAndUpdate({ _id, dateTime > now, seatsAvailable >= tickets }, { $inc: -tickets })
    alt Seats available & event upcoming
        DB-->>API: Updated Event
        API->>DB: Create Booking (totalPrice = ticketPrice * tickets, status: confirmed)
        DB-->>API: Saved Booking
        API-->>Client: 201 Created { booking, event }
    else Insufficient seats or past event
        DB-->>API: null
        API-->>Client: 400 Bad Request (seats unchanged)
    end
```

---

## 📸 See it in action

<table>
<tr>
<td width="50%" valign="top">

**🎟️ Indian Events Dashboard (Odoo-inspired)**<br/>
<sub>City quick-filters, multi-criteria INR search, and View More cards across 12 Indian events.</sub>
<img src="docs/screenshots/02-events-dashboard.png" alt="Events Dashboard across Indian cities" width="100%" />

</td>
<td width="50%" valign="top">

**📋 Full Event Details, Organizer &amp; Comments**<br/>
<sub>Duration, language, schedule (IST), transit guide, organizer contact, attendee comments, and ticket checkout.</sub>
<img src="docs/screenshots/03-event-details.png" alt="Event Details Page with Organizer and Schedule" width="100%" />

</td>
</tr>
<tr>
<td width="50%" valign="top">

**🧾 Selectable My Bookings Receipt**<br/>
<sub>Select any booking to inspect booking reference ID, venue, organizer contact, and cancellation controls.</sub>
<img src="docs/screenshots/04-my-bookings.png" alt="My Bookings master-detail receipt view" width="100%" />

</td>
<td width="50%" valign="top">

**📱 Printable QR E-Ticket Pass**<br/>
<sub>Scannable venue gate QR pass with IST schedule and print/PDF support.</sub>
<img src="docs/screenshots/05-qr-ticket-pass.png" alt="Printable QR E-Ticket Pass modal" width="100%" />

</td>
</tr>
<tr>
<td width="50%" valign="top">

**📊 Admin Console &amp; Revenue Analytics**<br/>
<sub>Confirmed bookings, tickets sold, INR revenue summary, per-event sales, and seat management.</sub>
<img src="docs/screenshots/07-admin-analytics.png" alt="Admin Console with Revenue Analytics" width="100%" />

</td>
<td width="50%" valign="top">

**📲 Responsive Mobile Layout (390px)**<br/>
<sub>Hamburger drawer, horizontal city pills, and collapsible filters with zero horizontal overflow.</sub>
<img src="docs/screenshots/06-mobile-events.png" alt="Mobile responsive view of EventPulse India" width="100%" />

</td>
</tr>
</table>

---

## 🎨 Design that does a job

Visual decisions are documented in [DESIGN.md](DESIGN.md) following the `antislop` workflow:

| Choice | What it serves |
|---|---|
| **Odoo Aubergine (`#714B67`) & Teal (`#017E84`) on `#F8F7F9`** | Separates navigation/primary CTAs (`#714B67`) from seat-availability & confirmation actions (`#017E84`) with WCAG AA contrast on warm paper surfaces. |
| **Marigold underline accent (`#F3CC4F`)** | Draws one editorial focal point on the dashboard heading without noisy gradients or floating glows. |
| **Indian localization (`₹`, IST, 12 seeded events)** | `Intl.NumberFormat('en-IN')` currency, IST timestamps, and 12 seeded events across Mumbai, Bengaluru, New Delhi, Hyderabad, Chennai, Ahmedabad, Jaipur, and Pune. |
| **Responsive from `360px` up** | Collapsible mobile drawer (`Escape`-closable), collapsible filter drawer on mobile, `44px` minimum tap targets, and master-detail booking receipt view. |

---

## 🤖 My AI Usage

### AI Tools Used
- **Google Antigravity (Gemini)**: Used as a pair-programming assistant across architecture planning, strict TDD Red → Green → Refactor cycles, UI implementation, debugging, and documentation.

### How AI Was Used

```mermaid
flowchart LR
    R["1. Red<br/>Write failing Jest / Vitest specs"] --> G["2. Green<br/>Minimal Express / React code"]
    G --> RF["3. Refactor<br/>Deduplicate helpers & clean UI"]
    RF --> V["4. Verify<br/>47 Jest + 7 Vitest + Live Vercel"]
    V --> D["5. Deploy<br/>Vercel Serverless + SPA"]
```

1. **Architecture & Planning**: Structured the monorepo (`server/`, `client/`, `api/index.js`, `vercel.json`) so local development and Vercel serverless deployment share the exact same Express `app` and cached Mongoose connection.
2. **TDD Workflow (Red → Green → Refactor)**: Wrote failing backend tests (`db.test.js`, `health.test.js`, `auth.test.js`, `events.test.js`, `bookings.test.js`) and frontend tests (`EventCard.test.jsx`, `EventDetailsPage.test.jsx`, `AppFlow.test.jsx`) before writing implementation code, committing Red and Green phases separately with `Co-authored-by` trailers.
3. **Edge Cases & Debugging**: Caught and solved concurrent overselling via atomic `findOneAndUpdate`, Vercel build preset conflicts (`framework: null`, `--omit=dev --prefix server`), and `mongodb-memory-server` binary cache working-directory resolution.
4. **Odoo-Inspired Indian UI & `antislop` Discipline**: Guided the redesign from generic cards to an Odoo-inspired Indian theme with `View More` event detail pages, organizer profiles, attendee comments, selectable booking receipts, and zero em dashes or fabricated metrics.

### Reflection on Workflow Impact
Driving every feature through Red → Green → Refactor kept AI-generated changes tightly scoped and verifiable: each commit proved the test failed first, then passed without regressions. Reviewing every query, schema constraint, and test assertion manually remained essential to ensure concurrency safety, responsive mobile ergonomics, and accurate Vercel configuration.

Raw, unedited AI session logs are stored in [`prompts/`](prompts/) and full test results are in [`TEST_REPORT.md`](TEST_REPORT.md).

---

## 👨‍💻 Meet the developer

<table align="center">
<tr>
<td align="center" width="100%">
<h3>Utsav Singh</h3>
<p>
<a href="https://github.com/Utsav-Singh-35" target="_blank"><img src="https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub"/></a>
<a href="https://www.linkedin.com/in/utsavsingh35/" target="_blank"><img src="https://img.shields.io/badge/LinkedIn-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white" alt="LinkedIn"/></a>
<a href="https://utsavsingh35.vercel.app/" target="_blank"><img src="https://img.shields.io/badge/Portfolio-000000?style=for-the-badge&logo=vercel&logoColor=white" alt="Portfolio"/></a>
</p>
</td>
</tr>
</table>

---

## 🛠️ For developers

<details>
<summary><b>Repository, API endpoints, local setup, tests, and Vercel deployment</b></summary>

### Repository

| Path | Contents |
|---|---|
| `api/index.js` | Vercel serverless entry wrapping `server/src/app.js` with `connectDB()` |
| `client/` | React 18 + Vite + Tailwind CSS SPA and Vitest / RTL tests |
| `server/` | Express + Mongoose REST API, business services, seed script, and Jest / Supertest suite |
| `prompts/` | Raw exported AI session transcript (`antigravity-session.jsonl`) |
| `DESIGN.md` | Visual direction, palette rationale, and dial settings |
| `TEST_REPORT.md` | Detailed Jest coverage table and Vitest test report |
| `vercel.json` | Single-project Vercel build, static output, and `/api/*` rewrite config |

### Run it locally

Prerequisites: **Node.js 18+** (tested on v22.20.0) and a **MongoDB** URI.

```bash
git clone https://github.com/Utsav-Singh-35/Incubyte_Assesmant.git
cd Incubyte_Assesmant

npm install --prefix server
npm install --prefix client

cp server/.env.example server/.env
# Add your MONGODB_URI and JWT_SECRET in server/.env

npm run seed         # Seed Indian demo users, 12 events, organizers & comments
npm run dev:server   # Terminal 1: Express API on http://localhost:5000
npm run dev:client   # Terminal 2: Vite SPA on http://localhost:5173
```

### Scripts

| Command | What it does |
|---|---|
| `npm test` | Runs all backend Jest tests (47) and frontend Vitest tests (7) |
| `npm run test:server` | Runs backend Jest integration & unit suite |
| `npm run test:coverage` | Runs backend Jest suite with coverage summary |
| `npm run test:client` | Runs frontend Vitest + React Testing Library suite |
| `npm run seed` | Idempotently seeds Indian demo accounts, 12 events, and comments |
| `npm run build` | Builds `client/dist` for production |

### REST API Endpoints

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| `GET` | `/api/health` | Public | API and MongoDB health status |
| `POST` | `/api/auth/register` | Public | Register attendee account and issue JWT |
| `POST` | `/api/auth/login` | Public | Authenticate user and issue JWT |
| `GET` | `/api/auth/me` | Protected | Restore current authenticated user |
| `GET` | `/api/events` | Protected | List upcoming events sorted by date/time |
| `GET` | `/api/events/search` | Protected | Search by `name`, `venue`, `city`, `category`, dates, price |
| `GET` | `/api/events/:id` | Protected | Full event details, organizer info, and comments |
| `POST` | `/api/events` | Admin | Create new event (unique `eventCode`) |
| `PUT` | `/api/events/:id` | Admin | Update event details |
| `DELETE` | `/api/events/:id` | Admin | Delete an event |
| `POST` | `/api/events/:id/book` | Protected | Atomically book `{ tickets }` for an upcoming event |
| `POST` | `/api/events/:id/add-seats` | Admin | Atomically add `{ seats }` to an event |
| `GET` | `/api/events/:id/comments` | Protected | List comments for an event |
| `POST` | `/api/events/:id/comments` | Protected | Add a comment and optional 1–5 rating |
| `DELETE` | `/api/events/:id/comments/:commentId` | Protected | Delete own comment (or Admin) |
| `GET` | `/api/bookings/me` | Protected | List logged-in user's bookings |
| `GET` | `/api/bookings/analytics` | Admin | Confirmed bookings, tickets sold, and INR revenue breakdown |
| `GET` | `/api/bookings/:id` | Protected | View single booking receipt & organizer details |
| `POST` | `/api/bookings/:id/cancel` | Protected | Cancel own booking before event start |

### Deploy to Vercel

1. Import `Utsav-Singh-35/Incubyte_Assesmant` in Vercel with **Root Directory** left at `.` (repo root).
2. Add environment variables: `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN=7d`, `NODE_ENV=production`.
3. Deploy — `vercel.json` builds `client/dist`, routes `/*` to the SPA, and routes `/api/*` to `api/index.js`.

</details>

---

<div align="center">

<sub>MIT licensed. Test results are in [TEST_REPORT.md](TEST_REPORT.md). Design rationale is in [DESIGN.md](DESIGN.md). AI session logs are in [prompts/](prompts/).</sub>

</div>
