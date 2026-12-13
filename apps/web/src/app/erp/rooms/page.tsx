'use client';

import { ErpModuleView } from '@/components/erp/erp-module-view';

interface RoomRow {
  roomNumber: string;
  status: string;
  branch: { name: string };
  floor: { name: string };
  roomType: { name: string; basePrice: string };
}

export default function ErpRoomsPage() {
  return (
    <ErpModuleView<RoomRow>
      title="Rooms & Branches"
      description="Manage hotels, branches, floors, room types, and live room statuses."
      endpoint="/erp/rooms"
      emptyMessage="No rooms configured yet"
      columns={[
        { key: 'roomNumber', header: 'Room #', render: (r) => <span className="font-mono font-bold text-lime-400">{r.roomNumber}</span> },
        { key: 'branch', header: 'Branch', render: (r) => r.branch?.name ?? '-' },
        { key: 'floor', header: 'Floor', render: (r) => r.floor?.name ?? '-' },
        { key: 'type', header: 'Room Type', render: (r) => r.roomType?.name ?? '-' },
        { key: 'price', header: 'Base Price', render: (r) => `₹${Number(r.roomType?.basePrice ?? 0).toLocaleString('en-IN')}` },
        { key: 'status', header: 'Status', render: (r) => r.status },
      ]}
    />
  );
}
