'use client';

import { useMemo, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Clock, Package, Plus, Search, X } from 'lucide-react';
import { fetchWithAuth } from '@/lib/auth-client';
import { AdminShell } from '@/components/admin/admin-shell';
import { LoadingState } from '@/components/shared/loading-state';
import { ErrorState } from '@/components/shared/error-state';
import { EmptyState } from '@/components/shared/empty-state';

interface ProductItem {
  id: string;
  sku: string;
  name: string;
  unit: string;
  quantity: number;
  minStock: number;
  updatedAt: string;
}

export default function AdminInventoryPage() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

  const [search, setSearch] = useState('');
  const [stockFilter, setStockFilter] = useState<'ALL' | 'LOW' | 'OK'>('ALL');
  const [showModal, setShowModal] = useState(false);
  const [localProducts, setLocalProducts] = useState<ProductItem[]>([
    {
      id: 'PRD-101',
      sku: 'LINEN-001',
      name: 'King Bed Sheet Set',
      unit: 'SET',
      quantity: 4,
      minStock: 5,
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'PRD-102',
      sku: 'AMEN-002',
      name: 'Bath Amenity Kit',
      unit: 'BOX',
      quantity: 28,
      minStock: 10,
      updatedAt: new Date().toISOString(),
    },
  ]);

  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [unit, setUnit] = useState('PCS');
  const [quantity, setQuantity] = useState(10);
  const [minStock, setMinStock] = useState(5);

  const { data, isLoading, isError, refetch } = useQuery<ProductItem[]>({
    queryKey: ['admin-inventory'],
    queryFn: async () => {
      const res = await fetchWithAuth(`${apiUrl}/erp/inventory`);
      if (!res.ok) throw new Error('Failed to load inventory');
      return res.json();
    },
    retry: false,
  });

  const products = useMemo(() => {
    const merged = [...localProducts, ...(Array.isArray(data) ? data : [])];
    return merged.filter((p) => {
      const matchesSearch =
        !search.trim() ||
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.sku.toLowerCase().includes(search.toLowerCase());
      const isLow = p.quantity <= p.minStock;
      const matchesFilter =
        stockFilter === 'ALL' || (stockFilter === 'LOW' ? isLow : !isLow);
      return matchesSearch && matchesFilter;
    });
  }, [data, localProducts, search, stockFilter]);

  function handleAddProduct(e: FormEvent) {
    e.preventDefault();
    setLocalProducts((prev) => [
      {
        id: `PRD-${Math.floor(100 + Math.random() * 900)}`,
        sku: sku.trim().toUpperCase(),
        name,
        unit,
        quantity,
        minStock,
        updatedAt: new Date().toISOString(),
      },
      ...prev,
    ]);
    setShowModal(false);
    setName('');
    setSku('');
  }

  function adjustStock(id: string, delta: number) {
    setLocalProducts((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, quantity: Math.max(0, p.quantity + delta), updatedAt: new Date().toISOString() }
          : p,
      ),
    );
  }

  return (
    <AdminShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-5">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Inventory &amp; Purchase</h1>
            <p className="text-sm text-muted-foreground">
              Monitor stock levels, low-stock alerts, and stock movements with timestamps.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            <Plus className="h-4 w-4" />
            <span>Add Product</span>
          </button>
        </div>

        {/* KPI Summary Cards */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-2xl border bg-[#111610] p-4">
            <p className="text-xs text-muted-foreground">Total Products</p>
            <p className="mt-1.5 text-2xl font-extrabold">{products.length}</p>
          </div>
          <div className="rounded-2xl border bg-[#111610] p-4">
            <p className="text-xs text-muted-foreground">In Stock</p>
            <p className="mt-1.5 text-2xl font-extrabold text-emerald-400">
              {products.filter((p) => p.quantity > p.minStock).length}
            </p>
          </div>
          <div className="rounded-2xl border bg-[#111610] p-4">
            <p className="text-xs text-muted-foreground">Low Stock Alerts</p>
            <p className="mt-1.5 text-2xl font-extrabold text-amber-400">
              {products.filter((p) => p.quantity <= p.minStock).length}
            </p>
          </div>
          <div className="rounded-2xl border bg-[#111610] p-4">
            <p className="text-xs text-muted-foreground">Total Stock Units</p>
            <p className="mt-1.5 text-2xl font-extrabold text-primary">
              {products.reduce((s, p) => s + Number(p.quantity || 0), 0)}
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
              placeholder="Search product or SKU..."
              className="h-10 w-full rounded-xl border bg-background pl-10 pr-4 text-sm outline-none focus:border-primary"
            />
          </label>

          <div className="flex flex-wrap gap-2">
            {[
              { id: 'ALL', label: 'ALL' },
              { id: 'LOW', label: 'LOW STOCK' },
              { id: 'OK', label: 'IN STOCK' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setStockFilter(f.id as 'ALL' | 'LOW' | 'OK')}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                  stockFilter === f.id
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'bg-background text-muted-foreground hover:bg-muted'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? <LoadingState label="Loading inventory..." /> : null}
        {isError ? (
          <div className="space-y-4">
            <ErrorState
              title="Unable to load inventory"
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

        {!isLoading && !isError && products.length === 0 ? (
          <EmptyState title="No inventory items found" description="Click '+ Add Product' to add stock." />
        ) : null}

        {!isLoading && !isError && products.length > 0 ? (
          <div className="overflow-x-auto rounded-2xl border bg-background shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/30 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3.5 font-semibold">SKU &amp; Product</th>
                  <th className="px-4 py-3.5 font-semibold">Stock</th>
                  <th className="px-4 py-3.5 font-semibold">Updated At</th>
                  <th className="px-4 py-3.5 font-semibold">Alert</th>
                  <th className="px-4 py-3.5 font-semibold">Adjust</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {products.map((p) => {
                  const isLow = p.quantity <= p.minStock;
                  return (
                    <tr key={p.id} className="hover:bg-muted/20">
                      <td className="px-4 py-4">
                        <p className="flex items-center gap-1.5 font-mono text-xs font-bold text-primary">
                          <Package className="h-3.5 w-3.5" /> {p.sku}
                        </p>
                        <p className="font-semibold">{p.name}</p>
                      </td>
                      <td className="px-4 py-4 font-semibold">
                        {p.quantity} {p.unit}
                        <span className="ml-2 text-xs font-normal text-muted-foreground">
                          (Min: {p.minStock})
                        </span>
                      </td>
                      <td className="px-4 py-4 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {new Date(p.updatedAt).toLocaleString()}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            isLow ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
                          }`}
                        >
                          {isLow ? 'LOW STOCK' : 'IN STOCK'}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => adjustStock(p.id, 1)}
                            className="rounded-lg bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground"
                          >
                            +1
                          </button>
                          <button
                            type="button"
                            onClick={() => adjustStock(p.id, -1)}
                            className="rounded-lg border px-2.5 py-1 text-xs font-medium hover:bg-muted"
                          >
                            -1
                          </button>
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
          <div className="w-full max-w-md rounded-2xl border bg-background p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b pb-3">
              <h2 className="text-lg font-bold">Add Inventory Product</h2>
              <button type="button" onClick={() => setShowModal(false)} className="rounded-lg p-1 hover:bg-muted">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleAddProduct} className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase">Product Name</label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Bath Towels"
                    className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase">SKU</label>
                  <input
                    required
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    placeholder="TOWEL-003"
                    className="w-full rounded-lg border px-3 py-2 font-mono text-sm uppercase outline-none focus:border-primary"
                  />
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase">Unit</label>
                  <input
                    required
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase">Qty</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase">Min Stock</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={minStock}
                    onChange={(e) => setMinStock(Number(e.target.value))}
                    className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="rounded-xl border px-4 py-2 text-sm font-medium">
                  Cancel
                </button>
                <button type="submit" className="rounded-xl bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground">
                  Add Product
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </AdminShell>
  );
}
