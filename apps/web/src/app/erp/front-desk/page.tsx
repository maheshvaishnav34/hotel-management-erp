'use client';

import { ErpModuleView } from '@/components/erp/erp-module-view';

interface GuestRow {
  fullName: string;
  phone: string;
  email: string | null;
  country: string;
}

export default function ErpFrontDeskPage() {
  return (
    <ErpModuleView<GuestRow>
      title="Front Desk & Guests"
      description="Manage check-ins, check-outs, room allocation, and guest profiles."
      endpoint="/erp/guests"
      emptyMessage="No guests registered yet"
      columns={[
        { key: 'fullName', header: 'Guest Name', render: (g) => <span className="font-semibold text-zinc-100">{g.fullName}</span> },
        { key: 'phone', header: 'Mobile', render: (g) => g.phone },
        { key: 'email', header: 'Email', render: (g) => g.email ?? '-' },
        { key: 'country', header: 'Country', render: (g) => g.country },
      ]}
    />
  );
}
