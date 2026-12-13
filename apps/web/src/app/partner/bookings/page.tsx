'use client';

import { useMemo, useState } from 'react';
import {
  CalendarCheck,
  CheckCircle2,
  Clock,
  Plus,
  Search,
  UserCheck,
  X,
  XCircle,
} from 'lucide-react';
import { PartnerShell } from '@/components/partner/partner-shell';

type BookingStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'CHECKED_IN'
  | 'COMPLETED'
  | 'CANCELLED';

interface PropertyBooking {
  id: string;
  guestName: string;
  phone: string;
  hotelName: string;
  roomName: string;
  checkIn: string;
  checkOut: string;
  amount: number;
  status: BookingStatus;
  updatedAt: string;
}

const INITIAL_BOOKINGS: PropertyBooking[] = [
  {
    id: 'BK-9041',
    guestName: 'Aarav Mehta',
    phone: '+91 98765 11223',
    hotelName: 'The Grand Azure Resort & Spa',
    roomName: 'Deluxe Ocean View',
    checkIn: '2026-12-20',
    checkOut: '2026-12-23',
    amount: 19497,
    status: 'CONFIRMED',
    updatedAt: '2026-12-13 14:20',
  },
  {
    id: 'BK-9042',
    guestName: 'Riya Kapoor',
    phone: '+91 98230 44556',
    hotelName: 'The Grand Azure Resort & Spa',
    roomName: 'Presidential Pool Villa',
    checkIn: '2026-12-13',
    checkOut: '2026-12-15',
    amount: 29998,
    status: 'CHECKED_IN',
    updatedAt: '2026-12-13 12:05',
  },
  {
    id: 'BK-9043',
    guestName: 'Kabir Malhotra',
    phone: '+91 97654 99887',
    hotelName: 'The Grand Azure Resort & Spa',
    roomName: 'Deluxe Ocean View',
    checkIn: '2026-12-14',
    checkOut: '2026-12-16',
    amount: 12998,
    status: 'PENDING',
    updatedAt: '2026-12-13 16:40',
  },
  {
    id: 'BK-9039',
    guestName: 'Neha Verma',
    phone: '+91 91234 55667',
    hotelName: 'The Grand Azure Resort & Spa',
    roomName: 'Deluxe Ocean View',
    checkIn: '2026-12-10',
    checkOut: '2026-12-12',
    amount: 12998,
    status: 'COMPLETED',
    updatedAt: '2026-12-12 11:00',
  },
];

const STATUS_BADGES: Record<BookingStatus, string> = {
  PENDING: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  CONFIRMED: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
  CHECKED_IN: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  COMPLETED: 'bg-white/10 text-zinc-300 border-white/15',
  CANCELLED: 'bg-red-500/15 text-red-400 border-red-500/30',
};

export default function PartnerBookingsPage() {
  const [bookings, setBookings] = useState<PropertyBooking[]>(INITIAL_BOOKINGS);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | BookingStatus>('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState({
    guestName: '',
    phone: '',
    roomName: 'Deluxe Ocean View',
    checkIn: '2026-12-13',
    checkOut: '2026-12-15',
    amount: '12998',
  });

  const formatNow = () => {
    const d = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  const filtered = useMemo(() => {
    return bookings.filter((b) => {
      const matchesStatus =
        statusFilter === 'ALL' || b.status === statusFilter;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        b.guestName.toLowerCase().includes(q) ||
        b.id.toLowerCase().includes(q) ||
        b.roomName.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [bookings, search, statusFilter]);

  const stats = useMemo(() => {
    return {
      total: bookings.length,
      checkedIn: bookings.filter((b) => b.status === 'CHECKED_IN').length,
      upcoming: bookings.filter(
        (b) => b.status === 'CONFIRMED' || b.status === 'PENDING',
      ).length,
      cancelled: bookings.filter((b) => b.status === 'CANCELLED').length,
    };
  }, [bookings]);

  const updateStatus = (id: string, status: BookingStatus) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === id ? { ...b, status, updatedAt: formatNow() } : b,
      ),
    );
  };

  const handleAddWalkIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (form.guestName.trim().length < 2) return;
    setBookings((prev) => [
      {
        id: `BK-${9044 + prev.length}`,
        guestName: form.guestName.trim(),
        phone: form.phone.trim() || '+91 90000 00000',
        hotelName: 'The Grand Azure Resort & Spa',
        roomName: form.roomName,
        checkIn: form.checkIn,
        checkOut: form.checkOut,
        amount: Number(form.amount) || 6499,
        status: 'CONFIRMED',
        updatedAt: formatNow(),
      },
      ...prev,
    ]);
    setForm({
      guestName: '',
      phone: '',
      roomName: 'Deluxe Ocean View',
      checkIn: '2026-12-13',
      checkOut: '2026-12-15',
      amount: '12998',
    });
    setIsModalOpen(false);
  };

  return (
    <PartnerShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Property Bookings
            </h1>
            <p className="text-sm text-muted-foreground">
              Manage new, upcoming, checked-in, completed, and cancelled
              reservations for your hotels.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-bold text-primary-foreground transition hover:opacity-90 lime-glow"
          >
            <Plus className="h-4 w-4" />
            New Walk-in Booking
          </button>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-white/10 bg-[#111610] p-4">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>Total Reservations</span>
              <CalendarCheck className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-white">
              {stats.total}
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#111610] p-4">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>Checked In</span>
              <UserCheck className="h-4 w-4 text-emerald-400" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-emerald-400">
              {stats.checkedIn}
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#111610] p-4">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>Upcoming / Pending</span>
              <CheckCircle2 className="h-4 w-4 text-blue-400" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-blue-400">
              {stats.upcoming}
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#111610] p-4">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>Cancelled</span>
              <XCircle className="h-4 w-4 text-red-400" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-red-400">
              {stats.cancelled}
            </p>
          </div>
        </div>

        {/* Search & Status Filters */}
        <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-[#111610] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search guest name, booking ID, or room..."
              className="w-full rounded-xl border py-2 pl-9 pr-3 text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                'ALL',
                'PENDING',
                'CONFIRMED',
                'CHECKED_IN',
                'COMPLETED',
                'CANCELLED',
              ] as const
            ).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  statusFilter === tab
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-white/5 text-zinc-300 hover:bg-white/10'
                }`}
              >
                {tab.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* Bookings Table */}
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#111610]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-white/10 bg-black/30 text-xs uppercase text-zinc-400">
                <tr>
                  <th className="px-4 py-3">Guest &amp; ID</th>
                  <th className="px-4 py-3">Room &amp; Property</th>
                  <th className="px-4 py-3">Stay Dates</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Updated At</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {filtered.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-10 text-center text-sm text-zinc-400"
                    >
                      No bookings match your current filter.
                    </td>
                  </tr>
                ) : (
                  filtered.map((b) => (
                    <tr key={b.id} className="hover:bg-white/5">
                      <td className="px-4 py-3">
                        <div className="font-semibold text-white">
                          {b.guestName}
                        </div>
                        <div className="text-xs text-zinc-400">
                          {b.id} · {b.phone}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-white">{b.roomName}</div>
                        <div className="text-xs text-zinc-400">
                          {b.hotelName}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-zinc-300">
                        {b.checkIn} → {b.checkOut}
                      </td>
                      <td className="px-4 py-3 font-semibold text-white">
                        ₹{b.amount.toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-3 text-xs text-zinc-400">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {b.updatedAt}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STATUS_BADGES[b.status]}`}
                        >
                          {b.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                        {b.status === 'PENDING' && (
                          <button
                            type="button"
                            onClick={() => updateStatus(b.id, 'CONFIRMED')}
                            className="rounded-md bg-blue-500/20 px-2.5 py-1 text-xs font-semibold text-blue-300 hover:bg-blue-500/30"
                          >
                            Confirm
                          </button>
                        )}
                        {b.status === 'CONFIRMED' && (
                          <button
                            type="button"
                            onClick={() => updateStatus(b.id, 'CHECKED_IN')}
                            className="rounded-md bg-primary px-2.5 py-1 text-xs font-bold text-primary-foreground"
                          >
                            Check In
                          </button>
                        )}
                        {b.status === 'CHECKED_IN' && (
                          <button
                            type="button"
                            onClick={() => updateStatus(b.id, 'COMPLETED')}
                            className="rounded-md bg-emerald-500/20 px-2.5 py-1 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/30"
                          >
                            Check Out
                          </button>
                        )}
                        {(b.status === 'PENDING' || b.status === 'CONFIRMED') && (
                          <button
                            type="button"
                            onClick={() => updateStatus(b.id, 'CANCELLED')}
                            className="rounded-md border border-white/15 px-2.5 py-1 text-xs text-zinc-300 hover:bg-white/10"
                          >
                            Cancel
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Walk-in Booking Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#111610] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="text-lg font-bold text-white">
                New Walk-in Booking
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-1 text-zinc-400 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleAddWalkIn} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-300">
                  Guest Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.guestName}
                  onChange={(e) =>
                    setForm({ ...form, guestName: e.target.value })
                  }
                  placeholder="e.g. Rohan Sharma"
                  className="mt-1 w-full rounded-xl border px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300">
                    Phone
                  </label>
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(e) =>
                      setForm({ ...form, phone: e.target.value })
                    }
                    placeholder="+91 98765 43210"
                    className="mt-1 w-full rounded-xl border px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-300">
                    Room Category
                  </label>
                  <select
                    value={form.roomName}
                    onChange={(e) =>
                      setForm({ ...form, roomName: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border px-3 py-2 text-sm"
                  >
                    <option>Deluxe Ocean View</option>
                    <option>Presidential Pool Villa</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300">
                    Check-In
                  </label>
                  <input
                    type="date"
                    value={form.checkIn}
                    onChange={(e) =>
                      setForm({ ...form, checkIn: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-300">
                    Check-Out
                  </label>
                  <input
                    type="date"
                    value={form.checkOut}
                    onChange={(e) =>
                      setForm({ ...form, checkOut: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-300">
                  Total Amount (₹)
                </label>
                <input
                  type="number"
                  min={500}
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  className="mt-1 w-full rounded-xl border px-3 py-2 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-zinc-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground"
                >
                  Create Booking
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PartnerShell>
  );
}
