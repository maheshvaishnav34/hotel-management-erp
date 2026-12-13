'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { fetchWithAuth } from '@/lib/auth-client';
import { AdminShell } from './admin-shell';
import { LoadingState } from '@/components/shared/loading-state';
import { ErrorState } from '@/components/shared/error-state';
import { EmptyState } from '@/components/shared/empty-state';

export interface AdminColumn<T> {
  key: string;
  header: string;
  render: (item: T) => ReactNode;
}

interface AdminResourcePageProps<T> {
  title: string;
  description: string;
  endpoint: string;
  queryKey: string;
  columns?: AdminColumn<T>[];
}

export function AdminResourcePage<T = Record<string, unknown>>({
  title,
  description,
  endpoint,
  queryKey,
  columns,
}: AdminResourcePageProps<T>) {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

  const { data, isLoading, isError, refetch } = useQuery<{ items?: T[] } | T[]>({
    queryKey: [queryKey],
    queryFn: async () => {
      const res = await fetchWithAuth(`${apiUrl}${endpoint}`);
      if (!res.ok) throw new Error(`Failed to load ${title}`);
      return res.json();
    },
    retry: false,
  });

  const items = Array.isArray(data) ? data : data?.items ?? [];

  return (
    <AdminShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>

        {isLoading ? <LoadingState label={`Loading ${title.toLowerCase()}...`} /> : null}
        {isError ? (
          <div className="space-y-4">
            <ErrorState
              title={`Unable to load ${title.toLowerCase()}`}
              description="Ensure you are signed in as ADMIN or SUPER_ADMIN."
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

        {!isLoading && !isError && items.length === 0 ? (
          <EmptyState
            title={`No ${title.toLowerCase()} found`}
            description="Records will appear here once created."
          />
        ) : null}

        {!isLoading && !isError && items.length > 0 ? (
          columns ? (
            <div className="overflow-x-auto rounded-2xl border bg-background p-4 shadow-sm">
              <table className="w-full text-left text-sm">
                <thead className="border-b text-xs uppercase text-muted-foreground">
                  <tr>
                    {columns.map((col) => (
                      <th key={col.key} className="px-3 py-3 font-semibold">
                        {col.header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {items.map((item, idx) => (
                    <tr key={idx} className="hover:bg-muted/30">
                      {columns.map((col) => (
                        <td key={col.key} className="px-3 py-3">
                          {col.render(item)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="rounded-2xl border bg-background p-6 shadow-sm">
              <p className="text-sm text-muted-foreground">
                Loaded <span className="font-semibold text-foreground">{items.length}</span> records
                from <code>{endpoint}</code>.
              </p>
            </div>
          )
        ) : null}
      </div>
    </AdminShell>
  );
}
