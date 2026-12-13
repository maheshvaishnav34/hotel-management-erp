'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  clearAuthSession,
  getDashboardPathForRole,
  getStoredUser,
  type StoredAuthUser,
} from '@/lib/auth-client';

export function HeaderAuthControls() {
  const router = useRouter();
  const [user, setUser] = useState<StoredAuthUser | null>(null);

  useEffect(() => {
    setUser(getStoredUser());
  }, []);

  async function handleLogout() {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';
    try {
      await fetch(`${apiUrl}/auth/logout`, { method: 'POST', credentials: 'include' });
    } catch {
      // ignore network error on logout
    }
    clearAuthSession();
    setUser(null);
    router.push('/login');
  }

  if (!user) {
    return (
      <div className="hidden items-center gap-3 md:flex">
        <Link
          href="/login"
          className="rounded-lg px-3.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          Sign in
        </Link>
        <Link
          href="/register"
          className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90"
        >
          Get Started
        </Link>
      </div>
    );
  }

  const dashboardHref = getDashboardPathForRole(user.role);
  const dashboardLabel =
    user.role === 'ADMIN' || user.role === 'SUPER_ADMIN'
      ? 'Admin Dashboard'
      : user.role === 'HOTEL_OWNER'
        ? 'Partner Portal'
        : 'My Dashboard';

  return (
    <div className="hidden items-center gap-3 md:flex">
      <Link
        href={dashboardHref}
        className="rounded-lg bg-secondary px-3.5 py-2 text-sm font-medium text-secondary-foreground hover:opacity-90"
      >
        {dashboardLabel}
      </Link>
      <button
        type="button"
        onClick={() => void handleLogout()}
        className="rounded-lg border px-3.5 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
      >
        Sign out
      </button>
    </div>
  );
}
