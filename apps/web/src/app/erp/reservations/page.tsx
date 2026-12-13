'use client';

import { ErpModuleView } from '@/components/erp/erp-module-view';

interface ReservationRow {
  reservationRef: string;
  checkInDate: string;
  checkOutDate: string;
  totalAmount: string;
  status: string;
  guest: { fullName: string };
  room: { roomNumber: string };
}

export default function ErpReservationsPage() {
  return (
    <ErpModuleView<ReservationRow>
      title="Reservations"
      description="Manage bookings, walk-ins, and room availability."
      endpoint="/erp/reservations"
      emptyMessage="No reservations found"
      columns={[
        { key: 'ref', header: 'Ref', render: (r) => <span className="font-mono font-bold text-lime-400">{r.reservationRef}</span> },
        { key: 'guest', header: 'Guest', render: (r) => r.guest?.fullName ?? '-' },
        { key: 'room', header: 'Room', render: (r) => r.room?.roomNumber ?? '-' },
        { key: 'dates', header: 'Dates', render: (r) => `${r.checkInDate.slice(0, 10)} → ${r.checkOutDate.slice(0, 10)}` },
        { key: 'amount', header: 'Total', render: (r) => `₹${Number(r.totalAmount).toLocaleString('en-IN')}` },
        { key: 'status', header: 'Status', render: (r) => r.status },
      ]}
    />
  );
}
