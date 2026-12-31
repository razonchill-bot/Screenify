'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';

import { ThemeToggle } from '@/components/ThemeToggle';
import type { SessionPayload } from '@/lib/auth';

interface NavbarProps {
  user: SessionPayload | null;
}

export function Navbar({ user }: NavbarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  async function signOut() {
    await fetch('/api/auth/logout', { method: 'POST' });
    setMenuOpen(false);
    router.push('/');
    router.refresh();
  }

  const links = [
    { href: '/', label: 'Movies' },
    ...(user ? [{ href: '/my-bookings', label: 'My Bookings' }] : []),
    ...(user?.role === 'ADMIN' ? [{ href: '/admin', label: 'Admin Panel' }] : []),
  ];

  function navLink(href: string, label: string) {
    const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
    return (
      <Link
        key={href}
        href={href}
        onClick={() => setMenuOpen(false)}
        className={`rounded-lg px-3 py-2 text-sm transition-colors ${
          active ? 'bg-accent-soft text-accent-strong' : 'text-muted hover:text-ink'
        }`}
      >
        {label}
      </Link>
    );
  }

  return (
    <header className="sticky top-0 z-40 border-b border-line backdrop-blur-md" style={{ backgroundColor: 'var(--nav-bg)' }}>
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-white">
            <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="2.5" y="4.5" width="19" height="15" rx="2" />
              <path d="M10 9.5l5 2.5-5 2.5v-5Z" />
            </svg>
          </span>
          <span className="font-display text-xl font-medium text-ink">Screenify</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">{links.map((l) => navLink(l.href, l.label))}</nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          {user ? (
            <div className="hidden items-center gap-2 md:flex">
              <span className="text-sm text-muted">
                <span className="font-medium text-ink">{user.name.split(' ')[0]}</span>
                {user.role === 'ADMIN' && <span className="ml-1.5 text-xs text-accent-strong">Admin</span>}
              </span>
              <button
                type="button"
                onClick={signOut}
                className="rounded-lg border border-line px-3 py-1.5 text-sm text-muted transition-colors hover:border-accent hover:text-ink"
              >
                Sign out
              </button>
            </div>
          ) : (
            <div className="hidden items-center gap-2 md:flex">
              <Link href="/login" className="rounded-lg px-3 py-2 text-sm font-medium text-muted hover:text-ink">
                Sign in
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-accent px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-strong"
              >
                Register
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink md:hidden"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
              {menuOpen ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-line bg-surface px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            {links.map((l) => navLink(l.href, l.label))}
            {user ? (
              <div className="mt-2 flex items-center justify-between border-t border-line pt-3">
                <div>
                  <p className="text-sm font-semibold text-ink">{user.name}</p>
                  <p className="text-xs text-muted">{user.email}</p>
                </div>
                <button type="button" onClick={signOut} className="text-sm font-medium text-accent">
                  Sign out
                </button>
              </div>
            ) : (
              <div className="mt-2 flex gap-2 border-t border-line pt-3">
                <Link href="/login" onClick={() => setMenuOpen(false)} className="flex-1 rounded-lg border border-line py-2 text-center text-sm font-medium">
                  Sign in
                </Link>
                <Link href="/register" onClick={() => setMenuOpen(false)} className="flex-1 rounded-lg bg-accent py-2 text-center text-sm font-semibold text-white">
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
