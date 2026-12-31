/**
 * Screenify hall layout and seat pricing rules.
 *
 * The hall is a fixed 8-row x 12-column grid (rows A-H, seats 1-12).
 * Seat tiers are derived from the row so the server can independently
 * recalculate prices for every booking (the client total is never trusted).
 */

export const HALL_ROWS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'] as const;
export const SEATS_PER_ROW = 12;

/** Rows closest to the screen are premium. */
export type SeatTier = 'VIP' | 'ADULT' | 'CHILD';

export interface TierInfo {
  label: string;
  priceCents: number;
  description: string;
}

/** Base prices in cents (LKR x 100 to keep integer arithmetic exact). */
export const TIER_PRICES: Record<SeatTier, TierInfo> = {
  VIP: { label: 'VIP Recliner', priceCents: 180000, description: 'Rows A–B • premium view' },
  ADULT: { label: 'Adult', priceCents: 120000, description: 'Rows C–H • standard seat' },
  CHILD: { label: 'Child', priceCents: 70000, description: 'Rows C–H • under 12 discount' },
};

export function getTierForRow(row: string): 'VIP' | 'STANDARD' {
  return row === 'A' || row === 'B' ? 'VIP' : 'STANDARD';
}

/** Child pricing only applies to standard rows; VIP seats are always VIP tier. */
export function getAllowedTiersForSeat(seatLabel: string): SeatTier[] {
  const row = seatLabel.charAt(0).toUpperCase();
  return getTierForRow(row) === 'VIP' ? ['VIP'] : ['ADULT', 'CHILD'];
}

export function isValidSeatLabel(seatLabel: string): boolean {
  if (!/^[A-H](?:[1-9]|1[0-2])$/.test(seatLabel)) return false;
  return true;
}

export function buildSeatLayout() {
  return HALL_ROWS.map((row) => ({
    row,
    tier: getTierForRow(row),
    seats: Array.from({ length: SEATS_PER_ROW }, (_, i) => `${row}${i + 1}`),
  }));
}

export const TOTAL_SEATS = HALL_ROWS.length * SEATS_PER_ROW;

/** Format integer cents as currency string (e.g. 1800 -> LKR 18.00). */
export function formatPrice(cents: number): string {
  return `LKR ${(cents / 100).toFixed(2)}`;
}
