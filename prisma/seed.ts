/**
 * Screenify seed script: creates demo accounts, movies, upcoming showtimes,
 * and a couple of sample bookings. Idempotent: safe to run multiple times.
 *
 * Run with: npm run db:seed
 */
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';
import { TIER_PRICES } from '../src/lib/seats';

const prisma = new PrismaClient();

const MOVIES = [
  {
    title: 'Midnight Orbit',
    description:
      'When a deep-space relay goes silent, a lone navigator races across a collapsing orbit to deliver the last message from Earth. A visually arresting sci-fi odyssey about distance, memory, and hope.',
    genre: 'Sci-Fi',
    durationMins: 142,
    posterUrl: '/posters/midnight-orbit.svg',
    language: 'English',
    rating: 'PG-13',
    releaseYear: 2026,
    featured: true,
  },
  {
    title: 'The Last Monsoon',
    description:
      'In a coastal village facing its final rainy season, two estranged siblings return home to settle their father’s estate and uncover a letter that changes everything they believed about their family.',
    genre: 'Drama',
    durationMins: 118,
    posterUrl: '/posters/the-last-monsoon.svg',
    language: 'Sinhala',
    rating: 'PG',
    releaseYear: 2025,
    featured: true,
  },
  {
    title: 'Neon Alley',
    description:
      'A courier with a photographic memory takes one last job through the rain-soaked backstreets of a neon metropolis, pursued by a syndicate that wants what she saw.',
    genre: 'Action',
    durationMins: 128,
    posterUrl: '/posters/neon-alley.svg',
    language: 'English',
    rating: 'PG-13',
    releaseYear: 2026,
    featured: true,
  },
  {
    title: 'Paper Cranes',
    description:
      'A shy student discovers a thousand folded paper cranes left by her grandmother, each carrying a small wish that sends her on a whimsical journey across the island.',
    genre: 'Animation',
    durationMins: 96,
    posterUrl: '/posters/paper-cranes.svg',
    language: 'English',
    rating: 'G',
    releaseYear: 2025,
    featured: false,
  },
  {
    title: 'Echoes of Kandy',
    description:
      'An archivist investigating a century-old temple ledger finds a pattern of disappearances that leads into the hills above Kandy, where the past refuses to stay buried.',
    genre: 'Mystery',
    durationMins: 134,
    posterUrl: '/posters/echoes-of-kandy.svg',
    language: 'Sinhala',
    rating: 'PG-13',
    releaseYear: 2026,
    featured: true,
  },
  {
    title: 'Quantum Heist',
    description:
      'A team of physicists turned thieves attempts to steal a prototype time-synchronization key from a vault that exists in two places at once.',
    genre: 'Thriller',
    durationMins: 121,
    posterUrl: '/posters/quantum-heist.svg',
    language: 'English',
    rating: 'PG-13',
    releaseYear: 2026,
    featured: false,
  },
  {
    title: 'Starlight Café',
    description:
      'Two night-shift regulars keep meeting at a tiny rooftop café that only opens when the city loses power. A warm, funny romance about second chances.',
    genre: 'Romance',
    durationMins: 104,
    posterUrl: '/posters/starlight-cafe.svg',
    language: 'English',
    rating: 'PG',
    releaseYear: 2025,
    featured: false,
  },
  {
    title: 'Wild Horizon',
    description:
      'A cartographer and a wildlife photographer trek beyond the last mapped ridge to document a valley no one has reached in fifty years.',
    genre: 'Adventure',
    durationMins: 136,
    posterUrl: '/posters/wild-horizon.svg',
    language: 'English',
    rating: 'PG',
    releaseYear: 2026,
    featured: false,
  },
];

async function main() {
  console.log('Seeding Screenify database...');

  const adminHash = await bcrypt.hash('admin123', 10);
  const userHash = await bcrypt.hash('user123', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@screenify.lk' },
    update: { role: 'ADMIN', passwordHash: adminHash, name: 'Screenify Admin' },
    create: {
      name: 'Screenify Admin',
      email: 'admin@screenify.lk',
      passwordHash: adminHash,
      role: 'ADMIN',
    },
  });

  const demoUser = await prisma.user.upsert({
    where: { email: 'user@screenify.lk' },
    update: { role: 'USER', passwordHash: userHash, name: 'Kasun Perera' },
    create: {
      name: 'Kasun Perera',
      email: 'user@screenify.lk',
      passwordHash: userHash,
      role: 'USER',
    },
  });

  const createdMovies = [];
  for (const data of MOVIES) {
    // Find by title so seed is repeatable without duplicating movies.
    const existing = await prisma.movie.findFirst({ where: { title: data.title } });
    const movie = existing
      ? await prisma.movie.update({ where: { id: existing.id }, data })
      : await prisma.movie.create({ data });
    createdMovies.push(movie);
  }

  // Schedule showtimes for the next 4 days at 11:00, 15:30, and 19:15.
  const base = new Date();
  base.setSeconds(0, 0);
  const hours = [11, 15, 19];
  const minutes = [0, 30, 15];
  const halls = ['Main Hall', 'Hall 2', 'IMAX Screen'];

  const showtimes = [];
  for (let day = 0; day < 4; day++) {
    for (let slot = 0; slot < hours.length; slot++) {
      for (let m = 0; m < createdMovies.length; m++) {
        const startsAt = new Date(base);
        startsAt.setDate(base.getDate() + day);
        startsAt.setHours(hours[slot], minutes[slot], 0, 0);

        const exists = await prisma.showtime.findFirst({
          where: { movieId: createdMovies[m].id, startsAt },
        });
        const showtime =
          exists ??
          (await prisma.showtime.create({
            data: {
              movieId: createdMovies[m].id,
              startsAt,
              hall: halls[(day + slot) % halls.length],
            },
          }));
        showtimes.push(showtime);
      }
    }
  }

  // Create one sample confirmed booking for the demo user if none exists.
  const existingBooking = await prisma.booking.findFirst({
    where: { userId: demoUser.id },
  });
  if (!existingBooking && showtimes.length > 0) {
    const showtime = showtimes[0];
    const seats = [
      { seatLabel: 'C4', tier: 'ADULT' as const },
      { seatLabel: 'C5', tier: 'CHILD' as const },
    ];
    const totalCents = seats.reduce((sum, s) => sum + TIER_PRICES[s.tier].priceCents, 0);
    const booking = await prisma.booking.create({
      data: {
        bookingCode: 'SCF-DEMO-001',
        userId: demoUser.id,
        showtimeId: showtime.id,
        totalCents,
      },
    });
    await prisma.bookingSeat.createMany({
      data: seats.map((s) => ({
        bookingId: booking.id,
        showtimeId: showtime.id,
        seatLabel: s.seatLabel,
        tier: s.tier,
        priceCents: TIER_PRICES[s.tier].priceCents,
      })),
    });
  }

  console.log(
    `Seed complete: 2 users, ${createdMovies.length} movies, ${showtimes.length} showtimes, admin=${admin.email}`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
