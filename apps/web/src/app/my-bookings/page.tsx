'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CalendarCheck, Clock, Sparkles, XCircle } from 'lucide-react';
import { MainLayout } from '@/components/layout/main-layout';
import { MainContainer } from '@/components/layout/main-container';
import { fetchWithAuth, getStoredUser } from '@/lib/auth-client';

interface BookingItem {
  id: string;
  bookingRef: string;
  status: string;
  checkIn: string;
  checkOut: string;
  totalAmount: number | string;
  createdAt: string;
  hotel?: { name: string; city?: string };
  rooms?: { id: string; quantity: number; room?: { name: string } }[];
}

export default function MyBookingsPage() {
  const router = useRouter();
  const apiUrl =
    process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadBookings = async () => {
    setLoading(true);
    try {
      const res = await fetchWithAuth(`${apiUrl}/bookings/my`);
      if (res.ok) {
        const data = await res.json();
        setBookings(Array.isArray(data) ? data : data?.items ?? []);
      }
    } catch {
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!getStoredUser()) {
      router.replace('/login');
      return;
    }
    void loadBookings();
  }, [router]);

  const filtered = useMemo(
    () =>
      bookings.filter((b) => filter === 'ALL' || b.status === filter),
    [bookings, filter],
  );

  const handleCancel = async (id: string) => {
    setBusyId(id);
    try {
      const res = await fetchWithAuth(`${apiUrl}/bookings/${id}/cancel`, {
        method: 'PATCH',
      });
      if (res.ok) {
        setBookings((prev) =>
          prev.map((b) => (b.id === id ? { ...b, status: 'CANCELLED' } : b)),
        );
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <MainLayout>
      <section className="py-10 sm:py-14">
        <MainContainer className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold text-primary">
                <Sparkles className="h-3.5 w-3.5" />
                Reservations
              </span>
              <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
                My Bookings
              </h1>
              <p className="text-sm text-muted-foreground">
                Track all your upcoming, pending, and past hotel stays.
              </p>
            </div>
            <Link
              href="/booking"
              className="rounded-full bg-primary px-5 py-2.5 text-xs font-bold text-primary-foreground transition hover:opacity-90 lime-glow"
            >
              + New Booking
            </Link>
          </div>

          {/* Filter Tabs */}
          <div className="flex flex-wrap gap-2">
            {['ALL', 'PENDING', 'CONFIRMED', 'CHECKED_IN', 'CANCELLED'].map(
              (tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                    filter === tab
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-white/5 text-zinc-300 hover:bg-white/10'
                  }`}
                >
                  {tab.replace('_', ' ')}
                </button>
              ),
            )}
          </div>

          {loading ? (
            <div className="rounded-2xl border border-white/10 bg-[#111610] p-8 text-center text-sm text-zinc-400">
              Loading your bookings...
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/15 bg-[#111610] p-10 text-center space-y-3">
              <CalendarCheck className="mx-auto h-9 w-9 text-zinc-500" />
              <p className="text-base font-bold text-white">
                No bookings found
              </p>
              <p className="text-xs text-zinc-400">
                Book your next stay and your confirmation details will appear
                right here.
              </p>
              <Link
                href="/hotels"
                className="inline-flex rounded-full bg-primary px-5 py-2 text-xs font-bold text-primary-foreground"
              >
                Explore Hotels
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {filtered.map((b) => (
                <div
                  key={b.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#111610] p-5"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-bold text-white">
                        {b.hotel?.name ?? 'Hotel Stay'}
                      </span>
                      <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                        {b.status}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400">
                      Ref: <span className="text-zinc-200">{b.bookingRef}</span>{' '}
                      {b.rooms?.[0]?.room?.name
                        ? `· ${b.rooms[0].room.name} (${b.rooms[0].quantity} room)`
                        : ''}
                    </p>
                    <p className="inline-flex items-center gap-1.5 text-xs text-zinc-400">
                      <Clock className="h-3.5 w-3.5 text-primary" />
                      {new Date(b.checkIn).toLocaleDateString()} →{' '}
                      {new Date(b.checkOut).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-xs text-zinc-400">Total Amount</p>
                      <p className="text-lg font-extrabold text-primary">
                        ₹{Number(b.totalAmount).toLocaleString('en-IN')}
                      </p>
                    </div>
                    {(b.status === 'PENDING' || b.status === 'CONFIRMED') && (
                      <button
                        type="button"
                        disabled={busyId === b.id}
                        onClick={() => void handleCancel(b.id)}
                        className="inline-flex items-center gap-1 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-300 hover:bg-red-500/20 disabled:opacity-50"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        {busyId === b.id ? 'Cancelling...' : 'Cancel'}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </MainContainer>
      </section>
    </MainLayout>
  );
}
