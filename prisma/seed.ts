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

// Real feature films with accurate genre, runtime, release year, and rating.
// Synopses are original summaries; posters are official theatrical artwork credited in README.md.
const MOVIES = [
  {
    title: 'Inception',
    description:
      'A skilled thief who steals corporate secrets through dream-sharing technology is offered a chance to have his criminal record erased, if he can plant an idea inside a target’s subconscious instead of stealing one.',
    genre: 'Sci-Fi',
    durationMins: 148,
    posterUrl: '/posters/inception.jpg',
    language: 'English',
    rating: 'PG-13',
    releaseYear: 2010,
    featured: true,
  },
  {
    title: 'The Dark Knight',
    description:
      'Batman, Lieutenant Gordon, and District Attorney Harvey Dent take on organized crime in Gotham, until a criminal mastermind known as the Joker pushes the city into chaos and tests their moral limits.',
    genre: 'Action',
    durationMins: 152,
    posterUrl: '/posters/the-dark-knight.jpg',
    language: 'English',
    rating: 'PG-13',
    releaseYear: 2008,
    featured: true,
  },
  {
    title: 'Interstellar',
    description:
      'As Earth’s future becomes uncertain, a former NASA pilot leads an expedition through a wormhole in search of a new home for humanity, confronting the limits of time, distance, and human connection.',
    genre: 'Sci-Fi',
    durationMins: 169,
    posterUrl: '/posters/interstellar.jpg',
    language: 'English',
    rating: 'PG-13',
    releaseYear: 2014,
    featured: true,
  },
  {
    title: 'Spider-Man: Across the Spider-Verse',
    description:
      'Miles Morales is catapulted across the multiverse, where he meets a team of Spider-people tasked with protecting its existence — and clashes with their vision of what a hero should be.',
    genre: 'Animation',
    durationMins: 140,
    posterUrl: '/posters/across-the-spider-verse.jpg',
    language: 'English',
    rating: 'PG',
    releaseYear: 2023,
    featured: true,
  },
  {
    title: 'Parasite',
    description:
      'The struggling Kim family gradually infiltrates the wealthy Park household by posing as qualified staff, until a hidden secret beneath the house upends the fragile arrangement.',
    genre: 'Thriller',
    durationMins: 132,
    posterUrl: '/posters/parasite.jpg',
    language: 'Korean',
    rating: 'R',
    releaseYear: 2019,
    featured: false,
  },
  {
    title: 'Oppenheimer',
    description:
      'Physicist J. Robert Oppenheimer leads the Manhattan Project to develop the first atomic bomb, facing the scientific breakthrough, political scrutiny, and lasting moral weight of what he helped create.',
    genre: 'Drama',
    durationMins: 180,
    posterUrl: '/posters/oppenheimer.jpg',
    language: 'English',
    rating: 'R',
    releaseYear: 2023,
    featured: true,
  },
  {
    title: 'La La Land',
    description:
      'An aspiring actress and a jazz pianist fall in love in Los Angeles while chasing their artistic dreams, navigating the tension between ambition and intimacy.',
    genre: 'Romance',
    durationMins: 128,
    posterUrl: '/posters/la-la-land.jpg',
    language: 'English',
    rating: 'PG-13',
    releaseYear: 2016,
    featured: false,
  },
  {
    title: 'Dune: Part Two',
    description:
      'Paul Atreides unites with Chani and the Fremen on Arrakis to avenge his family’s destruction, while confronting a choice between love and the fate of the known universe.',
    genre: 'Adventure',
    durationMins: 166,
    posterUrl: '/posters/dune-part-two.jpg',
    language: 'English',
    rating: 'PG-13',
    releaseYear: 2024,
    featured: false,
  },
  {
    title: 'The Matrix',
    description:
      'A computer programmer learns that the world he knows is a simulated reality built by machines, and joins a rebellion to uncover the truth and free humanity.',
    genre: 'Sci-Fi',
    durationMins: 136,
    posterUrl: '/posters/the-matrix.png',
    language: 'English',
    rating: 'R',
    releaseYear: 1999,
    featured: true,
  },
  {
    title: 'Avatar',
    description:
      'A paraplegic former marine travels to Pandora to mine a valuable mineral, but his bond with the native Na’vi people forces him to choose between his mission and a new home.',
    genre: 'Sci-Fi',
    durationMins: 162,
    posterUrl: '/posters/avatar.png',
    language: 'English',
    rating: 'PG-13',
    releaseYear: 2009,
    featured: false,
  },
  {
    title: 'Spirited Away',
    description:
      'A young girl wanders into a world of spirits and must work in a mysterious bathhouse to rescue her parents and find her way back home.',
    genre: 'Animation',
    durationMins: 125,
    posterUrl: '/posters/spirited-away.png',
    language: 'Japanese',
    rating: 'PG',
    releaseYear: 2001,
    featured: true,
  },
  {
    title: 'The Godfather',
    description:
      'The aging patriarch of an organized crime dynasty transfers control of his empire to his reluctant son, drawing the family into a brutal struggle for power and loyalty.',
    genre: 'Drama',
    durationMins: 175,
    posterUrl: '/posters/the-godfather.jpg',
    language: 'English',
    rating: 'R',
    releaseYear: 1972,
    featured: false,
  },
  {
    title: 'Gladiator',
    description:
      'A betrayed Roman general is sold into slavery and rises through the arena to seek justice against the emperor who destroyed his family.',
    genre: 'Action',
    durationMins: 155,
    posterUrl: '/posters/gladiator.png',
    language: 'English',
    rating: 'R',
    releaseYear: 2000,
    featured: false,
  },
  {
    title: 'Titanic',
    description:
      'Two passengers from different social classes fall in love aboard the ill-fated maiden voyage of the RMS Titanic, facing tragedy as the ship sinks.',
    genre: 'Romance',
    durationMins: 195,
    posterUrl: '/posters/titanic.png',
    language: 'English',
    rating: 'PG-13',
    releaseYear: 1997,
    featured: false,
  },
  {
    title: 'Whiplash',
    description:
      'An ambitious jazz drummer enrolls at a prestigious conservatory, where an exacting instructor pushes him to the edge in pursuit of greatness.',
    genre: 'Drama',
    durationMins: 106,
    posterUrl: '/posters/whiplash.jpg',
    language: 'English',
    rating: 'R',
    releaseYear: 2014,
    featured: false,
  },
  {
    title: 'The Grand Budapest Hotel',
    description:
      'A legendary concierge and his young protégé become entangled in the theft of a priceless painting and a disputed family fortune at a storied European hotel.',
    genre: 'Comedy',
    durationMins: 99,
    posterUrl: '/posters/grand-budapest-hotel.png',
    language: 'English',
    rating: 'R',
    releaseYear: 2014,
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
