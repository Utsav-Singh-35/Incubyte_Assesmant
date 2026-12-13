# EventPulse — Event Ticket Booking System (MERN + TDD)

A full-stack Event Ticket Booking System built with the **MERN** stack (MongoDB, Express, React, Node.js) and **Tailwind CSS**, developed using **Test-Driven Development (Red → Green → Refactor)** and structured for **Vercel** deployment.

---

## Features

- **Authentication & Role-Based Access Control (JWT)**
  - Register (`POST /api/auth/register`) and Login (`POST /api/auth/login`) with `bcryptjs` password hashing and JWT verification.
  - Protected API routes and Admin-only guards (`user` vs `admin`).
- **Event Management & Search**
  - Upcoming events dashboard (`GET /api/events`) sorted by date/time.
  - Multi-criteria search & filter (`GET /api/events/search`) by event name, venue, category, date range (`startDate`, `endDate`), and price range (`minPrice`, `maxPrice`).
  - Admin operations to create, update, delete events and add seats, with case-insensitive unique `eventCode` enforcement (`409 Conflict`).
- **Atomic Ticket Booking & Cancellation**
  - Whole-number ticket validation (`>= 1` and `<= seatsAvailable`), past-event booking prevention, and atomic MongoDB `findOneAndUpdate` seat decrements to prevent overselling under concurrent requests.
  - Booking records snapshot `totalPrice` (`ticketPrice * tickets`) at booking time, `bookedAt`, and `status` (`confirmed` | `cancelled`).
  - Owner-only booking cancellation before event start, restoring seats atomically and blocking double-cancellations.
- **Modern React + Tailwind SPA**
  - Login & Registration views (with quick demo account fill buttons for evaluators).
  - Upcoming Events Dashboard with filter controls and live total booking modal (`Book` disabled when sold out or already started).
  - My Bookings page with one-click cancellation for eligible upcoming bookings.
  - Admin Event Console for creating/editing/deleting events and adding seats.

---

## Project Structure

```text
├── api/
│   └── index.js                # Vercel serverless handler wrapping Express + cached MongoDB
├── client/                     # React + Vite + Tailwind CSS SPA
│   ├── src/
│   │   ├── api/                # Fetch API wrapper with JWT header
│   │   ├── components/         # Navbar, EventCard, BookModal
│   │   ├── context/            # AuthContext
│   │   ├── pages/              # Login, Register, EventsDashboard, MyBookings, Admin
│   │   └── tests/              # Vitest + React Testing Library specs
│   └── vite.config.js          # Dev proxy (/api -> localhost:5000) & Vitest config
├── server/                     # Express + Mongoose REST API
│   ├── src/
│   │   ├── config/db.js        # Serverless-safe cached Mongoose connection
│   │   ├── controllers/        # HTTP layer
│   │   ├── middlewares/        # JWT protect & requireAdmin
│   │   ├── models/             # User, Event, Booking schemas
│   │   ├── routes/             # Express routers
│   │   ├── scripts/seed.js     # Idempotent demo users & sample events seeder
│   │   ├── services/           # Business logic & atomic DB updates
│   │   ├── utils/AppError.js   # Operational HTTP error class
│   │   ├── app.js              # Express app export
│   │   └── server.js           # Local HTTP server bootstrap
│   └── tests/                  # Jest + Supertest integration & unit tests
├── prompts/                    # Raw AI session transcripts (deliverable)
├── TEST_REPORT.md              # Detailed test & coverage report
├── vercel.json                 # Vercel monorepo routing & build config
└── package.json                # Root convenience scripts
```

---

## Local Setup & Running Instructions

### Prerequisites
- **Node.js** v18+ (tested with v22.20.0) and **npm**
- A **MongoDB** connection string (MongoDB Atlas or local `mongod`)

### 1. Clone & Install Dependencies

```bash
git clone https://github.com/Utsav-Singh-35/Incubyte_Assesmant.git
cd Incubyte_Assesmant

npm install --prefix server
npm install --prefix client
```

### 2. Configure Environment Variables

Copy `server/.env.example` to `server/.env` and fill in your values:

```bash
cp server/.env.example server/.env
```

`server/.env`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/event_booking?retryWrites=true&w=majority
JWT_SECRET=your_strong_jwt_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

### 3. Seed Sample Data (Optional, Recommended)

Seeds a demo Admin, demo Attendee, and 6 upcoming events (including a sold-out event):

```bash
npm run seed
```

**Demo Credentials:**
- **Attendee**: `user@eventpulse.com` / `User@123`
- **Admin**: `admin@eventpulse.com` / `Admin@123`

### 4. Start Backend and Frontend Locally

Open two terminals from the repository root:

```bash
# Terminal 1: Start Express API (http://localhost:5000)
npm run dev:server

# Terminal 2: Start Vite React SPA (http://localhost:5173)
npm run dev:client
```

Vite automatically proxies `/api/*` requests to `http://localhost:5000`.

---

## API Reference

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | API & MongoDB connection health check |
| `POST` | `/api/auth/register` | Public | Register a new user account |
| `POST` | `/api/auth/login` | Public | Authenticate user & issue JWT |
| `GET` | `/api/auth/me` | Protected | Get currently authenticated user |
| `GET` | `/api/events` | Protected | List all upcoming events |
| `GET` | `/api/events/search` | Protected | Filter by `name`, `venue`, `category`, `startDate`, `endDate`, `minPrice`, `maxPrice` |
| `POST` | `/api/events` | Admin | Create a new event (unique `eventCode`) |
| `PUT` | `/api/events/:id` | Admin | Update event details |
| `DELETE` | `/api/events/:id` | Admin | Delete an event |
| `POST` | `/api/events/:id/book` | Protected | Book `{ "tickets": n }` for an upcoming event |
| `POST` | `/api/events/:id/add-seats` | Admin | Add `{ "seats": n }` to an event |
| `GET` | `/api/bookings/me` | Protected | View logged-in user's bookings |
| `POST` | `/api/bookings/:id/cancel` | Protected | Cancel own booking before event starts |

---

## Running Tests & Test Report

Run all backend and frontend tests from the repository root:

```bash
# Run backend Jest tests
npm run test:server

# Run backend tests with coverage table
npm run test:coverage

# Run frontend Vitest tests
npm run test:client

# Run both suites
npm test
```

Latest verified results (see [TEST_REPORT.md](./TEST_REPORT.md) for full details):
- **Backend (`server/`)**: **5/5 suites, 41/41 tests passed** (`91.32%` line coverage, `95.45%` function coverage).
- **Frontend (`client/`)**: **2/2 files, 5/5 tests passed**.

---

## Deploying to Vercel

This repository is pre-configured for single-project Vercel deployment via [vercel.json](./vercel.json) and [api/index.js](./api/index.js):
- `/api/*` requests route to the serverless Express handler (`api/index.js`) using a cached Mongoose connection (`server/src/config/db.js`).
- All other routes serve the built Vite SPA (`client/dist/index.html`).

### Steps
1. Import the GitHub repository in **Vercel Dashboard** (or run `vercel login` followed by `vercel --prod` from the repo root).
2. Set the following **Environment Variables** in Vercel Project Settings:
   - `MONGODB_URI`
   - `JWT_SECRET`
   - `JWT_EXPIRES_IN` (e.g., `7d`)
   - `NODE_ENV=production`
3. Deploy — Vercel will install `server/` + `client/`, build `client/dist`, and deploy `/api/*` automatically.

---

## Screenshots

> Add screenshots of the running application (Login, Events Dashboard, Booking Modal, My Bookings, and Admin Console) under `docs/screenshots/` once captured locally or from the live Vercel deployment.

---

## My AI Usage

### AI Tools Used
- **Google Antigravity (Gemini)**: Used as a pair-programming coding assistant inside the workspace throughout planning, backend TDD, frontend development, and documentation.

### How AI Was Used
1. **Architecture & Planning**: Collaborated to break the assessment requirements into a Vercel-compatible MERN monorepo (`server/`, `client/`, `api/index.js`) and design atomic Mongoose updates to avoid seat overselling and double-cancellations.
2. **TDD Workflow (Red → Green → Refactor)**:
   - Generated comprehensive failing Jest/Supertest test specs first for DB caching, Auth/JWT, Events CRUD & Search, and Bookings/Cancellation, verified Red failures, and then implemented minimal passing code and extracted shared validation helpers during Refactor commits.
3. **Frontend Implementation & Testing**: Scaffolded the React + Tailwind CSS pages (`LoginPage`, `RegisterPage`, `EventsDashboardPage`, `MyBookingsPage`, `AdminPage`), booking modal, and Vitest + React Testing Library specs.
4. **Verification & Documentation**: Verified live MongoDB Atlas connectivity, ran end-to-end API smoke tests through the Vite proxy, and drafted `README.md` and `TEST_REPORT.md`.

### Reflection on Workflow Impact
Using an AI assistant structured around strict Red → Green → Refactor cycles sped up boilerplate and edge-case test generation (such as concurrent booking race tests, regex-escaping in search filters, and floating-point price rounding) while keeping business logic verified before moving forward. Reviewing every generated test assertion, schema validator, and atomic query remained essential to catch subtle details like deterministic booking sort order and Vercel serverless connection caching.

Raw, unedited AI session logs are archived in the [`prompts/`](./prompts/) directory.
