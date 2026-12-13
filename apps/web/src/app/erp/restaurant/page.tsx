'use client';

import { ErpModuleView } from '@/components/erp/erp-module-view';

interface OrderRow {
  tableNumber: string | null;
  totalAmount: string;
  status: string;
  reservation: { reservationRef: string } | null;
}

export default function ErpRestaurantPage() {
  return (
    <ErpModuleView<OrderRow>
      title="Restaurant & Room Service"
      description="Manage table orders, kitchen order tickets, and guest room service."
      endpoint="/erp/restaurant"
      emptyMessage="No kitchen orders yet"
      columns={[
        { key: 'target', header: 'Table / Room', render: (o) => o.tableNumber ?? o.reservation?.reservationRef ?? '-' },
        { key: 'total', header: 'Amount', render: (o) => `₹${Number(o.totalAmount).toLocaleString('en-IN')}` },
        { key: 'status', header: 'Kitchen Status', render: (o) => o.status },
      ]}
    />
  );
}
