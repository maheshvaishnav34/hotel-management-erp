import { ErpShell } from '@/components/erp/erp-shell';

export default function ErpSettingsPage() {
  return (
    <ErpShell>
      <div className="space-y-4">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-100">ERP Settings</h1>
        <p className="text-sm text-zinc-400">
          Configure hotel branches, GST tax rates, and role-based permissions.
        </p>
      </div>
    </ErpShell>
  );
}
