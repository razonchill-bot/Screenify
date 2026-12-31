/** Shared API response shapes used by client components. */

export interface MovieSummary {
  id: string;
  title: string;
  description: string;
  genre: string;
  durationMins: number;
  posterUrl: string;
  language: string;
  rating: string;
  releaseYear: number | null;
  featured: boolean;
  showtimeCount?: number;
  showtimes?: { id: string; startsAt: string; hall: string }[];
}

export interface ShowtimeInfo {
  id: string;
  startsAt: string;
  hall: string;
}

export interface TicketSeat {
  seatLabel: string;
  tier: string;
  priceCents: number;
}

export interface BookingRecord {
  id: string;
  bookingCode: string;
  totalCents: number;
  status: string;
  paymentMethod: string;
  createdAt: string;
  seats: TicketSeat[];
  showtime: {
    id: string;
    startsAt: string;
    hall: string;
    movie: MovieSummary;
  };
  user?: { name: string; email: string };
}
