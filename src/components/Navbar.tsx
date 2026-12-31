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
        className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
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
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-white shadow-sm">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
              <path d="M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm3.2 3v8l7-4-7-4Zm8.8 0v1.6h2V8h-2Zm0 3.2v1.6h2v-1.6h-2Z" />
            </svg>
          </span>
          <span className="font-display text-xl font-bold tracking-tight text-ink">Screenify</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">{links.map((l) => navLink(l.href, l.label))}</nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          {user ? (
            <div className="hidden items-center gap-2 md:flex">
              <span className="text-sm text-muted">
                Hi, <span className="font-semibold text-ink">{user.name.split(' ')[0]}</span>
              </span>
              {user.role === 'ADMIN' && (
                <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-semibold text-accent-strong">
                  ADMIN
                </span>
              )}
              <button
                type="button"
                onClick={signOut}
                className="rounded-lg border border-line px-3 py-1.5 text-sm text-muted transition hover:border-accent hover:text-accent"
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
                className="rounded-lg bg-accent px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-accent-strong"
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
