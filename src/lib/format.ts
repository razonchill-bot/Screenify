/** Shared date/time formatting helpers used by server and client components. */

export function formatShowtime(iso: string): string {
  const date = new Date(iso);
  return new Intl.DateTimeFormat('en-LK', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

export function formatShortDate(iso: string): string {
  return new Intl.DateTimeFormat('en-LK', {
    month: 'short',
    day: 'numeric',
  }).format(new Date(iso));
}

export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
}

export function formatTime(iso: string): string {
  return new Intl.DateTimeFormat('en-LK', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(iso));
}
