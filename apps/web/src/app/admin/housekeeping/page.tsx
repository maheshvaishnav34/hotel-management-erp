'use client';

import { useMemo, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Clock, Plus, Search, Sparkles, User, X } from 'lucide-react';
import { fetchWithAuth } from '@/lib/auth-client';
import { AdminShell } from '@/components/admin/admin-shell';
import { LoadingState } from '@/components/shared/loading-state';
import { ErrorState } from '@/components/shared/error-state';
import { EmptyState } from '@/components/shared/empty-state';

interface HousekeepingTask {
  id: string;
  roomName: string;
  assignedTo: string;
  priority: 'LOW' | 'NORMAL' | 'HIGH';
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'VERIFIED';
  createdAt: string;
}

export default function AdminHousekeepingPage() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [showModal, setShowModal] = useState(false);
  const [localTasks, setLocalTasks] = useState<HousekeepingTask[]>([
    {
      id: 'HK-101',
      roomName: 'Deluxe Ocean View',
      assignedTo: 'Ramesh Kumar',
      priority: 'HIGH',
      status: 'IN_PROGRESS',
      createdAt: new Date().toISOString(),
    },
  ]);

  const [roomName, setRoomName] = useState('Deluxe Ocean View');
  const [assignedTo, setAssignedTo] = useState('');
  const [priority, setPriority] = useState<HousekeepingTask['priority']>('NORMAL');

  const { data, isLoading, isError, refetch } = useQuery<HousekeepingTask[]>({
    queryKey: ['admin-housekeeping'],
    queryFn: async () => {
      const res = await fetchWithAuth(`${apiUrl}/erp/housekeeping`);
      if (!res.ok) throw new Error('Failed to load housekeeping');
      return res.json();
    },
    retry: false,
  });

  const tasks = useMemo(() => {
    const merged = [...localTasks, ...(Array.isArray(data) ? data : [])];
    return merged.filter((t) => {
      const matchesSearch =
        !search.trim() ||
        t.roomName.toLowerCase().includes(search.toLowerCase()) ||
        t.assignedTo.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === 'ALL' || t.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [data, localTasks, search, statusFilter]);

  function handleCreateTask(e: FormEvent) {
    e.preventDefault();
    setLocalTasks((prev) => [
      {
        id: `HK-${Math.floor(100 + Math.random() * 900)}`,
        roomName,
        assignedTo: assignedTo || 'Unassigned',
        priority,
        status: 'PENDING',
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]);
    setShowModal(false);
    setAssignedTo('');
  }

  function updateTaskStatus(id: string, status: HousekeepingTask['status']) {
    setLocalTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
  }

  return (
    <AdminShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-5">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Housekeeping &amp; Maintenance</h1>
            <p className="text-sm text-muted-foreground">
              Schedule room cleaning, assign staff, track priorities, and verify inspections.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            <Plus className="h-4 w-4" />
            <span>Create Task</span>
          </button>
        </div>

        {/* KPI Summary Cards */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-2xl border bg-[#111610] p-4">
            <p className="text-xs text-muted-foreground">Total Tasks</p>
            <p className="mt-1.5 text-2xl font-extrabold">{tasks.length}</p>
          </div>
          <div className="rounded-2xl border bg-[#111610] p-4">
            <p className="text-xs text-muted-foreground">Pending</p>
            <p className="mt-1.5 text-2xl font-extrabold text-amber-400">
              {tasks.filter((t) => t.status === 'PENDING').length}
            </p>
          </div>
          <div className="rounded-2xl border bg-[#111610] p-4">
            <p className="text-xs text-muted-foreground">In Progress</p>
            <p className="mt-1.5 text-2xl font-extrabold text-primary">
              {tasks.filter((t) => t.status === 'IN_PROGRESS').length}
            </p>
          </div>
          <div className="rounded-2xl border bg-[#111610] p-4">
            <p className="text-xs text-muted-foreground">Verified / Done</p>
            <p className="mt-1.5 text-2xl font-extrabold text-emerald-400">
              {tasks.filter((t) => t.status === 'COMPLETED' || t.status === 'VERIFIED').length}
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
              placeholder="Search room or staff..."
              className="h-10 w-full rounded-xl border bg-background pl-10 pr-4 text-sm outline-none focus:border-primary"
            />
          </label>

          <div className="flex flex-wrap gap-2">
            {['ALL', 'PENDING', 'IN_PROGRESS', 'COMPLETED', 'VERIFIED'].map((st) => (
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

        {isLoading ? <LoadingState label="Loading housekeeping tasks..." /> : null}
        {isError ? (
          <div className="space-y-4">
            <ErrorState
              title="Unable to load housekeeping & maintenance"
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

        {!isLoading && !isError && tasks.length === 0 ? (
          <EmptyState title="No housekeeping tasks found" description="Click '+ Create Task' to assign room cleaning." />
        ) : null}

        {!isLoading && !isError && tasks.length > 0 ? (
          <div className="overflow-x-auto rounded-2xl border bg-background shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/30 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3.5 font-semibold">Task &amp; Room</th>
                  <th className="px-4 py-3.5 font-semibold">Assigned Staff</th>
                  <th className="px-4 py-3.5 font-semibold">Priority</th>
                  <th className="px-4 py-3.5 font-semibold">Created At</th>
                  <th className="px-4 py-3.5 font-semibold">Status</th>
                  <th className="px-4 py-3.5 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {tasks.map((t) => (
                  <tr key={t.id} className="hover:bg-muted/20">
                    <td className="px-4 py-4">
                      <p className="flex items-center gap-1.5 font-mono text-xs font-bold text-primary">
                        <Sparkles className="h-3.5 w-3.5" /> {t.id}
                      </p>
                      <p className="font-semibold">{t.roomName}</p>
                    </td>
                    <td className="px-4 py-4 text-xs">
                      <span className="inline-flex items-center gap-1 font-medium">
                        <User className="h-3.5 w-3.5 text-muted-foreground" /> {t.assignedTo}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          t.priority === 'HIGH'
                            ? 'bg-red-100 text-red-700'
                            : t.priority === 'NORMAL'
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-secondary text-secondary-foreground'
                        }`}
                      >
                        {t.priority}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {new Date(t.createdAt).toLocaleString()}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-xs font-semibold">{t.status}</td>
                    <td className="px-4 py-4">
                      <div className="flex flex-wrap gap-1.5">
                        {t.status === 'PENDING' ? (
                          <button
                            type="button"
                            onClick={() => updateTaskStatus(t.id, 'IN_PROGRESS')}
                            className="rounded-lg bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground"
                          >
                            Start
                          </button>
                        ) : null}
                        {t.status === 'IN_PROGRESS' ? (
                          <button
                            type="button"
                            onClick={() => updateTaskStatus(t.id, 'COMPLETED')}
                            className="rounded-lg bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground"
                          >
                            Complete
                          </button>
                        ) : null}
                        {t.status === 'COMPLETED' ? (
                          <button
                            type="button"
                            onClick={() => updateTaskStatus(t.id, 'VERIFIED')}
                            className="rounded-lg border px-2.5 py-1 text-xs font-medium hover:bg-muted"
                          >
                            Verify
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
              <h2 className="text-lg font-bold">Create Housekeeping Task</h2>
              <button type="button" onClick={() => setShowModal(false)} className="rounded-lg p-1 hover:bg-muted">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreateTask} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase">Room</label>
                <input
                  required
                  value={roomName}
                  onChange={(e) => setRoomName(e.target.value)}
                  className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase">Assigned Staff</label>
                  <input
                    required
                    value={assignedTo}
                    onChange={(e) => setAssignedTo(e.target.value)}
                    placeholder="Staff name"
                    className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase">Priority</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as HousekeepingTask['priority'])}
                    className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
                  >
                    <option value="LOW">LOW</option>
                    <option value="NORMAL">NORMAL</option>
                    <option value="HIGH">HIGH</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="rounded-xl border px-4 py-2 text-sm font-medium">
                  Cancel
                </button>
                <button type="submit" className="rounded-xl bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground">
                  Create Task
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </AdminShell>
  );
}
