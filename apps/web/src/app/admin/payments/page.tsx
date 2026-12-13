'use client';

import { useMemo, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Clock, CreditCard, Plus, RotateCcw, Search, X } from 'lucide-react';
import { fetchWithAuth } from '@/lib/auth-client';
import { AdminShell } from '@/components/admin/admin-shell';
import { LoadingState } from '@/components/shared/loading-state';
import { ErrorState } from '@/components/shared/error-state';
import { EmptyState } from '@/components/shared/empty-state';

interface RefundRow {
  id: string;
  amount: string;
  reason: string | null;
  status: string;
  createdAt: string;
}

interface PaymentRow {
  id: string;
  provider: string;
  providerOrderId: string | null;
  providerPaymentId: string | null;
  amount: string;
  currency: string;
  status: 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
  createdAt: string;
  updatedAt: string;
  booking?: {
    bookingRef: string;
    hotel?: { name: string };
    user?: { fullName: string; email: string };
  };
  refunds: RefundRow[];
}

interface BookingOption {
  id: string;
  bookingRef: string;
  totalAmount: string;
}

export default function AdminPaymentsPage() {
  const queryClient = useQueryClient();
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [showRecordModal, setShowRecordModal] = useState(false);
  const [refundTarget, setRefundTarget] = useState<PaymentRow | null>(null);
  const [saving, setSaving] = useState(false);

  const [bookingId, setBookingId] = useState('');
  const [provider, setProvider] = useState('RAZORPAY');
  const [amount, setAmount] = useState(5000);
  const [reference, setReference] = useState('');

  const [refundAmount, setRefundAmount] = useState('');
  const [refundReason, setRefundReason] = useState('');

  const { data, isLoading, isError, refetch } = useQuery<{ items: PaymentRow[] }>({
    queryKey: ['admin-payments'],
    queryFn: async () => {
      const res = await fetchWithAuth(`${apiUrl}/admin/payments`);
      if (!res.ok) throw new Error('Failed to load payments');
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

  const payments = useMemo(() => {
    const list = data?.items ?? [];
    return list.filter((p) => {
      const matchesSearch =
        !search.trim() ||
        (p.booking?.bookingRef ?? '').toLowerCase().includes(search.toLowerCase()) ||
        (p.providerPaymentId ?? '').toLowerCase().includes(search.toLowerCase()) ||
        (p.booking?.user?.fullName ?? '').toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === 'ALL' || p.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [data, search, statusFilter]);

  async function handleRecordPayment(e: FormEvent) {
    e.preventDefault();
    const targetBookingId = bookingId || bookingOptions[0]?.id;
    if (!targetBookingId) return;

    setSaving(true);
    try {
      const res = await fetchWithAuth(`${apiUrl}/admin/payments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId: targetBookingId,
          provider,
          amount,
          providerPaymentId: reference || undefined,
        }),
      });
      if (res.ok) {
        setShowRecordModal(false);
        setReference('');
        await queryClient.invalidateQueries({ queryKey: ['admin-payments'] });
        await queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleIssueRefund(e: FormEvent) {
    e.preventDefault();
    if (!refundTarget) return;
    setSaving(true);
    try {
      const res = await fetchWithAuth(`${apiUrl}/admin/payments/${refundTarget.id}/refund`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: refundAmount ? Number(refundAmount) : undefined,
          reason: refundReason || undefined,
        }),
      });
      if (res.ok) {
        setRefundTarget(null);
        setRefundAmount('');
        setRefundReason('');
        await queryClient.invalidateQueries({ queryKey: ['admin-payments'] });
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
            <h1 className="text-2xl font-bold tracking-tight">Payments &amp; Refunds</h1>
            <p className="text-sm text-muted-foreground">
              Record transactions, review Razorpay/UPI/Cash payments, and issue refunds.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowRecordModal(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            <Plus className="h-4 w-4" />
            <span>Record Payment</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="relative flex w-full max-w-sm items-center">
            <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-muted-foreground" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search booking ref, payment ID, guest..."
              className="h-10 w-full rounded-xl border bg-background pl-10 pr-4 text-sm outline-none focus:border-primary"
            />
          </label>

          <div className="flex flex-wrap gap-2">
            {['ALL', 'PAID', 'PENDING', 'FAILED', 'REFUNDED'].map((st) => (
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

        {isLoading ? <LoadingState label="Loading payments & refunds..." /> : null}
        {isError ? (
          <div className="space-y-4">
            <ErrorState
              title="Unable to load payments"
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

        {!isLoading && !isError && payments.length === 0 ? (
          <EmptyState
            title="No payments & refunds found"
            description="Record a payment or complete a booking checkout to see transactions."
          />
        ) : null}

        {!isLoading && !isError && payments.length > 0 ? (
          <div className="overflow-x-auto rounded-2xl border bg-background shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/30 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3.5 font-semibold">Transaction</th>
                  <th className="px-4 py-3.5 font-semibold">Booking &amp; Guest</th>
                  <th className="px-4 py-3.5 font-semibold">Amount &amp; Refunds</th>
                  <th className="px-4 py-3.5 font-semibold">Timestamp</th>
                  <th className="px-4 py-3.5 font-semibold">Status</th>
                  <th className="px-4 py-3.5 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {payments.map((p) => {
                  const refundedTotal = p.refunds.reduce((sum, r) => sum + Number(r.amount), 0);
                  return (
                    <tr key={p.id} className="hover:bg-muted/20">
                      <td className="px-4 py-4">
                        <p className="flex items-center gap-1.5 font-semibold">
                          <CreditCard className="h-3.5 w-3.5 text-primary" />
                          <span>{p.provider}</span>
                        </p>
                        <p className="mt-0.5 font-mono text-xs text-muted-foreground">
                          {p.providerPaymentId ?? p.providerOrderId ?? p.id}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-mono font-bold text-primary">
                          {p.booking?.bookingRef ?? '-'}
                        </p>
                        <p className="text-xs font-medium">{p.booking?.hotel?.name ?? '-'}</p>
                        <p className="text-[11px] text-muted-foreground">
                          {p.booking?.user?.fullName ?? '-'}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-bold">₹{Number(p.amount).toLocaleString('en-IN')}</p>
                        {refundedTotal > 0 ? (
                          <p className="text-xs text-amber-600">
                            Refunded: ₹{refundedTotal.toLocaleString('en-IN')}
                          </p>
                        ) : null}
                      </td>
                      <td className="px-4 py-4 text-xs text-muted-foreground">
                        <p className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          <span>{new Date(p.createdAt).toLocaleString()}</span>
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                            p.status === 'PAID'
                              ? 'bg-emerald-100 text-emerald-700'
                              : p.status === 'REFUNDED'
                                ? 'bg-amber-100 text-amber-700'
                                : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {p.status}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        {p.status === 'PAID' ? (
                          <button
                            type="button"
                            onClick={() => {
                              setRefundTarget(p);
                              setRefundAmount(String(Number(p.amount) - refundedTotal));
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium hover:bg-muted"
                          >
                            <RotateCcw className="h-3 w-3" /> Refund
                          </button>
                        ) : (
                          <span className="text-xs text-muted-foreground">-</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>

      {/* Record Payment Modal */}
      {showRecordModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border bg-background p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b pb-3">
              <h2 className="text-lg font-bold">Record Payment</h2>
              <button type="button" onClick={() => setShowRecordModal(false)} className="rounded-lg p-1 hover:bg-muted">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleRecordPayment} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase">Booking</label>
                <select
                  value={bookingId || bookingOptions[0]?.id || ''}
                  onChange={(e) => {
                    setBookingId(e.target.value);
                    const found = bookingOptions.find((b) => b.id === e.target.value);
                    if (found) setAmount(Number(found.totalAmount));
                  }}
                  className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
                >
                  {bookingOptions.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.bookingRef} (₹{Number(b.totalAmount).toLocaleString('en-IN')})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase">Method</label>
                  <select
                    value={provider}
                    onChange={(e) => setProvider(e.target.value)}
                    className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
                  >
                    <option value="RAZORPAY">RAZORPAY</option>
                    <option value="UPI">UPI</option>
                    <option value="CARD">CARD</option>
                    <option value="CASH">CASH</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase">Amount (₹)</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase">Transaction Reference</label>
                <input
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  placeholder="Optional payment / UTR ID"
                  className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowRecordModal(false)} className="rounded-xl border px-4 py-2 text-sm font-medium">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || bookingOptions.length === 0}
                  className="rounded-xl bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Payment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {/* Refund Modal */}
      {refundTarget ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border bg-background p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b pb-3">
              <h2 className="text-lg font-bold">Issue Refund</h2>
              <button type="button" onClick={() => setRefundTarget(null)} className="rounded-lg p-1 hover:bg-muted">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleIssueRefund} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase">Refund Amount (₹)</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={refundAmount}
                  onChange={(e) => setRefundAmount(e.target.value)}
                  className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase">Reason</label>
                <input
                  value={refundReason}
                  onChange={(e) => setRefundReason(e.target.value)}
                  placeholder="Guest cancellation / policy refund"
                  className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setRefundTarget(null)} className="rounded-xl border px-4 py-2 text-sm font-medium">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50"
                >
                  {saving ? 'Processing...' : 'Process Refund'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </AdminShell>
  );
}
