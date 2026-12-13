'use client';

import { useMemo, useState } from 'react';
import { AdminShell } from '@/components/admin/admin-shell';
import {
  Briefcase,
  Clock,
  Plus,
  Search,
  UserCheck,
  UserMinus,
  Users,
  X,
} from 'lucide-react';

type StaffStatus = 'ACTIVE' | 'ON_LEAVE' | 'INACTIVE';

interface StaffMember {
  id: string;
  name: string;
  email: string;
  phone: string;
  department: string;
  designation: string;
  shift: string;
  salary: number;
  status: StaffStatus;
  updatedAt: string;
}

const INITIAL_STAFF: StaffMember[] = [
  {
    id: 'STF-101',
    name: 'Rajesh Sharma',
    email: 'rajesh.sharma@stayease.in',
    phone: '+91 98765 43210',
    department: 'Front Desk',
    designation: 'Front Office Manager',
    shift: 'Morning (07:00 - 15:00)',
    salary: 45000,
    status: 'ACTIVE',
    updatedAt: '2026-12-13 09:15',
  },
  {
    id: 'STF-102',
    name: 'Priya Nair',
    email: 'priya.nair@stayease.in',
    phone: '+91 98230 11223',
    department: 'Housekeeping',
    designation: 'Executive Housekeeper',
    shift: 'Morning (08:00 - 16:00)',
    salary: 38000,
    status: 'ACTIVE',
    updatedAt: '2026-12-13 08:45',
  },
  {
    id: 'STF-103',
    name: 'Arjun Verma',
    email: 'arjun.verma@stayease.in',
    phone: '+91 97654 32109',
    department: 'F&B / Kitchen',
    designation: 'Head Chef',
    shift: 'Afternoon (12:00 - 20:00)',
    salary: 62000,
    status: 'ACTIVE',
    updatedAt: '2026-12-13 11:20',
  },
  {
    id: 'STF-104',
    name: 'Sneha Patel',
    email: 'sneha.patel@stayease.in',
    phone: '+91 99887 76655',
    department: 'Accounts',
    designation: 'Senior Accountant',
    shift: 'General (09:30 - 18:00)',
    salary: 42000,
    status: 'ON_LEAVE',
    updatedAt: '2026-12-12 17:30',
  },
  {
    id: 'STF-105',
    name: 'Karan Malhotra',
    email: 'karan.m@stayease.in',
    phone: '+91 91234 56789',
    department: 'Maintenance',
    designation: 'Chief Engineer',
    shift: 'Night (22:00 - 06:00)',
    salary: 40000,
    status: 'ACTIVE',
    updatedAt: '2026-12-13 06:10',
  },
];

const STATUS_BADGES: Record<StaffStatus, string> = {
  ACTIVE: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  ON_LEAVE: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  INACTIVE: 'bg-white/10 text-zinc-300 border-white/10',
};

export default function AdminStaffPage() {
  const [staffList, setStaffList] = useState<StaffMember[]>(INITIAL_STAFF);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | StaffStatus>('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    department: 'Front Desk',
    designation: '',
    shift: 'Morning (07:00 - 15:00)',
    salary: '30000',
  });

  const filteredStaff = useMemo(() => {
    return staffList.filter((member) => {
      const matchesStatus =
        statusFilter === 'ALL' || member.status === statusFilter;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        member.name.toLowerCase().includes(q) ||
        member.department.toLowerCase().includes(q) ||
        member.designation.toLowerCase().includes(q) ||
        member.id.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [staffList, search, statusFilter]);

  const stats = useMemo(() => {
    const total = staffList.length;
    const active = staffList.filter((s) => s.status === 'ACTIVE').length;
    const onLeave = staffList.filter((s) => s.status === 'ON_LEAVE').length;
    const payroll = staffList
      .filter((s) => s.status !== 'INACTIVE')
      .reduce((sum, s) => sum + s.salary, 0);
    return { total, active, onLeave, payroll };
  }, [staffList]);

  const formatNow = () => {
    const d = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.designation.trim()) return;

    const newMember: StaffMember = {
      id: `STF-${101 + staffList.length}`,
      name: form.name.trim(),
      email: form.email.trim() || 'staff@stayease.in',
      phone: form.phone.trim() || '+91 90000 00000',
      department: form.department,
      designation: form.designation.trim(),
      shift: form.shift,
      salary: Number(form.salary) || 25000,
      status: 'ACTIVE',
      updatedAt: formatNow(),
    };

    setStaffList((prev) => [newMember, ...prev]);
    setForm({
      name: '',
      email: '',
      phone: '',
      department: 'Front Desk',
      designation: '',
      shift: 'Morning (07:00 - 15:00)',
      salary: '30000',
    });
    setIsModalOpen(false);
  };

  const toggleStatus = (id: string) => {
    setStaffList((prev) =>
      prev.map((member) => {
        if (member.id !== id) return member;
        const nextStatus: StaffStatus =
          member.status === 'ACTIVE'
            ? 'ON_LEAVE'
            : member.status === 'ON_LEAVE'
              ? 'INACTIVE'
              : 'ACTIVE';
        return {
          ...member,
          status: nextStatus,
          updatedAt: formatNow(),
        };
      }),
    );
  };

  return (
    <AdminShell>
      <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Staff &amp; HR Management
          </h1>
          <p className="text-sm text-zinc-400">
            Manage employee profiles, departments, shifts, and monthly payroll.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-primary text-primary-foreground px-4 py-2.5 text-sm font-semibold  shadow-sm transition hover:opacity-90"
        >
          <Plus className="h-4 w-4" />
          Add Staff Member
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-white/10 bg-[#111610] p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
              Total Staff
            </span>
            <Users className="h-4 w-4 text-zinc-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-white">{stats.total}</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-[#111610] p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
              Active On Duty
            </span>
            <UserCheck className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-emerald-600">
            {stats.active}
          </p>
        </div>
        <div className="rounded-xl border border-white/10 bg-[#111610] p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
              On Leave
            </span>
            <UserMinus className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-amber-600">
            {stats.onLeave}
          </p>
        </div>
        <div className="rounded-xl border border-white/10 bg-[#111610] p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
              Monthly Payroll
            </span>
            <Briefcase className="h-4 w-4 text-zinc-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-white">
            ₹{stats.payroll.toLocaleString('en-IN')}
          </p>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col gap-3 rounded-xl border border-white/10 bg-[#111610] p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, ID, department, or role..."
            className="w-full rounded-lg border border-white/10 py-2 pl-9 pr-3 text-sm text-white placeholder:text-zinc-400 focus:border-slate-400 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {(['ALL', 'ACTIVE', 'ON_LEAVE', 'INACTIVE'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                statusFilter === tab
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-white/10 text-zinc-300 hover:bg-white/15'
              }`}
            >
              {tab.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-white/10 bg-[#111610] shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/10 bg-black/30 text-xs font-semibold uppercase tracking-wider text-zinc-400">
              <tr>
                <th className="px-4 py-3">Employee</th>
                <th className="px-4 py-3">Department &amp; Role</th>
                <th className="px-4 py-3">Shift</th>
                <th className="px-4 py-3">Salary</th>
                <th className="px-4 py-3">Updated At</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {filteredStaff.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-10 text-center text-sm text-zinc-400"
                  >
                    No staff members match your current filter.
                  </td>
                </tr>
              ) : (
                filteredStaff.map((member) => (
                  <tr
                    key={member.id}
                    className="transition hover:bg-white/5"
                  >
                    <td className="px-4 py-3">
                      <div className="font-semibold text-white">
                        {member.name}
                      </div>
                      <div className="text-xs text-zinc-400">
                        {member.id} · {member.phone}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-zinc-100">
                        {member.designation}
                      </div>
                      <div className="text-xs text-zinc-400">
                        {member.department}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-zinc-300">{member.shift}</td>
                    <td className="px-4 py-3 font-medium text-white">
                      ₹{member.salary.toLocaleString('en-IN')}
                    </td>
                    <td className="px-4 py-3 text-xs text-zinc-400">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-zinc-400" />
                        {member.updatedAt}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STATUS_BADGES[member.status]}`}
                      >
                        {member.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => toggleStatus(member.id)}
                        className="rounded-md border border-white/10 px-2.5 py-1 text-xs font-medium text-zinc-200 transition hover:bg-white/10"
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

      {/* Add Staff Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#111610] p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="text-lg font-bold text-white">
                Add Staff Member
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-1 text-zinc-400 hover:bg-white/10 hover:text-zinc-300"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAddStaff} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-200">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Amitabh Kulkarni"
                  className="mt-1 w-full rounded-lg border border-white/10 px-3 py-2 text-sm focus:border-slate-400 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-200">
                    Department
                  </label>
                  <select
                    value={form.department}
                    onChange={(e) =>
                      setForm({ ...form, department: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-white/10 px-3 py-2 text-sm focus:border-slate-400 focus:outline-none"
                  >
                    <option>Front Desk</option>
                    <option>Housekeeping</option>
                    <option>F&amp;B / Kitchen</option>
                    <option>Accounts</option>
                    <option>Maintenance</option>
                    <option>Security</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-200">
                    Designation *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.designation}
                    onChange={(e) =>
                      setForm({ ...form, designation: e.target.value })
                    }
                    placeholder="e.g. Receptionist"
                    className="mt-1 w-full rounded-lg border border-white/10 px-3 py-2 text-sm focus:border-slate-400 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-200">
                    Shift
                  </label>
                  <select
                    value={form.shift}
                    onChange={(e) =>
                      setForm({ ...form, shift: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-white/10 px-3 py-2 text-sm focus:border-slate-400 focus:outline-none"
                  >
                    <option>Morning (07:00 - 15:00)</option>
                    <option>Afternoon (12:00 - 20:00)</option>
                    <option>General (09:30 - 18:00)</option>
                    <option>Night (22:00 - 06:00)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-200">
                    Monthly Salary (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.salary}
                    onChange={(e) =>
                      setForm({ ...form, salary: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-white/10 px-3 py-2 text-sm focus:border-slate-400 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-200">
                    Email
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                    placeholder="name@stayease.in"
                    className="mt-1 w-full rounded-lg border border-white/10 px-3 py-2 text-sm focus:border-slate-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-200">
                    Phone
                  </label>
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(e) =>
                      setForm({ ...form, phone: e.target.value })
                    }
                    placeholder="+91 98765 43210"
                    className="mt-1 w-full rounded-lg border border-white/10 px-3 py-2 text-sm focus:border-slate-400 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-lg border border-white/10 px-4 py-2 text-sm font-medium text-zinc-300 hover:bg-black/30"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-primary text-primary-foreground px-4 py-2 text-sm font-semibold  hover:opacity-90"
                >
                  Save Staff
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      </div>
    </AdminShell>
  );
}
