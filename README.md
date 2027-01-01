# Screenify — Movie Ticket Booking Web Application

**Screenify** is a full-stack movie ticket booking application built for the **PULZ'27 ICT Society competition (Ananda College)**. It features a responsive cinema catalog, interactive seat selection, server-verified pricing, simulated payments, QR eTickets, user accounts with booking history, and a server-protected admin panel for managing movies and showtimes.

> **Notice:** No real payments are processed. All checkout actions are explicitly simulated.

---

## 1. Tech Stack (Approved)

| Layer | Technology |
| --- | --- |
| Frontend | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4 |
| Backend | Next.js Route Handlers (`src/app/api/**`) — REST JSON API |
| Database | SQLite locally / PostgreSQL on Vercel (Neon), via Prisma ORM 6 — `postinstall` auto-selects `schema.postgres.prisma` when `DATABASE_URL` is a Postgres URL |
| Authentication | bcryptjs password hashing + signed JWT (`jose`) in an httpOnly cookie |
| Validation | Zod |
| eTicket QR | `qrcode` (client-side SVG/Data URL generation) |
| Artwork | Official theatrical posters (16 films, locally cached JPG/PNG from TMDB and Wikipedia via `scripts/fetch-posters.mjs`; credited in §6) |

---

## 2. Quick Setup

Requirements: **Node.js 20+** and npm.

```bash
cd movie-app
npm install
cp .env.example .env          # Windows: copy .env.example .env
npm run db:setup              # generates Prisma client, creates SQLite DB, seeds sample data
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Live demo link
**https://screenify-rust.vercel.app** — permanent production deployment on Vercel backed by a persistent Neon PostgreSQL database (`DATABASE_URL` + `AUTH_SECRET` configured as Vercel environment variables).

To reproduce the hosted setup:
1. Import this GitHub repository into Vercel (or link with `vercel link` / `vercel git connect`).
2. Provision a PostgreSQL database (e.g. the Neon Vercel Marketplace integration) and expose its connection string as `DATABASE_URL` for Production/Preview/Development.
3. Generate a random `AUTH_SECRET` and add it as a Vercel secret for all environments.
4. Run `npm run db:setup:postgres` once against that `DATABASE_URL` to create the tables and seed the catalog (`prisma generate --schema=prisma/schema.postgres.prisma && prisma db push --schema=prisma/schema.postgres.prisma && tsx prisma/seed.ts`).
5. Verify with `BASE_URL=https://screenify-rust.vercel.app node scripts/smoke-test.mjs`.

Production build:

```bash
npm run build
npm start
```

Other scripts:

| Script | Purpose |
| --- | --- |
| `npm run db:setup` | `prisma generate` + `prisma db push` + seed (SQLite local) |
| `npm run db:setup:postgres` | `prisma db push` + seed using `prisma/schema.postgres.prisma` (hosted Postgres) |
| `npm run db:seed` | Re-seed movies, showtimes, and demo accounts (idempotent) |
| `npm run posters` | Download official poster images into `public/posters/` |
| `npm run lint` | ESLint check |
| `node scripts/smoke-test.mjs` | End-to-end API test against a running server |

### Demo Credentials

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@screenify.lk` | `admin123` |
| User | `user@screenify.lk` | `user123` |

You can also register a new regular user account from `/register`.

---

## 3. Features

### Core
1. **Home Page** (`/`) — movie catalog with poster, title, genre, duration, rating, and upcoming showtime count.
2. **Movie Details** (`/movies/[id]`) — full synopsis, pricing tiers, showtimes grouped by date.
3. **Interactive Seat Map** (`/showtimes/[id]`) — 8 rows × 12 seats (96 seats). Clearly distinguishes **available**, **selected**, **booked**, and **VIP row** seats, with live availability refresh.
4. **Booking Summary & Confirmation** (`/booking/[code]`) — itemized seat/tier price breakdown, server-recalculated total, simulated payment, confirmation banner and QR eTicket.
5. **User Login & Booking History** (`/login`, `/register`, `/my-bookings`) — personal booking list with past/upcoming status and links to eTickets.
6. **Admin Panel** (`/admin`) — add movies and schedule showtimes; catalog and upcoming showtime overview.
7. **Responsive Layout** — mobile-first navigation drawer, fluid grids, horizontally scrollable seat map on small screens.

### Bonus
- **Search & filter** by title/keyword, genre, and showtime date (`/api/movies`).
- **Seat pricing tiers**: VIP (`LKR 1,800.00`, rows A–B), Adult (`LKR 1,200.00`, rows C–H), Child (`LKR 700.00`, rows C–H).
- **Recommendations panel** based on genre and featured status (`/api/recommendations`).
- **Light / Dark mode toggle** persisted in `localStorage` with no-flash hydration script.
- **Downloadable eTicket (SVG)** and **Print / Save PDF** with a scannable QR code containing the booking URL/code.

---

## 4. Backend Architecture (Mandatory Documentation)

### 4.1 Architecture Overview

Screenify uses a **monolithic full-stack Next.js App Router application**:

```
Browser (React client components)
   │  fetch('/api/...') + httpOnly session cookie
   ▼
Next.js Route Handlers  ──►  Auth / Role Guards (src/lib/auth.ts)
   │                         Zod input validation
   │                         Server-side price calculation
   ▼
Prisma ORM (src/lib/db.ts)
   │
   ▼
Database (SQLite locally / PostgreSQL on Vercel) ──►  unique (showtimeId, seatLabel) constraint
```

- **Server Components** read live data directly through Prisma for fast first paint.
- **Route Handlers** are the REST API used by client components for mutations, filters, and live seat availability.
- **Role enforcement** happens on the server: every `/api/admin/*` handler calls `requireAdmin()`, which verifies the signed session cookie, loads the user from the DB, and returns `401` (unauthenticated) or `403` (non-admin). Admin pages also check the role server-side.
- **Pricing authority** is the server: the client can display a price preview, but `POST /api/bookings` recalculates every seat price from `TIER_PRICES` in `src/lib/seats.ts` and stores `totalCents` in integer cents to avoid floating-point errors.

### 4.2 Database Schema (`prisma/schema.prisma`)

| Model | Columns | Notes |
| --- | --- | --- |
| `User` | `id` (cuid, PK), `name`, `email` (unique), `passwordHash`, `role` (`USER` \| `ADMIN`, default `USER`), `createdAt` | bcrypt-hashed passwords only |
| `Movie` | `id`, `title`, `description`, `genre`, `durationMins`, `posterUrl`, `language`, `rating`, `releaseYear?`, `featured`, `createdAt` | 1:N with `Showtime` |
| `Showtime` | `id`, `movieId` (FK → Movie, cascade delete), `startsAt` (DateTime), `hall`, `createdAt` | Indexed on `(movieId, startsAt)` |
| `Booking` | `id`, `bookingCode` (unique), `userId` (FK → User, cascade), `showtimeId` (FK → Showtime, cascade), `totalCents`, `status` (`CONFIRMED`), `paymentMethod` (`SIMULATED`), `createdAt` | Indexed on `(userId, createdAt)` |
| `BookingSeat` | `id`, `bookingId` (FK → Booking, cascade), `showtimeId` (FK → Showtime, cascade), `seatLabel` (e.g. `A1`), `tier` (`VIP` \| `ADULT` \| `CHILD`), `priceCents` | **Unique constraint on `(showtimeId, seatLabel)`** prevents double-booking |

Seats are not pre-inserted as rows; the 96-seat hall layout is derived from `src/lib/seats.ts`, and booked seats are queried from `BookingSeat`. This keeps the layout configurable while guaranteeing seat uniqueness at the database level.

### 4.3 API Endpoints

All responses are JSON. Errors return `{ "error": "<message>" }` with an appropriate HTTP status.

#### Public
| Method | Path | Query / Body | Description |
| --- | --- | --- | --- |
| `GET` | `/api/movies` | `?q=&genre=&date=YYYY-MM-DD` | List movies with upcoming showtime count; supports search, genre, and showtime-date filters |
| `GET` | `/api/movies/[id]` | — | Movie details + upcoming showtimes |
| `GET` | `/api/showtimes/[id]/seats` | — | Hall layout, allowed tiers/prices per seat, and `bookedSeats` array |
| `GET` | `/api/recommendations` | `?movieId=&exclude=` | Genre/popularity-based movie recommendations |

#### Authentication
| Method | Path | Body | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | `{ name, email, password }` | Creates a `USER` account, hashes password, sets session cookie (`201`) |
| `POST` | `/api/auth/login` | `{ email, password }` | Verifies bcrypt hash, sets session cookie |
| `POST` | `/api/auth/logout` | — | Clears session cookie |
| `GET` | `/api/auth/me` | — | Returns current session user or `null` |

#### Authenticated User
| Method | Path | Body | Description |
| --- | --- | --- | --- |
| `GET` | `/api/bookings` | — | Booking history for the signed-in user |
| `POST` | `/api/bookings` | `{ showtimeId, seats: [{ seatLabel, tier }], paymentMethod: "SIMULATED" }` | Validates seats & tiers, recalculates total, atomically creates `Booking` + `BookingSeat` rows (`201`); `409` on seat conflict |
| `GET` | `/api/bookings/[code]` | — | Full ticket details (owner or admin only) |

#### Admin Only (`requireAdmin()` on server — `401`/`403` otherwise)
| Method | Path | Body | Description |
| --- | --- | --- | --- |
| `GET` | `/api/admin/movies` | — | Catalog with showtime counts |
| `POST` | `/api/admin/movies` | `{ title, description, genre, durationMins, posterUrl?, language?, rating?, releaseYear?, featured? }` | Add a new movie (`201`) |
| `GET` | `/api/admin/showtimes` | — | Upcoming showtimes with booking counts |
| `POST` | `/api/admin/showtimes` | `{ movieId, startsAt, hall }` | Schedule a future showtime (`201`) |

### 4.4 Authentication & Authorization Flow

1. **Registration / Login:** credentials are validated with Zod. Passwords are hashed with `bcrypt.hash(password, 10)` and compared with `bcrypt.compare`.
2. **Session creation:** `signSessionToken()` creates an HS256 JWT containing `{ userId, email, name, role }` and a 7-day expiry, signed with `AUTH_SECRET`. It is stored in the `screenify_session` cookie with `httpOnly`, `sameSite: 'lax'`, `secure` in production.
3. **Session verification:** `getSession()` reads the cookie via `await cookies()`, verifies the JWT signature with `jose`, and fetches the user record from the DB so deleted users or changed roles cannot reuse stale tokens.
4. **Guards:** `requireUser()` throws `ApiError(401)` when unauthenticated; `requireAdmin()` additionally checks `role === 'ADMIN'` and throws `ApiError(403)` for regular users. `handleApiError()` turns these into consistent JSON responses.
5. **Booking ownership:** `GET /api/bookings/[code]` allows only the booking owner or an admin.

### 4.5 Double-Booking Prevention

`POST /api/bookings` runs inside `prisma.$transaction`:

1. Confirm the showtime exists and is in the future.
2. Validate each seat label against the hall grid and each tier against the seat's row.
3. Reject duplicate seat labels in the request.
4. Calculate `totalCents` from server-side `TIER_PRICES`.
5. Create the `Booking` and all `BookingSeat` rows in one transaction.

The `@@unique([showtimeId, seatLabel])` constraint on `BookingSeat` is the final safety net: if two requests race for the same seat, Prisma error `P2002` is caught and returned as **HTTP 409** ("One or more selected seats were just booked"), and the UI refreshes the seat map.

---

## 5. Frontend Structure

```
src/
├── app/
│   ├── page.tsx                    Home / catalog with hero + filters
│   ├── movies/[id]/page.tsx        Movie details + showtime schedule
│   ├── showtimes/[id]/page.tsx     Interactive seat booking page
│   ├── booking/[code]/page.tsx     Confirmation + QR eTicket
│   ├── login/page.tsx, register/page.tsx
│   ├── my-bookings/page.tsx        Personal booking history
│   ├── admin/page.tsx              Server-checked admin page
│   └── api/...                     Backend Route Handlers
├── components/
│   ├── Navbar.tsx, ThemeToggle.tsx
│   ├── MovieCard.tsx, MovieExplorer.tsx, RecommendationsPanel.tsx
│   ├── SeatMap.tsx, BookingBoard.tsx, ETicket.tsx
│   ├── AuthForm.tsx, AdminDashboard.tsx
└── lib/
    ├── auth.ts, db.ts, seats.ts, format.ts, types.ts
```

---

## 6. Third-Party Credits & Licenses

| Library / Resource | Purpose | License |
| --- | --- | --- |
| Next.js | Full-stack React framework | MIT |
| React / React DOM | UI library | MIT |
| Tailwind CSS | Utility styling | MIT |
| Prisma / `@prisma/client` | ORM & migrations | Apache-2.0 |
| bcryptjs | Password hashing | MIT |
| jose | JWT signing/verification | MIT |
| zod | Request validation | MIT |
| qrcode | QR code generation | MIT |
| tsx | TypeScript script runner (dev) | MIT |
| dotenv | Environment variable loading (dev) | BSD-2-Clause |
| System font stack (Segoe UI / Georgia / Arial) | Typography | OS-provided |
| Official movie posters (`public/posters/*.{jpg,png}`) | The Movie Database (TMDB) image CDN, `image.tmdb.org` (8 films); English Wikipedia non-free theatrical poster files via the MediaWiki API (8 films) | Poster artwork © respective film studios/distributors; included for educational/demo use |

The demo catalog features 16 real feature-film titles with accurate runtimes, genres, languages, ratings, and release years, along with their official theatrical poster images sourced from [TMDB](https://www.themoviedb.org/) and [Wikipedia](https://en.wikipedia.org/). Plot synopses are original summaries written for this project. This product uses the TMDB API but is not endorsed or certified by TMDB. Posters are credited to their respective copyright holders and should be replaced or removed for commercial distribution.

No external UI template, artwork pack, or paid asset was used.

---

## 7. AI Disclosure

AI assistance (OpenCode) was used for brainstorming, architecture planning, scaffolding, code implementation assistance, and QA/debugging, in accordance with the PULZ'27 AI policy. The conversation transcript / disclosure is stored in [`AI_Logs/`](./AI_Logs/). Export and include the full chat history before final submission.

---

## 8. Verification Checklist

- [x] `npm run build` passes (TypeScript + Turbopack)
- [x] `npm run lint` passes
- [x] `node scripts/smoke-test.mjs` passes all 18 assertions (auth, server-side role enforcement, admin creation, seat map, pricing accuracy, double-booking rejection, booking history, eTicket retrieval)
- [x] Export full AI chat history into `AI_Logs/` (`AI_Chat_Transcript.md` + `AI_Disclosure.md`)
- [x] Push to a public GitHub repository with incremental commits
- [x] Permanent hosted deployment on Vercel + Neon PostgreSQL (see Live demo link above); smoke test passes all 18 assertions against the live URL
- [ ] 3–5 minute unedited narrated walkthrough video (`WALKTHROUGH_SCRIPT.md` provides the recording script)
