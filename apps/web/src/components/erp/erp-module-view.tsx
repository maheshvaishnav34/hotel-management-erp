'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { ErpShell } from './erp-shell';

export interface ErpColumn<T> {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
}

interface ErpModuleViewProps<T> {
  title: string;
  description: string;
  endpoint: string;
  columns: ErpColumn<T>[];
  emptyMessage: string;
}

export function ErpModuleView<T>({
  title,
  description,
  endpoint,
  columns,
  emptyMessage,
}: ErpModuleViewProps<T>) {
  const [rows, setRows] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';
    const token =
      localStorage.getItem('stayease_access_token') ?? localStorage.getItem('erp_access_token');

    fetch(`${apiUrl}${endpoint}`, {
      credentials: 'include',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((res) => (res.ok ? res.json() : []))
      .then((data: T[]) => setRows(Array.isArray(data) ? data : []))
      .catch(() => setRows([]))
      .finally(() => setLoading(false));
  }, [endpoint]);

  return (
    <ErpShell>
      <div className="space-y-6">
        <div className="border-b border-zinc-800 pb-5">
          <h1 className="text-2xl font-bold tracking-tight text-zinc-100">{title}</h1>
          <p className="mt-1 text-sm text-zinc-400">{description}</p>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-12 animate-pulse rounded-xl border border-zinc-800 bg-zinc-900/60" />
            ))}
          </div>
        ) : rows.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/40 px-6 py-14 text-center">
            <p className="text-sm font-semibold text-zinc-200">{emptyMessage}</p>
            <p className="mt-1 text-xs text-zinc-500">
              Sign in at /login as Super Admin, Admin, or Partner to load live records.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-zinc-800 bg-zinc-900/60">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-zinc-800 bg-zinc-900 text-xs uppercase tracking-wider text-zinc-400">
                <tr>
                  {columns.map((col) => (
                    <th key={col.key} className="px-4 py-3.5 font-semibold">
                      {col.header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/80 text-zinc-200">
                {rows.map((row, idx) => (
                  <tr key={idx} className="transition hover:bg-zinc-800/40">
                    {columns.map((col) => (
                      <td key={col.key} className="px-4 py-3.5">
                        {col.render(row)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </ErpShell>
  );
}
