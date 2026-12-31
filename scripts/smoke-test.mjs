/**
 * End-to-end API smoke test for Screenify.
 * Run against a running server: node scripts/smoke-test.mjs
 */
const BASE = process.env.BASE_URL ?? 'http://localhost:3000';

function assert(condition, message) {
  if (!condition) throw new Error(`FAIL: ${message}`);
  console.log(`  ✓ ${message}`);
}

async function api(path, { method = 'GET', body, cookie } = {}) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(cookie ? { Cookie: cookie } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const setCookie = res.headers.get('set-cookie');
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data, cookie: setCookie?.split(';')[0] ?? cookie };
}

console.log(`Testing Screenify at ${BASE}`);

// 1. Catalog & search
const catalog = await api('/api/movies');
assert(catalog.status === 200 && catalog.data.movies.length >= 8, 'Movies catalog returns seeded movies');
const search = await api('/api/movies?q=Inception');
assert(search.status === 200 && search.data.movies.length === 1 && search.data.movies[0].title === 'Inception', 'Title search filters movies');

// 2. Role enforcement: regular user cannot use admin endpoints
const userLogin = await api('/api/auth/login', {
  method: 'POST',
  body: { email: 'user@screenify.lk', password: 'user123' },
});
assert(userLogin.status === 200 && userLogin.data.user.role === 'USER', 'Demo user signs in');
const userCookie = userLogin.cookie;

const forbiddenMovie = await api('/api/admin/movies', {
  method: 'POST',
  cookie: userCookie,
  body: { title: 'Unauthorized Film', description: 'Should never be created by a normal user.', genre: 'Drama', durationMins: 100 },
});
assert(forbiddenMovie.status === 403, 'Regular user gets 403 on POST /api/admin/movies');

const forbiddenShowtime = await api('/api/admin/showtimes', {
  method: 'POST',
  cookie: userCookie,
  body: { movieId: catalog.data.movies[0].id, startsAt: new Date(Date.now() + 86400000).toISOString(), hall: 'Main Hall' },
});
assert(forbiddenShowtime.status === 403, 'Regular user gets 403 on POST /api/admin/showtimes');

// 3. Admin can create movies and showtimes
const adminLogin = await api('/api/auth/login', {
  method: 'POST',
  body: { email: 'admin@screenify.lk', password: 'admin123' },
});
assert(adminLogin.status === 200 && adminLogin.data.user.role === 'ADMIN', 'Admin signs in');
const adminCookie = adminLogin.cookie;

const newMovie = await api('/api/admin/movies', {
  method: 'POST',
  cookie: adminCookie,
  body: {
    title: 'Smoke Test Premiere',
    description: 'A temporary test film created to verify admin catalog creation.',
    genre: 'Drama',
    durationMins: 110,
    posterUrl: '/posters/starlight-cafe.svg',
  },
});
assert(newMovie.status === 201 && newMovie.data.movie.title === 'Smoke Test Premiere', 'Admin adds a movie');

const startsAt = new Date(Date.now() + 3 * 86400000).toISOString();
const newShowtime = await api('/api/admin/showtimes', {
  method: 'POST',
  cookie: adminCookie,
  body: { movieId: newMovie.data.movie.id, startsAt, hall: 'IMAX Screen' },
});
assert(newShowtime.status === 201, 'Admin schedules a showtime');

// 4. Seat map & booking flow
const seatsRes = await api(`/api/showtimes/${newShowtime.data.showtime.id}/seats`);
assert(seatsRes.status === 200 && seatsRes.data.layout.length === 8 && seatsRes.data.layout[0].seats.length === 12, 'Seat map has 8x12 = 96 seats');
assert(seatsRes.data.bookedSeats.length === 0, 'New showtime has no booked seats');

const chosen = [
  { seatLabel: 'A1', tier: 'VIP' },
  { seatLabel: 'C1', tier: 'ADULT' },
  { seatLabel: 'C2', tier: 'CHILD' },
];
const booking = await api('/api/bookings', {
  method: 'POST',
  cookie: userCookie,
  body: { showtimeId: newShowtime.data.showtime.id, seats: chosen, paymentMethod: 'SIMULATED' },
});
assert(booking.status === 201, 'User creates a booking');
assert(booking.data.booking.totalCents === 180000 + 120000 + 70000, 'Server calculates total accurately (LKR 3700.00)');

const duplicate = await api('/api/bookings', {
  method: 'POST',
  cookie: userCookie,
  body: { showtimeId: newShowtime.data.showtime.id, seats: [{ seatLabel: 'A1', tier: 'VIP' }] },
});
assert(duplicate.status === 409, 'Double-booking a seat is rejected with 409');

const seatsAfter = await api(`/api/showtimes/${newShowtime.data.showtime.id}/seats`);
assert(seatsAfter.data.bookedSeats.includes('A1') && seatsAfter.data.bookedSeats.includes('C2'), 'Booked seats persist in the seat map');

const history = await api('/api/bookings', { cookie: userCookie });
assert(history.status === 200 && history.data.bookings.some((b) => b.bookingCode === booking.data.booking.bookingCode), 'Booking appears in user history');

const ticket = await api(`/api/bookings/${booking.data.booking.bookingCode}`, { cookie: userCookie });
assert(ticket.status === 200 && ticket.data.booking.seats.length === 3, 'eTicket booking details are retrievable');

// 5. Recommendations & home page
const recs = await api('/api/recommendations?movieId=' + catalog.data.movies[0].id);
assert(recs.status === 200 && recs.data.recommendations.length > 0, 'Recommendations endpoint returns movies');

const home = await fetch(BASE).then((r) => r.text());
assert(home.includes('Screenify') && home.includes('Movie nights'), 'Home page renders');

console.log('\nAll smoke tests passed!');
