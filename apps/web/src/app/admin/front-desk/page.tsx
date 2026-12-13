'use client';

import { useMemo, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Calendar, Clock, Mail, Phone, Plus, Search, UserCheck, X } from 'lucide-react';
import { fetchWithAuth } from '@/lib/auth-client';
import { AdminShell } from '@/components/admin/admin-shell';
import { LoadingState } from '@/components/shared/loading-state';
import { ErrorState } from '@/components/shared/error-state';
import { EmptyState } from '@/components/shared/empty-state';

interface GuestRow {
  id: string;
  fullName: string;
  phone: string;
  email: string | null;
  isPrimary: boolean;
  createdAt: string;
  booking?: {
    bookingRef: string;
    status: string;
    checkIn: string;
    checkOut: string;
    hotel?: { name: string };
  };
}

interface BookingOption {
  id: string;
  bookingRef: string;
}

export default function AdminFrontDeskPage() {
  const queryClient = useQueryClient();
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);

  const [bookingId, setBookingId] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');

  const { data, isLoading, isError, refetch } = useQuery<GuestRow[]>({
    queryKey: ['admin-front-desk'],
    queryFn: async () => {
      const res = await fetchWithAuth(`${apiUrl}/erp/guests`);
      if (!res.ok) throw new Error('Failed to load guests');
      return res.json();
    },
    retry: false,
  });

  const { data: bookingsData } = useQuery<{ items: BookingOption[] }>({
    queryKey: ['admin-bookings'],
    queryFn: async () => {
      const res = await fetchWithAuth(`${apiUrl}/admin/bookings`);
      if (!res.ok) throw new Error('Failed to load bookings');
      return res.json();
    },
    retry: false,
  });

  const bookingOptions = bookingsData?.items ?? [];

  const guests = useMemo(() => {
    const list = Array.isArray(data) ? data : [];
    return list.filter(
      (g) =>
        !search.trim() ||
        g.fullName.toLowerCase().includes(search.toLowerCase()) ||
        g.phone.toLowerCase().includes(search.toLowerCase()) ||
        (g.booking?.bookingRef ?? '').toLowerCase().includes(search.toLowerCase()),
    );
  }, [data, search]);

  async function handleCreateGuest(e: FormEvent) {
    e.preventDefault();
    const targetBookingId = bookingId || bookingOptions[0]?.id;
    if (!targetBookingId) return;

    setSaving(true);
    try {
      const res = await fetchWithAuth(`${apiUrl}/erp/guests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId: targetBookingId,
          fullName,
          phone: phone || undefined,
          email: email || undefined,
        }),
      });
      if (res.ok) {
        setShowModal(false);
        setFullName('');
        setPhone('');
        setEmail('');
        await queryClient.invalidateQueries({ queryKey: ['admin-front-desk'] });
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-5">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Front Desk &amp; Guests</h1>
            <p className="text-sm text-muted-foreground">
              Manage guest check-ins, room allocations, walk-in registrations, and stay timestamps.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            <Plus className="h-4 w-4" />
            <span>Register Guest</span>
          </button>
        </div>

        {/* KPI Summary Cards */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-2xl border bg-[#111610] p-4">
            <p className="text-xs text-muted-foreground">Total Guests</p>
            <p className="mt-1.5 text-2xl font-extrabold">{guests.length}</p>
          </div>
          <div className="rounded-2xl border bg-[#111610] p-4">
            <p className="text-xs text-muted-foreground">Checked In</p>
            <p className="mt-1.5 text-2xl font-extrabold text-emerald-400">
              {guests.filter((g) => g.booking?.status === 'CHECKED_IN').length}
            </p>
          </div>
          <div className="rounded-2xl border bg-[#111610] p-4">
            <p className="text-xs text-muted-foreground">Confirmed / Pending</p>
            <p className="mt-1.5 text-2xl font-extrabold text-primary">
              {guests.filter((g) => g.booking?.status === 'CONFIRMED' || g.booking?.status === 'PENDING').length}
            </p>
          </div>
          <div className="rounded-2xl border bg-[#111610] p-4">
            <p className="text-xs text-muted-foreground">Primary Guests</p>
            <p className="mt-1.5 text-2xl font-extrabold text-blue-400">
              {guests.filter((g) => g.isPrimary).length}
            </p>
          </div>
        </div>

        <label className="relative flex w-full max-w-sm items-center">
          <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-muted-foreground" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search guest name, phone, or ref..."
            className="h-10 w-full rounded-xl border bg-background pl-10 pr-4 text-sm outline-none focus:border-primary"
          />
        </label>

        {isLoading ? <LoadingState label="Loading front desk guests..." /> : null}
        {isError ? (
          <div className="space-y-4">
            <ErrorState
              title="Unable to load front desk guests"
              description="Ensure you are signed in as SUPER_ADMIN."
              onRetry={() => void refetch()}
            />
            <div className="flex justify-center">
              <Link href="/login" className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground">
                Sign in as Super Admin &rarr;
              </Link>
            </div>
          </div>
        ) : null}

        {!isLoading && !isError && guests.length === 0 ? (
          <EmptyState
            title="No front desk & guests found"
            description="Create a booking or click '+ Register Guest' to add a guest."
          />
        ) : null}

        {!isLoading && !isError && guests.length > 0 ? (
          <div className="overflow-x-auto rounded-2xl border bg-background shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/30 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3.5 font-semibold">Guest</th>
                  <th className="px-4 py-3.5 font-semibold">Contact</th>
                  <th className="px-4 py-3.5 font-semibold">Booking &amp; Stay</th>
                  <th className="px-4 py-3.5 font-semibold">Registered At</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {guests.map((g) => (
                  <tr key={g.id} className="hover:bg-muted/20">
                    <td className="px-4 py-4">
                      <p className="flex items-center gap-1.5 font-semibold">
                        <UserCheck className="h-4 w-4 text-primary" />
                        <span>{g.fullName}</span>
                      </p>
                      {g.isPrimary ? (
                        <span className="mt-1 inline-block rounded-full bg-secondary px-2 py-0.5 text-[10px] font-semibold">
                          Primary Guest
                        </span>
                      ) : null}
                    </td>
                    <td className="px-4 py-4 text-xs text-muted-foreground">
                      <p className="flex items-center gap-1">
                        <Phone className="h-3 w-3" /> {g.phone}
                      </p>
                      {g.email ? (
                        <p className="mt-0.5 flex items-center gap-1">
                          <Mail className="h-3 w-3" /> {g.email}
                        </p>
                      ) : null}
                    </td>
                    <td className="px-4 py-4 text-xs">
                      <p className="font-mono font-bold text-primary">{g.booking?.bookingRef ?? '-'}</p>
                      <p className="text-muted-foreground">{g.booking?.hotel?.name ?? '-'}</p>
                      {g.booking ? (
                        <p className="mt-0.5 flex items-center gap-1 text-muted-foreground">
                          <Calendar className="h-3 w-3" />
                          <span>
                            {g.booking.checkIn.slice(0, 10)} &rarr; {g.booking.checkOut.slice(0, 10)}
                          </span>
                        </p>
                      ) : null}
                    </td>
                    <td className="px-4 py-4 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {new Date(g.createdAt).toLocaleString()}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>

      {showModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border bg-background p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b pb-3">
              <h2 className="text-lg font-bold">Register Guest</h2>
              <button type="button" onClick={() => setShowModal(false)} className="rounded-lg p-1 hover:bg-muted">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreateGuest} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase">Booking</label>
                <select
                  value={bookingId || bookingOptions[0]?.id || ''}
                  onChange={(e) => setBookingId(e.target.value)}
                  className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
                >
                  {bookingOptions.map((b) => (
                    <option key={b.id} value={b.id}>{b.bookingRef}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase">Full Name</label>
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Guest full name"
                  className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase">Phone</label>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 9876543210"
                    className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="guest@example.com"
                    className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="rounded-xl border px-4 py-2 text-sm font-medium">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || bookingOptions.length === 0}
                  className="rounded-xl bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Register Guest'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </AdminShell>
  );
}
