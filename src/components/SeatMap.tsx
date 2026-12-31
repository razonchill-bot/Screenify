'use client';

import type { SeatTier } from '@/lib/seats';

export interface SeatCell {
  label: string;
  tiers: { tier: SeatTier; priceCents: number }[];
}

export interface SeatRow {
  row: string;
  tier: 'VIP' | 'STANDARD';
  seats: SeatCell[];
}

interface SeatMapProps {
  layout: SeatRow[];
  bookedSeats: string[];
  selected: Record<string, SeatTier>;
  onToggleSeat: (seatLabel: string) => void;
}

/** Interactive hall map distinguishing available, selected, and booked seats. */
export function SeatMap({ layout, bookedSeats, selected, onToggleSeat }: SeatMapProps) {
  const booked = new Set(bookedSeats);

  return (
    <div className="rounded-2xl border border-line bg-surface p-4 sm:p-6">
      {/* Screen indicator */}
      <div className="mb-8 flex flex-col items-center">
        <div className="h-2 w-4/5 max-w-md rounded-t-full bg-gradient-to-r from-transparent via-accent to-transparent opacity-80" />
        <span className="mt-2 text-[11px] font-semibold uppercase tracking-[0.3em] text-muted">
          Screen
        </span>
      </div>

      <div className="space-y-2 overflow-x-auto pb-2">
        {layout.map((row) => (
          <div key={row.row} className="flex min-w-[520px] items-center justify-center gap-2">
            <span
              className={`w-6 text-center text-xs font-bold ${
                row.tier === 'VIP' ? 'text-accent' : 'text-muted'
              }`}
            >
              {row.row}
            </span>
            <div className="flex gap-1.5">
              {row.seats.map((seat, index) => {
                const isBooked = booked.has(seat.label);
                const isSelected = seat.label in selected;
                const isVip = row.tier === 'VIP';

                // Aisle gap between seat 6 and 7.
                const aisle = index === 6 ? 'ml-4' : '';

                const stateClasses = isBooked
                  ? 'border-line bg-surface-alt text-muted/50 line-through cursor-not-allowed'
                  : isSelected
                    ? 'border-accent bg-accent text-white shadow-md scale-105'
                    : isVip
                      ? 'border-accent/50 bg-accent-soft/50 text-ink hover:border-accent'
                      : 'border-line bg-bg text-ink hover:border-accent hover:bg-accent-soft/40';

                return (
                  <button
                    key={seat.label}
                    type="button"
                    disabled={isBooked}
                    onClick={() => onToggleSeat(seat.label)}
                    aria-label={`Seat ${seat.label}, ${isBooked ? 'booked' : isSelected ? 'selected' : 'available'}${isVip ? ', VIP row' : ''}`}
                    aria-pressed={isSelected}
                    title={isBooked ? `Seat ${seat.label} is already booked` : `Seat ${seat.label}`}
                    className={`flex h-9 w-9 items-center justify-center rounded-lg border text-xs font-semibold transition ${aisle} ${stateClasses}`}
                  >
                    {seat.label.slice(1)}
                  </button>
                );
              })}
            </div>
            <span
              className={`w-6 text-center text-xs font-bold ${
                row.tier === 'VIP' ? 'text-accent' : 'text-muted'
              }`}
            >
              {row.row}
            </span>
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-line pt-4 text-xs text-muted">
        <span className="flex items-center gap-2">
          <span className="h-4 w-4 rounded border border-line bg-bg" /> Available
        </span>
        <span className="flex items-center gap-2">
          <span className="h-4 w-4 rounded border border-accent bg-accent" /> Selected
        </span>
        <span className="flex items-center gap-2">
          <span className="h-4 w-4 rounded border border-line bg-surface-alt line-through" /> Booked
        </span>
        <span className="flex items-center gap-2">
          <span className="h-4 w-4 rounded border border-accent/50 bg-accent-soft/60" /> VIP row (A–B)
        </span>
      </div>
    </div>
  );
}
