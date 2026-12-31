import Link from 'next/link';
import { redirect } from 'next/navigation';

import { getSession } from '@/lib/auth';
import { AdminDashboard } from '@/components/AdminDashboard';

export const dynamic = 'force-dynamic';

/** Server-side role check reinforces the API-level requireAdmin() guard. */
export default async function AdminPage() {
  const session = await getSession();
  if (!session) redirect('/login?next=/admin');
  if (session.role !== 'ADMIN') {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-medium text-ink">Access Denied</h1>
        <p className="mt-3 text-sm text-muted">
          This area is restricted to Screenify administrators. Your account does not have admin privileges.
        </p>
        <Link href="/" className="mt-6 inline-block rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-strong">
          Return to movies
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-8">
        <p className="text-sm text-accent-strong">Administrator tools</p>
        <h1 className="mt-1 font-display text-3xl font-medium text-ink">Screenify Admin Panel</h1>
        <p className="mt-1 text-sm text-muted">
          Manage the movie catalog and screening schedule. Protected by server-side role checks.
        </p>
      </div>

      <AdminDashboard />
    </div>
  );
}
