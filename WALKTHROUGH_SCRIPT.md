# Screenify — 3–5 Minute Walkthrough Recording Script

> **Important (PULZ'27 rule):** this must be an **unedited screen recording with your own voice narration**, made by you. Do not use AI-generated video or synthetic voiceover — the judges require a genuine walkthrough of the live hosted app, database persistence, and project structure. Use this document as a read-along script while recording in one continuous take.

**Live URL:** https://screenify-rust.vercel.app  
**GitHub:** https://github.com/razonchill-bot/Screenify  
**Demo logins:** user `user@screenify.lk` / `user123` · admin `admin@screenify.lk` / `admin123`

## Quick Windows recording setup (Xbox Game Bar — built in)
1. Close unnecessary windows/tabs; open the live URL in Chrome/Edge and press **F11** for full screen (1080p).
2. Press **Win + G** once to open Game Bar → **Settings** → enable *"Show capture widget"*, and confirm the **microphone** toggle is on (speak a test sentence and watch the mic meter).
3. Press **Win + Alt + R** to start recording. Do not stop or cut the recording — one continuous 3–5 minute take.
4. Follow the script below, reading the quoted lines naturally. Press **Win + Alt + R** again to stop. The MP4 is saved in `Videos\Captures` (drag it into OBS/Zoom only if you need to check the file; do not edit it).
5. Check that you can hear your voice and see the whole screen before submitting.

---

## Read-along script (target 4:15–4:30)

### 0:00–0:35 — Home & catalog
Open https://screenify-rust.vercel.app.

> "Hi, I'm [your name], and this is **Screenify**, a full-stack movie ticket booking app built for PULZ'27. This is the live deployment on Vercel backed by a PostgreSQL database. Here you see sixteen real films with their official posters, runtimes, genres, and showtime counts. I also get search, genre and date filters, and a dark/light toggle."

Actions: type `Matrix` in **Search movies** → clear it → pick **Comedy** pill → click **All** → click **Switch to dark mode**, then **Switch to light mode**.

### 0:35–1:05 — Movie details & showtimes
Click **The Matrix** (or any film card).

> "The movie detail page shows the synopsis, certificate, language, release year, pricing tiers — Child 700 rupees, Adult 1,200, and VIP 1,800 — plus showtimes grouped by date and a genre-based recommendation panel. Let's pick a showtime."

Actions: scroll to show pricing tiers and recommendations → click the first **Book** / showtime link.

### 1:05–2:00 — Interactive seat map & booking
> "The hall has eight rows of twelve seats: VIP rows A and B, standard rows C to H. The legend distinguishes available, selected, and already booked seats, and availability refreshes from the server. I'll pick a VIP seat A1, plus C1 and C2, and switch C2 to the Child ticket type."

Actions: click **A1**, **C1**, **C2** → change **Ticket type for seat C2** dropdown to **Child** → point to the summary total `LKR 3,700.00`.

> "The summary shows A1 VIP 1,800, C1 Adult 1,200, and C2 Child 700 — 3,700 total. Note that the server recalculates and verifies this price; the client never sends the amount. Checkout is simulated — no real payment is processed."

Actions: click **Confirm booking (simulated)** → show **Booking Confirmed**, QR eTicket, and click **Download eTicket (SVG)**.

### 2:00–2:40 — Booking history & database persistence
> "Now let's verify this actually persisted. I go to **My Bookings** and see the new booking with its code, seats, and total at the top. Then I return to the same showtime's seat map — those three seats are now marked as booked. A full page refresh confirms the state comes from the database, not browser memory."

Actions: **My Bookings** → open the new eTicket → go back to the same `/showtimes/[id]` URL → point at the booked seats → press **F5** to refresh.

### 2:40–3:30 — Server-side admin enforcement & admin tools
> "Backend role enforcement is a core requirement. I sign out, sign in as a regular user, and visit `/admin` — the server denies access with 'Access Denied', and the admin API returns HTTP 403 for this account."

Actions: **Sign out** → sign in `user@screenify.lk` / `user123` → address bar `/admin` → show **Access Denied** (optionally open DevTools Network and show a 403 from `POST /api/admin/movies`).

> "Signing out and logging in as the administrator unlocks the **Admin Panel**, where I can add movies and schedule showtimes. Here is the catalog and schedule list, and the Add Movie and Schedule Showtime forms."

Actions: **Sign out** → sign in `admin@screenify.lk` / `admin123` → **Admin Panel** → show both forms → schedule a showtime for an existing film (or add a clearly labelled demo film) and point to the success message.

### 3:30–4:15 — Project structure, schema & database
Switch to VS Code / Explorer, then to the Neon Console (Vercel → Storage → `screenify-db` → Open in Neon Console).

> "Under the hood this is a Next.js App Router app with TypeScript and Tailwind, Prisma ORM, Zod validation, bcrypt password hashing, and a signed JWT in an httpOnly cookie. In `prisma/schema.prisma`, a unique constraint on showtime ID plus seat label prevents double-booking at the database level, and `requireAdmin()` guards every admin route handler. Here you can see the seeded rows in Neon Postgres — users, movies, showtimes, bookings, and booking seats."

Actions: show `prisma/schema.prisma` (unique constraint), `src/app/api/admin/**` (`requireAdmin`), `README.md` (architecture, schema, API, auth, setup, credits), `AI_Logs/`, `git log --oneline`, then the Neon **Tables** view.

### 4:15–4:30 — Closing
> "To recap: all seven core features plus search and filtering, tiered pricing, recommendations, dark mode, and downloadable QR eTickets are working end to end against a persistent database, with simulated payments only. The source is on GitHub at razonchill-bot slash Screenify, and the live demo is on screenify-rust.vercel.app. Thank you for watching."

---

**Checklist before submitting:** 3–5 minutes · unedited single take · audible narration · live URL visible · database persistence shown · `/admin` denial shown · GitHub repo shown.
