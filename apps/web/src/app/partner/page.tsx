'use client';

import { useMemo, useState } from 'react';
import {
  BedDouble,
  Building2,
  CalendarCheck,
  IndianRupee,
  Plus,
  TrendingUp,
  Wallet,
  X,
} from 'lucide-react';
import { PartnerShell } from '@/components/partner/partner-shell';

type PartnerTab = 'HOTELS' | 'BOOKINGS' | 'PAYOUTS';

interface PartnerHotel {
  id: string;
  name: string;
  city: string;
  starRating: number;
  status: 'ACTIVE' | 'PENDING_APPROVAL';
  rooms: { id: string; name: string; basePrice: number; totalUnits: number }[];
  updatedAt: string;
}

interface PartnerBooking {
  id: string;
  guestName: string;
  hotelName: string;
  roomName: string;
  checkIn: string;
  checkOut: string;
  amount: number;
  status: 'CONFIRMED' | 'CHECKED_IN' | 'CANCELLED';
}

const INITIAL_HOTELS: PartnerHotel[] = [
  {
    id: 'HTL-01',
    name: 'The Grand Azure Resort & Spa',
    city: 'Goa',
    starRating: 5,
    status: 'ACTIVE',
    rooms: [
      { id: 'RM-01', name: 'Deluxe Ocean View', basePrice: 6499, totalUnits: 10 },
      { id: 'RM-02', name: 'Presidential Pool Villa', basePrice: 14999, totalUnits: 4 },
    ],
    updatedAt: '2026-12-13 10:30',
  },
];

const INITIAL_BOOKINGS: PartnerBooking[] = [
  {
    id: 'BK-9041',
    guestName: 'Aarav Mehta',
    hotelName: 'The Grand Azure Resort & Spa',
    roomName: 'Deluxe Ocean View',
    checkIn: '2026-12-20',
    checkOut: '2026-12-23',
    amount: 19497,
    status: 'CONFIRMED',
  },
  {
    id: 'BK-9042',
    guestName: 'Riya Kapoor',
    hotelName: 'The Grand Azure Resort & Spa',
    roomName: 'Presidential Pool Villa',
    checkIn: '2026-12-13',
    checkOut: '2026-12-15',
    amount: 29998,
    status: 'CHECKED_IN',
  },
];

const PAYOUTS = [
  { id: 'PAY-401', period: 'Dec 01 – Dec 07, 2026', amount: 84500, status: 'PAID', date: '2026-12-09' },
  { id: 'PAY-402', period: 'Dec 08 – Dec 13, 2026', amount: 49495, status: 'PROCESSING', date: '2026-12-13' },
];

export default function PartnerPortalPage() {
  const [activeTab, setActiveTab] = useState<PartnerTab>('HOTELS');
  const [hotels, setHotels] = useState<PartnerHotel[]>(INITIAL_HOTELS);
  const [bookings, setBookings] = useState<PartnerBooking[]>(INITIAL_BOOKINGS);
  const [bookingFilter, setBookingFilter] = useState<'ALL' | PartnerBooking['status']>('ALL');

  const [hotelModal, setHotelModal] = useState(false);
  const [hotelForm, setHotelForm] = useState({ name: '', city: '', starRating: '5' });

  const [roomModalHotelId, setRoomModalHotelId] = useState<string | null>(null);
  const [roomForm, setRoomForm] = useState({ name: '', basePrice: '4999', totalUnits: '5' });

  const formatNow = () => {
    const d = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  const totalEarnings = useMemo(
    () =>
      bookings
        .filter((b) => b.status !== 'CANCELLED')
        .reduce((sum, b) => sum + b.amount, 0),
    [bookings],
  );

  const filteredBookings = useMemo(
    () =>
      bookings.filter(
        (b) => bookingFilter === 'ALL' || b.status === bookingFilter,
      ),
    [bookings, bookingFilter],
  );

  const handleAddHotel = (e: React.FormEvent) => {
    e.preventDefault();
    if (hotelForm.name.trim().length < 2 || hotelForm.city.trim().length < 2) return;
    setHotels((prev) => [
      {
        id: `HTL-0${prev.length + 1}`,
        name: hotelForm.name.trim(),
        city: hotelForm.city.trim(),
        starRating: Number(hotelForm.starRating) || 4,
        status: 'PENDING_APPROVAL',
        rooms: [],
        updatedAt: formatNow(),
      },
      ...prev,
    ]);
    setHotelForm({ name: '', city: '', starRating: '5' });
    setHotelModal(false);
  };

  const handleAddRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomModalHotelId || roomForm.name.trim().length < 2) return;
    setHotels((prev) =>
      prev.map((h) =>
        h.id !== roomModalHotelId
          ? h
          : {
              ...h,
              updatedAt: formatNow(),
              rooms: [
                ...h.rooms,
                {
                  id: `RM-${Date.now()}`,
                  name: roomForm.name.trim(),
                  basePrice: Number(roomForm.basePrice) || 3500,
                  totalUnits: Number(roomForm.totalUnits) || 5,
                },
              ],
            },
      ),
    );
    setRoomForm({ name: '', basePrice: '4999', totalUnits: '5' });
    setRoomModalHotelId(null);
  };

  const updateBookingStatus = (id: string, status: PartnerBooking['status']) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status } : b)),
    );
  };

  return (
    <PartnerShell>
      <div className="space-y-8">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                Partner Portal
              </h1>
              <p className="text-sm text-muted-foreground">
                Manage your properties, room inventory, bookings, payouts, and
                hotel ERP operations.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setHotelModal(true)}
              className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-bold text-primary-foreground transition hover:opacity-90 lime-glow"
            >
              <Plus className="h-4 w-4" />
              Onboard Hotel
            </button>
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-white/10 bg-[#111610] p-5">
              <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
                <span>Total Earnings</span>
                <IndianRupee className="h-4 w-4 text-primary" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-white">
                ₹{totalEarnings.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#111610] p-5">
              <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
                <span>Paid Bookings</span>
                <CalendarCheck className="h-4 w-4 text-primary" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-white">
                {bookings.filter((b) => b.status !== 'CANCELLED').length}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#111610] p-5">
              <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
                <span>Active Properties</span>
                <Building2 className="h-4 w-4 text-primary" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-white">
                {hotels.length}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#111610] p-5">
              <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
                <span>Occupancy Rate</span>
                <TrendingUp className="h-4 w-4 text-primary" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-primary">74%</p>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex flex-wrap gap-2 border-b border-white/10 pb-3">
            {(
              [
                { id: 'HOTELS', label: 'My Hotels & Rooms', icon: Building2 },
                { id: 'BOOKINGS', label: 'Bookings', icon: CalendarCheck },
                { id: 'PAYOUTS', label: 'Earnings & Payouts', icon: Wallet },
              ] as const
            ).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                  activeTab === id
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-white/5 text-zinc-300 hover:bg-white/10'
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
          </div>

          {/* Tab 1: My Hotels & Rooms */}
          {activeTab === 'HOTELS' && (
            <div className="space-y-4">
              {hotels.map((hotel) => (
                <div
                  key={hotel.id}
                  className="rounded-2xl border border-white/10 bg-[#111610] p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-bold text-white">
                        {hotel.name}
                      </h2>
                      <p className="text-xs text-zinc-400">
                        {hotel.city} · {hotel.starRating}★ · Updated {hotel.updatedAt}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          hotel.status === 'ACTIVE'
                            ? 'bg-emerald-500/15 text-emerald-400'
                            : 'bg-amber-500/15 text-amber-400'
                        }`}
                      >
                        {hotel.status.replace('_', ' ')}
                      </span>
                      <button
                        type="button"
                        onClick={() => setRoomModalHotelId(hotel.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-primary/40 px-3 py-1.5 text-xs font-semibold text-primary hover:bg-primary/10"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add Room
                      </button>
                    </div>
                  </div>

                  {hotel.rooms.length === 0 ? (
                    <p className="text-xs text-zinc-400">
                      No rooms added yet. Click &quot;+ Add Room&quot; to create
                      room categories.
                    </p>
                  ) : (
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {hotel.rooms.map((room) => (
                        <div
                          key={room.id}
                          className="rounded-xl border border-white/10 bg-black/30 p-3.5"
                        >
                          <div className="flex items-center gap-2 font-semibold text-white">
                            <BedDouble className="h-4 w-4 text-primary" />
                            <span>{room.name}</span>
                          </div>
                          <p className="mt-1 text-xs text-zinc-400">
                            ₹{room.basePrice.toLocaleString('en-IN')}/night ·{' '}
                            {room.totalUnits} units
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Tab 2: Bookings */}
          {activeTab === 'BOOKINGS' && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {(['ALL', 'CONFIRMED', 'CHECKED_IN', 'CANCELLED'] as const).map(
                  (f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setBookingFilter(f)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                        bookingFilter === f
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-white/5 text-zinc-300'
                      }`}
                    >
                      {f.replace('_', ' ')}
                    </button>
                  ),
                )}
              </div>

              <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#111610]">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-white/10 bg-black/30 text-xs uppercase text-zinc-400">
                      <tr>
                        <th className="px-4 py-3">Booking</th>
                        <th className="px-4 py-3">Property &amp; Room</th>
                        <th className="px-4 py-3">Dates</th>
                        <th className="px-4 py-3">Amount</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      {filteredBookings.map((b) => (
                        <tr key={b.id}>
                          <td className="px-4 py-3">
                            <div className="font-semibold text-white">
                              {b.guestName}
                            </div>
                            <div className="text-xs text-zinc-400">{b.id}</div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="text-white">{b.hotelName}</div>
                            <div className="text-xs text-zinc-400">
                              {b.roomName}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-xs text-zinc-300">
                            {b.checkIn} → {b.checkOut}
                          </td>
                          <td className="px-4 py-3 font-semibold text-white">
                            ₹{b.amount.toLocaleString('en-IN')}
                          </td>
                          <td className="px-4 py-3">
                            <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                              {b.status}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right space-x-2">
                            {b.status === 'CONFIRMED' && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateBookingStatus(b.id, 'CHECKED_IN')
                                }
                                className="rounded-md bg-primary px-2.5 py-1 text-xs font-bold text-primary-foreground"
                              >
                                Check In
                              </button>
                            )}
                            {b.status !== 'CANCELLED' && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateBookingStatus(b.id, 'CANCELLED')
                                }
                                className="rounded-md border border-white/15 px-2.5 py-1 text-xs text-zinc-300 hover:bg-white/10"
                              >
                                Cancel
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Tab 3: Earnings & Payouts */}
          {activeTab === 'PAYOUTS' && (
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#111610]">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-white/10 bg-black/30 text-xs uppercase text-zinc-400">
                  <tr>
                    <th className="px-4 py-3">Payout ID</th>
                    <th className="px-4 py-3">Settlement Period</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {PAYOUTS.map((p) => (
                    <tr key={p.id}>
                      <td className="px-4 py-3 font-semibold text-white">
                        {p.id}
                      </td>
                      <td className="px-4 py-3 text-zinc-300">{p.period}</td>
                      <td className="px-4 py-3 font-bold text-primary">
                        ₹{p.amount.toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-3 text-xs text-zinc-400">
                        {p.date}
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-400">
                          {p.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
      </div>

      {/* Onboard Hotel Modal */}
      {hotelModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#111610] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="text-lg font-bold text-white">Onboard New Hotel</h2>
              <button
                type="button"
                onClick={() => setHotelModal(false)}
                className="rounded-lg p-1 text-zinc-400 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleAddHotel} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-300">
                  Hotel Name *
                </label>
                <input
                  type="text"
                  required
                  value={hotelForm.name}
                  onChange={(e) =>
                    setHotelForm({ ...hotelForm, name: e.target.value })
                  }
                  placeholder="e.g. StayEase Cliffside Retreat"
                  className="mt-1 w-full rounded-xl border px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300">
                    City *
                  </label>
                  <input
                    type="text"
                    required
                    value={hotelForm.city}
                    onChange={(e) =>
                      setHotelForm({ ...hotelForm, city: e.target.value })
                    }
                    placeholder="Udaipur"
                    className="mt-1 w-full rounded-xl border px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-300">
                    Star Rating
                  </label>
                  <select
                    value={hotelForm.starRating}
                    onChange={(e) =>
                      setHotelForm({ ...hotelForm, starRating: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border px-3 py-2 text-sm"
                  >
                    <option value="5">5 Star</option>
                    <option value="4">4 Star</option>
                    <option value="3">3 Star</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setHotelModal(false)}
                  className="rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-zinc-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground"
                >
                  Submit Hotel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Room Modal */}
      {roomModalHotelId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#111610] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="text-lg font-bold text-white">Add Room Category</h2>
              <button
                type="button"
                onClick={() => setRoomModalHotelId(null)}
                className="rounded-lg p-1 text-zinc-400 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleAddRoom} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-300">
                  Room Category Name *
                </label>
                <input
                  type="text"
                  required
                  value={roomForm.name}
                  onChange={(e) =>
                    setRoomForm({ ...roomForm, name: e.target.value })
                  }
                  placeholder="e.g. Executive Suite"
                  className="mt-1 w-full rounded-xl border px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300">
                    Price / Night (₹)
                  </label>
                  <input
                    type="number"
                    min={500}
                    value={roomForm.basePrice}
                    onChange={(e) =>
                      setRoomForm({ ...roomForm, basePrice: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-300">
                    Total Units
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={roomForm.totalUnits}
                    onChange={(e) =>
                      setRoomForm({ ...roomForm, totalUnits: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setRoomModalHotelId(null)}
                  className="rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-zinc-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground"
                >
                  Save Room
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PartnerShell>
  );
}
