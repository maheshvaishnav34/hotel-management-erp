'use client';

import { useMemo, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Calendar, Clock, Plus, Search, X } from 'lucide-react';
import { fetchWithAuth } from '@/lib/auth-client';
import { AdminShell } from '@/components/admin/admin-shell';
import { LoadingState } from '@/components/shared/loading-state';
import { ErrorState } from '@/components/shared/error-state';
import { EmptyState } from '@/components/shared/empty-state';

interface BookingRow {
  id: string;
  bookingRef: string;
  checkIn: string;
  checkOut: string;
  subtotal: string;
  taxAmount: string;
  totalAmount: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  hotel?: { name: string; city: string };
  user?: { fullName: string; email: string };
  guests?: Array<{ fullName: string; email: string | null }>;
  rooms?: Array<{ quantity: number; room: { name: string } }>;
}

interface HotelOption {
  id: string;
  name: string;
  rooms: Array<{ id: string; name: string; basePrice: string }>;
}

export default function AdminBookingsPage() {
  const queryClient = useQueryClient();
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);

  const [selectedHotelId, setSelectedHotelId] = useState('');
  const [selectedRoomId, setSelectedRoomId] = useState('');
  const [checkIn, setCheckIn] = useState('2026-12-20');
  const [checkOut, setCheckOut] = useState('2026-12-23');
  const [roomsCount, setRoomsCount] = useState(1);
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');

  const { data, isLoading, isError, refetch } = useQuery<{ items: BookingRow[] }>({
    queryKey: ['admin-bookings'],
    queryFn: async () => {
      const res = await fetchWithAuth(`${apiUrl}/admin/bookings`);
      if (!res.ok) throw new Error('Failed to load bookings');
      return res.json();
    },
    retry: false,
  });

  const { data: hotelsData } = useQuery<{ items: HotelOption[] }>({
    queryKey: ['admin-hotels'],
    queryFn: async () => {
      const res = await fetchWithAuth(`${apiUrl}/admin/hotels`);
      if (!res.ok) throw new Error('Failed to load hotels');
      return res.json();
    },
    retry: false,
  });

  const hotels = hotelsData?.items ?? [];
  const activeHotel = hotels.find((h) => h.id === selectedHotelId) ?? hotels[0];
  const availableRooms = activeHotel?.rooms ?? [];

  const bookings = useMemo(() => {
    const list = data?.items ?? [];
    return list.filter((b) => {
      const guest = b.guests?.[0]?.fullName ?? b.user?.fullName ?? '';
      const matchesSearch =
        !search.trim() ||
        b.bookingRef.toLowerCase().includes(search.toLowerCase()) ||
        guest.toLowerCase().includes(search.toLowerCase()) ||
        (b.hotel?.name ?? '').toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === 'ALL' || b.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [data, search, statusFilter]);

  async function updateStatus(id: string, status: string) {
    await fetchWithAuth(`${apiUrl}/admin/bookings/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    await queryClient.invalidateQueries({ queryKey: ['admin-bookings'] });
    await queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
  }

  async function handleCreateBooking(e: FormEvent) {
    e.preventDefault();
    const hotelId = selectedHotelId || activeHotel?.id;
    const roomId = selectedRoomId || availableRooms[0]?.id;
    if (!hotelId || !roomId) return;

    setSaving(true);
    try {
      const res = await fetchWithAuth(`${apiUrl}/admin/bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          hotelId,
          roomId,
          checkIn,
          checkOut,
          roomsCount,
          guestName,
          guestEmail: guestEmail || undefined,
        }),
      });
      if (res.ok) {
        setShowModal(false);
        setGuestName('');
        setGuestEmail('');
        await queryClient.invalidateQueries({ queryKey: ['admin-bookings'] });
        await queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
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
            <h1 className="text-2xl font-bold tracking-tight">Bookings</h1>
            <p className="text-sm text-muted-foreground">
              Create reservations, manage check-ins, monitor timestamps, and process cancellations.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            <Plus className="h-4 w-4" />
            <span>New Booking</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="relative flex w-full max-w-sm items-center">
            <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-muted-foreground" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ref, guest, or hotel..."
              className="h-10 w-full rounded-xl border bg-background pl-10 pr-4 text-sm outline-none focus:border-primary"
            />
          </label>

          <div className="flex flex-wrap gap-2">
            {['ALL', 'CONFIRMED', 'CHECKED_IN', 'COMPLETED', 'CANCELLED'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                  statusFilter === st
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'bg-background text-muted-foreground hover:bg-muted'
                }`}
              >
                {st.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? <LoadingState label="Loading bookings..." /> : null}
        {isError ? (
          <div className="space-y-4">
            <ErrorState
              title="Unable to load bookings"
              description="Ensure you are signed in as ADMIN or SUPER_ADMIN."
              onRetry={() => void refetch()}
            />
            <div className="flex justify-center">
              <Link href="/login" className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground">
                Sign in as Super Admin &rarr;
              </Link>
            </div>
          </div>
        ) : null}

        {!isLoading && !isError && bookings.length === 0 ? (
          <EmptyState title="No bookings found" description="Click '+ New Booking' to create a reservation." />
        ) : null}

        {!isLoading && !isError && bookings.length > 0 ? (
          <div className="overflow-x-auto rounded-2xl border bg-background shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/30 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3.5 font-semibold">Booking Ref &amp; Hotel</th>
                  <th className="px-4 py-3.5 font-semibold">Guest &amp; Stay</th>
                  <th className="px-4 py-3.5 font-semibold">Amount</th>
                  <th className="px-4 py-3.5 font-semibold">Created / Updated</th>
                  <th className="px-4 py-3.5 font-semibold">Status</th>
                  <th className="px-4 py-3.5 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {bookings.map((b) => {
                  const guestNameDisplay = b.guests?.[0]?.fullName ?? b.user?.fullName ?? '-';
                  const roomDisplay = b.rooms?.[0]?.room?.name ?? 'Room';
                  return (
                    <tr key={b.id} className="hover:bg-muted/20">
                      <td className="px-4 py-4">
                        <p className="font-mono font-bold text-primary">{b.bookingRef}</p>
                        <p className="text-xs font-medium">{b.hotel?.name ?? '-'}</p>
                        <p className="text-[11px] text-muted-foreground">{roomDisplay}</p>
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-semibold">{guestNameDisplay}</p>
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                          <Calendar className="h-3 w-3" />
                          <span>
                            {b.checkIn.slice(0, 10)} &rarr; {b.checkOut.slice(0, 10)}
                          </span>
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-bold">₹{Number(b.totalAmount).toLocaleString('en-IN')}</p>
                        <p className="text-[11px] text-muted-foreground">
                          GST: ₹{Number(b.taxAmount).toLocaleString('en-IN')}
                        </p>
                      </td>
                      <td className="px-4 py-4 text-xs text-muted-foreground">
                        <p className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          <span>{new Date(b.createdAt).toLocaleString()}</span>
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                            b.status === 'CONFIRMED' || b.status === 'CHECKED_IN'
                              ? 'bg-emerald-100 text-emerald-700'
                              : b.status === 'CANCELLED'
                                ? 'bg-red-100 text-red-700'
                                : 'bg-secondary text-secondary-foreground'
                          }`}
                        >
                          {b.status}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex flex-wrap gap-1.5">
                          {b.status === 'CONFIRMED' ? (
                            <button
                              type="button"
                              onClick={() => void updateStatus(b.id, 'CHECKED_IN')}
                              className="rounded-lg bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground"
                            >
                              Check-In
                            </button>
                          ) : null}
                          {b.status === 'CHECKED_IN' ? (
                            <button
                              type="button"
                              onClick={() => void updateStatus(b.id, 'COMPLETED')}
                              className="rounded-lg bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground"
                            >
                              Check-Out
                            </button>
                          ) : null}
                          {b.status !== 'CANCELLED' && b.status !== 'COMPLETED' ? (
                            <button
                              type="button"
                              onClick={() => void updateStatus(b.id, 'CANCELLED')}
                              className="rounded-lg border px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                            >
                              Cancel
                            </button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>

      {showModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border bg-background p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b pb-3">
              <h2 className="text-lg font-bold">Create New Booking</h2>
              <button type="button" onClick={() => setShowModal(false)} className="rounded-lg p-1 hover:bg-muted">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreateBooking} className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase">Hotel</label>
                  <select
                    value={activeHotel?.id ?? ''}
                    onChange={(e) => {
                      setSelectedHotelId(e.target.value);
                      setSelectedRoomId('');
                    }}
                    className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
                  >
                    {hotels.map((h) => (
                      <option key={h.id} value={h.id}>{h.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase">Room</label>
                  <select
                    value={selectedRoomId || availableRooms[0]?.id || ''}
                    onChange={(e) => setSelectedRoomId(e.target.value)}
                    className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
                  >
                    {availableRooms.length === 0 ? (
                      <option value="">
                        No rooms available — add a room in Hotels &amp; Rooms
                      </option>
                    ) : (
                      availableRooms.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name} (₹{Number(r.basePrice).toLocaleString('en-IN')})
                        </option>
                      ))
                    )}
                  </select> 
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase">Check-In</label>
                  <input
                    type="date"
                    required
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase">Check-Out</label>
                  <input
                    type="date"
                    required
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase">Rooms</label>
                  <input
                    type="number"
                    min={1}
                    max={5}
                    value={roomsCount}
                    onChange={(e) => setRoomsCount(Number(e.target.value))}
                    className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase">Guest Name</label>
                  <input
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Aarav Mehta"
                    className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase">Guest Email</label>
                  <input
                    type="email"
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    placeholder="guest@example.com"
                    className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-xl border px-4 py-2 text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || availableRooms.length === 0}
                  className="rounded-xl bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50"
                >
                  {saving ? 'Creating...' : 'Create Booking'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </AdminShell>
  );
}
