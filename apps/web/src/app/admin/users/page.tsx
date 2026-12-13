'use client';

import { useMemo, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Clock, Mail, Phone, Plus, Search, ShieldCheck, X } from 'lucide-react';
import { fetchWithAuth } from '@/lib/auth-client';
import { AdminShell } from '@/components/admin/admin-shell';
import { LoadingState } from '@/components/shared/loading-state';
import { ErrorState } from '@/components/shared/error-state';
import { EmptyState } from '@/components/shared/empty-state';

interface UserRow {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  role: 'CUSTOMER' | 'HOTEL_OWNER' | 'ADMIN' | 'SUPER_ADMIN';
  isActive: boolean;
  isEmailVerified: boolean;
  createdAt: string;
  updatedAt: string;
  _count?: { bookings: number; ownedHotels: number };
}

export default function AdminUsersPage() {
  const queryClient = useQueryClient();
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<UserRow['role']>('CUSTOMER');
  const [password, setPassword] = useState('Password123!');

  const { data, isLoading, isError, refetch } = useQuery<{ items: UserRow[] }>({
    queryKey: ['admin-users'],
    queryFn: async () => {
      const res = await fetchWithAuth(`${apiUrl}/admin/users`);
      if (!res.ok) throw new Error('Failed to load users');
      return res.json();
    },
    retry: false,
  });

  const users = useMemo(() => {
    const list = data?.items ?? [];
    return list.filter((u) => {
      const matchesSearch =
        !search.trim() ||
        u.fullName.toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase());
      const matchesRole = roleFilter === 'ALL' || u.role === roleFilter;
      return matchesSearch && matchesRole;
    });
  }, [data, search, roleFilter]);

  async function toggleStatus(id: string, isActive: boolean) {
    await fetchWithAuth(`${apiUrl}/admin/users/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive }),
    });
    await queryClient.invalidateQueries({ queryKey: ['admin-users'] });
  }

  async function handleCreateUser(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      const res = await fetchWithAuth(`${apiUrl}/admin/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          email,
          phone: phone || undefined,
          role,
          password,
        }),
      });
      if (!res.ok) {
        const json = (await res.json()) as { message?: string };
        setFormError(json.message ?? 'Could not create user');
        return;
      }
      setShowModal(false);
      setFullName('');
      setEmail('');
      setPhone('');
      await queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      await queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-5">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Customers &amp; Partners</h1>
            <p className="text-sm text-muted-foreground">
              Create accounts, manage roles, monitor activity, and block or activate users.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            <Plus className="h-4 w-4" />
            <span>Add User / Partner</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="relative flex w-full max-w-sm items-center">
            <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-muted-foreground" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or email..."
              className="h-10 w-full rounded-xl border bg-background pl-10 pr-4 text-sm outline-none focus:border-primary"
            />
          </label>

          <div className="flex flex-wrap gap-2">
            {['ALL', 'CUSTOMER', 'HOTEL_OWNER', 'ADMIN', 'SUPER_ADMIN'].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRoleFilter(r)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                  roleFilter === r
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'bg-background text-muted-foreground hover:bg-muted'
                }`}
              >
                {r.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? <LoadingState label="Loading users..." /> : null}
        {isError ? (
          <div className="space-y-4">
            <ErrorState
              title="Unable to load users"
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

        {!isLoading && !isError && users.length === 0 ? (
          <EmptyState title="No users found" description="Try clearing filters or add a new user." />
        ) : null}

        {!isLoading && !isError && users.length > 0 ? (
          <div className="overflow-x-auto rounded-2xl border bg-background shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/30 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3.5 font-semibold">User Details</th>
                  <th className="px-4 py-3.5 font-semibold">Role &amp; Activity</th>
                  <th className="px-4 py-3.5 font-semibold">Created / Updated</th>
                  <th className="px-4 py-3.5 font-semibold">Status</th>
                  <th className="px-4 py-3.5 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-muted/20">
                    <td className="px-4 py-4">
                      <p className="font-semibold text-foreground">{u.fullName}</p>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                        <Mail className="h-3 w-3" /> {u.email}
                      </p>
                      {u.phone ? (
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                          <Phone className="h-3 w-3" /> {u.phone}
                        </p>
                      ) : null}
                    </td>
                    <td className="px-4 py-4">
                      <span className="inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-semibold">
                        <ShieldCheck className="h-3 w-3 text-primary" /> {u.role}
                      </span>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {u._count?.bookings ?? 0} bookings &middot; {u._count?.ownedHotels ?? 0} hotels
                      </p>
                    </td>
                    <td className="px-4 py-4 text-xs text-muted-foreground">
                      <p className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        <span>Joined: {new Date(u.createdAt).toLocaleString()}</span>
                      </p>
                      <p className="mt-1">Updated: {new Date(u.updatedAt).toLocaleString()}</p>
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                          u.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {u.isActive ? 'Active' : 'Blocked'}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <button
                        type="button"
                        onClick={() => void toggleStatus(u.id, !u.isActive)}
                        className="rounded-lg border px-3 py-1.5 text-xs font-medium hover:bg-muted"
                      >
                        {u.isActive ? 'Block' : 'Activate'}
                      </button>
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
              <h2 className="text-lg font-bold">Add User / Partner</h2>
              <button type="button" onClick={() => setShowModal(false)} className="rounded-lg p-1 hover:bg-muted">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreateUser} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase">Full Name</label>
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Rohan Kapoor"
                  className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="user@example.com"
                  className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase">Phone</label>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 9876543210"
                    className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase">Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRow['role'])}
                    className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
                  >
                    <option value="CUSTOMER">CUSTOMER</option>
                    <option value="HOTEL_OWNER">HOTEL_OWNER</option>
                    <option value="ADMIN">ADMIN</option>
                    <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase">Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
                />
              </div>
              {formError ? <p className="rounded-lg bg-red-50 p-2.5 text-xs text-red-600">{formError}</p> : null}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-xl border px-4 py-2 text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50"
                >
                  {saving ? 'Creating...' : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </AdminShell>
  );
}
