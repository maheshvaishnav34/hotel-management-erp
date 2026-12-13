'use client';

import { useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Clock,
  Percent,
  Plus,
  RotateCcw,
  Save,
  Settings2,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { AdminShell } from '@/components/admin/admin-shell';

type SettingsTab = 'GENERAL' | 'BRANCHES' | 'TAX' | 'PERMISSIONS';

interface Branch {
  id: string;
  name: string;
  city: string;
  manager: string;
  phone: string;
  status: 'ACTIVE' | 'INACTIVE';
  updatedAt: string;
}

interface TaxRule {
  id: string;
  name: string;
  minTariff: number;
  maxTariff: number;
  gstPercent: number;
  hsnCode: string;
  active: boolean;
  updatedAt: string;
}

interface RolePermission {
  role: string;
  bookings: boolean;
  frontDesk: boolean;
  billing: boolean;
  housekeeping: boolean;
  inventory: boolean;
  staff: boolean;
  reports: boolean;
  settings: boolean;
}

const INITIAL_BRANCHES: Branch[] = [
  {
    id: 'BR-001',
    name: 'StayEase Grand Azure - Goa',
    city: 'Goa',
    manager: 'Vikram Oberoi',
    phone: '+91 98230 11223',
    status: 'ACTIVE',
    updatedAt: '2026-12-13 10:15',
  },
  {
    id: 'BR-002',
    name: 'StayEase Royal Heritage - Jaipur',
    city: 'Jaipur',
    manager: 'Meera Rathore',
    phone: '+91 98111 44556',
    status: 'ACTIVE',
    updatedAt: '2026-12-12 18:40',
  },
];

const INITIAL_TAX_RULES: TaxRule[] = [
  {
    id: 'TAX-01',
    name: 'Standard Room Tariff (₹1,001 - ₹7,500)',
    minTariff: 1001,
    maxTariff: 7500,
    gstPercent: 12,
    hsnCode: '996311',
    active: true,
    updatedAt: '2026-12-13 09:00',
  },
  {
    id: 'TAX-02',
    name: 'Luxury Suite Tariff (> ₹7,500)',
    minTariff: 7501,
    maxTariff: 999999,
    gstPercent: 18,
    hsnCode: '996311',
    active: true,
    updatedAt: '2026-12-13 09:00',
  },
  {
    id: 'TAX-03',
    name: 'Restaurant & Room Service',
    minTariff: 0,
    maxTariff: 999999,
    gstPercent: 5,
    hsnCode: '996331',
    active: true,
    updatedAt: '2026-12-11 16:20',
  },
];

const INITIAL_PERMISSIONS: RolePermission[] = [
  {
    role: 'SUPER_ADMIN',
    bookings: true,
    frontDesk: true,
    billing: true,
    housekeeping: true,
    inventory: true,
    staff: true,
    reports: true,
    settings: true,
  },
  {
    role: 'HOTEL_OWNER',
    bookings: true,
    frontDesk: true,
    billing: true,
    housekeeping: true,
    inventory: true,
    staff: true,
    reports: true,
    settings: false,
  },
  {
    role: 'RECEPTIONIST',
    bookings: true,
    frontDesk: true,
    billing: true,
    housekeeping: true,
    inventory: false,
    staff: false,
    reports: false,
    settings: false,
  },
  {
    role: 'ACCOUNTANT',
    bookings: false,
    frontDesk: false,
    billing: true,
    housekeeping: false,
    inventory: true,
    staff: true,
    reports: true,
    settings: false,
  },
];

export default function AdminSettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>('GENERAL');
  const [toast, setToast] = useState<string | null>(null);

  const formatNow = () => {
    const d = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  // General Settings State + Validation
  const [general, setGeneral] = useState({
    platformName: 'StayEase Hospitality ERP',
    supportEmail: 'support@stayease.in',
    supportPhone: '+91 1800 120 4567',
    checkInTime: '14:00',
    checkOutTime: '11:00',
    currency: 'INR (₹)',
    updatedAt: '2026-12-13 11:00',
  });
  const [generalErrors, setGeneralErrors] = useState<Record<string, string>>({});

  const handleSaveGeneral = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};
    if (general.platformName.trim().length < 3) {
      errors.platformName = 'Platform name must be at least 3 characters.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(general.supportEmail.trim())) {
      errors.supportEmail = 'Enter a valid support email address.';
    }
    if (general.supportPhone.trim().length < 8) {
      errors.supportPhone = 'Enter a valid support phone number.';
    }
    setGeneralErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setGeneral((prev) => ({ ...prev, updatedAt: formatNow() }));
    showToast('General platform settings saved.');
  };

  const handleResetGeneral = () => {
    setGeneral({
      platformName: 'StayEase Hospitality ERP',
      supportEmail: 'support@stayease.in',
      supportPhone: '+91 1800 120 4567',
      checkInTime: '14:00',
      checkOutTime: '11:00',
      currency: 'INR (₹)',
      updatedAt: formatNow(),
    });
    setGeneralErrors({});
    showToast('General settings reset to defaults.');
  };

  // Branches State + Modal
  const [branches, setBranches] = useState<Branch[]>(INITIAL_BRANCHES);
  const [branchModal, setBranchModal] = useState(false);
  const [branchForm, setBranchForm] = useState({
    name: '',
    city: '',
    manager: '',
    phone: '',
  });
  const [branchError, setBranchError] = useState('');

  const handleAddBranch = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      branchForm.name.trim().length < 3 ||
      branchForm.city.trim().length < 2 ||
      branchForm.manager.trim().length < 2
    ) {
      setBranchError('Branch name, city, and manager are required.');
      return;
    }
    setBranchError('');
    setBranches((prev) => [
      {
        id: `BR-${String(prev.length + 1).padStart(3, '0')}`,
        name: branchForm.name.trim(),
        city: branchForm.city.trim(),
        manager: branchForm.manager.trim(),
        phone: branchForm.phone.trim() || '+91 90000 00000',
        status: 'ACTIVE',
        updatedAt: formatNow(),
      },
      ...prev,
    ]);
    setBranchForm({ name: '', city: '', manager: '', phone: '' });
    setBranchModal(false);
    showToast('New hotel branch added.');
  };

  const toggleBranchStatus = (id: string) => {
    setBranches((prev) =>
      prev.map((b) =>
        b.id === id
          ? {
              ...b,
              status: b.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE',
              updatedAt: formatNow(),
            }
          : b,
      ),
    );
  };

  const deleteBranch = (id: string) => {
    setBranches((prev) => prev.filter((b) => b.id !== id));
    showToast('Branch removed.');
  };

  // Tax Rules State + Modal
  const [taxRules, setTaxRules] = useState<TaxRule[]>(INITIAL_TAX_RULES);
  const [taxModal, setTaxModal] = useState(false);
  const [taxForm, setTaxForm] = useState({
    name: '',
    minTariff: '0',
    maxTariff: '7500',
    gstPercent: '12',
    hsnCode: '996311',
  });
  const [taxError, setTaxError] = useState('');

  const handleAddTaxRule = (e: React.FormEvent) => {
    e.preventDefault();
    const min = Number(taxForm.minTariff);
    const max = Number(taxForm.maxTariff);
    const gst = Number(taxForm.gstPercent);
    if (!taxForm.name.trim() || Number.isNaN(gst) || gst < 0 || gst > 28) {
      setTaxError('Enter a valid rule name and GST % between 0 and 28.');
      return;
    }
    if (min > max) {
      setTaxError('Min tariff cannot be greater than max tariff.');
      return;
    }
    setTaxError('');
    setTaxRules((prev) => [
      {
        id: `TAX-${String(prev.length + 1).padStart(2, '0')}`,
        name: taxForm.name.trim(),
        minTariff: min,
        maxTariff: max,
        gstPercent: gst,
        hsnCode: taxForm.hsnCode.trim() || '996311',
        active: true,
        updatedAt: formatNow(),
      },
      ...prev,
    ]);
    setTaxForm({
      name: '',
      minTariff: '0',
      maxTariff: '7500',
      gstPercent: '12',
      hsnCode: '996311',
    });
    setTaxModal(false);
    showToast('GST tax rule added.');
  };

  const toggleTaxActive = (id: string) => {
    setTaxRules((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, active: !t.active, updatedAt: formatNow() } : t,
      ),
    );
  };

  const deleteTaxRule = (id: string) => {
    setTaxRules((prev) => prev.filter((t) => t.id !== id));
    showToast('Tax rule deleted.');
  };

  // Permissions State
  const [permissions, setPermissions] =
    useState<RolePermission[]>(INITIAL_PERMISSIONS);

  const togglePermission = (
    role: string,
    key: keyof Omit<RolePermission, 'role'>,
  ) => {
    setPermissions((prev) =>
      prev.map((p) => (p.role === role ? { ...p, [key]: !p[key] } : p)),
    );
  };

  return (
    <AdminShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white">
              Platform &amp; ERP Settings
            </h1>
            <p className="text-sm text-zinc-400">
              Configure hotel branches, GST tax rates, and role-based
              permissions.
            </p>
          </div>
          {toast && (
            <div className="inline-flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
              {toast}
            </div>
          )}
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-white/10 pb-3">
          {(
            [
              { id: 'GENERAL', label: 'General & Hotel', icon: Settings2 },
              { id: 'BRANCHES', label: 'Branches', icon: Building2 },
              { id: 'TAX', label: 'GST & Tax Rules', icon: Percent },
              { id: 'PERMISSIONS', label: 'Role Permissions', icon: ShieldCheck },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                activeTab === id
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-white/10 text-zinc-300 hover:bg-white/15'
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>

        {/* Tab 1: General Settings */}
        {activeTab === 'GENERAL' && (
          <form
            onSubmit={handleSaveGeneral}
            className="rounded-xl border border-white/10 bg-[#111610] p-6 shadow-sm space-y-5"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h2 className="text-base font-bold text-white">
                  General Configuration
                </h2>
                <p className="text-xs text-zinc-400">
                  Last updated: {general.updatedAt}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-zinc-200">
                  Platform / Brand Name *
                </label>
                <input
                  type="text"
                  value={general.platformName}
                  onChange={(e) =>
                    setGeneral({ ...general, platformName: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-white/10 px-3 py-2 text-sm focus:border-slate-400 focus:outline-none"
                />
                {generalErrors.platformName && (
                  <p className="mt-1 text-xs text-red-600">
                    {generalErrors.platformName}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-200">
                  Default Currency
                </label>
                <select
                  value={general.currency}
                  onChange={(e) =>
                    setGeneral({ ...general, currency: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-white/10 px-3 py-2 text-sm focus:border-slate-400 focus:outline-none"
                >
                  <option>INR (₹)</option>
                  <option>USD ($)</option>
                  <option>EUR (€)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-200">
                  Support Email *
                </label>
                <input
                  type="email"
                  value={general.supportEmail}
                  onChange={(e) =>
                    setGeneral({ ...general, supportEmail: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-white/10 px-3 py-2 text-sm focus:border-slate-400 focus:outline-none"
                />
                {generalErrors.supportEmail && (
                  <p className="mt-1 text-xs text-red-600">
                    {generalErrors.supportEmail}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-200">
                  Support Phone *
                </label>
                <input
                  type="text"
                  value={general.supportPhone}
                  onChange={(e) =>
                    setGeneral({ ...general, supportPhone: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-white/10 px-3 py-2 text-sm focus:border-slate-400 focus:outline-none"
                />
                {generalErrors.supportPhone && (
                  <p className="mt-1 text-xs text-red-600">
                    {generalErrors.supportPhone}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-200">
                  Standard Check-in Time
                </label>
                <input
                  type="time"
                  value={general.checkInTime}
                  onChange={(e) =>
                    setGeneral({ ...general, checkInTime: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-white/10 px-3 py-2 text-sm focus:border-slate-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-200">
                  Standard Check-out Time
                </label>
                <input
                  type="time"
                  value={general.checkOutTime}
                  onChange={(e) =>
                    setGeneral({ ...general, checkOutTime: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-white/10 px-3 py-2 text-sm focus:border-slate-400 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-2 border-t border-white/10 pt-4">
              <button
                type="button"
                onClick={handleResetGeneral}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-4 py-2 text-sm font-medium text-zinc-300 hover:bg-black/30"
              >
                <RotateCcw className="h-4 w-4" />
                Reset Defaults
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-primary text-primary-foreground px-4 py-2 text-sm font-semibold  hover:opacity-90"
              >
                <Save className="h-4 w-4" />
                Save Changes
              </button>
            </div>
          </form>
        )}

        {/* Tab 2: Branches */}
        {activeTab === 'BRANCHES' && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setBranchModal(true)}
                className="inline-flex items-center gap-2 rounded-lg bg-primary text-primary-foreground px-4 py-2 text-sm font-semibold  hover:opacity-90"
              >
                <Plus className="h-4 w-4" />
                Add Branch
              </button>
            </div>

            <div className="overflow-hidden rounded-xl border border-white/10 bg-[#111610] shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-white/10 bg-black/30 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    <tr>
                      <th className="px-4 py-3">Branch</th>
                      <th className="px-4 py-3">City</th>
                      <th className="px-4 py-3">Manager</th>
                      <th className="px-4 py-3">Updated At</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {branches.map((b) => (
                      <tr key={b.id} className="hover:bg-white/5">
                        <td className="px-4 py-3">
                          <div className="font-semibold text-white">
                            {b.name}
                          </div>
                          <div className="text-xs text-zinc-400">{b.id}</div>
                        </td>
                        <td className="px-4 py-3 text-zinc-300">{b.city}</td>
                        <td className="px-4 py-3">
                          <div className="text-zinc-100">{b.manager}</div>
                          <div className="text-xs text-zinc-400">
                            {b.phone}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs text-zinc-400">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-zinc-400" />
                            {b.updatedAt}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() => toggleBranchStatus(b.id)}
                            className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                              b.status === 'ACTIVE'
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                : 'border-white/10 bg-white/10 text-zinc-300'
                            }`}
                          >
                            {b.status}
                          </button>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => deleteBranch(b.id)}
                            className="rounded-md p-1.5 text-zinc-400 hover:bg-red-50 hover:text-red-600"
                            title="Delete branch"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: GST & Tax Rules */}
        {activeTab === 'TAX' && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setTaxModal(true)}
                className="inline-flex items-center gap-2 rounded-lg bg-primary text-primary-foreground px-4 py-2 text-sm font-semibold  hover:opacity-90"
              >
                <Plus className="h-4 w-4" />
                Add Tax Slab
              </button>
            </div>

            <div className="overflow-hidden rounded-xl border border-white/10 bg-[#111610] shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-white/10 bg-black/30 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    <tr>
                      <th className="px-4 py-3">Tax Rule</th>
                      <th className="px-4 py-3">Tariff Range</th>
                      <th className="px-4 py-3">GST %</th>
                      <th className="px-4 py-3">HSN/SAC</th>
                      <th className="px-4 py-3">Updated At</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {taxRules.map((t) => (
                      <tr key={t.id} className="hover:bg-white/5">
                        <td className="px-4 py-3 font-semibold text-white">
                          {t.name}
                        </td>
                        <td className="px-4 py-3 text-zinc-300">
                          ₹{t.minTariff.toLocaleString('en-IN')} – ₹
                          {t.maxTariff.toLocaleString('en-IN')}
                        </td>
                        <td className="px-4 py-3 font-bold text-white">
                          {t.gstPercent}%
                        </td>
                        <td className="px-4 py-3 text-zinc-300">
                          {t.hsnCode}
                        </td>
                        <td className="px-4 py-3 text-xs text-zinc-400">
                          {t.updatedAt}
                        </td>
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() => toggleTaxActive(t.id)}
                            className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                              t.active
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                : 'border-white/10 bg-white/10 text-zinc-300'
                            }`}
                          >
                            {t.active ? 'ACTIVE' : 'DISABLED'}
                          </button>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => deleteTaxRule(t.id)}
                            className="rounded-md p-1.5 text-zinc-400 hover:bg-red-50 hover:text-red-600"
                            title="Delete tax rule"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Role Permissions */}
        {activeTab === 'PERMISSIONS' && (
          <div className="space-y-4">
            <div className="overflow-hidden rounded-xl border border-white/10 bg-[#111610] shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-white/10 bg-black/30 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    <tr>
                      <th className="px-4 py-3">Role</th>
                      <th className="px-3 py-3 text-center">Bookings</th>
                      <th className="px-3 py-3 text-center">Front Desk</th>
                      <th className="px-3 py-3 text-center">Billing</th>
                      <th className="px-3 py-3 text-center">Housekeeping</th>
                      <th className="px-3 py-3 text-center">Inventory</th>
                      <th className="px-3 py-3 text-center">Staff</th>
                      <th className="px-3 py-3 text-center">Reports</th>
                      <th className="px-3 py-3 text-center">Settings</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {permissions.map((p) => (
                      <tr key={p.role} className="hover:bg-white/5">
                        <td className="px-4 py-3 font-semibold text-white">
                          {p.role}
                        </td>
                        {(
                          [
                            'bookings',
                            'frontDesk',
                            'billing',
                            'housekeeping',
                            'inventory',
                            'staff',
                            'reports',
                            'settings',
                          ] as const
                        ).map((key) => (
                          <td key={key} className="px-3 py-3 text-center">
                            <input
                              type="checkbox"
                              checked={p[key]}
                              onChange={() => togglePermission(p.role, key)}
                              className="h-4 w-4 rounded border-slate-300 text-white focus:ring-slate-900"
                            />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => showToast('Role permissions updated.')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-primary text-primary-foreground px-4 py-2 text-sm font-semibold  hover:opacity-90"
              >
                <Save className="h-4 w-4" />
                Save Permissions
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add Branch Modal */}
      {branchModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#111610] p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="text-lg font-bold text-white">
                Add Hotel Branch
              </h2>
              <button
                type="button"
                onClick={() => setBranchModal(false)}
                className="rounded-lg p-1 text-zinc-400 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleAddBranch} className="mt-4 space-y-3">
              {branchError && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">
                  {branchError}
                </p>
              )}
              <div>
                <label className="block text-xs font-semibold text-zinc-200">
                  Branch Name *
                </label>
                <input
                  type="text"
                  value={branchForm.name}
                  onChange={(e) =>
                    setBranchForm({ ...branchForm, name: e.target.value })
                  }
                  placeholder="e.g. StayEase Lakeview - Udaipur"
                  className="mt-1 w-full rounded-lg border border-white/10 px-3 py-2 text-sm focus:border-slate-400 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-200">
                    City *
                  </label>
                  <input
                    type="text"
                    value={branchForm.city}
                    onChange={(e) =>
                      setBranchForm({ ...branchForm, city: e.target.value })
                    }
                    placeholder="Udaipur"
                    className="mt-1 w-full rounded-lg border border-white/10 px-3 py-2 text-sm focus:border-slate-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-200">
                    Manager *
                  </label>
                  <input
                    type="text"
                    value={branchForm.manager}
                    onChange={(e) =>
                      setBranchForm({ ...branchForm, manager: e.target.value })
                    }
                    placeholder="Rohan Singh"
                    className="mt-1 w-full rounded-lg border border-white/10 px-3 py-2 text-sm focus:border-slate-400 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-200">
                  Contact Phone
                </label>
                <input
                  type="text"
                  value={branchForm.phone}
                  onChange={(e) =>
                    setBranchForm({ ...branchForm, phone: e.target.value })
                  }
                  placeholder="+91 98765 43210"
                  className="mt-1 w-full rounded-lg border border-white/10 px-3 py-2 text-sm focus:border-slate-400 focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setBranchModal(false)}
                  className="rounded-lg border border-white/10 px-4 py-2 text-sm font-medium text-zinc-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-primary text-primary-foreground px-4 py-2 text-sm font-semibold "
                >
                  Save Branch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Tax Rule Modal */}
      {taxModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#111610] p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="text-lg font-bold text-white">
                Add GST Tax Slab
              </h2>
              <button
                type="button"
                onClick={() => setTaxModal(false)}
                className="rounded-lg p-1 text-zinc-400 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleAddTaxRule} className="mt-4 space-y-3">
              {taxError && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">
                  {taxError}
                </p>
              )}
              <div>
                <label className="block text-xs font-semibold text-zinc-200">
                  Rule Name *
                </label>
                <input
                  type="text"
                  value={taxForm.name}
                  onChange={(e) =>
                    setTaxForm({ ...taxForm, name: e.target.value })
                  }
                  placeholder="e.g. Spa & Wellness Services"
                  className="mt-1 w-full rounded-lg border border-white/10 px-3 py-2 text-sm focus:border-slate-400 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-200">
                    Min Tariff (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={taxForm.minTariff}
                    onChange={(e) =>
                      setTaxForm({ ...taxForm, minTariff: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-white/10 px-3 py-2 text-sm focus:border-slate-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-200">
                    Max Tariff (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={taxForm.maxTariff}
                    onChange={(e) =>
                      setTaxForm({ ...taxForm, maxTariff: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-white/10 px-3 py-2 text-sm focus:border-slate-400 focus:outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-200">
                    GST % (0-28) *
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={28}
                    value={taxForm.gstPercent}
                    onChange={(e) =>
                      setTaxForm({ ...taxForm, gstPercent: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-white/10 px-3 py-2 text-sm focus:border-slate-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-200">
                    HSN / SAC Code
                  </label>
                  <input
                    type="text"
                    value={taxForm.hsnCode}
                    onChange={(e) =>
                      setTaxForm({ ...taxForm, hsnCode: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-white/10 px-3 py-2 text-sm focus:border-slate-400 focus:outline-none"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setTaxModal(false)}
                  className="rounded-lg border border-white/10 px-4 py-2 text-sm font-medium text-zinc-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-primary text-primary-foreground px-4 py-2 text-sm font-semibold "
                >
                  Save Tax Rule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
