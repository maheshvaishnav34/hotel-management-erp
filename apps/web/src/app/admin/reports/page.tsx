'use client';

import { useMemo, useState } from 'react';
import {
  BarChart3,
  Calendar,
  Clock,
  Download,
  FileSpreadsheet,
  IndianRupee,
  Plus,
  Search,
  TrendingUp,
  X,
} from 'lucide-react';
import { AdminShell } from '@/components/admin/admin-shell';

type ReportCategory = 'REVENUE' | 'OCCUPANCY' | 'GST' | 'OPERATIONS';

interface ReportRecord {
  id: string;
  name: string;
  category: ReportCategory;
  period: string;
  totalAmount: number;
  recordsCount: number;
  generatedAt: string;
  status: 'READY' | 'PROCESSING';
}

const INITIAL_REPORTS: ReportRecord[] = [
  {
    id: 'RPT-2026-001',
    name: 'Daily Revenue & Collection Summary',
    category: 'REVENUE',
    period: '2026-12-13',
    totalAmount: 184500,
    recordsCount: 28,
    generatedAt: '2026-12-13 14:30',
    status: 'READY',
  },
  {
    id: 'RPT-2026-002',
    name: 'Room Occupancy & ADR Report',
    category: 'OCCUPANCY',
    period: '2026-12-01 to 2026-12-13',
    totalAmount: 1420000,
    recordsCount: 194,
    generatedAt: '2026-12-13 12:15',
    status: 'READY',
  },
  {
    id: 'RPT-2026-003',
    name: 'Monthly GST & Tax Breakdown',
    category: 'GST',
    period: 'December 2026',
    totalAmount: 255600,
    recordsCount: 194,
    generatedAt: '2026-12-13 10:00',
    status: 'READY',
  },
  {
    id: 'RPT-2026-004',
    name: 'Housekeeping & Maintenance Log',
    category: 'OPERATIONS',
    period: '2026-12-07 to 2026-12-13',
    totalAmount: 18500,
    recordsCount: 64,
    generatedAt: '2026-12-12 19:45',
    status: 'READY',
  },
];

const CATEGORY_BADGES: Record<ReportCategory, string> = {
  REVENUE: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  OCCUPANCY: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
  GST: 'bg-purple-500/15 text-purple-400 border-purple-500/30',
  OPERATIONS: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
};

export default function AdminReportsPage() {
  const [reports, setReports] = useState<ReportRecord[]>(INITIAL_REPORTS);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | ReportCategory>(
    'ALL',
  );
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [form, setForm] = useState({
    name: '',
    category: 'REVENUE' as ReportCategory,
    period: '2026-12-13',
  });

  const filteredReports = useMemo(() => {
    return reports.filter((r) => {
      const matchesCat =
        categoryFilter === 'ALL' || r.category === categoryFilter;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        r.name.toLowerCase().includes(q) ||
        r.id.toLowerCase().includes(q) ||
        r.period.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [reports, search, categoryFilter]);

  const formatNow = () => {
    const d = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  const downloadCsv = (rows: ReportRecord[], filename: string) => {
    const header = [
      'Report ID',
      'Report Name',
      'Category',
      'Period',
      'Amount (INR)',
      'Records',
      'Generated At',
      'Status',
    ];
    const csvLines = [
      header.join(','),
      ...rows.map((r) =>
        [
          r.id,
          `"${r.name.replace(/"/g, '""')}"`,
          r.category,
          `"${r.period}"`,
          r.totalAmount,
          r.recordsCount,
          r.generatedAt,
          r.status,
        ].join(','),
      ),
    ];
    const blob = new Blob([csvLines.join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleGenerateReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;

    const newReport: ReportRecord = {
      id: `RPT-2026-${String(reports.length + 1).padStart(3, '0')}`,
      name: form.name.trim(),
      category: form.category,
      period: form.period.trim() || '2026-12-13',
      totalAmount: Math.floor(25000 + Math.random() * 150000),
      recordsCount: Math.floor(15 + Math.random() * 85),
      generatedAt: formatNow(),
      status: 'READY',
    };

    setReports((prev) => [newReport, ...prev]);
    setForm({ name: '', category: 'REVENUE', period: '2026-12-13' });
    setIsModalOpen(false);
  };

  return (
    <AdminShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white">
              Reports &amp; Export
            </h1>
            <p className="text-sm text-zinc-400">
              Generate and download live booking, revenue, GST, and operational
              CSV reports.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#111610] px-4 py-2 text-sm font-semibold text-zinc-200 shadow-sm hover:bg-black/30"
            >
              <Plus className="h-4 w-4" />
              Generate Report
            </button>
            <button
              type="button"
              onClick={() =>
                downloadCsv(filteredReports, 'hotel-erp-reports.csv')
              }
              className="inline-flex items-center gap-2 rounded-xl bg-primary text-primary-foreground px-4 py-2 text-sm font-semibold  shadow-sm hover:opacity-90"
            >
              <Download className="h-4 w-4" />
              Export CSV
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-white/10 bg-[#111610] p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                Total Revenue (MTD)
              </span>
              <IndianRupee className="h-4 w-4 text-emerald-500" />
            </div>
            <p className="mt-2 text-2xl font-bold text-white">
              ₹14,20,000
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#111610] p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                Avg Occupancy
              </span>
              <TrendingUp className="h-4 w-4 text-blue-500" />
            </div>
            <p className="mt-2 text-2xl font-bold text-white">78.4%</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#111610] p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                GST Collected
              </span>
              <BarChart3 className="h-4 w-4 text-purple-500" />
            </div>
            <p className="mt-2 text-2xl font-bold text-white">₹2,55,600</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#111610] p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                Generated Reports
              </span>
              <FileSpreadsheet className="h-4 w-4 text-zinc-400" />
            </div>
            <p className="mt-2 text-2xl font-bold text-white">
              {reports.length}
            </p>
          </div>
        </div>

        {/* Search & Category Filters */}
        <div className="flex flex-col gap-3 rounded-xl border border-white/10 bg-[#111610] p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search reports by name, ID, or period..."
              className="w-full rounded-lg border border-white/10 py-2 pl-9 pr-3 text-sm text-white placeholder:text-zinc-400 focus:border-slate-400 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              ['ALL', 'REVENUE', 'OCCUPANCY', 'GST', 'OPERATIONS'] as const
            ).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  categoryFilter === cat
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-white/10 text-zinc-300 hover:bg-white/15'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Reports Table */}
        <div className="overflow-hidden rounded-xl border border-white/10 bg-[#111610] shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-white/10 bg-black/30 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                <tr>
                  <th className="px-4 py-3">Report</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Period</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Generated At</th>
                  <th className="px-4 py-3 text-right">Download</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {filteredReports.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-10 text-center text-sm text-zinc-400"
                    >
                      No reports match your current filter.
                    </td>
                  </tr>
                ) : (
                  filteredReports.map((report) => (
                    <tr
                      key={report.id}
                      className="transition hover:bg-white/5"
                    >
                      <td className="px-4 py-3">
                        <div className="font-semibold text-white">
                          {report.name}
                        </div>
                        <div className="text-xs text-zinc-400">
                          {report.id} · {report.recordsCount} records
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${CATEGORY_BADGES[report.category]}`}
                        >
                          {report.category}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-zinc-300">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-zinc-400" />
                          {report.period}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-medium text-white">
                        ₹{report.totalAmount.toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-3 text-xs text-zinc-400">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-zinc-400" />
                          {report.generatedAt}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            downloadCsv([report], `${report.id}.csv`)
                          }
                          className="inline-flex items-center gap-1.5 rounded-md border border-white/10 px-2.5 py-1 text-xs font-medium text-zinc-200 transition hover:bg-white/10"
                        >
                          <Download className="h-3.5 w-3.5" />
                          CSV
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Generate Report Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#111610] p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="text-lg font-bold text-white">
                Generate Custom Report
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-1 text-zinc-400 hover:bg-white/10 hover:text-zinc-300"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleGenerateReport} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-200">
                  Report Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Weekend Occupancy Summary"
                  className="mt-1 w-full rounded-lg border border-white/10 px-3 py-2 text-sm focus:border-slate-400 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-200">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        category: e.target.value as ReportCategory,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-white/10 px-3 py-2 text-sm focus:border-slate-400 focus:outline-none"
                  >
                    <option value="REVENUE">REVENUE</option>
                    <option value="OCCUPANCY">OCCUPANCY</option>
                    <option value="GST">GST</option>
                    <option value="OPERATIONS">OPERATIONS</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-200">
                    Period / Date
                  </label>
                  <input
                    type="text"
                    value={form.period}
                    onChange={(e) =>
                      setForm({ ...form, period: e.target.value })
                    }
                    placeholder="2026-12-13"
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
                  Generate
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
