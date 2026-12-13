'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Clock, Download, FileText, RefreshCw, Search, ShieldCheck, User } from 'lucide-react';
import { fetchWithAuth } from '@/lib/auth-client';
import { AdminShell } from '@/components/admin/admin-shell';
import { LoadingState } from '@/components/shared/loading-state';
import { ErrorState } from '@/components/shared/error-state';
import { EmptyState } from '@/components/shared/empty-state';

interface AuditLogRow {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  createdAt: string;
  user: { fullName: string; email: string } | null;
}

export default function AdminAuditLogsPage() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';
  const [search, setSearch] = useState('');
  const [entityFilter, setEntityFilter] = useState('ALL');

  const { data, isLoading, isError, refetch, isFetching } = useQuery<{ items: AuditLogRow[] }>({
    queryKey: ['admin-audit-logs'],
    queryFn: async () => {
      const res = await fetchWithAuth(`${apiUrl}/admin/audit-logs`);
      if (!res.ok) throw new Error('Failed to load audit logs');
      return res.json();
    },
    retry: false,
  });

  const logs = useMemo(() => {
    const list = data?.items ?? [];
    return list.filter((log) => {
      const matchesSearch =
        !search.trim() ||
        log.action.toLowerCase().includes(search.toLowerCase()) ||
        log.entityId.toLowerCase().includes(search.toLowerCase()) ||
        (log.user?.email ?? '').toLowerCase().includes(search.toLowerCase());
      const matchesEntity = entityFilter === 'ALL' || log.entityType === entityFilter;
      return matchesSearch && matchesEntity;
    });
  }, [data, search, entityFilter]);

  const stats = useMemo(() => {
    const list = data?.items ?? [];
    const todayPrefix = new Date().toISOString().slice(0, 10);
    return {
      total: list.length,
      today: list.filter((l) => l.createdAt.startsWith(todayPrefix)).length,
      users: list.filter((l) => l.entityType === 'User').length,
      bookings: list.filter((l) => l.entityType === 'Booking').length,
    };
  }, [data]);

  const exportCsv = () => {
    const header = ['Action', 'Entity Type', 'Entity ID', 'Performed By', 'Email', 'Timestamp'];
    const rows = logs.map((l) =>
      [
        l.action,
        l.entityType,
        l.entityId,
        `"${(l.user?.fullName ?? 'System').replace(/"/g, '""')}"`,
        l.user?.email ?? '',
        new Date(l.createdAt).toISOString(),
      ].join(','),
    );
    const blob = new Blob([[header.join(','), ...rows].join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'audit-logs.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AdminShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-5">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Audit Logs</h1>
            <p className="text-sm text-muted-foreground">
              Track administrative actions, approvals, bookings, payments, and user changes with timestamps.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={exportCsv}
              disabled={logs.length === 0}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-bold text-primary-foreground hover:opacity-90 disabled:opacity-50"
            >
              <Download className="h-4 w-4" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={() => void refetch()}
              className="inline-flex items-center gap-2 rounded-xl border bg-background px-3.5 py-2 text-sm font-medium hover:bg-muted"
            >
              <RefreshCw className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-2xl border bg-[#111610] p-4">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Total Logs</span>
              <FileText className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-2 text-2xl font-extrabold">{stats.total}</p>
          </div>
          <div className="rounded-2xl border bg-[#111610] p-4">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Today&apos;s Events</span>
              <Clock className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-primary">{stats.today}</p>
          </div>
          <div className="rounded-2xl border bg-[#111610] p-4">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>User / Auth Events</span>
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-emerald-400">{stats.users}</p>
          </div>
          <div className="rounded-2xl border bg-[#111610] p-4">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Booking Events</span>
              <User className="h-4 w-4 text-blue-400" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-blue-400">{stats.bookings}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="relative flex w-full max-w-sm items-center">
            <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-muted-foreground" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search action, entity ID, or admin email..."
              className="h-10 w-full rounded-xl border bg-background pl-10 pr-4 text-sm outline-none focus:border-primary"
            />
          </label>

          <div className="flex flex-wrap gap-2">
            {['ALL', 'Hotel', 'Room', 'Booking', 'User', 'Payment', 'Refund'].map((ent) => (
              <button
                key={ent}
                type="button"
                onClick={() => setEntityFilter(ent)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                  entityFilter === ent
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'bg-background text-muted-foreground hover:bg-muted'
                }`}
              >
                {ent}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? <LoadingState label="Loading audit logs..." /> : null}
        {isError ? (
          <div className="space-y-4">
            <ErrorState
              title="Unable to load audit logs"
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

        {!isLoading && !isError && logs.length === 0 ? (
          <EmptyState
            title="No audit logs found"
            description="Administrative actions (creating hotels, bookings, users, or payments) will appear here."
          />
        ) : null}

        {!isLoading && !isError && logs.length > 0 ? (
          <div className="overflow-x-auto rounded-2xl border bg-background shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/30 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3.5 font-semibold">Action</th>
                  <th className="px-4 py-3.5 font-semibold">Entity</th>
                  <th className="px-4 py-3.5 font-semibold">Performed By</th>
                  <th className="px-4 py-3.5 font-semibold">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-muted/20">
                    <td className="px-4 py-3.5">
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-primary">
                        <FileText className="h-3.5 w-3.5" /> {log.action}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <span className="rounded-md border px-2 py-0.5 font-semibold">{log.entityType}</span>
                      <span className="ml-2 font-mono text-muted-foreground">{log.entityId}</span>
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <p className="flex items-center gap-1 font-medium">
                        <User className="h-3 w-3 text-muted-foreground" />
                        <span>{log.user?.fullName ?? 'System'}</span>
                      </p>
                      {log.user?.email ? (
                        <p className="text-muted-foreground">{log.user.email}</p>
                      ) : null}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {new Date(log.createdAt).toLocaleString()}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>
    </AdminShell>
  );
}
