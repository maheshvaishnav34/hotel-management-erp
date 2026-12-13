'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import {
  BedDouble,
  Building2,
  CalendarCheck,
  CreditCard,
  Download,
  Percent,
  Receipt,
  RefreshCw,
  Tag,
  Users,
} from 'lucide-react';
import { fetchWithAuth } from '@/lib/auth-client';
import { AdminShell } from '@/components/admin/admin-shell';
import { LoadingState } from '@/components/shared/loading-state';
import { ErrorState } from '@/components/shared/error-state';
import { EmptyState } from '@/components/shared/empty-state';

interface OverviewResponse {
  totalBookings: number;
  totalRevenue: number;
  gstCollected: number;
  occupancyRate: number;
  totalCustomers: number;
  totalPartners: number;
  totalHotels: number;
  activeHotels: number;
  pendingHotels: number;
  totalRooms: number;
  activeCouponsCount: number;
  recentBookings: Array<{
    id: string;
    bookingRef: string;
    totalAmount: string;
    status: string;
    hotel: { name: string; city: string };
    user: { fullName: string; email: string };
  }>;
  recentHotels: Array<{
    id: string;
    name: string;
    city: string;
    status: string;
    starRating: number;
  }>;
  recentAuditLogs: Array<{
    id: string;
    action: string;
    entityType: string;
    createdAt: string;
    user: { fullName: string; email: string } | null;
  }>;
}

const QUICK_MODULES = [
  { href: '/admin/hotels', label: 'Hotels & Approvals' },
  { href: '/admin/bookings', label: 'Manage Bookings' },
  { href: '/admin/front-desk', label: 'Front Desk' },
  { href: '/admin/housekeeping', label: 'Housekeeping' },
  { href: '/admin/restaurant', label: 'Restaurant & POS' },
  { href: '/admin/inventory', label: 'Inventory' },
  { href: '/admin/staff', label: 'Staff & HR' },
  { href: '/admin/coupons', label: 'Coupons & Offers' },
];

export default function AdminOverviewPage() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

  const { data, isLoading, isError, refetch, isFetching } = useQuery<OverviewResponse>({
    queryKey: ['admin-overview'],
    queryFn: async () => {
      const res = await fetchWithAuth(`${apiUrl}/admin/overview`);
      if (!res.ok) throw new Error('Failed to load admin overview');
      return res.json();
    },
    retry: false,
  });

  return (
    <AdminShell>
      <div className="space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-5">
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Admin &amp; ERP Command Center
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Real-time platform metrics, hotel operations, revenue, and audit activity.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => void refetch()}
              className="inline-flex items-center gap-2 rounded-xl border bg-background px-3.5 py-2 text-sm font-medium hover:bg-muted"
            >
              <RefreshCw className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            <a
              href={`${apiUrl}/admin/reports/export`}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
            >
              <Download className="h-4 w-4" />
              <span>Export CSV</span>
            </a>
          </div>
        </div>

        {isLoading ? <LoadingState label="Loading admin & ERP metrics..." /> : null}
        {isError ? (
          <div className="space-y-4">
            <ErrorState
              title="Unable to load admin metrics"
              description="Ensure you are signed in as SUPER_ADMIN and the API server is running."
              onRetry={() => void refetch()}
            />
            <div className="flex justify-center">
              <Link
                href="/login"
                className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90"
              >
                Sign in as Super Admin &rarr;
              </Link>
            </div>
          </div>
        ) : null}

        {data ? (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  label: 'Total Revenue',
                  value: `₹${data.totalRevenue.toLocaleString('en-IN')}`,
                  sub: `GST: ₹${data.gstCollected.toLocaleString('en-IN')}`,
                  icon: CreditCard,
                },
                {
                  label: 'Total Bookings',
                  value: data.totalBookings,
                  sub: `${data.occupancyRate}% Occupancy`,
                  icon: CalendarCheck,
                },
                {
                  label: 'Hotels & Rooms',
                  value: `${data.totalHotels} / ${data.totalRooms}`,
                  sub: `${data.activeHotels} active · ${data.pendingHotels} pending`,
                  icon: Building2,
                },
                {
                  label: 'Customers & Partners',
                  value: `${data.totalCustomers} / ${data.totalPartners}`,
                  sub: `${data.activeCouponsCount} active coupons`,
                  icon: Users,
                },
                {
                  label: 'Occupancy Rate',
                  value: `${data.occupancyRate}%`,
                  sub: 'Confirmed & checked-in rooms',
                  icon: Percent,
                },
                {
                  label: 'Total Rooms',
                  value: data.totalRooms,
                  sub: 'Across all active hotels',
                  icon: BedDouble,
                },
                {
                  label: 'GST Collected',
                  value: `₹${data.gstCollected.toLocaleString('en-IN')}`,
                  sub: 'Tax summary',
                  icon: Receipt,
                },
                {
                  label: 'Active Coupons',
                  value: data.activeCouponsCount,
                  sub: 'Promotional campaigns',
                  icon: Tag,
                },
              ].map((stat) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={stat.label}
                    className="rounded-2xl border bg-background p-5 shadow-sm transition hover:shadow-md"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        {stat.label}
                      </p>
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Icon className="h-4 w-4" />
                      </span>
                    </div>
                    <p className="mt-2.5 text-2xl font-bold">{stat.value}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{stat.sub}</p>
                  </div>
                );
              })}
            </div>

            <div className="rounded-2xl border bg-background p-5 shadow-sm">
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                Quick Operations
              </h2>
              <div className="grid gap-2.5 sm:grid-cols-2 md:grid-cols-4">
                {QUICK_MODULES.map((m) => (
                  <Link
                    key={m.href}
                    href={m.href}
                    className="rounded-xl border bg-muted/30 px-4 py-2.5 text-sm font-medium transition hover:border-primary hover:bg-muted"
                  >
                    {m.label} &rarr;
                  </Link>
                ))}
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border bg-background p-6 shadow-sm">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-lg font-semibold">Recent Bookings</h2>
                  <Link href="/admin/bookings" className="text-xs font-semibold text-primary hover:underline">
                    View all
                  </Link>
                </div>
                {data.recentBookings.length === 0 ? (
                  <EmptyState title="No bookings yet" description="Bookings will appear here." />
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b text-xs uppercase text-muted-foreground">
                        <tr>
                          <th className="py-2.5 pr-3">Ref</th>
                          <th className="py-2.5 pr-3">Hotel</th>
                          <th className="py-2.5 pr-3">Amount</th>
                          <th className="py-2.5">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {data.recentBookings.map((b) => (
                          <tr key={b.id}>
                            <td className="py-2.5 pr-3 font-mono font-semibold">{b.bookingRef}</td>
                            <td className="py-2.5 pr-3">{b.hotel.name}</td>
                            <td className="py-2.5 pr-3">₹{Number(b.totalAmount).toLocaleString('en-IN')}</td>
                            <td className="py-2.5">{b.status}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="space-y-6">
                <div className="rounded-2xl border bg-background p-6 shadow-sm">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-lg font-semibold">Properties</h2>
                    <Link href="/admin/hotels" className="text-xs font-semibold text-primary hover:underline">
                      Manage
                    </Link>
                  </div>
                  {data.recentHotels.length === 0 ? (
                    <EmptyState title="No hotels yet" description="Onboarded hotels appear here." />
                  ) : (
                    <ul className="divide-y text-sm">
                      {data.recentHotels.map((h) => (
                        <li key={h.id} className="flex items-center justify-between py-2.5">
                          <div>
                            <p className="font-semibold">{h.name}</p>
                            <p className="text-xs text-muted-foreground">{h.city} &middot; {h.starRating}★</p>
                          </div>
                          <span className="rounded-full border px-2.5 py-0.5 text-xs font-medium">
                            {h.status}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="rounded-2xl border bg-background p-6 shadow-sm">
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className="text-lg font-semibold">Recent Audit Activity</h2>
                    <Link href="/admin/audit-logs" className="text-xs font-semibold text-primary hover:underline">
                      All logs
                    </Link>
                  </div>
                  {data.recentAuditLogs.length === 0 ? (
                    <p className="text-xs text-muted-foreground">No audit events recorded yet.</p>
                  ) : (
                    <ul className="divide-y text-xs">
                      {data.recentAuditLogs.map((log) => (
                        <li key={log.id} className="flex items-center justify-between py-2">
                          <span className="font-mono font-semibold">{log.action}</span>
                          <span className="text-muted-foreground">
                            {log.user?.email ?? 'System'}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          </>
        ) : null}
      </div>
    </AdminShell>
  );
}
