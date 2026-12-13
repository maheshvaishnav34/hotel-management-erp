'use client';

import { ErpModuleView } from '@/components/erp/erp-module-view';

interface InvoiceRow {
  invoiceNumber: string;
  subtotal: string;
  taxAmount: string;
  totalAmount: string;
  reservation: { reservationRef: string };
  payments: Array<{ status: string }>;
}

export default function ErpAccountingPage() {
  return (
    <ErpModuleView<InvoiceRow>
      title="Billing, Payments & Accounting"
      description="Manage guest folios, GST invoices, Razorpay/cash payments, and refunds."
      endpoint="/erp/invoices"
      emptyMessage="No invoices generated yet"
      columns={[
        { key: 'invoiceNumber', header: 'Invoice #', render: (i) => <span className="font-mono font-bold text-lime-400">{i.invoiceNumber}</span> },
        { key: 'reservation', header: 'Booking Ref', render: (i) => i.reservation?.reservationRef ?? '-' },
        { key: 'subtotal', header: 'Subtotal', render: (i) => `₹${Number(i.subtotal).toLocaleString('en-IN')}` },
        { key: 'tax', header: 'GST (12%)', render: (i) => `₹${Number(i.taxAmount).toLocaleString('en-IN')}` },
        { key: 'total', header: 'Total', render: (i) => `₹${Number(i.totalAmount).toLocaleString('en-IN')}` },
        { key: 'status', header: 'Payment', render: (i) => (i.payments?.some((p) => p.status === 'PAID') ? 'PAID' : 'PENDING') },
      ]}
    />
  );
}
