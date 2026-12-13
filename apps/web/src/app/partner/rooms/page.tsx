'use client';

import { useState } from 'react';
import { BedDouble, Calendar, Lock, Plus, Unlock, X } from 'lucide-react';
import { PartnerShell } from '@/components/partner/partner-shell';

interface DaySlot {
  date: string;
  label: string;
  available: number;
  rate: number;
  blocked: boolean;
}

interface RoomCategory {
  id: string;
  name: string;
  bedType: string;
  maxGuests: number;
  basePrice: number;
  totalUnits: number;
  slots: DaySlot[];
}

const DATES = [
  { date: '2026-12-13', label: 'Dec 13' },
  { date: '2026-12-14', label: 'Dec 14' },
  { date: '2026-12-15', label: 'Dec 15' },
  { date: '2026-12-16', label: 'Dec 16' },
  { date: '2026-12-17', label: 'Dec 17' },
  { date: '2026-12-18', label: 'Dec 18' },
  { date: '2026-12-19', label: 'Dec 19' },
];

const buildSlots = (totalUnits: number, basePrice: number): DaySlot[] =>
  DATES.map((d, idx) => ({
    date: d.date,
    label: d.label,
    available: Math.max(0, totalUnits - (idx % 3)),
    rate: idx >= 4 ? Math.round(basePrice * 1.15) : basePrice,
    blocked: false,
  }));

const INITIAL_ROOMS: RoomCategory[] = [
  {
    id: 'RM-101',
    name: 'Deluxe Ocean View',
    bedType: 'King Bed',
    maxGuests: 2,
    basePrice: 6499,
    totalUnits: 10,
    slots: buildSlots(10, 6499),
  },
  {
    id: 'RM-102',
    name: 'Presidential Pool Villa',
    bedType: '2 King Beds',
    maxGuests: 4,
    basePrice: 14999,
    totalUnits: 4,
    slots: buildSlots(4, 14999),
  },
];

export default function PartnerRoomsPage() {
  const [rooms, setRooms] = useState<RoomCategory[]>(INITIAL_ROOMS);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    bedType: 'King Bed',
    maxGuests: '2',
    basePrice: '5499',
    totalUnits: '6',
  });

  const adjustUnits = (roomId: string, date: string, delta: number) => {
    setRooms((prev) =>
      prev.map((r) => {
        if (r.id !== roomId) return r;
        return {
          ...r,
          slots: r.slots.map((s) => {
            if (s.date !== date) return s;
            const next = Math.min(r.totalUnits, Math.max(0, s.available + delta));
            return { ...s, available: next };
          }),
        };
      }),
    );
  };

  const toggleBlock = (roomId: string, date: string) => {
    setRooms((prev) =>
      prev.map((r) => {
        if (r.id !== roomId) return r;
        return {
          ...r,
          slots: r.slots.map((s) =>
            s.date === date ? { ...s, blocked: !s.blocked } : s,
          ),
        };
      }),
    );
  };

  const handleAddRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (form.name.trim().length < 2) return;
    const basePrice = Number(form.basePrice) || 4000;
    const totalUnits = Number(form.totalUnits) || 5;
    setRooms((prev) => [
      {
        id: `RM-${101 + prev.length}`,
        name: form.name.trim(),
        bedType: form.bedType,
        maxGuests: Number(form.maxGuests) || 2,
        basePrice,
        totalUnits,
        slots: buildSlots(totalUnits, basePrice),
      },
      ...prev,
    ]);
    setForm({
      name: '',
      bedType: 'King Bed',
      maxGuests: '2',
      basePrice: '5499',
      totalUnits: '6',
    });
    setIsModalOpen(false);
  };

  return (
    <PartnerShell>
      <div className="space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                Rooms &amp; Inventory Calendar
              </h1>
              <p className="text-sm text-muted-foreground">
                Configure room types, seasonal rates, and daily available units.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-bold text-primary-foreground transition hover:opacity-90 lime-glow"
            >
              <Plus className="h-4 w-4" />
              Add Room Type
            </button>
          </div>

          <div className="space-y-6">
            {rooms.map((room) => (
              <div
                key={room.id}
                className="rounded-2xl border border-white/10 bg-[#111610] p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 text-primary">
                      <BedDouble className="h-5 w-5" />
                    </span>
                    <div>
                      <h2 className="text-lg font-bold text-white">
                        {room.name}
                      </h2>
                      <p className="text-xs text-zinc-400">
                        {room.bedType} · Max {room.maxGuests} guests · Base ₹
                        {room.basePrice.toLocaleString('en-IN')}/night ·{' '}
                        {room.totalUnits} total units
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
                  {room.slots.map((slot) => (
                    <div
                      key={slot.date}
                      className={`rounded-xl border p-3 transition ${
                        slot.blocked
                          ? 'border-red-500/30 bg-red-500/10'
                          : 'border-white/10 bg-black/30'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-semibold text-zinc-300">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3 w-3 text-primary" />
                          {slot.label}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleBlock(room.id, slot.date)}
                          title={slot.blocked ? 'Unblock' : 'Block'}
                          className="text-zinc-400 hover:text-white"
                        >
                          {slot.blocked ? (
                            <Lock className="h-3.5 w-3.5 text-red-400" />
                          ) : (
                            <Unlock className="h-3.5 w-3.5 text-emerald-400" />
                          )}
                        </button>
                      </div>

                      <p className="mt-2 text-sm font-bold text-primary">
                        ₹{slot.rate.toLocaleString('en-IN')}
                      </p>

                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-xs text-zinc-400">
                          {slot.blocked ? 'Blocked' : `${slot.available} left`}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={slot.blocked}
                            onClick={() => adjustUnits(room.id, slot.date, -1)}
                            className="h-6 w-6 rounded border border-white/15 text-xs font-bold text-white hover:bg-white/10 disabled:opacity-40"
                          >
                            -
                          </button>
                          <button
                            type="button"
                            disabled={slot.blocked}
                            onClick={() => adjustUnits(room.id, slot.date, 1)}
                            className="h-6 w-6 rounded border border-white/15 text-xs font-bold text-white hover:bg-white/10 disabled:opacity-40"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#111610] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="text-lg font-bold text-white">Add Room Type</h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-1 text-zinc-400 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAddRoom} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-300">
                  Room Type Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Executive Suite"
                  className="mt-1 w-full rounded-xl border px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300">
                    Bed Type
                  </label>
                  <select
                    value={form.bedType}
                    onChange={(e) =>
                      setForm({ ...form, bedType: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border px-3 py-2 text-sm"
                  >
                    <option>King Bed</option>
                    <option>Queen Bed</option>
                    <option>Twin Beds</option>
                    <option>2 King Beds</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-300">
                    Max Guests
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={8}
                    value={form.maxGuests}
                    onChange={(e) =>
                      setForm({ ...form, maxGuests: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300">
                    Base Price (₹)
                  </label>
                  <input
                    type="number"
                    min={500}
                    value={form.basePrice}
                    onChange={(e) =>
                      setForm({ ...form, basePrice: e.target.value })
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
                    value={form.totalUnits}
                    onChange={(e) =>
                      setForm({ ...form, totalUnits: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border px-3 py-2 text-sm"
                  />
                </div>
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
                  Save Room Type
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PartnerShell>
  );
}
