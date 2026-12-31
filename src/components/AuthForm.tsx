'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';

interface AuthFormProps {
  mode: 'login' | 'register';
  nextPath?: string;
}

export function AuthForm({ mode, nextPath }: AuthFormProps) {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const isRegister = mode === 'register';

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/auth/${mode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(isRegister ? { name, email, password } : { email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Authentication failed.');
        return;
      }
      const target = nextPath && nextPath.startsWith('/') ? nextPath : data.user.role === 'ADMIN' ? '/admin' : '/';
      router.push(target);
      router.refresh();
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:px-6 sm:py-16">
      <div className="rounded-xl border border-line bg-surface p-6 sm:p-8">
        <p className="text-sm text-accent-strong">Screenify account</p>
        <h1 className="mt-2 font-display text-3xl font-medium text-ink">
          {isRegister ? 'Create your account' : 'Sign in'}
        </h1>
        <p className="mt-2 text-sm text-muted">
          {isRegister
            ? 'Sign up to book seats and keep all your tickets in one place.'
            : 'Sign in to book tickets and view your booking history.'}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {isRegister && (
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-ink">Full name</span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Kasun Perera"
                className="w-full rounded-lg border border-line bg-bg px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent"
              />
            </label>
          )}

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-ink">Email address</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-line bg-bg px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-ink">Password</span>
            <input
              type="password"
              required
              minLength={isRegister ? 6 : 1}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={isRegister ? 'At least 6 characters' : 'Your password'}
              className="w-full rounded-xl border border-line bg-bg px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent"
            />
          </label>

          {error && (
            <p role="alert" className="rounded-lg border border-red-400/50 bg-red-500/10 px-3 py-2 text-sm text-red-600 dark:text-red-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-accent py-3 text-sm font-medium text-white transition-colors hover:bg-accent-strong disabled:opacity-50"
          >
            {submitting ? 'Please wait' : isRegister ? 'Create account' : 'Sign in'}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-muted">
          {isRegister ? 'Already have an account?' : 'New to Screenify?'}{' '}
          <Link href={isRegister ? '/login' : '/register'} className="font-medium text-accent-strong hover:underline">
            {isRegister ? 'Sign in' : 'Create an account'}
          </Link>
        </p>

        <div className="mt-6 rounded-lg border border-dashed border-line bg-bg p-3 text-xs text-muted">
          <p className="font-medium text-ink">Demo credentials</p>
          <p className="mt-1">User: user@screenify.lk / user123</p>
          <p>Admin: admin@screenify.lk / admin123</p>
        </div>
      </div>
    </div>
  );
}
