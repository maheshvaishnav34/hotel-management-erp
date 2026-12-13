'use client';

import { useMemo, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Clock, Plus, Search, UtensilsCrossed, X } from 'lucide-react';
import { fetchWithAuth } from '@/lib/auth-client';
import { AdminShell } from '@/components/admin/admin-shell';
import { LoadingState } from '@/components/shared/loading-state';
import { ErrorState } from '@/components/shared/error-state';
import { EmptyState } from '@/components/shared/empty-state';

interface RestaurantOrder {
  id: string;
  target: string;
  items: string;
  totalAmount: number;
  status: 'NEW' | 'PREPARING' | 'READY' | 'SERVED' | 'CANCELLED';
  createdAt: string;
}

export default function AdminRestaurantPage() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [showModal, setShowModal] = useState(false);
  const [localOrders, setLocalOrders] = useState<RestaurantOrder[]>([
    {
      id: 'KOT-201',
      target: 'Table 4',
      items: 'Butter Chicken, Garlic Naan, Masala Chai',
      totalAmount: 1250,
      status: 'PREPARING',
      createdAt: new Date().toISOString(),
    },
  ]);

  const [target, setTarget] = useState('Table 1');
  const [items, setItems] = useState('');
  const [totalAmount, setTotalAmount] = useState(850);

  const { data, isLoading, isError, refetch } = useQuery<RestaurantOrder[]>({
    queryKey: ['admin-restaurant'],
    queryFn: async () => {
      const res = await fetchWithAuth(`${apiUrl}/erp/restaurant`);
      if (!res.ok) throw new Error('Failed to load restaurant orders');
      return res.json();
    },
    retry: false,
  });

  const orders = useMemo(() => {
    const merged = [...localOrders, ...(Array.isArray(data) ? data : [])];
    return merged.filter((o) => {
      const matchesSearch =
        !search.trim() ||
        o.target.toLowerCase().includes(search.toLowerCase()) ||
        o.items.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === 'ALL' || o.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [data, localOrders, search, statusFilter]);

  function handleCreateOrder(e: FormEvent) {
    e.preventDefault();
    setLocalOrders((prev) => [
      {
        id: `KOT-${Math.floor(100 + Math.random() * 900)}`,
        target,
        items,
        totalAmount,
        status: 'NEW',
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]);
    setShowModal(false);
    setItems('');
  }

  function updateOrderStatus(id: string, status: RestaurantOrder['status']) {
    setLocalOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
  }

  return (
    <AdminShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-5">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Restaurant &amp; Room Service</h1>
            <p className="text-sm text-muted-foreground">
              Manage table orders, kitchen order tickets (KOT), and guest room service.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            <Plus className="h-4 w-4" />
            <span>New Order</span>
          </button>
        </div>

        {/* KPI Summary Cards */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-2xl border bg-[#111610] p-4">
            <p className="text-xs text-muted-foreground">Total Orders</p>
            <p className="mt-1.5 text-2xl font-extrabold">{orders.length}</p>
          </div>
          <div className="rounded-2xl border bg-[#111610] p-4">
            <p className="text-xs text-muted-foreground">Preparing</p>
            <p className="mt-1.5 text-2xl font-extrabold text-amber-400">
              {orders.filter((o) => o.status === 'PREPARING' || o.status === 'NEW').length}
            </p>
          </div>
          <div className="rounded-2xl border bg-[#111610] p-4">
            <p className="text-xs text-muted-foreground">Ready / Served</p>
            <p className="mt-1.5 text-2xl font-extrabold text-emerald-400">
              {orders.filter((o) => o.status === 'READY' || o.status === 'SERVED').length}
            </p>
          </div>
          <div className="rounded-2xl border bg-[#111610] p-4">
            <p className="text-xs text-muted-foreground">POS Total</p>
            <p className="mt-1.5 text-2xl font-extrabold text-primary">
              ₹{orders.reduce((s, o) => s + Number(o.totalAmount || 0), 0).toLocaleString('en-IN')}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="relative flex w-full max-w-sm items-center">
            <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-muted-foreground" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search table, room, or dish..."
              className="h-10 w-full rounded-xl border bg-background pl-10 pr-4 text-sm outline-none focus:border-primary"
            />
          </label>

          <div className="flex flex-wrap gap-2">
            {['ALL', 'NEW', 'PREPARING', 'READY', 'SERVED'].map((st) => (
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
                {st}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? <LoadingState label="Loading restaurant orders..." /> : null}
        {isError ? (
          <div className="space-y-4">
            <ErrorState
              title="Unable to load restaurant orders"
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

        {!isLoading && !isError && orders.length === 0 ? (
          <EmptyState title="No restaurant orders found" description="Click '+ New Order' to create a KOT." />
        ) : null}

        {!isLoading && !isError && orders.length > 0 ? (
          <div className="overflow-x-auto rounded-2xl border bg-background shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/30 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3.5 font-semibold">KOT &amp; Table / Room</th>
                  <th className="px-4 py-3.5 font-semibold">Items</th>
                  <th className="px-4 py-3.5 font-semibold">Amount</th>
                  <th className="px-4 py-3.5 font-semibold">Ordered At</th>
                  <th className="px-4 py-3.5 font-semibold">Status</th>
                  <th className="px-4 py-3.5 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {orders.map((o) => (
                  <tr key={o.id} className="hover:bg-muted/20">
                    <td className="px-4 py-4">
                      <p className="flex items-center gap-1.5 font-mono text-xs font-bold text-primary">
                        <UtensilsCrossed className="h-3.5 w-3.5" /> {o.id}
                      </p>
                      <p className="font-semibold">{o.target}</p>
                    </td>
                    <td className="px-4 py-4 text-xs text-muted-foreground">{o.items}</td>
                    <td className="px-4 py-4 font-bold">₹{o.totalAmount.toLocaleString('en-IN')}</td>
                    <td className="px-4 py-4 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {new Date(o.createdAt).toLocaleString()}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-xs font-semibold">{o.status}</td>
                    <td className="px-4 py-4">
                      <div className="flex flex-wrap gap-1.5">
                        {o.status === 'NEW' ? (
                          <button
                            type="button"
                            onClick={() => updateOrderStatus(o.id, 'PREPARING')}
                            className="rounded-lg bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground"
                          >
                            Prepare
                          </button>
                        ) : null}
                        {o.status === 'PREPARING' ? (
                          <button
                            type="button"
                            onClick={() => updateOrderStatus(o.id, 'READY')}
                            className="rounded-lg bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground"
                          >
                            Ready
                          </button>
                        ) : null}
                        {o.status === 'READY' ? (
                          <button
                            type="button"
                            onClick={() => updateOrderStatus(o.id, 'SERVED')}
                            className="rounded-lg border px-2.5 py-1 text-xs font-medium hover:bg-muted"
                          >
                            Serve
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

      {showModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border bg-background p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b pb-3">
              <h2 className="text-lg font-bold">New Restaurant / Room Order</h2>
              <button type="button" onClick={() => setShowModal(false)} className="rounded-lg p-1 hover:bg-muted">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreateOrder} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase">Table or Room</label>
                <input
                  required
                  value={target}
                  onChange={(e) => setTarget(e.target.value)}
                  placeholder="Table 4 or Room 101"
                  className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase">Items</label>
                <textarea
                  required
                  rows={2}
                  value={items}
                  onChange={(e) => setItems(e.target.value)}
                  placeholder="Paneer Tikka, Dal Makhani, 2x Naan"
                  className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase">Total Amount (₹)</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={totalAmount}
                  onChange={(e) => setTotalAmount(Number(e.target.value))}
                  className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="rounded-xl border px-4 py-2 text-sm font-medium">
                  Cancel
                </button>
                <button type="submit" className="rounded-xl bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground">
                  Create Order
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </AdminShell>
  );
}
