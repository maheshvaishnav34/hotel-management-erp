'use client';

import { useMemo, useState } from 'react';
import {
  BedDouble,
  CheckCircle2,
  Clock,
  KeyRound,
  Plus,
  Search,
  Wrench,
  X,
} from 'lucide-react';
import { PartnerShell } from '@/components/partner/partner-shell';

type RoomUnitStatus =
  | 'AVAILABLE'
  | 'OCCUPIED'
  | 'DIRTY'
  | 'CLEANING'
  | 'MAINTENANCE';

interface RoomUnit {
  id: string;
  roomNumber: string;
  category: string;
  floor: string;
  rate: number;
  status: RoomUnitStatus;
  updatedAt: string;
}

const INITIAL_UNITS: RoomUnit[] = [
  {
    id: 'U-101',
    roomNumber: '101',
    category: 'Deluxe Ocean View',
    floor: '1st Floor',
    rate: 6499,
    status: 'AVAILABLE',
    updatedAt: '2026-12-13 10:15',
  },
  {
    id: 'U-102',
    roomNumber: '102',
    category: 'Deluxe Ocean View',
    floor: '1st Floor',
    rate: 6499,
    status: 'OCCUPIED',
    updatedAt: '2026-12-13 12:30',
  },
  {
    id: 'U-103',
    roomNumber: '103',
    category: 'Deluxe Ocean View',
    floor: '1st Floor',
    rate: 6499,
    status: 'DIRTY',
    updatedAt: '2026-12-13 11:05',
  },
  {
    id: 'U-201',
    roomNumber: '201',
    category: 'Presidential Pool Villa',
    floor: '2nd Floor',
    rate: 14999,
    status: 'OCCUPIED',
    updatedAt: '2026-12-13 14:00',
  },
  {
    id: 'U-202',
    roomNumber: '202',
    category: 'Presidential Pool Villa',
    floor: '2nd Floor',
    rate: 14999,
    status: 'CLEANING',
    updatedAt: '2026-12-13 15:20',
  },
  {
    id: 'U-203',
    roomNumber: '203',
    category: 'Executive Suite',
    floor: '2nd Floor',
    rate: 8999,
    status: 'MAINTENANCE',
    updatedAt: '2026-12-12 18:45',
  },
];

const STATUS_BADGES: Record<RoomUnitStatus, string> = {
  AVAILABLE: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  OCCUPIED: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
  DIRTY: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  CLEANING: 'bg-purple-500/15 text-purple-400 border-purple-500/30',
  MAINTENANCE: 'bg-red-500/15 text-red-400 border-red-500/30',
};

const NEXT_STATUS: Record<RoomUnitStatus, RoomUnitStatus> = {
  AVAILABLE: 'OCCUPIED',
  OCCUPIED: 'DIRTY',
  DIRTY: 'CLEANING',
  CLEANING: 'AVAILABLE',
  MAINTENANCE: 'AVAILABLE',
};

export default function PartnerInventoryPage() {
  const [units, setUnits] = useState<RoomUnit[]>(INITIAL_UNITS);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | RoomUnitStatus>(
    'ALL',
  );
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState({
    roomNumber: '',
    category: 'Deluxe Ocean View',
    floor: '1st Floor',
    rate: '6499',
    status: 'AVAILABLE' as RoomUnitStatus,
  });

  const formatNow = () => {
    const d = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  const filtered = useMemo(() => {
    return units.filter((u) => {
      const matchesStatus =
        statusFilter === 'ALL' || u.status === statusFilter;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        u.roomNumber.toLowerCase().includes(q) ||
        u.category.toLowerCase().includes(q) ||
        u.floor.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [units, search, statusFilter]);

  const stats = useMemo(() => {
    return {
      total: units.length,
      available: units.filter((u) => u.status === 'AVAILABLE').length,
      occupied: units.filter((u) => u.status === 'OCCUPIED').length,
      attention: units.filter(
        (u) =>
          u.status === 'DIRTY' ||
          u.status === 'CLEANING' ||
          u.status === 'MAINTENANCE',
      ).length,
    };
  }, [units]);

  const cycleStatus = (id: string) => {
    setUnits((prev) =>
      prev.map((u) =>
        u.id === id
          ? { ...u, status: NEXT_STATUS[u.status], updatedAt: formatNow() }
          : u,
      ),
    );
  };

  const handleAddUnit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.roomNumber.trim()) return;
    setUnits((prev) => [
      {
        id: `U-${Date.now()}`,
        roomNumber: form.roomNumber.trim(),
        category: form.category,
        floor: form.floor,
        rate: Number(form.rate) || 5000,
        status: form.status,
        updatedAt: formatNow(),
      },
      ...prev,
    ]);
    setForm({
      roomNumber: '',
      category: 'Deluxe Ocean View',
      floor: '1st Floor',
      rate: '6499',
      status: 'AVAILABLE',
    });
    setIsModalOpen(false);
  };

  return (
    <PartnerShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Room Inventory
            </h1>
            <p className="text-sm text-muted-foreground">
              Monitor live room unit status, housekeeping state, and floor-wise
              availability.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-bold text-primary-foreground transition hover:opacity-90 lime-glow"
          >
            <Plus className="h-4 w-4" />
            Add Room Unit
          </button>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-white/10 bg-[#111610] p-4">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>Total Room Units</span>
              <BedDouble className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-white">
              {stats.total}
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#111610] p-4">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>Available Now</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-emerald-400">
              {stats.available}
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#111610] p-4">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>Occupied</span>
              <KeyRound className="h-4 w-4 text-blue-400" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-blue-400">
              {stats.occupied}
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#111610] p-4">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>Dirty / Maintenance</span>
              <Wrench className="h-4 w-4 text-amber-400" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-amber-400">
              {stats.attention}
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
              placeholder="Search room number, category, or floor..."
              className="w-full rounded-xl border py-2 pl-9 pr-3 text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                'ALL',
                'AVAILABLE',
                'OCCUPIED',
                'DIRTY',
                'CLEANING',
                'MAINTENANCE',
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
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#111610]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-white/10 bg-black/30 text-xs uppercase text-zinc-400">
                <tr>
                  <th className="px-4 py-3">Room No.</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Floor</th>
                  <th className="px-4 py-3">Nightly Rate</th>
                  <th className="px-4 py-3">Updated At</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {filtered.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-10 text-center text-sm text-zinc-400"
                    >
                      No room units match your current filter.
                    </td>
                  </tr>
                ) : (
                  filtered.map((unit) => (
                    <tr key={unit.id} className="hover:bg-white/5">
                      <td className="px-4 py-3 font-bold text-white">
                        Room {unit.roomNumber}
                      </td>
                      <td className="px-4 py-3 text-zinc-200">
                        {unit.category}
                      </td>
                      <td className="px-4 py-3 text-zinc-400">{unit.floor}</td>
                      <td className="px-4 py-3 font-semibold text-primary">
                        ₹{unit.rate.toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-3 text-xs text-zinc-400">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {unit.updatedAt}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STATUS_BADGES[unit.status]}`}
                        >
                          {unit.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => cycleStatus(unit.id)}
                          className="rounded-md border border-white/15 px-2.5 py-1 text-xs font-medium text-zinc-200 hover:bg-white/10"
                        >
                          Cycle Status
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add Room Unit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#111610] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="text-lg font-bold text-white">Add Room Unit</h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-1 text-zinc-400 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleAddUnit} className="mt-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300">
                    Room Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.roomNumber}
                    onChange={(e) =>
                      setForm({ ...form, roomNumber: e.target.value })
                    }
                    placeholder="e.g. 301"
                    className="mt-1 w-full rounded-xl border px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-300">
                    Floor
                  </label>
                  <select
                    value={form.floor}
                    onChange={(e) =>
                      setForm({ ...form, floor: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border px-3 py-2 text-sm"
                  >
                    <option>1st Floor</option>
                    <option>2nd Floor</option>
                    <option>3rd Floor</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-300">
                  Category
                </label>
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border px-3 py-2 text-sm"
                >
                  <option>Deluxe Ocean View</option>
                  <option>Presidential Pool Villa</option>
                  <option>Executive Suite</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300">
                    Nightly Rate (₹)
                  </label>
                  <input
                    type="number"
                    min={500}
                    value={form.rate}
                    onChange={(e) => setForm({ ...form, rate: e.target.value })}
                    className="mt-1 w-full rounded-xl border px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-300">
                    Initial Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        status: e.target.value as RoomUnitStatus,
                      })
                    }
                    className="mt-1 w-full rounded-xl border px-3 py-2 text-sm"
                  >
                    <option value="AVAILABLE">AVAILABLE</option>
                    <option value="OCCUPIED">OCCUPIED</option>
                    <option value="DIRTY">DIRTY</option>
                    <option value="CLEANING">CLEANING</option>
                    <option value="MAINTENANCE">MAINTENANCE</option>
                  </select>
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
                  Save Room Unit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PartnerShell>
  );
}
