'use client';

import { useMemo, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { BedDouble, Clock, MapPin, Plus, Search, Star, X } from 'lucide-react';
import { fetchWithAuth } from '@/lib/auth-client';
import { AdminShell } from '@/components/admin/admin-shell';
import { LoadingState } from '@/components/shared/loading-state';
import { ErrorState } from '@/components/shared/error-state';
import { EmptyState } from '@/components/shared/empty-state';

interface RoomSummary {
  id: string;
  name: string;
  bedType: string;
  basePrice: string;
  totalUnits: number;
}

interface HotelRow {
  id: string;
  name: string;
  city: string;
  state: string;
  address: string;
  starRating: number;
  status: 'ACTIVE' | 'PENDING_APPROVAL' | 'SUSPENDED' | 'DRAFT';
  createdAt: string;
  updatedAt: string;
  owner?: { fullName: string; email: string };
  rooms: RoomSummary[];
}

export default function AdminHotelsPage() {
  const queryClient = useQueryClient();
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [showHotelModal, setShowHotelModal] = useState(false);
  const [roomModalHotel, setRoomModalHotel] = useState<HotelRow | null>(null);
  const [saving, setSaving] = useState(false);

  // Add Hotel form state
  const [hotelName, setHotelName] = useState('');
  const [hotelCity, setHotelCity] = useState('');
  const [hotelState, setHotelState] = useState('');
  const [hotelAddress, setHotelAddress] = useState('');
  const [hotelDesc, setHotelDesc] = useState('');
  const [hotelStars, setHotelStars] = useState(4);

  // Add Room form state
  const [roomName, setRoomName] = useState('');
  const [bedType, setBedType] = useState('1 King Bed');
  const [maxGuests, setMaxGuests] = useState(2);
  const [basePrice, setBasePrice] = useState(4999);
  const [totalUnits, setTotalUnits] = useState(5);

  const { data, isLoading, isError, refetch } = useQuery<{ items: HotelRow[]; total: number }>({
    queryKey: ['admin-hotels'],
    queryFn: async () => {
      const res = await fetchWithAuth(`${apiUrl}/admin/hotels`);
      if (!res.ok) throw new Error('Failed to load hotels');
      return res.json();
    },
    retry: false,
  });

  const hotels = useMemo(() => {
    const list = data?.items ?? [];
    return list.filter((h) => {
      const matchesSearch =
        !search.trim() ||
        h.name.toLowerCase().includes(search.toLowerCase()) ||
        h.city.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === 'ALL' || h.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [data, search, statusFilter]);

  async function updateStatus(id: string, status: 'ACTIVE' | 'SUSPENDED') {
    await fetchWithAuth(`${apiUrl}/admin/hotels/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    await queryClient.invalidateQueries({ queryKey: ['admin-hotels'] });
  }

  async function handleCreateHotel(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetchWithAuth(`${apiUrl}/admin/hotels`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: hotelName,
          city: hotelCity,
          state: hotelState,
          address: hotelAddress,
          description: hotelDesc,
          starRating: hotelStars,
          status: 'ACTIVE',
        }),
      });
      if (res.ok) {
        setShowHotelModal(false);
        setHotelName('');
        setHotelCity('');
        setHotelState('');
        setHotelAddress('');
        setHotelDesc('');
        await queryClient.invalidateQueries({ queryKey: ['admin-hotels'] });
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleCreateRoom(e: FormEvent) {
    e.preventDefault();
    if (!roomModalHotel) return;
    setSaving(true);
    try {
      const res = await fetchWithAuth(`${apiUrl}/admin/hotels/${roomModalHotel.id}/rooms`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: roomName,
          bedType,
          maxGuests,
          basePrice,
          totalUnits,
        }),
      });
      if (res.ok) {
        setRoomModalHotel(null);
        setRoomName('');
        await queryClient.invalidateQueries({ queryKey: ['admin-hotels'] });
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
            <h1 className="text-2xl font-bold tracking-tight">Hotels &amp; Rooms</h1>
            <p className="text-sm text-muted-foreground">
              Create properties, add room categories, approve listings, and monitor timestamps.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowHotelModal(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            <Plus className="h-4 w-4" />
            <span>Add Hotel</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="relative flex w-full max-w-sm items-center">
            <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-muted-foreground" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search hotel or city..."
              className="h-10 w-full rounded-xl border bg-background pl-10 pr-4 text-sm outline-none focus:border-primary"
            />
          </label>

          <div className="flex flex-wrap gap-2">
            {['ALL', 'ACTIVE', 'PENDING_APPROVAL', 'SUSPENDED'].map((st) => (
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

        {isLoading ? <LoadingState label="Loading hotels & rooms..." /> : null}
        {isError ? (
          <div className="space-y-4">
            <ErrorState
              title="Unable to load hotels"
              description="Ensure you are signed in as ADMIN or SUPER_ADMIN."
              onRetry={() => void refetch()}
            />
            <div className="flex justify-center">
              <Link
                href="/login"
                className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
              >
                Sign in as Super Admin &rarr;
              </Link>
            </div>
          </div>
        ) : null}

        {!isLoading && !isError && hotels.length === 0 ? (
          <EmptyState title="No hotels match your filter" description="Try adding a new hotel or clearing filters." />
        ) : null}

        {!isLoading && !isError && hotels.length > 0 ? (
          <div className="overflow-x-auto rounded-2xl border bg-background shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/30 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3.5 font-semibold">Hotel Details</th>
                  <th className="px-4 py-3.5 font-semibold">Rooms</th>
                  <th className="px-4 py-3.5 font-semibold">Created / Updated</th>
                  <th className="px-4 py-3.5 font-semibold">Status</th>
                  <th className="px-4 py-3.5 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {hotels.map((h) => (
                  <tr key={h.id} className="hover:bg-muted/20">
                    <td className="px-4 py-4">
                      <p className="font-semibold text-foreground">{h.name}</p>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                        <MapPin className="h-3 w-3" /> {h.city}, {h.state} &middot;{' '}
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" /> {h.starRating}
                      </p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        Partner: {h.owner?.fullName ?? 'Admin'}
                      </p>
                    </td>
                    <td className="px-4 py-4">
                      <div className="space-y-1">
                        <p className="flex items-center gap-1.5 text-xs font-semibold">
                          <BedDouble className="h-3.5 w-3.5 text-primary" />
                          <span>{h.rooms.length} room type(s)</span>
                        </p>
                        {h.rooms.slice(0, 2).map((r) => (
                          <p key={r.id} className="text-xs text-muted-foreground">
                            {r.name} · ₹{Number(r.basePrice).toLocaleString('en-IN')} ({r.totalUnits} units)
                          </p>
                        ))}
                        <button
                          type="button"
                          onClick={() => setRoomModalHotel(h)}
                          className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                        >
                          <Plus className="h-3 w-3" /> Add Room
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-xs text-muted-foreground">
                      <p className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        <span>Created: {new Date(h.createdAt).toLocaleString()}</span>
                      </p>
                      <p className="mt-1">Updated: {new Date(h.updatedAt).toLocaleString()}</p>
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                          h.status === 'ACTIVE'
                            ? 'bg-emerald-100 text-emerald-700'
                            : h.status === 'PENDING_APPROVAL'
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {h.status}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex flex-wrap gap-2">
                        {h.status !== 'ACTIVE' ? (
                          <button
                            type="button"
                            onClick={() => void updateStatus(h.id, 'ACTIVE')}
                            className="rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:opacity-90"
                          >
                            Approve
                          </button>
                        ) : null}
                        {h.status !== 'SUSPENDED' ? (
                          <button
                            type="button"
                            onClick={() => void updateStatus(h.id, 'SUSPENDED')}
                            className="rounded-lg border px-3 py-1.5 text-xs font-medium hover:bg-muted"
                          >
                            Suspend
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>

      {/* Add Hotel Modal */}
      {showHotelModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border bg-background p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b pb-3">
              <h2 className="text-lg font-bold">Add New Hotel</h2>
              <button type="button" onClick={() => setShowHotelModal(false)} className="rounded-lg p-1 hover:bg-muted">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreateHotel} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase">Hotel Name</label>
                <input
                  required
                  value={hotelName}
                  onChange={(e) => setHotelName(e.target.value)}
                  placeholder="e.g. Royal Orchid Palace"
                  className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase">City</label>
                  <input
                    required
                    value={hotelCity}
                    onChange={(e) => setHotelCity(e.target.value)}
                    placeholder="Jaipur"
                    className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase">State</label>
                  <input
                    required
                    value={hotelState}
                    onChange={(e) => setHotelState(e.target.value)}
                    placeholder="Rajasthan"
                    className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase">Stars</label>
                  <select
                    value={hotelStars}
                    onChange={(e) => setHotelStars(Number(e.target.value))}
                    className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
                  >
                    {[3, 4, 5].map((s) => (
                      <option key={s} value={s}>{s} Star</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase">Address</label>
                <input
                  required
                  value={hotelAddress}
                  onChange={(e) => setHotelAddress(e.target.value)}
                  placeholder="MI Road, Jaipur"
                  className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase">Description</label>
                <textarea
                  required
                  rows={3}
                  value={hotelDesc}
                  onChange={(e) => setHotelDesc(e.target.value)}
                  placeholder="Luxury heritage stay..."
                  className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowHotelModal(false)}
                  className="rounded-xl border px-4 py-2 text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Create Hotel'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {/* Add Room Modal */}
      {roomModalHotel ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border bg-background p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b pb-3">
              <div>
                <h2 className="text-lg font-bold">Add Room</h2>
                <p className="text-xs text-muted-foreground">{roomModalHotel.name}</p>
              </div>
              <button type="button" onClick={() => setRoomModalHotel(null)} className="rounded-lg p-1 hover:bg-muted">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreateRoom} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase">Room Name</label>
                <input
                  required
                  value={roomName}
                  onChange={(e) => setRoomName(e.target.value)}
                  placeholder="Executive Suite"
                  className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase">Bed Type</label>
                  <input
                    required
                    value={bedType}
                    onChange={(e) => setBedType(e.target.value)}
                    className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase">Max Guests</label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={maxGuests}
                    onChange={(e) => setMaxGuests(Number(e.target.value))}
                    className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
                  />
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase">Base Price (₹)</label>
                  <input
                    type="number"
                    min={500}
                    value={basePrice}
                    onChange={(e) => setBasePrice(Number(e.target.value))}
                    className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase">Total Units</label>
                  <input
                    type="number"
                    min={1}
                    value={totalUnits}
                    onChange={(e) => setTotalUnits(Number(e.target.value))}
                    className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRoomModalHotel(null)}
                  className="rounded-xl border px-4 py-2 text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50"
                >
                  {saving ? 'Adding...' : 'Add Room'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </AdminShell>
  );
}
