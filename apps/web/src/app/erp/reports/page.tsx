import { ErpShell } from '@/components/erp/erp-shell';

export default function ErpReportsPage() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

  return (
    <ErpShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-5">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-100">Reports &amp; Analytics</h1>
            <p className="mt-1 text-sm text-zinc-400">Export ERP reservation and financial reports.</p>
          </div>
          <a
            href={`${apiUrl}/erp/reports/export`}
            className="rounded-xl bg-lime-400 px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-lime-300"
          >
            Export CSV
          </a>
        </div>
        <p className="text-sm text-zinc-400">
          Use the Export CSV button above to download live reservation and revenue data.
        </p>
      </div>
    </ErpShell>
  );
}
