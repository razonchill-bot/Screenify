'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';

import { SeatMap, type SeatRow } from '@/components/SeatMap';
import { formatPrice, TIER_PRICES, type SeatTier } from '@/lib/seats';
import { formatShowtime } from '@/lib/format';
import type { SessionPayload } from '@/lib/auth';

interface SeatData {
  showtime: {
    id: string;
    startsAt: string;
    hall: string;
    movie: { id: string; title: string; posterUrl: string; durationMins: number };
  };
  layout: SeatRow[];
  bookedSeats: string[];
  tierPrices: typeof TIER_PRICES;
}

interface BookingBoardProps {
  showtimeId: string;
  user: SessionPayload | null;
}

/** Orchestrates seat loading, tier selection, price summary, and simulated checkout. */
export function BookingBoard({ showtimeId, user }: BookingBoardProps) {
  const router = useRouter();
  const [data, setData] = useState<SeatData | null>(null);
  const [selected, setSelected] = useState<Record<string, SeatTier>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadSeats = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/showtimes/${showtimeId}/seats`, { cache: 'no-store' });
      if (!res.ok) throw new Error('Could not load seat map.');
      const json: SeatData = await res.json();
      setData(json);
      // Drop any selected seats that are now booked by someone else.
      setSelected((prev) => {
        const booked = new Set(json.bookedSeats);
        return Object.fromEntries(Object.entries(prev).filter(([label]) => !booked.has(label)));
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load seat map.');
    } finally {
      setLoading(false);
    }
  }, [showtimeId]);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/showtimes/${showtimeId}/seats`, { cache: 'no-store' })
      .then((res) => {
        if (!res.ok) throw new Error('Could not load seat map.');
        return res.json() as Promise<SeatData>;
      })
      .then((json) => {
        if (cancelled) return;
        setData(json);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Could not load seat map.');
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [showtimeId]);

  function toggleSeat(seatLabel: string) {
    setError(null);
    setSelected((prev) => {
      if (seatLabel in prev) {
        const next = { ...prev };
        delete next[seatLabel];
        return next;
      }
      const defaultTier: SeatTier = seatLabel.startsWith('A') || seatLabel.startsWith('B') ? 'VIP' : 'ADULT';
      return { ...prev, [seatLabel]: defaultTier };
    });
  }

  const seatEntries = useMemo(
    () => Object.entries(selected).sort(([a], [b]) => a.localeCompare(b)),
    [selected],
  );
  const totalCents = seatEntries.reduce((sum, [, tier]) => sum + TIER_PRICES[tier].priceCents, 0);

  async function confirmBooking() {
    if (!user) {
      router.push(`/login?next=${encodeURIComponent(`/showtimes/${showtimeId}`)}`);
      return;
    }
    if (seatEntries.length === 0) return;

    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          showtimeId,
          seats: seatEntries.map(([seatLabel, tier]) => ({ seatLabel, tier })),
          paymentMethod: 'SIMULATED',
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? 'Booking failed. Please try again.');
        if (res.status === 409) await loadSeats();
        return;
      }
      router.push(`/booking/${json.booking.bookingCode}`);
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading && !data) {
    return <div className="rounded-2xl border border-line bg-surface p-12 text-center text-muted">Loading seat map...</div>;
  }
  if (!data) {
    return (
      <div className="rounded-2xl border border-line bg-surface p-12 text-center">
        <p className="text-muted">{error ?? 'Seat map unavailable.'}</p>
        <button type="button" onClick={loadSeats} className="mt-4 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white">
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-ink">Choose your seats</h2>
          <button
            type="button"
            onClick={loadSeats}
            className="text-xs font-medium text-accent hover:underline"
          >
            Refresh availability
          </button>
        </div>
        <SeatMap
          layout={data.layout}
          bookedSeats={data.bookedSeats}
          selected={selected}
          onToggleSeat={toggleSeat}
        />
      </div>

      <aside className="h-fit rounded-2xl border border-line bg-surface p-5 shadow-sm sm:p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Booking Summary</p>
        <h3 className="mt-1 font-display text-xl font-bold text-ink">{data.showtime.movie.title}</h3>
        <p className="mt-1 text-sm text-muted">{formatShowtime(data.showtime.startsAt)}</p>
        <p className="text-xs text-muted">{data.showtime.hall} · {data.showtime.movie.durationMins} min</p>

        <div className="my-5 border-t border-dashed border-line" />

        {seatEntries.length === 0 ? (
          <p className="rounded-xl bg-surface-alt p-4 text-center text-sm text-muted">
            Tap any available seat on the map to start your booking.
          </p>
        ) : (
          <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
            {seatEntries.map(([seatLabel, tier]) => {
              const isVip = seatLabel.startsWith('A') || seatLabel.startsWith('B');
              return (
                <div
                  key={seatLabel}
                  className="flex items-center justify-between gap-2 rounded-xl border border-line bg-bg px-3 py-2"
                >
                  <div>
                    <p className="text-sm font-bold text-ink">Seat {seatLabel}</p>
                    <p className="text-[11px] text-muted">{isVip ? 'VIP row' : 'Standard row'}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {isVip ? (
                      <span className="rounded-md bg-accent-soft px-2 py-1 text-xs font-semibold text-accent-strong">
                        VIP
                      </span>
                    ) : (
                      <select
                        value={tier}
                        onChange={(e) =>
                          setSelected((prev) => ({ ...prev, [seatLabel]: e.target.value as SeatTier }))
                        }
                        aria-label={`Ticket type for seat ${seatLabel}`}
                        className="rounded-md border border-line bg-surface px-2 py-1 text-xs text-ink"
                      >
                        <option value="ADULT">Adult</option>
                        <option value="CHILD">Child</option>
                      </select>
                    )}
                    <span className="w-20 text-right text-sm font-semibold text-ink">
                      {formatPrice(TIER_PRICES[tier].priceCents)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
          <div>
            <p className="text-xs text-muted">{seatEntries.length} tickets · Simulated payment</p>
            <p className="font-display text-2xl font-bold text-ink">{formatPrice(totalCents)}</p>
          </div>
        </div>

        {error && (
          <p role="alert" className="mt-4 rounded-xl border border-red-400/50 bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-300">
            {error}
          </p>
        )}

        {!user && (
          <p className="mt-4 rounded-xl bg-accent-soft px-3 py-2 text-xs text-accent-strong">
            <Link href={`/login?next=${encodeURIComponent(`/showtimes/${showtimeId}`)}`} className="font-semibold underline">
              Sign in
            </Link>{' '}
            to confirm your booking.
          </p>
        )}

        <button
          type="button"
          disabled={seatEntries.length === 0 || submitting}
          onClick={confirmBooking}
          className="mt-5 w-full rounded-xl bg-accent py-3 text-sm font-bold text-white transition hover:bg-accent-strong disabled:cursor-not-allowed disabled:opacity-40"
        >
          {submitting ? 'Confirming...' : user ? 'Confirm & Pay (Simulated)' : 'Sign in to Book'}
        </button>
        <p className="mt-2 text-center text-[11px] text-muted">
          Price is verified on the server · No real payment is charged
        </p>
      </aside>
    </div>
  );
}
