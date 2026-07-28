'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { api } from '../../lib/api';

type LoginResponse = {
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    status: string;
    roles: string[];
    organization: {
      id: string;
      name: string;
      slug: string;
      timezone: string;
      currency: string;
    };
  };
  tokens: {
    accessToken: string;
    refreshToken: string;
  };
};

export default function LoginPage() {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError('');

    const formData = new FormData(event.currentTarget);

    try {
      const data = await api<LoginResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(Object.fromEntries(formData)),
        skipAuthRefresh: true,
      });

      localStorage.setItem(
        'achievex_access_token',
        data.tokens.accessToken,
      );
      localStorage.setItem(
        'achievex_refresh_token',
        data.tokens.refreshToken,
      );
      localStorage.setItem(
        'achievex_user',
        JSON.stringify(data.user),
      );

      window.location.href = '/';
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="authPage">
      <section className="authCard">
        <div className="authBrand">
          <span>A</span>
          AchieveX
        </div>

        <p className="eyebrow">Welcome back</p>
        <h1>Sign in to your workspace</h1>
        <p className="authHint">
          Continue managing goals, teams, and execution.
        </p>

        <form onSubmit={submit}>
          <label>
            Workspace slug
            <input
              name="organizationSlug"
              required
              placeholder="acme"
            />
          </label>

          <label>
            Work email
            <input
              name="email"
              type="email"
              required
              placeholder="you@company.com"
            />
          </label>

          <label>
            Password
            <input
              name="password"
              type="password"
              required
              minLength={10}
            />
          </label>

          {error && <div className="formError">{error}</div>}

          <button disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p className="authFooter">
          New to AchieveX?{' '}
          <Link href="/register">Create a workspace</Link>
        </p>
      </section>
    </main>
  );
}
