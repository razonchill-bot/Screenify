'use client';

import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

import { formatPrice } from '@/lib/seats';
import { formatShowtime } from '@/lib/format';
import type { BookingRecord } from '@/lib/types';

/** Downloadable eTicket with a scannable QR code encoded with the booking code. */
export function ETicket({ booking }: { booking: BookingRecord }) {
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [qrSvg, setQrSvg] = useState('');
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const ticketUrl = `${origin}/booking/${booking.bookingCode}`;

  useEffect(() => {
    QRCode.toDataURL(ticketUrl, { width: 220, margin: 1, color: { dark: '#1c1917', light: '#ffffff' } })
      .then(setQrDataUrl)
      .catch(() => {});
    QRCode.toString(ticketUrl, { type: 'svg', margin: 1 })
      .then(setQrSvg)
      .catch(() => {});
  }, [ticketUrl]);

  function downloadTicket() {
    const seatList = booking.seats.map((s) => `${s.seatLabel} (${s.tier})`).join(', ');
    // Embed the generated QR SVG inside a self-contained printable ticket SVG.
    const innerQr = qrSvg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="760" height="420" viewBox="0 0 760 420">
      <rect width="760" height="420" rx="24" fill="#19161e"/>
      <rect x="0" y="0" width="760" height="84" rx="24" fill="#b45309"/>
      <rect x="0" y="60" width="760" height="24" fill="#b45309"/>
      <text x="34" y="54" fill="#ffffff" font-family="Georgia, serif" font-size="30" font-weight="bold">SCREENIFY · eTICKET</text>
      <text x="34" y="130" fill="#f0a44b" font-family="Arial, sans-serif" font-size="13" letter-spacing="3">BOOKING CONFIRMED</text>
      <text x="34" y="172" fill="#f5f0e8" font-family="Georgia, serif" font-size="28" font-weight="bold">${escapeXml(booking.showtime.movie.title)}</text>
      <text x="34" y="206" fill="#a69d93" font-family="Arial, sans-serif" font-size="15">${escapeXml(formatShowtime(booking.showtime.startsAt))}</text>
      <text x="34" y="230" fill="#a69d93" font-family="Arial, sans-serif" font-size="15">${escapeXml(booking.showtime.hall)}</text>
      <line x1="34" y1="256" x2="470" y2="256" stroke="#332d3b" stroke-width="2"/>
      <text x="34" y="286" fill="#a69d93" font-family="Arial, sans-serif" font-size="14">Seats: ${escapeXml(seatList)}</text>
      <text x="34" y="314" fill="#a69d93" font-family="Arial, sans-serif" font-size="14">Guest: ${escapeXml(booking.user?.name ?? 'Guest')}</text>
      <text x="34" y="350" fill="#f5f0e8" font-family="Arial, sans-serif" font-size="18" font-weight="bold">Total: ${formatPrice(booking.totalCents)}</text>
      <text x="34" y="386" fill="#f0a44b" font-family="monospace" font-size="18" font-weight="bold">${booking.bookingCode}</text>
      <rect x="510" y="112" width="214" height="214" rx="14" fill="#ffffff"/>
      <g transform="translate(526, 128)">${innerQr}</g>
      <text x="617" y="358" text-anchor="middle" fill="#a69d93" font-family="Arial, sans-serif" font-size="12">Scan at the cinema entrance</text>
    </svg>`;

    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Screenify-${booking.bookingCode}.svg`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="rounded-xl border border-line bg-surface p-5 sm:p-6">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1.5">
          <p className="text-xs text-accent-strong">Your eTicket</p>
          <p className="font-display text-2xl font-medium text-ink">{booking.showtime.movie.title}</p>
          <p className="text-sm text-muted">{formatShowtime(booking.showtime.startsAt)}</p>
          <p className="text-sm text-muted">
            {booking.showtime.hall} · Seats{' '}
            <span className="font-medium text-ink">{booking.seats.map((s) => s.seatLabel).join(', ')}</span>
          </p>
          <p className="pt-2 font-mono text-lg text-accent-strong tabular-nums">
            {booking.bookingCode}
          </p>
        </div>

        <div className="flex flex-col items-center gap-2">
          {qrDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={qrDataUrl} alt="Booking QR code" className="h-36 w-36 rounded-lg bg-white p-2" />
          ) : (
            <div className="h-36 w-36 rounded-lg bg-surface-alt" />
          )}
          <span className="text-[11px] text-muted">Scan at entrance</span>
        </div>
      </div>

      <div className="ticket-perforation mt-5 h-3 border-t border-dashed border-line" aria-hidden="true" />
      <div className="flex flex-wrap gap-2 pt-4">
        <button
          type="button"
          onClick={downloadTicket}
          disabled={!qrSvg}
          className="rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-strong disabled:opacity-50"
        >
          Download eTicket (SVG)
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="rounded-lg border border-line px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:border-accent"
        >
          Print / Save PDF
        </button>
      </div>
    </div>
  );
}

function escapeXml(value: string): string {
  return value.replace(/[<>&"']/g, (ch) =>
    ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' })[ch] ?? ch,
  );
}
