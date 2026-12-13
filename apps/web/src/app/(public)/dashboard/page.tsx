'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Building2,
  CalendarCheck,
  LogOut,
  Sparkles,
  Tag,
  User,
  Wallet,
} from 'lucide-react';
import { MainLayout } from '@/components/layout/main-layout';
import { MainContainer } from '@/components/layout/main-container';
import {
  clearAuthSession,
  fetchWithAuth,
  getStoredUser,
  type StoredAuthUser,
} from '@/lib/auth-client';

interface MyBooking {
  id: string;
  bookingRef?: string;
  status: string;
  checkInDate: string;
  checkOutDate: string;
  totalAmount?: number | string;
  hotel?: { name: string; city?: string };
}

export default function CustomerDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<StoredAuthUser | null>(null);
  const [bookings, setBookings] = useState<MyBooking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = getStoredUser();
    if (!stored) {
      router.replace('/login');
      return;
    }
    setUser(stored);

    const apiUrl =
      process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';
    fetchWithAuth(`${apiUrl}/bookings/me`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        setBookings(Array.isArray(data) ? data : data?.items ?? []);
      })
      .catch(() => setBookings([]))
      .finally(() => setLoading(false));
  }, [router]);

  const handleLogout = async () => {
    const apiUrl =
      process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';
    try {
      await fetch(`${apiUrl}/auth/logout`, {
        method: 'POST',
        credentials: 'include',
      });
    } catch {
      // ignore
    }
    clearAuthSession();
    router.push('/login');
  };

  if (!user) return null;

  return (
    <MainLayout>
      <section className="py-10 sm:py-14">
        <MainContainer className="space-y-8">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold text-primary">
                <Sparkles className="h-3.5 w-3.5" />
                {user.role} Account
              </span>
              <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                Welcome, {user.fullName || 'Guest'}
              </h1>
              <p className="text-sm text-muted-foreground">{user.email}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/hotels"
                className="rounded-full bg-primary px-5 py-2.5 text-xs font-bold text-primary-foreground transition hover:opacity-90 lime-glow"
              >
                Book a New Stay
              </Link>
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-2.5 text-xs font-semibold text-zinc-300 hover:bg-white/10"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out
              </button>
            </div>
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-white/10 bg-[#111610] p-5">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Total Bookings</span>
                <CalendarCheck className="h-4 w-4 text-primary" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-white">
                {bookings.length}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#111610] p-5">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Upcoming Stays</span>
                <Building2 className="h-4 w-4 text-primary" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-white">
                {
                  bookings.filter(
                    (b) => b.status === 'CONFIRMED' || b.status === 'PENDING',
                  ).length
                }
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#111610] p-5">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Reward Wallet</span>
                <Wallet className="h-4 w-4 text-primary" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-primary">₹500</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#111610] p-5">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Active Offers</span>
                <Tag className="h-4 w-4 text-primary" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-white">3</p>
            </div>
          </div>

          {/* Bookings List */}
          <div className="rounded-2xl border border-white/10 bg-[#111610] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">My Bookings</h2>
              <Link
                href="/my-bookings"
                className="text-xs font-semibold text-primary hover:underline"
              >
                View all →
              </Link>
            </div>

            {loading ? (
              <p className="text-sm text-zinc-400">Loading your bookings...</p>
            ) : bookings.length === 0 ? (
              <div className="rounded-xl border border-dashed border-white/15 p-8 text-center space-y-3">
                <User className="mx-auto h-8 w-8 text-zinc-500" />
                <p className="text-sm font-semibold text-white">
                  No bookings yet
                </p>
                <p className="text-xs text-zinc-400">
                  Explore handpicked hotels and book your first stay in seconds.
                </p>
                <Link
                  href="/hotels"
                  className="inline-flex rounded-full bg-primary px-5 py-2 text-xs font-bold text-primary-foreground"
                >
                  Explore Hotels
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-white/10">
                {bookings.slice(0, 5).map((b) => (
                  <div
                    key={b.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3"
                  >
                    <div>
                      <p className="font-semibold text-white">
                        {b.hotel?.name ?? 'Hotel Booking'}
                      </p>
                      <p className="text-xs text-zinc-400">
                        {b.bookingRef ?? b.id} ·{' '}
                        {new Date(b.checkInDate).toLocaleDateString()} →{' '}
                        {new Date(b.checkOutDate).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                        {b.status}
                      </span>
                      {b.totalAmount ? (
                        <span className="text-sm font-bold text-white">
                          ₹{Number(b.totalAmount).toLocaleString('en-IN')}
                        </span>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </MainContainer>
      </section>
    </MainLayout>
  );
}
