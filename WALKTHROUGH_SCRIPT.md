# Screenify — 3–5 Minute Walkthrough Recording Script

Record an **unedited** screen capture with voice narration (OBS / Windows Game Bar / Zoom) showing the live hosted app, database persistence, and project structure. **Live URL:** https://screenify-rust.vercel.app. Follow this sequence:

1. **0:00–0:30 — Home & catalog**
   - Open the live link. Show hero, real movie posters, genres, durations.
   - Use search ("Inception"), genre pill ("Sci-Fi"), and date filter; clear filters.
   - Toggle Dark/Light mode in the navbar.

2. **0:30–1:00 — Movie details & showtimes**
   - Click a movie → show synopsis, pricing tiers (VIP / Adult / Child), showtimes grouped by date, recommendation panel.
   - Click an upcoming showtime.

3. **1:00–2:00 — Interactive seat map & booking**
   - Show legend: available, selected, booked, VIP rows.
   - Select one VIP seat (A-row) and two standard seats; switch one standard seat to Child tier.
   - Point out the live total price and note it is recalculated on the server.
   - Click **Confirm & Pay (Simulated)** → show "Booking Confirmed!" page, QR eTicket, and **Download eTicket**.

4. **2:00–2:40 — User history & persistence**
   - Go to **My Bookings** → show the new booking at the top with seats and total.
   - Return to the same showtime seat map → show the just-booked seats now marked **booked** (proves DB persistence).
   - Refresh the page to prove the state survives a reload.

5. **2:40–3:30 — Server-side admin enforcement**
   - Sign out, sign in as regular user `user@screenify.lk / user123`, visit `/admin` → show **Access Denied**.
   - Also show `POST /api/admin/movies` returning 403 in DevTools Network (optional).
   - Sign out, sign in as `admin@screenify.lk / admin123`, open **Admin Panel**.
   - Add a new movie and schedule a showtime → show it appearing in the catalog tables, then verify on the home page.

6. **3:30–4:15 — Project structure & database**
   - Show VS Code / File Explorer: `prisma/schema.prisma` (unique `(showtimeId, seatLabel)` constraint), `prisma/schema.postgres.prisma`, `prisma/seed.ts`, `src/app/api/**` (role guards), `src/components/**`, `README.md` (backend docs), `AI_Logs/`, and git commit history (`git log --oneline`).
   - Briefly show the Vercel deployment + Neon Postgres dashboard (or a DB query) to demonstrate real persistent data; locally, `prisma/dev.db` holds the SQLite copy.

7. **4:15–4:30 — Closing**
   - Recap core + bonus features, simulated payments, GitHub repo link.

**Demo credentials:** user `user@screenify.lk` / `user123`, admin `admin@screenify.lk` / `admin123`.
